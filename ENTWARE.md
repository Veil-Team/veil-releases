# Veil on an Entware Router

[Русская версия](entware.ru.md)

The `veil-core_<version>_<arch>.ipk` package installs the Veil client on routers running Entware (such as Keenetic KN-1010/1011, Giga, Ultra, or any device using `opkg`). It installs into `/opt`, does not touch desktop UI state, and requires only Entware root (no custom firmware admin needed).

The package ships `/opt/bin/veil-core`, `/opt/bin/veil` (an interactive setup & rules helper), `/opt/etc/init.d/S99veil`, and default router configuration + rulesets (`/opt/etc/veil/veil.conf` and `/opt/etc/veil/rules.txt`, preserved on `opkg` upgrades via `conffiles`). It runs the same protocol engine as Windows and Android (Noise IKpsk2 handshake, datagram data plane, adaptive Reed-Solomon FEC, multipath, AmneziaWG-inspired DPI stealth), so the same `veil://` link works across all devices: a router takes one address slot in the user's multi-device block without evicting phones or PCs.

## Prerequisites

- Entware (`opkg`) with root access.
- `ca-bundle` — **required for `wss`**: without it the core cannot verify Cloudflare's TLS certificate and logs `standby path failed … x509: certificate signed by unknown authority` (`udp` comes up, while `wss` and telemetry fail).
- Nothing else: `kmod-tun`, `iproute2`, and `iptables` are not required by the package (`kmod-tun` does not exist in Entware; `/dev/net/tun` comes from router firmware).

```sh
opkg update
opkg install ca-bundle
opkg install /tmp/veil-core_0.1.0-beta.4_mipselsf-k3.4.ipk
```

`mipselsf-k3.4` targets MT7621 devices (Keenetic Giga, Ultra KN-1810, Viva, Hero, Hopper); `aarch64-3.10` targets ARM64 models (Peak, Ultra KN-1811, Titan, Challenger SE); `armv7sf-k3.2` targets ARMv7 models (Skipper, Duo, Hero 4G+). All three architectures are built automatically by `tool\package-alpha.ps1`. Build a single package manually via:

```powershell
powershell -ExecutionPolicy Bypass -File tool\package-entware.ps1 `
  -Version 0.1.0-beta.4 -Arch aarch64-3.10 -Goarch arm64
```

(`-Arch` selects the Entware feed, `-Goarch`/`-Gomips`/`-Goarm` select Go targets: `mipselsf-k3.4` -> `mipsle`/`softfloat`, `aarch64-3.10` -> `arm64`, `armv7sf-k3.2` -> `arm`/`7`. The script verifies the ELF `e_machine` header before packing.)

## Quick interactive setup (`veil setup`)

After `opkg install`, run the router wizard:

```sh
veil setup
```

`veil setup` saves your `veil://` link to `/opt/etc/veil/link.txt` (`chmod 600`), lets you choose `proxy` vs `tun` mode, `rule` vs `global` routing, DPI stealth (`light` / `balanced` / `maximum`), optional `wss`-only lock, fetches `geoip.dat` & `geosite.dat` into `/opt/var/cache/veil/geodata`, and starts the tunnel.

Other helper subcommands:

```sh
veil status                             # service, rulesets, stealth & geodata cache status
veil rules add proxy .example.com       # append rule to /opt/etc/veil/rules.txt
veil set STEALTH=maximum                # update /opt/etc/veil/veil.conf option
veil vk import /tmp/vk-cookies.txt      # import VK cookies exported from desktop/Android
veil geodata update                     # refresh geoip.dat & geosite.dat
veil doctor                             # test transports from the router
veil logs -f                            # follow /opt/var/log/veil.log
veil restart                            # apply configuration/rule changes
```

## Link configuration

A `veil://` link holds secret credentials (client private key and PSK). Keep permissions at `600`:

```sh
echo 'veil://…' > /opt/etc/veil/link.txt
chmod 600 /opt/etc/veil/link.txt
```

Alternatively set `LINK='veil://…'` in `/opt/etc/veil/veil.conf` (using `link.txt` avoids shell escaping `$` or `!`). Issuing `veil-server user add -name router …` generates a router link the same way as a phone link.

## Operating modes

Set `MODE` in `/opt/etc/veil/veil.conf`:

- **`proxy` (default)** — starts a SOCKS5 + HTTP CONNECT listener (`LISTEN=0.0.0.0:1080`). Touches zero kernel routes; if the tunnel goes down, LAN and normal WAN routing continue untouched. Works on every firmware because it requires neither `/dev/net/tun` nor routing privileges.
- **`tun`** — opens `/dev/net/tun` and handles IPv4 packets routed into it. Leave `TUN_SUBNETS=''` to manage policy routing manually (below), or set `TUN_SUBNETS='192.168.1.0/24'` so `S99veil` manages table `100` policy routes (with RFC1918 LAN `throw` entries) on `start`/`stop`.

Service control:

```sh
veil start   # or /opt/etc/init.d/S99veil start
veil status
veil stop
```

Set `ENABLED=no` in `veil.conf` to disable auto-start on boot without uninstalling. Logs go to `/opt/var/log/veil.log`; PID lives at `/opt/var/run/veil.pid`; GeoData/state caches live under `/opt/var/cache/veil/`.

## Rulesets, GeoIP/GeoSite & DPI Stealth

Out of the box `/opt/etc/veil/veil.conf` enables split routing (`ROUTING=rule`):

- `BYPASS_GEOIP='ru,by'` and `BYPASS_GEOSITE='ru'` — direct domestic bypass using auto-fetched `geoip.dat` / `geosite.dat` (if blocked before tunnel startup, download defers until connected).
- `PROXY_GEOSITE='youtube,discord,openai,instagram,meta,twitter'` — pinned through Veil even if domestic CDN IPs overlap.
- `BLOCK_GEOSITE='category-ads-all'` — router-wide ad/tracker domain blocking (clear to `''` to disable).
- `RULES_FILE=/opt/etc/veil/rules.txt` — pre-configured LAN/Keenetic bypass (`192.168.0.0/16`, `my.keenetic.net`) plus custom `proxy` / `direct` / `block` domain or CIDR rules. A domain matches itself and every subdomain; a leading `*.` is accepted as the same suffix (including the apex, so `*.example.com` matches `example.com` too).
- `STEALTH=balanced` — matches desktop/Android DPI presets (`light`, `balanced`, `maximum`, or `link` to follow link defaults).
- `ROUTING=global` — switches the router to tunnel all traffic through Veil (still respecting `BLOCK_GEOSITE` / `BLOCK_LIST`).

## `proxy` mode: pointing clients at the router

Configure devices to use `socks5://192.168.1.1:1080` or `http://192.168.1.1:1080` (or pair with an external transparent proxy such as Entware `hev-socks5-tproxy`).

Because `LISTEN=0.0.0.0:1080` has no authentication, restrict external access if exposed:

```sh
iptables -I INPUT -p tcp --dport 1080 ! -s 192.168.1.0/24 -j DROP
```

## `tun` mode: manual routing

Check firmware TUN availability first:

```sh
[ -c /dev/net/tun ] && echo ok
```

`veil-core run -tun veil0 -no-routes` creates and brings up the `veil0` adapter. Route LAN clients through table `100`:

```sh
ip route add default dev veil0 table 100
ip rule add from 192.168.1.0/24 lookup 100 priority 1000
# optional: route router's own traffic as well
ip rule add from all lookup 100 priority 1100
```

Verify with `curl -s https://ifconfig.co/json` from a LAN client. Tear down with `ip rule del priority 1000` and `ip route flush table 100`.

Important: when using `ip rule from all`, exclude the Veil server IP from table 100 so tunnel transport packets do not loop back into `veil0`:

```sh
ip route add <SERVER_IP> via <ISP_GATEWAY> table main
```

Router-side kill switch is not implemented: if `veil-core` stops while table 100 rules stay active, routed traffic drops rather than silently leaking direct, and rules must be cleaned up manually (`S99veil stop` does not remove user-managed rules).

## Extra flags

All `veil-core run` flags can be passed via `EXTRA` in `/opt/etc/veil/veil.conf`:

```sh
EXTRA='-only wss -fec 2:1:512 -obfs stealth -preamble auto -spread-mode auto -rules /opt/etc/veil/rules.txt'
```

- `-only wss` — avoid spending handshake budget on blocked UDP paths.
- `-fec 2:1:512` — adaptive Reed-Solomon FEC (only enables parity when receiver feedback reports packet loss).
- `-obfs stealth` / `-preamble auto` — anti-AI DPI small-packet padding (`[192, 320]` B floor) and randomized pre-handshake decoy sequences with IAT jitter.
- `-spread-mode auto` — pins each TCP/UDP flow to a single same-class path so reliable `wss` and datagram `udp` never reorder one connection.
- `-pacing <bps>` — token-bucket egress pacer for narrow uplinks.
- `-vk-cookies <spec>` / `VK_COOKIES` in `/opt/etc/veil/veil.conf` (populated cleanly via `veil vk import`, or export from desktop/Android UI) — VK account cookies/token for `vk-turn` whitelist fallback since VK disabled anonymous calls.
- `-telemost <link[,link...]>` — Yandex Telemost room URL(s) (`https://telemost.yandex.ru/j/...`, anonymous guest join without an account) as an extra whitelist TURN fallback alongside `-vk-hash`.
- `-rules` / `-geoip` / `-geosite` / `-proxy-geosite` / `-block` — traffic split rules (note `veil-core geodata update` fetches `geoip.dat` / `geosite.dat` automatically).
- `-rekey 2h` — idle key rotation interval.

## Diagnostics

```sh
/opt/etc/init.d/S99veil status
tail -n 50 /opt/var/log/veil.log
/opt/bin/veil-core doctor -link "$(cat /opt/etc/veil/link.txt)"
```

`doctor` probes every transport in the link and prints a `TRANSPORT/RESULT/RTT/DETAIL` table without bringing up the tunnel.

Common log lines:

| Log line | Meaning |
| --- | --- |
| `no link: put it in /opt/etc/veil/link.txt` | link file missing |
| `error: proto: unsupported link version` | malformed or unsupported link |
| `x509: certificate signed by unknown authority` | `ca-bundle` is not installed |
| `dial … network is unreachable` | no route to server |
| `handshake timed out` | upstream blocks or drops the transport |

## Removal

```sh
/opt/etc/init.d/S99veil stop
opkg remove veil-core
```

Configuration and `link.txt` remain under `/opt/etc/veil` across reinstalls.
