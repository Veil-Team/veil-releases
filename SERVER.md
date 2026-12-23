# Veil: server setup guide

A self-contained guide for deploying the Veil server on your own machine. Everything
needed to bring a server up, issue links, configure multi-domain Cloudflare WSS and
TURN fallbacks, manage users and quotas, and troubleshoot connectivity.

The Russian version is [SERVER.ru.md](SERVER.ru.md).
Client installation guides: [WINDOWS.md](WINDOWS.md), [ANDROID.md](ANDROID.md), [ENTWARE.md](ENTWARE.md).

## 0. Short version

```sh
# 1. server binary from GitHub Releases (https://github.com/Veil-Team/veil-releases/releases)
install -m 0755 veil-server-<version>-linux-amd64 /usr/local/bin/veil-server
mkdir -p /etc/veil && chmod 700 /etc/veil

# 2. identity and the first user
veil-server init -dir /etc/veil \
  -endpoint 203.0.113.10:56000 \
  -wss-url wss://veil.example.com/veil \
  -name first

# 3. service (unit in §8), ports
ufw allow 56000/udp && ufw allow 56000/tcp && ufw allow 57000/udp
systemctl enable --now veil.service

# 4. check
systemctl status veil.service --no-pager
ss -lunp | grep -E '56000|57000'
```

The link `init` printed is the client's access. It carries a private key and a PSK:
hand it over in person, not in a public chat.

## 1. What a Veil server is

Veil is its own VPN protocol. The `veil-server` server terminates
`Noise_IKpsk2_25519_ChaChaPoly_BLAKE2s` sessions, takes L3 IP packets out of the
tunnel and sends them to the internet through the Linux kernel (TUN + NAT). Clients
include Windows, Android, and Keenetic / Entware routers.

What you should know before installing:

- The server needs no database and no external infrastructure. State is three JSON
  files in the data directory; everything else lives in memory.
- One process serves every transport at once: direct UDP, direct TCP, WebSocket
  behind Cloudflare, HTTP/2 and HTTP/3 over TLS, and relay-shaped UDP for TURN
  (VK Teams / VK / Telemost). The client picks the live path itself.
- The server stays silent on invalid packets. That is a stealth requirement: a reply
  to an unrecognised packet would be an oracle for a scanner.
- License GPL-3.0. The binary is self-contained: the Go runtime and its dependencies
  are inside, nothing has to be installed alongside.
- There is no telemetry and no phone-home in `veil-server`.

## 2. What the machine needs

| item | why |
| --- | --- |
| Linux (`amd64` / `arm64` / `armv7`) | production platform; static binaries with no external dependencies |
| root (or `CAP_NET_ADMIN`) | TUN, `iptables`, `sysctl` |
| `/dev/net/tun` | kernel device for real traffic |
| `iptables` and `ip` | NAT, MSS clamp, WAN selection |
| inbound UDP allowed in | the `-listen` and `-turn-listen` ports |
| an IPv4 address reachable from the internet | the address in the link |

The minimum is 1 vCPU and 512 MB RAM for dozens of sessions. Memory grows with the
number of live sessions and their buffers, not with traffic volume. Disk is needed
only for the binary and the three JSON files; logs go to journald.

The server also starts without root, but only in echo mode: packets are reflected
back and nothing leaves the host. That is a crypto-path check, not production.

## 3. Release server files

```
veil-server-<version>-linux-amd64    Linux x86_64 server binary (primary)
veil-server-<version>-linux-arm64    Linux ARM64 server binary
veil-server-<version>-linux-armv7    Linux ARMv7 server binary
veil-server-<version>-win64.exe      Windows server binary (test bench)
SHA256SUMS                           checksums
```

Integrity check:

```sh
sha256sum -c SHA256SUMS
veil-server --version          # or the first banner line after start
```

The version answers "what exactly do I have installed" and belongs in every problem
report. A build without a stamp prints `dev`: that is a local build, not a release.

## 4. Installation

### 4.1 Binary and data directory

```sh
install -m 0755 veil-server-<version>-linux-amd64 /usr/local/bin/veil-server
mkdir -p /etc/veil
chmod 700 /etc/veil
```

`/etc/veil` is the data directory: identity, allow list, statistics. Mode `0700`,
owner root: `server.json` holds the server's private key and the PSK.

### 4.2 Identity and the first user

```sh
veil-server init -dir /etc/veil \
  -endpoint 203.0.113.10:56000 \
  -wss-url wss://veil.example.com/veil \
  -name first
```

`init` creates `server.json` (server key, PSK, gateway address), `users.json` with a
single user, and prints that user's `veil://…` link. After that, links come from
`user add` (§11).

- `-endpoint` is the public `host:port` of the UDP transport; it goes into the link.
- `-wss-url` is one or more comma-separated Cloudflare fronts (§7), for example
  `wss://edge1.example.com/veil,wss://edge2.example.com/veil`. Without it the link
  carries no wss, and when the IP gets blocked the client has no way around. Set it
  even if the tunnel is not up yet, because a link cannot be re-issued afterwards:
  the server keeps only public keys, so fixing a link requires `user del` and
  `user add` (a new key and address). For `alpha.20+` clients you can also update
  WSS fronts dynamically at runtime via `-wss-advert` without re-issuing links.
- The remaining transports are added with `-tcp-endpoint`, `-turn-endpoint`/
  `-vk-hash`, `-carrier`, `-h2-url`, `-quic-url` (§9, §10).
- `-long` prints the long JSON form of the link instead of the compact one.

`init` never overwrites the identity: if `server.json` already exists it is read.
The public part of the configuration (`link.json`) is rewritten, so running `init`
again with new flags is a legitimate way to adjust the transport set without
changing keys.

What `init` prints:

- the first user's link — **an account secret**, it cannot be recovered a second
  time: the client's private key exists only inside the link;
- a summary: data directory, user count, gateway address.

### 4.3 First run without TUN (checking the path)

```sh
veil-server run -dir /etc/veil \
  -listen 0.0.0.0:56000 \
  -ws-listen 127.0.0.1:8788 -ws-path /veil
```

Without `-tun` egress is echo: ICMP and UDP are reflected back. The client connects,
ping and echo-through-tunnel work, and there is no internet. That is the right first
step: it checks keys, the link, ports and the handshake without needing root and
without touching the firewall. Real traffic is enabled by `-tun` (§6).

## 5. Ports and firewall

| port | protocol | purpose | flag |
| --- | --- | --- | --- |
| 56000 | UDP | direct-udp, the primary path | `-listen 0.0.0.0:56000` |
| 56000 | TCP | direct-tcp, when UDP is cut | `-tcp-listen 0.0.0.0:56000` |
| 8788 | TCP | WebSocket, loopback only; Cloudflare points here | `-ws-listen 127.0.0.1:8788` |
| 8443 | TCP | HTTP/2 over TLS, directly | `-h2-listen 0.0.0.0:8443` |
| 8443 | UDP | HTTP/3 (QUIC), directly | `-quic-listen 0.0.0.0:8443` |
| 57000 | UDP | relay-shaped: TURN/VK and playit | `-turn-listen 0.0.0.0:57000` |
| 4096 | UDP | throughput probe on the gateway address | automatic with `-tun` |

The rule is simple: open to the outside only what the link advertises. Port 8788 is
never published: Cloudflare terminates TLS and the process listens on loopback.

```sh
# ufw
ufw allow 56000/udp
ufw allow 56000/tcp
ufw allow 57000/udp

# firewalld
firewall-cmd --permanent --add-port=56000/udp
firewall-cmd --permanent --add-port=56000/tcp
firewall-cmd --permanent --add-port=57000/udp
firewall-cmd --reload
```

Port 8443 is needed only if you run `h2`/`quic` with a real certificate (§9.3). Many
providers have their own firewall in a control panel; its rules live apart from
`ufw`, and "the port is open" is verified from the outside, not with a local `ss`.

Checking from the outside (from another machine):

```sh
nc -vzu 203.0.113.10 56000      # UDP: expect "succeeded" or silence without ICMP
nc -vz  203.0.113.10 56000      # TCP, if -tcp-listen is up
```

## 6. Full tunnel: TUN, NAT and MSS

### 6.1 What `-tun` does

1. Creates a kernel device with the address from `-tun-addr` (`10.66.0.1/24`).
2. Enables `net.ipv4.ip_forward=1`.
3. Installs rules idempotently (each one is checked before being added):

```
nat    POSTROUTING  -s 10.66.0.0/24 -o <wan> -j MASQUERADE
filter FORWARD      -i <tun> -o <wan> -j ACCEPT
filter FORWARD      -i <wan> -o <tun> -m conntrack --ctstate RELATED,ESTABLISHED -j ACCEPT
filter INPUT        -i <tun> -p udp --dport 4096 -j ACCEPT
mangle FORWARD      -s 10.66.0.0/24 -p tcp --tcp-flags SYN,RST SYN -j TCPMSS --set-mss <MTU-40>
mangle FORWARD      -d 10.66.0.0/24 -p tcp --tcp-flags SYN,RST SYN -j TCPMSS --set-mss <MTU-40>
```

4. Brings up a UDP echo on `10.66.0.1:4096`: the target for the client's speed test.

- `-tun-wan` sets the outgoing interface for NAT; empty means the default route.
- `-mtu` sets the advertised tunnel MTU and the TUN interface MTU (`0` keeps `1280`;
  `-mtu 1400` carries ~9% fewer packets per byte of payload while padding stays clamped
  so the sealed datagram still fits a 1500-byte path).
- `-tun-no-nat` skips steps 2–3: the host has been configured by hand. TUN and the
  probe are still created.

On exit only the rules of this run are removed. `ip_forward` stays enabled: other
services may rely on it.

### 6.2 Why the MSS clamp is mandatory

The client's SYN already carries an MSS for MTU 1280, while the SYN coming back from
the internet carries the WAN MSS. TCP takes the smaller one, and without the clamp
the connection stalls on the first large response: the page starts loading and
freezes. The rule is scoped to the tunnel subnet (`-s`/`-d 10.66.0.0/24`) so it does
not lower the MTU of someone else's tunnel on the same host.

### 6.3 Running with real egress

```sh
veil-server run -dir /etc/veil \
  -listen 0.0.0.0:56000 \
  -tcp-listen 0.0.0.0:56000 \
  -ws-listen 127.0.0.1:8788 -ws-path /veil \
  -turn-listen 0.0.0.0:57000 -turn-shape stun \
  -tun veil0 -tun-addr 10.66.0.1/24 -mtu 1400
```

Root (or `CAP_NET_ADMIN`), `/dev/net/tun`, `iptables` and `ip` are required. An
`egress: iptables …` error means the rules lacked privileges, or the host runs an
nft-only firewall without `iptables-nft`.

The INPUT rule for the probe is not decoration. The probe answers from the host's own
socket, its datagrams go through INPUT, and on a host with a `DROP` policy (ufw,
docker, a hardened machine) without that line the speed test prints
`echo … received=0 (drain timeout)` while the tunnel is perfectly alive. Exactly one
port on the tunnel device is opened, not the whole device: otherwise a client could
reach the host's services.

### 6.4 Checking

```sh
ip addr show veil0
sysctl net.ipv4.ip_forward
iptables -t nat -S POSTROUTING | grep 10.66.0.0
iptables -S FORWARD | grep veil0
```

The full tunnel is verified by the client: `ping` to the gateway `10.66.0.1`, then
`ping 1.1.1.1` and opening any site. If the gateway answers but the internet does
not, look at FORWARD and NAT, not at the protocol.

## 7. Cloudflare and WSS

WSS is the path that keeps working when the server's IP is blocked: the client
connects to your domain, Cloudflare terminates TLS, and the tunnel delivers traffic
to `127.0.0.1:8788`. Port 8788 is never exposed.

### 7.1 Steps

1. The domain is in Cloudflare (zone active, nameservers switched).
2. `cloudflared tunnel create veil` creates the tunnel and a credentials file.
3. Config `/etc/cloudflared/config.yml`:

```yaml
tunnel: <tunnel UUID>
credentials-file: /etc/cloudflared/<UUID>.json
ingress:
  - hostname: veil.example.com
    service: http://localhost:8788
  - service: http_status:404
```

4. DNS record: `cloudflared tunnel route dns veil veil.example.com`
   (this creates a CNAME to `<UUID>.cfargotunnel.com`, proxied).
5. Start: `cloudflared service install` (a systemd service) or
   `cloudflared tunnel --config /etc/cloudflared/config.yml run`.

The server itself listens on loopback:

```sh
veil-server run … -ws-listen 127.0.0.1:8788 -ws-path /veil
```

The path in the link and `-ws-path` must match: `wss://veil.example.com/veil` is the
path `/veil`.

### 7.2 Multiple WSS domains and live advertisement (`-wss-advert`)

`-wss-url` (in `init` / `user add`) and `-wss-advert` (in `veil-server run`) accept
a comma-separated list of `wss://` endpoints:

```sh
veil-server run … -wss-advert wss://edge1.example.com/veil,wss://edge2.example.com/veil
```

- Right after the handshake the server sends the current list to `alpha.20+` clients
  so existing links adopt additional or rotated Cloudflare domains automatically
  without re-issuing subscriptions.
- Older clients ignore the advertisement and continue using the WSS URLs baked into
  their `veil://` link.
- Keep your public website (if any) on a separate hostname from the VPN WebSocket
  endpoint, and note that Cloudflare supports WebSocket over HTTP/1.1 Upgrade on
  `127.0.0.1:8788` while `cloudflared` buffers long HTTP/2 `POST` uploads (§7.5).

### 7.3 When Cloudflare does not fit

Any TLS proxy with WebSocket support will do. nginx needs explicit Upgrade headers,
otherwise the handshake returns `400`:

```nginx
location /veil {
    proxy_pass http://127.0.0.1:8788;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_read_timeout 3600s;
}
```

The proxy must preserve WebSocket message boundaries: one binary message is one
datagram. Merging two messages breaks the stream.

### 7.4 What to check

```sh
curl -sS -o /dev/null -w '%{http_code}\n' https://veil.example.com/veil
# expect 404 and a neutral page: that is the decoy, not a service fingerprint
```

A plain `GET` on the tunnel path gets the same neutral 404 page as any other request.
A `200` with a body or a protocol header would mean something other than Veil is
answering.

The sign of a working pair: the client establishes a session over wss and the server
journal shows `session established` with the `wss` transport.

### 7.5 What Cloudflare cannot do

A tunnel carried in the body of one long `POST` (`h2`) does not come up through
Cloudflare: in public-hostname mode cloudflared first reads the request body in full
and only then connects to the origin. Measured: 100 KiB sent at 10 KiB/s arrived as
a single chunk after ten seconds of upload. So `h2` is mounted only on the direct TLS
listener, and through Cloudflare the working path is wss.

## 8. The systemd service

```ini
# /etc/systemd/system/veil.service
[Unit]
Description=Veil Protocol Server
After=network-online.target
Wants=network-online.target
StartLimitIntervalSec=0

[Service]
Type=simple
ExecStart=/usr/local/bin/veil-server run -dir /etc/veil -listen 0.0.0.0:56000 -tcp-listen 0.0.0.0:56000 -ws-listen 127.0.0.1:8788 -ws-path /veil -turn-listen 0.0.0.0:57000 -turn-shape stun -tun veil0 -tun-addr 10.66.0.1/24 -mtu 1400
Restart=always
RestartSec=2
LimitNOFILE=65535
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
```

```sh
systemctl daemon-reload
systemctl enable --now veil.service
systemctl status veil.service --no-pager
journalctl -u veil.service -n 50 --no-pager
```

`Restart=always` brings the service back after a crash, `StartLimitIntervalSec=0`
stops a burst of fast crashes from disabling the unit for good, and
`LimitNOFILE=65535` is needed for multipath and the many WebSocket peers.
`NoNewPrivileges=true` does not get in the way of TUN: the device and `iptables`
need root, not privilege escalation.

A restart cuts live sessions. The client returns within 1–3 seconds and keeps its
tunnel address: it asks for it in the handshake, and the server grants it while the
address is free inside the user's block. For the user this is a short gap, not a
reset.

## 9. Transports

Right after the handshake the server announces the set of listeners it has up
(control message `0x0A`). The client drops everything absent from that set out of its
reconnect chain, so a transport removed by flags does not spend handshake budget on
every reconnect. No separate switch is needed for this.

### 9.1 direct-udp

The primary path. Requires inbound UDP. The socket asks for 4 MiB buffers: the
defaults cap throughput at `buffer/RTT`, and on a path with ~90 ms delay that gave
single-digit Mbit/s. Receiving is done by several workers (one per CPU, at most 32).

### 9.2 direct-tcp

The same port as UDP, if that suits you better: `-tcp-listen 0.0.0.0:56000`.
Framing is `[2-byte BE length][frame]`. Useful where UDP is closed but TCP is open;
it loses to UDP on latency because of head-of-line blocking inside one stream.

HTTP disguise: `-tcp-http /veil` makes the connection look like ordinary HTTP/1.1
(request and response headers, then frames). Any other request gets the decoy page.
The client enables the same disguise with the `obfs` field in the link
(`-obfs http:/veil`); the path must match.

### 9.3 HTTPS appearance: `h2` and `quic`

The same protocol inside one long `POST`: the request body carries inbound frames,
the response body carries outbound ones. To a middlebox this is a file upload, not a
tunnel.

```sh
veil-server run … \
  -h2-listen 0.0.0.0:8443 -quic-listen 0.0.0.0:8443 \
  -h2-path /veil -tls-cert /etc/veil/fullchain.pem -tls-key /etc/veil/privkey.pem
```

- `-tls-cert`/`-tls-key` are mandatory for anything beyond a local run: without them
  the server generates a self-signed certificate, and the client validates
  certificates normally and will reject it.
- `quic` only goes directly to the server: a CDN terminates QUIC at its own edge and
  does not forward it to the origin. It is a second direct path next to `udp`/`tcp`,
  not a way around an IP block.
- `h2` through Cloudflare has not been verified on production and, given how
  cloudflared behaves (§7.5), will not work. Treat it as a direct path.

### 9.4 Address rotation (`-hop`)

`-listen` and `-tcp-listen` accept a comma-separated list of addresses:

```sh
veil-server run … -listen 0.0.0.0:56000,0.0.0.0:56004,0.0.0.0:56008
```

The extra ports go into the link's `hop` field, and the client cycles through them on
every connection. This answers a block of an address+port pair: the next dial goes to
a port the block has not seen yet. Rotation does not defeat a block on the
destination address: for that you put a second address (`host:port`) into `hop`,
meaning a second front or a second VPS.

### 9.5 Disguise profile (`-obfs`)

The `obfs` field in the link sets the shape of datagrams: `rand` (the default, random
padding), `srtp` (sizes matching a voice-stream frame), `stealth` (lifts small packets
such as TCP ACKs into `[192, 320]` B and applies wider jitter while respecting MTU
headroom), and `http`/`http:<path>` (the TCP HTTP disguise from §9.2). The server
confirms only what it can actually apply; the value is additive, and an old client
with an unknown profile falls back to `rand`.

## 10. TURN, VK and playit

### 10.1 Why the shaped port exists

The VK relay forwards a datagram only when bit `0x40` of its first byte is clear
(measured: `0x00`, `0x14`, `0x80` — 100/100; `0x40`, `0x76`, `0xc0`, `0xff` —
0/100). So every datagram in both directions gets a one-byte shape prefix:

| `-turn-shape` | prefix | what it imitates |
| --- | --- | --- |
| `stun` | `0x00` | the high byte of a STUN message type |
| `rtp` | `0x80` | RTP v2, payload type 0 |
| `off` | none | not allowed for `-turn-listen` |
| `XX` | a hex byte | your own prefix, as long as bit `0x40` is clear |

The cost of the mode is one byte per packet. Bandwidth is limited by the relay
allocation (~5 Mbit/s per channel at VK), not by reachability; the client opens
several channels over multipath, and the server simply answers on the path the
packet arrived from.

### 10.2 Enabling & TURN sources (VK Teams, VK account, Telemost)

```sh
veil-server run … -turn-listen 0.0.0.0:57000 -turn-shape stun

veil-server user add -dir /etc/veil -name bob \
  -turn-endpoint 203.0.113.10:57000 -turn-shape stun \
  -vk-hash vkteams
```

- When `-turn-listen` and `-turn-shape` are enabled on `veil-server run`, the server
  dynamically advertises `turn` availability (port + shape) right after the
  handshake; when TURN is not configured on the server, it omits `turn` from the
  allowed transport list so clients do not fail trying an unconfigured path.
- `-vk-hash` accepts:
  - `vkteams`: anonymous guest registration via VK Teams without a VK login or call link;
  - a VK call link/hash (`https://vk.com/call/join/…`, used with a VK account signed in
    on the client, since VK blocked anonymous guest calls with errors `960`/`9005`);
  - a Yandex Telemost room URL (`https://telemost.yandex.ru/j/…`);
  - a comma-separated list of several sources.
- Even on links created with an old VK hash, `alpha.17+` clients automatically fall
  back to anonymous `vkteams` when VK rejects anonymous calls (`960`/`9005`) and no
  VK account is signed in locally, or users can sign into VK inside client Settings
  (cookies/tokens stay local on the client and are never embedded into `veil://`).
- Without `-vk-hash` in a link, `turn` is not advertised unless the server configures
  a TURN endpoint dynamically; `-turn-shape` on the server and link must match,
  otherwise the relay silently drops traffic.

### 10.3 Checking with `doctor`

`doctor` checks the one thing that cannot be checked from inside the host: whether an
external relay reaches the UDP port.

```sh
systemctl stop veil.service
veil-server doctor -endpoint 203.0.113.10:57000 \
  -turn-listen 0.0.0.0:57000 -turn-shape stun \
  -vk-hash 'https://vk.com/call/join/…'
systemctl start veil.service
```

The service must be stopped: the probe itself occupies the same port. The command
prints "relay → arrived/sent". Zero on every relay means firewall/NAT/provider, and
`doctor` lists the exact actions: inbound UDP, `ufw allow`, forwarding, checking the
public address. Zero on a single relay is a property of that relay: the client flips
its ranking itself and moves to a working one.

### 10.4 playit.gg as an independent reserve

playit gives you a UDP tunnel to your port without a public address:

```
playit agent (docker, --network host) → your 127.0.0.1:57000
```

The agent must point at the shaped port (`-turn-listen`), otherwise the relay drops
the datagrams by the same first-byte rule. This path is independent of VK; the price
is two extra hops (~+130 ms RTT in our measurement). It goes into the link as a
second `host:port` in `hop` or as a separate TURN endpoint.

## 11. Users

Every command takes `-dir` (on production `/etc/veil`) and rewrites `users.json`
atomically; the running service picks the change up by itself within 2 s, no restart.

```sh
# grant access
veil-server user add -dir /etc/veil -name alice -json
# → {"name":"alice","ipv4":"10.66.0.12","link":"veil://…"}

# list
veil-server user list -dir /etc/veil

# suspend and restore
veil-server user disable -dir /etc/veil -name alice
veil-server user enable  -dir /etc/veil -name alice

# rename (key, address and link stay the same)
veil-server user rename -dir /etc/veil -name 79990000001 -to alice

# delete for good
veil-server user del -dir /etc/veil -name alice
```

`-json` on `add/list/rename/enable/disable` gives a flat machine-readable form:
`name`, `ipv4`, `link` on `add`, and `disabled`/`quotaBytes`/`rateBps` only when set.
That is enough for a bot that does not want to parse tables.

What matters:

- Names are unique. A repeated `add` with the same name is a refusal with exit code
  1, not a second user.
- `disable` is not deletion: the key and address remain, the handshake is refused
  with the same silence as an unknown key. Enabling restores access with the same
  link.
- `del` is irreversible for the link: the client's private key existed only in it.
- Addresses come from `10.66.0.0/24` in steps of 8 (`.2`, `.10`, `.18`, …) so that the
  per-device address block never overlaps someone else's.

### 11.1 Quotas

A quota is a cumulative lifetime limit on wire bytes (rx+tx, including padding and
FEC parity), not a per-session budget.

```sh
veil-server user quota -dir /etc/veil -name alice -bytes 10737418240   # 10 GiB
veil-server user quota -dir /etc/veil -name alice -add  5368709120    # +5 GiB
veil-server user quota -dir /etc/veil -name alice -bytes 0            # remove
```

`-add` sets the limit to "current traffic + N". Current traffic is read from
`usage.json`, so it can lag by one flush (30 s): top up with headroom if the session
is active.

Enforcement: a handshake from a user whose quota is exhausted is refused silently,
and a live session that crosses the limit is removed by the sweep (`-quota-check`,
5 s by default). The journal line is `session revoked … reason=quota`.

### 11.2 Rate limit

```sh
veil-server user rate -dir /etc/veil -name alice -bps 5000000   # 5 Mbit/s
veil-server user rate -dir /etc/veil -name alice -bps 0         # remove
```

Limits one user's outbound bandwidth without touching anyone else. It applies to a
live session without a disconnect: the new limit takes effect from the next packet.

### 11.3 Transport allowance

```sh
veil-server user transports -dir /etc/veil -name bob turn,udp
veil-server user transports -dir /etc/veil -name bob          # remove the restriction
```

The server will not name a forbidden transport in the advertisement and refuses a
handshake on it silently. The name is validated on write, so a typo is visible
immediately instead of looking like a handshake timeout. The command does not
rewrite already issued links: the client receives the reduced set and drops the rest
on its next reconnect.

Values: `udp`, `wss`, `tcp`, `turn`, `carrier`, `h2`, `quic`.

### 11.4 Several devices under one link

A tunnel address belongs to a session, not to a user. The user owns a block of
addresses (`-devices-per-user`, 8 by default), and each device holds its own address
from that block. A phone, desktop, and router under one link work simultaneously and
do not evict each other. Even on dense legacy `users.json` files whose primary
addresses are packed closely together, `veil-server` automatically allocates spare
addresses from an overflow pool up to `-devices-per-user`.

A silent session is removed after `-session-idle` (5 minutes by default with a ~20 s
keepalive), and its address goes back into the block: a phone that went away does not
hold the slot until the process restarts.

## 12. Traffic accounting

Counters live in `usage.json`, separately from the allow list. The reason is direct:
`users.json` is re-read every 2 seconds, and a counter growing there would look like
an edit — the server would cut live sessions every half minute.

```sh
veil-server user stats -dir /etc/veil
veil-server user stats -dir /etc/veil -name alice -json
```

What the numbers mean:

- bytes are "wire bytes": what actually went into the socket, with padding and FEC
  parity. The quota limits the link, so that is what is counted;
- numbers are as of the last flush (`-usage-flush`, 30 s by default);
- they accumulate from the moment the record was created, with no per-day breakdown;
- the record survives `user del` and is printed with `state=removed`: traffic
  carried is history, not membership;
- `QUOTA LEFT` and `overQuota` are computed by the server, a bot does not need to
  subtract bytes.

The record key is the public key, so `rename` and an address change do not reset the
statistics.

## 13. Security and stealth

What the server does by itself, without configuration:

- It does not answer invalid packets. A scanner gets silence instead of a service
  fingerprint; the `unmatched` counter in the summary shows such packets.
- The handshake's `mac1` is computed from the PSK and the server's public key, so
  only something that knows the PSK gets as far as X25519.
- Under load (initiations per second above `-cookie-threshold`, 256 by default) a
  peer must prove ownership of the source address before X25519: a stateless address
  cookie in `mac2`. No state is kept; the cookie is derived from the server key, the
  PSK and a two-minute bucket.
- The session id and counter in the data header are not plaintext: they are masked
  with a ChaCha20 keystream from a PSK-derived key with a fresh salt per packet.
- Handshake frames are a fixed size (256–384 bytes) with no length field; initiation
  and response differ only in content.
- Every data packet gets random padding; the shape of datagrams is set by the `obfs`
  profile (§9.5).

What the operator must do:

- A `veil://` link is an account secret. It contains the client's private key and the
  PSK. Hand it over in person, do not publish it, do not keep it in a public
  repository. The server stores only public keys and cannot recover an issued link.
- `server.json` holds the server's private key and the PSK. Mode `0600`, owner root.
  Rotating the keys invalidates every issued link.
- `users.json` is the list of granted accesses; outsiders do not need it.
- `-cookie-silent` removes the only packet that proves the port answers. The price: a
  client that needs a cookie will not come up at all. Enable it only if you know why.

A limit you should know: traffic analysis by constant rate and timing is closed only
by the CBR filler and pacing, and that is a reserve, not a guarantee.

## 14. Console and journal

After start a block is printed: version, data directory, user count, MTU/keepalive,
FEC, pacing, cookie, quotas, devices, TUN with NAT and probe, and every listener that
came up. If the process exited, this block shows which port failed to bind.

```
veil-server <version>  protocol v1  go1.27.x  linux/amd64
  data     /etc/veil
  users    13  /etc/veil/users.json  reload 2s
  usage    /etc/veil/usage.json  flush 30s
  mtu      1400  keepalive 20s  padding 32
  fec      2:1:512
  cookie   default 256/s
  devices  8 per link  idle 5m0s
  tun      veil0  10.66.0.1/24  nat via ens3  mtu 1400  probe 10.66.0.1:4096
  udp      0.0.0.0:56000
  tcp      0.0.0.0:56000
  turn     0.0.0.0:57000  shape 00
  wss      127.0.0.1:8788  /veil
  wss-ad   wss://edge1.example.com/veil, wss://edge2.example.com/veil
  ready    in 12ms
```

On a terminal a summary is redrawn once a second: sessions, in/out, handshakes,
packets per second, `unmatched`, uptime and a session table (user, address,
transport, peer, volume, idle). In a pipe or journald the ANSI block is not drawn:
there a change-driven line is printed instead,
`status sessions=… handshakes=… in_bps=…`.

Lines to read an incident by:

| line | meaning |
| --- | --- |
| `users.json reloaded users=… sessions_revoked=…` | the list edit was applied |
| `session revoked user=… tunnel=…` | who exactly was removed |
| `session revoked … reason=quota` | a live session removed: quota exhausted |
| `session superseded user=… old_session=… new_session=…` | the address was taken by a newer session of the same key (reconnect) |
| `session reaped user=… idle=…` | the session was silent longer than `-session-idle`, address returned to the block |
| `users.json not applied; keeping the previous list` | the file did not parse, the previous list stays in effect |
| `usage history not loaded; counters start at zero` | `usage.json` is corrupt; the tunnel works, counters start from zero |
| `ws peer closed peer=… age=… msgs=… rx_msgs=… frames=…` | the WebSocket closed; `age` separates a break from a normal close (`msgs` = outbound, `rx_msgs` = inbound) |
| `stopped sessions=… in=… out=… uptime=…` | a clean shutdown |

```sh
journalctl -u veil.service -n 100 --no-pager
journalctl -u veil.service -f | grep -E 'reload|revoked|peer closed|status'
```

## 15. Diagnostics

| symptom | likely cause | what to do |
| --- | --- | --- |
| client: handshake timeout, the server journal is silent | the key is not in `users.json`, the user is `disabled`, or packets do not arrive | `user list -json`, then §10.3 (`doctor`) and an outside port check |
| `unmatched` grows, no sessions | packets arrive but no key matches | compare the PSK and the link; after changing `server.json`, re-issue everyone |
| a session exists, there is no internet | no `-tun`, forwarding is off, or NAT was not installed | the start block (`tun`, `nat via`), `iptables -t nat -S POSTROUTING` |
| TCP hangs on large responses | no MSS clamp | the mangle rules must be present; `-tun-no-nat` does not install them |
| client measurement: `echo … received=0` but ping works | the probe does not pass the host's INPUT | the rule `-i <tun> -p udp --dport 4096 -j ACCEPT`; `-tun` installs it itself |
| `doctor`: 0/N on every relay | inbound UDP is closed by the provider or firewall | open the port, set up NAT forwarding, verify the public address |
| `doctor`: 0/N on one relay | the relay is dead or throttling | discard that relay; the client moves to a working one itself |
| `users.json not applied` | broken JSON, key or address | fix the file; the previous list keeps working |
| `users.json is locked by another command` | a stuck writer | check the bot's processes; a stale lock is released after 10 s |
| `ws peer closed … 1006` | the connection broke without a close frame | a network fact, not a server error; the client reconnects |
| reconnects every 10–30 s | your restarts or an unstable path | compare the time with `journalctl`; look for `session silent/dead` on the client |
| does not start: `bind: address already in use` | the port is taken | `ss -lunp`, stop the duplicate or change the port |
| does not start: `egress: iptables` | no privileges or an nft-only firewall | run as root, `iptables-nft` |
| the carrier does not come up | the document requires an account or a captcha | `-carrier-cookies`, a fresh document, the carrier log |

If the problem does not go away, send the developer:

1. `veil-server --version` and the first banner line;
2. `journalctl -u veil.service -n 200 --no-pager`;
3. the `doctor` output (§10.3) and `user list -json`;
4. what the client is doing and from which network (operator, city, wired/mobile).

Never attach `veil://` links, `server.json` or `users.json` with keys: a link is a way
into your server.

## 16. Update and rollback

An update is a single file replacement. There is no database and there are no
migrations.

```sh
# 1. backup (§17)
# 2. stop, replace, start
systemctl stop veil.service
cp -a /usr/local/bin/veil-server /usr/local/bin/veil-server.bak-$(date +%F)
install -m 0755 veil-server-<new version>-linux-amd64 /usr/local/bin/veil-server
systemctl start veil.service
systemctl status veil.service --no-pager
# 3. make sure the version is the new one
journalctl -u veil.service -n 20 --no-pager | head -1
```

Rules:

- The version is visible in the first banner line. If it shows the old one, the wrong
  file was replaced or the service did not restart.
- Rollback: put the `.bak` back and restart. Old and new users are compatible:
  addresses and keys do not migrate.
- When the protocol changes (MTU, for example) the order is server first, clients
  after. An old client keeps working on the previous parameters until it is updated.
- Editing `users.json` and issuing links requires no restart.
- Always take a backup before updating: `server.json` is irrecoverable.

## 17. Backup and restore

```sh
umask 077
tar -C /etc/veil -czf /root/veil-$(date +%F).tgz server.json users.json usage.json
```

| file | what is inside | if lost |
| --- | --- | --- |
| `server.json` | the server's private key, the PSK | every link has to be re-issued |
| `users.json` | public keys, addresses, limits | accesses are restored from the backup |
| `usage.json` | traffic counters | the history the quota is computed from resets |

Restore: unpack into `/etc/veil`, owner root, mode `0600`, restart the service. Users
are read from disk and survive a restart.

The archive contains `server.json`, that is, a secret: keep it at mode `0600` and not
next to a public backup.

## 18. Limits

- IPv4 only inside the tunnel. An IPv6 route without a tunnel would be a black hole.
- One MTU per process: enabling a carrier lowers the MTU for every session and the
  TUN device.
- `quic` and `h2` are direct paths. They do not help when the IP is blocked; evasion
  comes from wss through Cloudflare and from the shaped port through a relay.
- Relay-shaped bandwidth is limited by the relay allocation (~5 Mbit/s per channel at
  VK); the ceiling only moves with several multipath channels on the client.
- The document carrier lives on someone else's service and breaks when it changes.
  Mail.ru closed anonymous access in October 2026, and Yandex requires the cookies of
  a logged-in account when it shows a captcha. It is a last resort, not a replacement
  for the main transports.
- The server cannot do per-app: an IP packet carries no PID. Per-app exists only on
  Android (where `VpnService` provides it).
- Statistics are server-side counters: wire bytes, up to `-usage-flush` behind, no
  per-day breakdown. Exact billing is a separate task.
- `veil-server` does not manage links after issuing them: the client's private key
  exists only in the link and in your own records.

## 19. Cheat sheet

```sh
# identity and the first user
veil-server init -dir /etc/veil -endpoint IP:56000 -wss-url wss://host/veil

# a user with every transport
veil-server user add -dir /etc/veil -name NAME -json

# quota, rate, transport allowance
veil-server user quota -dir /etc/veil -name NAME -bytes 10737418240
veil-server user rate  -dir /etc/veil -name NAME -bps 5000000
veil-server user transports -dir /etc/veil -name NAME turn,udp

# traffic
veil-server user stats -dir /etc/veil

# running
veil-server run -dir /etc/veil -listen 0.0.0.0:56000 -tcp-listen 0.0.0.0:56000 \
  -ws-listen 127.0.0.1:8788 -ws-path /veil \
  -turn-listen 0.0.0.0:57000 -turn-shape stun \
  -tun veil0 -tun-addr 10.66.0.1/24

# relay check
systemctl stop veil.service
veil-server doctor -endpoint IP:57000 -turn-listen 0.0.0.0:57000 -vk-hash LINK
systemctl start veil.service

# wss health (404 is the decoy, that is how it should be)
curl -sS -o /dev/null -w '%{http_code}\n' https://host/veil
```

## 20. Where to look next

- [SERVER.ru.md](SERVER.ru.md) — Russian translation of this guide.
- [WINDOWS.md](WINDOWS.md), [ANDROID.md](ANDROID.md), [ENTWARE.md](ENTWARE.md) — client setup guides.
- [Veil Releases](https://github.com/Veil-Team/veil-releases/releases) — prebuilt binaries and `SHA256SUMS`.

License: GPL-3.0.