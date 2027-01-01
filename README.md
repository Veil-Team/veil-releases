# Veil Releases

Public release and installer mirror for **Veil** (source code lives in a separate private repository).

- **Latest release (v0.1.0-beta.4)**: https://github.com/Veil-Team/veil-releases/releases/tag/v0.1.0-beta.4
- **All releases**: https://github.com/Veil-Team/veil-releases/releases

## Current Versions

| Platform | Version | Guide | Translation |
| --- | --- | --- | --- |
| Windows | `0.1.0-beta.4` | [WINDOWS.md](WINDOWS.md) | [RU](WINDOWS.ru.md) |
| Android | `0.1.0-beta.4` (code `40`) | [ANDROID.md](ANDROID.md) | [RU](ANDROID.ru.md) |
| Keenetic / Entware | `0.1.0-beta.4` | [ENTWARE.md](ENTWARE.md) | [RU](ENTWARE.ru.md) |
| Server | `0.1.0-beta.3` | [SERVER.md](SERVER.md) | [RU](SERVER.ru.md) |

## Release Assets (`v0.1.0-beta.4`)

| File | Size |
| --- | --- |
| [`veil-0.1.0-beta.4-android.apk`](https://github.com/Veil-Team/veil-releases/releases/download/v0.1.0-beta.4/veil-0.1.0-beta.4-android.apk) | 116.3 MB |
| [`veil-0.1.0-beta.4-setup.exe`](https://github.com/Veil-Team/veil-releases/releases/download/v0.1.0-beta.4/veil-0.1.0-beta.4-setup.exe) | 25.6 MB |
| [`veil-0.1.0-beta.4-win64.zip`](https://github.com/Veil-Team/veil-releases/releases/download/v0.1.0-beta.4/veil-0.1.0-beta.4-win64.zip) | 25.1 MB |
| [`veil-core_0.1.0-beta.4_aarch64-3.10.ipk`](https://github.com/Veil-Team/veil-releases/releases/download/v0.1.0-beta.4/veil-core_0.1.0-beta.4_aarch64-3.10.ipk) | 5.3 MB |
| [`veil-core_0.1.0-beta.4_armv7sf-k3.2.ipk`](https://github.com/Veil-Team/veil-releases/releases/download/v0.1.0-beta.4/veil-core_0.1.0-beta.4_armv7sf-k3.2.ipk) | 5.6 MB |
| [`veil-core_0.1.0-beta.4_mipselsf-k3.4.ipk`](https://github.com/Veil-Team/veil-releases/releases/download/v0.1.0-beta.4/veil-core_0.1.0-beta.4_mipselsf-k3.4.ipk) | 5.4 MB |
| [`veil-server-0.1.0-beta.3-linux-amd64`](https://github.com/Veil-Team/veil-releases/releases/download/v0.1.0-beta.4/veil-server-0.1.0-beta.3-linux-amd64) | 19.7 MB |
| [`veil-server-0.1.0-beta.3-linux-arm64`](https://github.com/Veil-Team/veil-releases/releases/download/v0.1.0-beta.4/veil-server-0.1.0-beta.3-linux-arm64) | 17.3 MB |
| [`veil-server-0.1.0-beta.3-linux-armv7`](https://github.com/Veil-Team/veil-releases/releases/download/v0.1.0-beta.4/veil-server-0.1.0-beta.3-linux-armv7) | 17.5 MB |
| [`veil-server-0.1.0-beta.3-win64.exe`](https://github.com/Veil-Team/veil-releases/releases/download/v0.1.0-beta.4/veil-server-0.1.0-beta.3-win64.exe) | 19.8 MB |

## SHA256SUMS

```text
a9e8f4367f5d1742e22fff5fe8e1cab9e7f4ed4966864a05d9e4149c338d1b83  veil-0.1.0-beta.4-android.apk
c8bc2e44322541c9429231d0566998dc802e03dff3b6556b7b38caa7ccf3bdd4  veil-0.1.0-beta.4-setup.exe
741ffffcd14b6af544a851958155fb9de8827b209ead64872314424dcdc17a54  veil-0.1.0-beta.4-win64.zip
e3a477ac4f8f6c9fb376b9ed65a6a61a69a4fc862f6226e0886abd93de1b1c54  veil-core_0.1.0-beta.4_aarch64-3.10.ipk
a084a60b8270568c99da200177c706f3302dfc167841ccedcb635d5c4414fa0c  veil-core_0.1.0-beta.4_armv7sf-k3.2.ipk
8d7b10ad9becb6d4e77e17b756b4e97aec84ecfc3786e23fd36166f8a443068d  veil-core_0.1.0-beta.4_mipselsf-k3.4.ipk
d3bd0b3f3e603344f84dfdcdeb4ca35ab5632d07136b72cb347fe52af41a50be  veil-server-0.1.0-beta.3-linux-amd64
4c11fd80a72ba8101e07fba16b2baa6015f979a456cf12ff3816cee416891721  veil-server-0.1.0-beta.3-linux-arm64
91060ca895e7185213d3b554179a44d005e5ac8bd22ce74b1f6f95f348ead9b0  veil-server-0.1.0-beta.3-linux-armv7
cbaf1a3241a99521a702e261d5da9791ec646a695425863ae615288ae5b79c90  veil-server-0.1.0-beta.3-win64.exe
```

## What's new in beta.4

Client maintenance release for Windows, Android and Entware with telemetry v2, a server-authoritative WSS front list and hardened release builds. `veil://` links and the wire format are unchanged; server binaries are unchanged from the previous build.

- **Telemetry v2 and network context (`core/telemetry`, `cmd/veil-core`, mobile, `cmd/veil-telemetry`, `ui/`)**: clients send anonymized network context (Wi-Fi/cellular/ethernet, carrier, MCC/MNC, radio generation, roaming) and per-path transport/front/loss/weight/parity samples; the collector enriches records with ASN/AS name/country and adds grouping and filtering in `veil-telemetry report`/`dump`. No SSID/BSSID, IP, IMEI or IMSI are collected, and client logs are redacted to `scheme://host` before upload. Android reads the network context through a new Kotlin bridge (`VeilNetwork.kt`), included in the rebuilt APK.
- **Authoritative server WSS manifest (`core/linkcfg`, `core/proto`)**: `TypeServerManifest` (`0x10`) now replaces the link's WSS front list on capable clients and updates `hop` rotation and the cached `server-manifest.json`, dropping stale or replaced fronts; a remembered preferred front that is no longer advertised is reset. Older clients keep using `0x0D`. This rebuild covers Windows, Android (`versionCode 40`) and Entware.
- **Hardened release builds (`tool/package-alpha.ps1`, `tool/go-overlay`, `go.mod`)**: release binaries are pinned to Go 1.27.5 and built with `-trimpath`; the Windows `veil-core.exe` uses a runtime overlay that raises the Windows stack reserve from 4 KiB to 16 KiB so AVX-512/AMX exception frames cannot corrupt neighbouring heap memory (golang/go#81238).

## What's new in beta.3

Reliability and security fixes, service metadata/limits, Cloudflare WARP egress and weighted path selection. Existing `veil://` links, old clients and old servers keep working; the new control frames and `TypeIP` egress prefix are additive.

- **Transport preference and recovery (`core/client`, `core/linkcfg`)**: TURN and carrier are treated as last-resort transports: they are no longer selected as the active or spread path while a healthy WSS, UDP or TCP path exists, even when TURN has lower ping. An active TURN path switches to a surviving WSS path as soon as that path passes probation instead of waiting for a 25% cost advantage. The preferred transport is persisted on path switch, so reconnects dial WSS first rather than the previously remembered TURN path. A WSS transport that failed its startup probe is retried during a live session after 30 s and then with 60 s/120 s backoff, so clients recover when WSS comes back; probe-failed UDP and last-resort transports are not retried, avoiding dead paths. This rebuild covers Windows, Android (`versionCode 39`) and Entware; server binaries are unchanged from the previous build.
- **Startup probe no longer starves on a dead transport (`core/client`, `core/transport`)**: `HandshakeTimeout` bounds a whole transport attempt (connect + handshake) and the probe budget is 25 s, so a black-holed TCP connect fails in seconds and the rest of the chain is still tried; the H2/QUIC stream is detached from the dial context so cancelling a probe cannot tear down an established stream. Fixes the "only one transport tried / connection failed: context deadline exceeded" failure after an update. Sequential and race dial phases now take fair shares of the remaining deadline, so repeated WSS/UDP timeouts cannot consume the whole probe budget before later transports such as TURN or carrier are tried.
- **Update cache stays small (`ui/`, Android)**: the updater prunes older downloaded packages before each download, and the Android app keeps only the newest package in its updates cache at startup (previously every ~120 MB APK stayed, growing the cache to a gigabyte).
- **Path capacity counts only accepted packets (`core/client`, `core/transport`)**: failed sealing, send errors, partial FEC batches and local queue refusals no longer inflate the capacity estimate used by multipath spread.
- **Flow-affinity tables reclaim expired slots (`core/server`)**: expired reverse-flow bindings from live peers are swept periodically together with the existing idle reaper, and reply-only flows expire without inbound refresh, keeping new bindings available.
- **Transport and frame correctness (`core/transport`)**: H2 and QUIC response/control queue drops are counted and exposed, and the frame reader preserves complete frames and partial reads across read errors and deadlines.
- **FEC expiry (`core/fec`)**: an expired pending block is discarded before a late shard is processed, preventing stale and fresh shards from mixing.
- **Client handler publication (`core/client`)**: the manager binds the latest packet handlers before exposing a new session, closing a race where callbacks could see an older handler.
- **Kill-switch cleanup recovery (`core/killswitch`)**: a failed firewall cleanup keeps the active snapshot so a retry or next-start repair can finish restoring the machine.
- **Usage accounting recovery (`core/server`)**: before replacing malformed `usage.json`, the server writes a private byte-for-byte backup; CLI reads never write or recover, unreadable files stay untouched, and fresh counters are memory-only until the file is repaired. Recovery is refused if the file changed or is not a regular file.

- **Service metadata and limits (`core/proto`, `core/server`, `core/client`, `core/linkcfg`, sidecar, mobile, `ui/`)**: the server announces its service name, description, effective device ceiling and used-device count, plus per-user quota and rate cap via the authenticated `TypeServerMeta` (`0x0E`) control frame; the quota sweep sends a `warning` notice at 80% and an `exhausted` notice before revoking the session, and the client stops reconnecting on exhaustion instead of timing out on silently refused handshakes. Subscription headers `Profile-Title` and `Profile-Description` carry the provider name and description before the first connection, and the desktop/TV cards show the description, `3/8 devices` and quota badges with a warning under 20% remaining. Per-user `deviceLimit` is available through `user add -devices N` and `user devices -name U -devices N`; `init -service-name NAME -description TEXT` writes the server identity to `link.json`. Old clients ignore the new control types, and `0x0D` WSS advert still goes to clients without the new capability bit.
- **Ordered server manifest and in-place subscription URL edit (`core/proto`, `core/server`, `core/linkcfg`, `ui/`)**: `TypeServerManifest` (`0x10`) carries the server-authoritative WSS front order, endpoint rotation and configured egress list for capable clients, cached in `server-manifest.json` keyed by server public key, so an operator can reorder or replace fronts without reissuing links (clients without the capability keep using `0x0D`). Desktop and TV server cards add **Edit URL** / **Edit link** to change an existing profile source without deleting it; the selected server is preserved by endpoint even when the provider rewrites its link strings. This rebuild keeps the `0.1.0-beta.3` version name and uses Android `versionCode 39` so existing beta.3 installs upgrade in place.
- **Cloudflare WARP egress and per-rule exit (`core/proto`, `core/server`, `core/egress`, `core/client`, `core/linkcfg`, sidecar, mobile, `ui/`)**: the server advertises named egresses (`direct`, `warp`) via the additive `TypeEgress` (`0x11`) control frame and a per-packet `TypeIP` egress tag; `veil-server run -warp-iface warp0` routes WARP-bound packets from a second TUN through a kernel WireGuard `warp0` interface with policy routing, MASQUERADE, MSS clamp and `rp_filter` handling (replies return through the main tunnel). Clients gain a Direct/WARP setting on desktop, TV and Android (`egress` in the sidecar/mobile start payload and `-egress` on the CLI) and a `warp` rule action (`Proxy (WARP)` in service rules and `warp TARGET` in rule files) for selecting WARP per destination. On Vega and Altair live checks return the server IP for `direct` and a Cloudflare WARP address (`104.28.x.x`) for `warp`; old servers fall back to direct without failing the session.
- **Weighted path selection (`core/client`, `core/linkcfg`, sidecar, mobile, `ui/`)**: configurable per-transport cost multipliers (`path_weights`, `-path-weights`, or the Path weights field in Settings; defaults `udp=1, tcp=1.1, wss=1.15, h2=1.15, quic=1.1, turn=1.6, carrier=2.0`) multiply the measured RTT/loss/queue score used by active-path selection, hysteresis and multipath spread. A transport with slightly lower ping but a higher weight therefore does not displace or join the active path over a cheaper transport (for example, TURN needs a clearly lower weighted cost to take over from UDP).
- **Wildcard domain rules, Epic Games catalogue and easier custom rules (`core/router`, `ui/`)**: a leading `*.` in a domain target (`*.epicgames.dev`, `domain:*.epicgames.dev`) is normalized to the suffix `epicgames.dev`, matching the apex and every subdomain, while `full:` rejects wildcards and `keyword:`/`regex:` keep their own syntax. The Epic Games service now covers `epicgames.com`, `epicgames.dev`, `unrealengine.com`, `fortnite.com`, `easyanticheat.net` and `easyanticheat.eu`. The custom-rule dialog on desktop and TV lets you choose Direct/Proxy/WARP/Block immediately and derives a name from the first entry when the name field is left blank.

## What's new in beta.2

Performance, resilience and Windows diagnostics release. `veil://` links and wire format are unchanged; `veil-server` stays compatible with prior clients.

- **Faster and more reliable startup (`core/client`, `cmd/veil-core`, `mobile`, `core/linkcfg`)**: the initial TUN/proxy/mobile probe now retries transient failures for up to 20 s with jittered backoff (cancellation and permanent errors stop at once), all raceable transports participate regardless of adjacency in the chain, and concurrent same-address handshakes no longer consume extra device slots.
- **Non-blocking multipath setup (`core/client`)**: the primary session is published immediately after its handshake; standby transports and extra TURN channels dial asynchronously in a bounded pool with per-path timeouts, late results are discarded on close, and `ReadLoop`/watchdog pick up newly added paths dynamically.
- **Bidirectional multipath downloads (`core/server`, `core/egress`)**: a bounded per-peer flow-affinity table maps TUN replies back to the path their request arrived on (reverse 5-tuple, TTL/LRU, per-peer and global caps, cleanup with the session); unknown, ICMP, fragmented or stale flows fall back to the active path.
- **Fast reconnect after sleep and network changes (`core/netwatch`, `cmd/veil-core`)**: a Windows watcher reacts to suspend/resume, uplink/gateway changes, local address/interface changes and connectivity hints, refreshes the uplink bind and triggers an immediate hard reconnect in both TUN and proxy modes, debounced to avoid storms.
- **TURN/VK Teams credential warming (`core/vk`, `core/linkcfg`, `core/client`)**: credentials are prefetched in the background with single-flight per key and a separate bounded timeout, refreshed near expiry while keeping the last good value, and extra TURN channels prefer the relay that already proved itself for the primary channel.
- **Per-path FEC and capacity-aware spread (`core/fec`, `core/client`, `core/server`, `docs/protocol.md`)**: each path owns its own FEC codec/controller and loss feedback with globally unique block IDs (wire header unchanged); reliable stream paths stay at parity 0. Spread weights now include measured capacity and queueing delay, a bounded probing share for new paths, EWMA decay and weight hysteresis; `PathInfo` exposes `MinRTT`, `QueueDelay`, `Capacity` and `Parity`.
- **Packet-path CPU and latency (`core/transport`, `core/client`)**: h2/quic/tcp stream writes are batched/coalesced with control priority and unchanged framing, `Recv` skips timers when data is queued and pools timers, WebSocket read buffers are pooled/reused, and the client-wide inbound `dispatchMu` serialization is removed (handlers must be concurrency-safe; built-in observers, TUN and gVisor paths are).
- **Windows self-diagnostics and safe auto-repair (`core/diag`, `cmd/veil-core`, sidecar, Settings)**: `veil-core diagnose` checks adapters/gateway, system vs public DNS, direct TCP reachability to server endpoints, Veil-owned stale state (proxy/kill-switch snapshots, orphaned routes/adapters) and system proxy conflicts; `-repair` fixes only Veil-owned leftovers and never changes system DNS or foreign firewall rules. The same report is available from the sidecar `diagnose` method and a Windows-only **Diagnostics** card in Settings.
- **Clearer connection errors (`ui/`)**: Home shows a short connection failure under the Connect button while per-transport details remain in the log.

## What's new in beta.1

First beta of the 0.1.0 line, fixing the correctness and reliability findings from issue #2.

- **TV mode and local connection (`ui/`, Android APK)**: the same APK now detects Android TV / large landscape screens without touch and offers a one-time phone-or-TV choice. TV mode adds a D-pad-first 1920×1080 interface with Home, Servers, Rules and the full Settings set, plus a local Wi-Fi page (`QR` on the TV, paste `veil://` link or subscription URL on the phone) for adding a server without typing with the remote. Regular phones never see the TV switch; desktop builds are unchanged.
- **Telemetry controls unlocked**: the **What Veil reports** switches (master switch and Device, Connection quality, Usage, Client log, Failed starts) are now editable and honored from the next connection.
- **Mandatory routes & shutdown (`core/route`, `cmd/veil-core`)**: a failed half-default route aborts startup and rolls back applied rows; background route refresh is cancelled and waited for before teardown, cannot reinstall rows after `Close`, follows the current interface/gateway, and verifies rows still present in the OS table; Linux `Take` adopts only matching routes and preserves conflicting ones.
- **Resolver & proxy lifecycle (`core/router`, `core/split`, `cmd/veil-core`)**: the first domain pass computes retry delay from pending names and honours the run context; proxy startup hands the probe session to the manager only after all fallible setup, so a failed start no longer leaks a session.
- **Server usage & CI (`core/server`, `cmd/veil-server`, `.github/workflows/linux-release.yml`)**: concurrent usage saves serialize snapshot-to-file replacement and shutdown waits for traffic handlers and the flush loop before the final save; Linux release upload no longer uses secrets directly in a workflow `if:` condition.
- **Android reliability (`core/tun`, `core/client`, `mobile`, Kotlin)**: a reassigned tunnel address is rejected until VpnService rebuilds the interface (A→B→B), publication pauses and the service requests rebuild; removing the last profile clears the saved tile request; Stop cancels an in-flight probe/start promptly; status/serverInfo timeouts become typed errors; tile-started tunnels are picked up when the app returns.
- **Desktop & mobile UI (`ui/`)**: subscription refresh preserves edits and selection, empty/invalid `veil://` entries are rejected without evicting a working config, settings writes are serialized and drained on shutdown with unique temp files and a visible save error, stale exit-probe answers are ignored, and Linux onboarding/update UI describes the local proxy and archive install steps.
- **Desktop Home refresh:** the desktop window keeps polling while hidden in the tray and forces a repaint when shown, so the status card and live counters no longer stay on the last hidden frame after an update's automatic reconnect.
- **TUN Stop & Linux route preservation (`cmd/veil-core`, `core/tun`, `core/client`)**: Stop interrupts pending TUN reads before joining workers (Linux non-blocking poller/deadline and Windows event), so an idle tunnel stops without hanging; Linux `SetAddr` stages a `/32` while changing the address, preserves capture routes when re-adopting the same address and rolls back on failure; the mobile Linux build now uses the non-Android `NewFD` stub.
- **FEC single delivery & receive fast path (`core/fec`, `docs/protocol.md`)**: the receiver remembers the last 1024 completed block IDs per session direction to suppress late repairs and duplicate delivery across paths; it skips Reed-Solomon decoding when all data shards are present, reconstructs only missing data, and reuses a bounded small `(k, r)` decoder. Wire format is unchanged.
- **TCP frame limits & shutdown (`core/transport/tcp.go`)**: stream frames are capped at 65535 bytes so a 65536-byte payload can no longer wrap the two-byte length to zero; a failed write retires the stream instead of letting the next frame complete a partial one; `Close` interrupts a blocked peer write without waiting for the frame mutex, and concurrent client sends are serialized and reject use after close.
- **WebSocket final batch drain (`core/transport/wsclient.go`)**: when a queued packed message and connection shutdown are ready together, `Recv` splits the final message into individual frames in both select branches instead of returning the packed container as one frame; wire format and batch negotiation are unchanged.
- **Bounded bulk pacing admission (PR #10, `core/pacing`, `core/server`, `core/client`, `core/fec`)**: pacing now admits bulk IP traffic with real token-bucket credit only. A complete IP/FEC batch is refused before sealing when credit cannot be acquired within 10 ms; packets whose service time exceeds 10 ms use immediate admission only. Refused reservations create no debt, burst sizing derives from the configured rate and a full encoded MTU batch (at least 32 KiB, capped at 256 KiB), and an unchanged rate policy no longer replenishes the bucket on reload. `PacingDrops` counters are exposed in client and server statistics. Wire format is unchanged.
- **Server peer sender isolation (`core/server/outbox.go`, `core/server/server.go`)**: direct-TCP and paced peers send through per-peer bounded queues with separate data and priority control lanes (512 KiB per peer, 32 MiB global budget, idle workers retired), so one slow or stalled TCP peer or paced admission wait cannot block the shared TUN read loop or the TCP listener. Paced WSS control frames keep `TypeBatch`/`EnableBatch` ordering. Drops are counted in `QueueDrops`. Wire format is unchanged.
- **WebSocket queue latency under loss (issue #9, `core/transport`)**: small frames up to 512 B (probes, ACKs and other latency-sensitive datagrams) use a priority lane ahead of bulk frames; the bulk, control and small queue sizes stay below the 2048-counter replay window so priority bypass cannot trip replay protection. Linux WebSocket sockets set `TCP_NOTSENT_LOWAT` to 4 KiB, and coalescing adapts between 8 and 48 KiB. In lab runs app p95 latency dropped from 654–1411 ms to 240–325 ms and p99 from ~2 s to 279–380 ms, probe loss from 27–28% to 0, with comparable goodput. Wire format and batch negotiation are unchanged.
- **Client direct-TCP send isolation (`core/transport/tcp.go`)**: `TCPConn` now uses bounded non-blocking data and priority control queues (1536 + 128 entries, both below the 2048 replay window) with a single writer goroutine. `Send` and `SendPriority` no longer block the shared TUN/proxy loop, control frames safely overtake bulk frames, overflow is bounded and counted in `Dropped()`, a write failure closes the socket and surfaces through `Recv`, and `Close` wakes the writer and waits for it to exit. Wire framing is unchanged.
- **VK Teams TURN guest budget & refresh (`core/vk`, `core/linkcfg`, `core/transport`)**: only guest registrations accepted by VK (guest `token`/`sn` returned) now count against the 20-per-10-minute budget; local dial failures, timeouts and cancellation before acceptance no longer burn budget or lock TURN out. TURN auth rejection (STUN 401/403) is exposed as typed `ErrTURNAuth` and is now the only case that drops cached VK Teams credentials and retries once with a fresh guest; unreachable relays/timeouts reuse cached relay credentials and are still ranked as bad relays. Context cancellation cannot mutate budget state. Wire format is unchanged.
- **Elevated relaunch handoff (`ui/windows/runner`)**: "Restart as administrator" now launches the elevated process with `--relaunch`; it waits up to 30 s for the old instance to release `Local\Veil.Client` and take over cleanly instead of broadcasting activation and exiting while the old window closes. An explicit relaunch forces the elevated window visible even when "Start minimized to tray" is enabled; normal second-launch behavior still activates the running window. Added native instance-lock tests and `ui/tool/smoke-relaunch.ps1`.
- **Compatibility**: `veil://` links and the wire protocol are unchanged; `veil-server` stays compatible with prior clients. The performance architecture proposals from issue #2 (goodput-based path scoring, bidirectional multipath egress, fair queues, per-path FEC and PMTU/socket batching) remain follow-up work and are not part of this beta.

## What's new in alpha.20

- **Immediate reconnect & backoff reset on network recovery (`core/client`, `VeilVpnService.kt`, `watchUplink`)**: switching between Wi-Fi and cellular or recovering internet connectivity on the same interface cancels any stalled dial, clears backoff back to `1 s`, and reconnects immediately without tearing down an already-live session on validation events.
- **Multi-domain Cloudflare / WSS failover & automatic client learning (`core/proto`, `core/linkcfg/wss.go`, `veil-server`)**: `veil://` links, `-wss`/`-wss-url`, and `-wss-advert` accept comma-separated WSS URLs with automatic failover and persistent sticky preference (`wss-state.json`) for the last working domain. `veil-server` also advertises its multi-domain WSS list (`CapWSSAdvert` + `0x0D`) exclusively to `alpha.20+` clients right after handshake (`wss-adverts.json`), so existing links adopt all 3 domains without re-issuing subscriptions while `<= alpha.19` clients remain untouched.
- **Cloudflare 403/429 & reconnect-storm hardening (`wsclient.go`, `wsserver.go`, `core/client`)**: recognizes non-101 HTTP upgrade errors (`WSStatusError` with `CF-Ray`), puts challenged/rate-limited domains into exponential cooldown (`2m–10m`, cleared on network change), adds browser-style HTTP/1.1 Upgrade headers, enables 30s client idle WebSocket Ping + priority server Ping, adds ±20–25% reconnect jitter, widens `raceStagger` to `450 ms` and `standbyStreamResetAfter` to `45 s`, and bounds reconnect backoff up to `60 s` / `120 s` (standby).
- **Linux desktop client support (`core/route/*_linux.go`, `core/netbind`, `ui/linux`, `tool/package-linux.sh`)**: Netlink IPv4 split routing, `SO_BINDTODEVICE` physical uplink pinning, Flutter Linux desktop runner, and packaging script.
- **Desktop UI polish & rule-apply fixes (`ui/`, `cmd/veil-core`)**: centered wide dashboard layouts, pending-changes bar with one-click reconnect/apply, optional **Auto-apply changes** toggle, and immediate `Bypass RU` rule application before reconnect.

## What's new in alpha.19

- **Dynamic server TURN advertisement (`TypeTransports` + `turn-adverts.json`)**: `veil-server` now announces whether TURN relay is actually enabled on the server after the handshake, and the client caches these advertisements per server (`turn-adverts.json`) so unconfigured servers stop advertising a broken `turn` path while live TURN servers become usable automatically.
- **Tolerant multi-transport `-only` pinning**: selecting multiple transports in Settings now uses the subset that is actually configured/available on the profile instead of failing startup whenever a server lacks one of the checked paths (e.g., `turn` when no TURN endpoint is configured).
- **Compact link v3 (`h2` / `quic`) decoding & transport hints**: Flutter UI decodes compact `0x03` links including HTTP/2 (`h2`) and QUIC (`quic`) transport paths, and the Transport Picker shows availability hints per profile.
- **Desktop autostart & minimized tray launch**: Windows settings now offer **Start with Windows** (first in the startup group, registered to launch early at sign-in) and **Start minimized to tray** (opens directly into the notification area when the tray icon is enabled).
- **Formatted updater changelog & build-aware update checks**: the update dialog now renders Markdown release notes natively and distinguishes rebuilds of the same version via their embedded build stamp (`buildinfo.Build`).

## What's new in alpha.18

Android fix for metered network reporting on Wi-Fi (Android only; Windows, Entware & Server remain at `alpha.17`).

- **Android unmetered VPN (`VeilVpnService.kt`)**: call `VpnService.Builder.setMetered(false)` on Android 10+ (API 29+) so Android inherits meteredness from the active Wi-Fi/cellular network instead of marking the VPN as metered (fixes Telegram media auto-download and YouTube Music "Waiting for Wi-Fi...").

## What's new in alpha.17

Windows TUN startup fix, `Link default` DPI stealth reset, UAC elevation button, and anonymous whitelist TURN fallbacks (`VK Teams` & `Telemost`).

- **Windows TUN fix (`controller.dart`)**: stopped sending `system_proxy_take: true` in `tun` mode (`system_proxy applies to proxy mode; TUN captures traffic through the routing table`), fixing TUN startup after proxy-takeover consent or toggle edits.
- **DPI stealth level `Link default` chip**: added an explicit `Link default` chip in `Settings -> Protocol` so users can reset overrides (`obfs`, `preamble`, `shape`, `rekey`) back to `veil://` link defaults in one tap.
- **Windows TUN UAC elevation**: added a one-click **Restart as administrator** button in Home error notes and `Settings -> Capture` (`ShellExecuteExW` `runas` relaunch).
- **Whitelist TURN fallbacks (`core/vk/teams.go`, `core/telemost`)**: added anonymous **VK Teams** guest TURN (`vkteams`, automatic fallback whenever existing `veil://` links hit VK `960`/`9005` without a signed-in VK account), **Yandex Telemost** (`core/telemost`), and **VK account sign-in** (`Settings -> VK account`, `veil-core vk`, Keenetic `VK_COOKIES`).

## What's new in alpha.16

Full split routing, smart presets, GeoIP/GeoSite databases, and adaptive self-learning brought to Android with full desktop parity (Windows, Android & Keenetic).

- **Android split-routing TUN (`core/tunrouter`, `core/split`)**: Android now enables `Rule | Global` mode switching, one-tap country bypass presets (`RU` / `BY` / `KZ` with `.ru/.su/.рф` + GeoIP/GeoSite), **Adaptive self-learning** (automatic direct-to-tunnel failover stored per host in `learned-rules.json`), `category-ads-all` GeoSite ad blocking, and per-service `Direct` / `Proxy` / `Block` actions without touching `VpnService.Builder` routes.
- **Android GeoData & Learned Rules bridge (`mobile/veil.go`, `MainActivity.kt`, `MobileCore`)**: exposes `geoDataStatus`, `updateGeoData` (downloads `geoip.dat` & `geosite.dat` directly over the active tunnel when needed, plus deferred background sync after connect), `learnedRules`, and `clearLearnedRules` across `gomobile` and Flutter.
- **Shared routing compiler (`core/split`)**: deduplicated desktop and mobile rule loading, GeoIP/GeoSite expansion, and `ProxyRoute` logic into one shared Go package.
- **Linux ARM server builds**: added prebuilt static `veil-server-<version>-linux-arm64` (`aarch64`) and `veil-server-<version>-linux-armv7` (`armhf`) binaries alongside `linux-amd64` and `win64.exe`.
- **VK account sign-in for `vk-turn` whitelist fallback (`core/vk`)**: VK disabled anonymous calls (`error_code 960/9005`); Veil now supports signing into VK inside Settings (native WebView on Android, Edge/Chrome app popup on Windows), pasting `cookies.txt` / JSON / token (`veil-core vk` / `-vk-cookies` / Keenetic `VK_COOKIES`), and exporting stored cookies for routers without putting account secrets into `veil://` links.
- **Anonymous VK Teams TURN fallback (`core/vk/teams.go`)**: ported guest registration + OK Calls conversation minting from `qWDTT v1.5.0` (`u.myteam.vmailru.net` -> `calls.okcdn.ru`, 2-hour local credential cache and rate-limit guard). Works with `-vk-hash vkteams`, with `-turn-endpoint` links that omit `vkh`, and automatically as a fallback whenever existing `veil://` links hit VK's anonymous-call block (`error_code 960/9005`) without a signed-in VK account.
- **Yandex Telemost TURN whitelist fallback (`core/telemost`)**: added anonymous guest-join (and authenticated `Session_id` room creation) credential resolution via `telemost.yandex.ru` / `cloud-api.yandex.ru` TURN relays through `-telemost` / `Options.Telemost`, alongside `vk-turn`.
- **Windows UAC elevation prompt for TUN mode**: when TUN mode is selected or fails with `Access is denied` without administrator rights, Veil now offers a one-click **Restart as administrator** button in Home error notes and Settings → Capture (`ShellExecuteExW` `runas` relaunch).

## What's new in alpha.15

Upload & multipath stability improvements plus full Keenetic / Entware router packaging (Windows, Android & Keenetic).

- **Stop `SameClassSpread` flapping between `udp` and `wss`**: anchored `SameClassSpread` (`rebuildSpread`) to the active path's delivery class and updated `pickActive` to rebuild the spread plan after `setActive` completes, preventing 2-second `[wss:100]` <-> `[udp:100]` flips on minor RTT jitter.
- **Asymmetric uplink loss scoring (`TypeFeedback`)**: server-reported client-to-server upload loss (`txLossPm`) is now folded into `pathState.score()` (`max(rxLossPm, txLossPm)`), so paths throttled or dropping packets on upload automatically fail over to healthy `wss` instead of trapping TCP uploads on degraded UDP.
- **Probe jitter headroom**: widened `spreadStaleAge` to `1.5 * probeIntervalStandby + 2 * rtt + 500 ms` so ±20% jittered standby probes do not transiently drop healthy backup paths.
- **Keenetic / Entware router package (`veil setup`)**: added interactive `veil` router CLI, preconfigured `veil.conf` + `rules.txt` (preserved via `conffiles`), `BYPASS_GEOIP`/`BYPASS_GEOSITE`/`PROXY_GEOSITE`/`BLOCK_GEOSITE` rulesets, `STEALTH` presets, `TUN_SUBNETS` policy routing, and automated builds for `mipselsf-k3.4`, `aarch64-3.10`, and `armv7sf-k3.2`.

## What's new in alpha.14

Faster uploads, adaptive routing fallback, automatic GeoIP/GeoSite rules, and the reworked `Rules` & protocol settings experience (Windows & Android).

- **Upload throughput**: eliminated cross-class stream/UDP mixing via `SameClassSpread` and 5-tuple flow pinning in `SendIP`; raised netstack rings (`channel.New(4096)` and 4 MiB send window); relaxed client upload FEC gating (`ExplicitFEC`); added per-path queue drop counters (`dropped`) to status and path views.
- **Standby `wss` stability & RTT tracking**: cleared stale `rttNS` / `lossPm` on path reconnect (`runPath`), clamped single delayed TCP-RTO `TypePathAck` outliers to `max(3 * rtt, 500 ms)` in the EMA, and raised `standbyPathDownAfter` to `14 s` (keeping `8 s` active) to prevent false `path down` flaps.
- **Automatic GeoData (`core/geodata`)**: automatically discovers, validates, and fetches `geoip.dat` / `geosite.dat`, with clean rule priority resolution in `buildSplit` (manual domains/services -> GeoSite -> GeoIP -> default route).
- **Adaptive self-learning (`AdaptiveStore`)**: failed/timed-out direct dials are learned into `learned_rules` and transparently routed through the tunnel on retry, with one-click promote or clear controls in the UI.
- **Reworked Routing & Protocol UI**: global `Rule | Global` switch on `Home` and in the `Rules` tab, one-tap country direct bypass (`ru`/`su`/`xn--p1ai` + GeoIP/GeoSite + system proxy), compact service rulesets, ad blocking, protocol tuning (`fec`, `spread_mode`, `obfs`, `shape`, `preamble`, `rekey`), **DPI stealth level** presets (`Light` / `Balanced` / `Maximum`), and path diagnostics toggles.
- **AmneziaWG 3.1-inspired Anti-AI DPI Stealth**: added `ObfsStealth` bimodal ACK-size flattening (`192–320` B floor without exceeding MTU budget), randomized pre-handshake `junk` / `auto` preambles with 2–14 ms IAT jitter, and ±20% probe interval jitter.
- **GitHub Auto-Updater**: built-in release checks against `Veil-Team/veil-releases` on startup and configurable background intervals, with SHA-256 verification and silent self-update on Windows / FileProvider APK install on Android.

## What's new in alpha.13

Transport throughput and stability improvements for `wss` and `udp`, eliminating false `path lossy` and `path down` alerts.

- Preserved MTU `1400` when `udp` wins transport racing (`CapSafePad` decoupled from `CapBatch`), while reliable standby paths (`wss`, `tcp`, `h2`) enable framing batching via `PathBindBatch` and auto-reconnect with backoff on socket failure.
- Coalesced `wss` frames up to 128 frames / 48 KiB within a 4 ms / 200 µs burst window; control frames (`0x07`, `0x09`, `0x06`, handshake responses, and batch markers) use a dedicated priority queue.
- Smoothed loss handling on hybrid paths: skipped redundant FEC on stream paths (`wss`/`tcp`/`h2`) even when `udp` is alive, tuned `ParityForLoss` (`1->2` at 5%) and `lossWeight` (`10`), and stopped counting late packets at replay window boundaries as fresh losses.
- Faster session crypto & proxy hot paths: pooled `ChaCha8` RNGs in `Session.SealOn` (~900 MB/s single-thread), 2048 netstack buffer, and 64 KiB copy pools in `core/proxy`.

## What's new in alpha.12

Throughput & WebSocket batching release (compatible with prior links and clients).

- Bundled multiple tunnel frames into a single WebSocket message (up to 64 frames / 16 KiB), raising loopback throughput by +29–32%. Negotiated cleanly via `CapBatch` / `TypeBatch`.
- Raised tunnel MTU to `1400` (from `1280`) while clamping tail padding via `SafePad` to stay inside the 1472-byte IPv4 UDP budget.
- Skipped redundant FEC parity on reliable TCP-backed transports (`wss`, `h2`, `quic`, `tcp`) unless explicitly requested.
- Increased proxy send ring to `4096` messages and gated loss feedback reporting below 32 packets so single random drops do not lock parity high.

## What's new in alpha.11

In-place upgrades that preserve shortcuts, settings, and active tunnel state across restarts.

- Installer detects existing installs (`0.1.0-alpha.10 -> 0.1.0-alpha.11`), remembers checkbox selections in `%APPDATA%\veil\installer.ini`, and stages into `%TEMP%` if `%LOCALAPPDATA%` permissions reject `.staging`.
- Live tunnel state is recorded in `%APPDATA%\veil\state.json` and checked against the running PID before closing `veil_ui.exe`; if connected, the updated client launches with `--resume` to bring the tunnel right back up.