# Veil — Android (beta)

[Русская версия](alpha-android.ru.md)

Tester guide for Android 8.0+ (`arm64` / `x86_64`).

## Installation

1. If you previously installed **alpha.2 or earlier**, uninstall it first (signing changed in `alpha.3`). Builds from **alpha.3 onward** upgrade directly in place.
2. Download `veil-0.1.0-beta.4-android.apk` and open it on your device.
3. Grant "Install unknown apps" permission when prompted by Android (Play Protect may warn that the app is not from Play Store — tap **Install anyway**).
4. Open Veil, paste your `veil://…` link (or scan QR from desktop), and tap **Continue**.

## First Connection

1. Tap **Connect**.
2. Approve the Android system **VPN connection request**.
3. Grant **Notification permission** (Android 13+) so the foreground VPN service stays alive reliably and shows the persistent **Stop** button.
4. `Home` shows `Connected`, active transport (`udp`, `wss`, etc.), exit region, and live upload/download counters.

## Multi-Device Support & QR Transfer

One `veil://…` link supports up to 8 simultaneous devices (`alpha.6+`). On desktop, open **Servers -> `⋮` -> Show QR**, then scan via **Servers -> Add server -> Scan a QR code** on Android.

## Auto-Updates, Routing & DPI Stealth

- **Auto-updates**: Veil checks `Veil-Team/veil-releases` automatically (configured under **Settings -> Updates**), verifies SHA-256 checksums against `SHA256SUMS`, and launches Android's system package installer (`Install unknown apps` prompted on first self-update).
- **Routing & Rules**: full parity with desktop — switch between **Rule | Global** mode, enable one-tap **Bypass country direct** (`RU` / `BY` / `KZ` via GeoIP/GeoSite), turn on **Adaptive self-learning**, toggle **Block ads**, update `geoip.dat` / `geosite.dat` over the tunnel, and pick **Direct**, **Proxy**, or **Block** per service.
- **Anti-DPI Stealth Level (`Settings -> Protocol`)**: pick **Light**, **Balanced**, or **Maximum** presets (`obfs=stealth`, randomized `auto`/`junk` preambles, cover shaping, and multipath spread control).
- **Whitelist TURN Fallback (`Settings -> VK account`, VK Teams & Telemost)**: when an existing link hits VK's anonymous-call block (`960/9005`) without a signed-in VK account, Veil automatically falls back to anonymous **VK Teams** guest TURN (`vkteams`). You can still sign into VK under **Settings -> VK account** (in-app WebView or cookies/token import, exportable to routers) or use open **Yandex Telemost** links (`telemost.yandex.ru/j/...` in `vkh`).

## Subscriptions & Service Metadata

Server cards show the service description, device usage and traffic quota when the server reports them; an exhausted quota ends the connection with the reason. Use the card menu -> **Edit URL** to replace a subscription URL without deleting the profile; the selected server is kept by endpoint even if the provider rewrites link strings.

## Controls & Background Behavior

- **Ongoing notification** ("Veil is on") displays live status, speed/transport/uptime toggles (**Settings -> Notification**), and a **Stop** action.
- **Quick Settings Tile**: add `Veil` to Android Quick Settings to toggle the VPN from the shade.
- **Network handoff** (Wi-Fi <-> LTE/5G) automatically reconnects/migrates paths.
- Closing the app UI leaves the VPN service running; stop it from `Home`, the notification, or the Quick Settings tile.

## Always-on VPN

Open **Settings -> Always-on VPN** to view Android's system status (`not set`, `on · not locked`, `on · locked`) and jump straight to system VPN settings. Enabling **Block connections without VPN** (`on · locked`) prevents any traffic leak between reconnects.

## Per-App Bypass

Go to **Settings -> Per-app -> Choose apps** to exclude banking, government, or local apps from the tunnel. Applying changes while connected reconnects once (~1–2 seconds).

## Site Blocking & Private DNS

Configure blocked domains/prefixes under **Rules**. On Android TUN mode, domain rules rely on DNS traffic inside the tunnel; if system **Private DNS** (DoT) or browser Secure DNS (DoH) is active, switch Private DNS to `Automatic` so domain blocking can inspect hostnames.

## Battery Optimization

Aggressive OEM battery managers (Xiaomi/MIUI/HyperOS, Huawei, Samsung) can kill background VPN services. If the tunnel drops when the screen locks, set Veil battery usage to **Unrestricted**.

## Troubleshooting

1. Check the status error on `Home`.
2. Tap `?` in the top bar for the core version (`core <version>`).
3. Share the version, error text, and the tail of the `Log` panel (never share your `veil://` link).
