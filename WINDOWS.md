# Veil — Windows (beta)

[Русская версия](alpha-windows.ru.md)

Tester guide for Windows 10/11 x64.

## Installation

1. Download `veil-0.1.0-beta.3-setup.exe` and run it. It installs per-user (no administrator privileges required): binaries live in `%LOCALAPPDATA%\Veil`, profiles and settings live in `%APPDATA%\veil`. Installing over a previous build keeps all servers and settings intact.
2. Choose Start menu / desktop shortcut options and auto-launch on close.
3. Windows SmartScreen may show "Windows protected your PC" on unsigned alpha builds — click **More info -> Run anyway**.
4. Launch Veil and paste your `veil://…` link (or subscription URL) into the setup flow, then click **Continue**.

Portable alternative: extract `veil-0.1.0-beta.3-win64.zip` into its own folder (for example `C:\Veil`) and run `veil_ui.exe`. Keep `veil-core.exe` and `wintun.dll` next to it.

Uninstall via **Start -> Uninstall Veil** (or Windows **Settings -> Apps**). The uninstaller gracefully shuts down a tray-hidden client, restores any system proxy setting, and optionally removes `%APPDATA%\veil` if "Also delete my profiles, settings and logs" is checked.

## First Connection

The onboarding flow has three steps:
1. **Key / Subscription** — paste your `veil://…` link or subscription URL.
2. **Capture mode** — leave **System proxy** selected with "Point the Windows proxy at Veil" enabled for non-admin operation (or choose **TUN** when running elevated).
3. **Confirm** — click **Connect now**.

From there, `Home` gives one **Connect / Disconnect** button, current server and exit region (`Amsterdam · NL`), transport status, speed counters, and the core log panel.

## Multi-Device Support

One `veil://…` link can be used simultaneously across multiple devices (up to 8 per user link). Each device remembers its assigned tunnel IP across reconnects and network changes. (Alpha builds older than `alpha.6` only support single-device assignment.)

## Updates & Stealth Settings

- **Auto-updates**: Veil checks `Veil-Team/veil-releases` on startup and periodically (configured under **Settings -> Updates**). When a newer release is available, Veil offers **Download & install** (verifies SHA-256 and runs a silent in-place upgrade that preserves your active tunnel), **Later**, or **Skip version**.
- **Routing (`Rules` tab & `Home`)**: switch between **Rule** and **Global** routing, toggle one-tap country direct bypass (e.g. `.ru` + GeoIP/GeoSite), inspect **Self-learned routes** (`AdaptiveStore` promotes failing direct sites to tunnel automatically), and toggle built-in ad blocking.
- **Anti-DPI Stealth Level (`Settings -> Protocol`)**: pick **Light (speed)**, **Balanced**, or **Maximum** (or tune `obfs=stealth`, `preamble=auto|junk`, `shape=browse|call`, `spread_mode=auto`, and `fec` individually).
- **Whitelist TURN Fallback (`Settings -> VK account`, VK Teams & Telemost)**: if anonymous VK calls are blocked (`error_code 960/9005`) and no VK account is signed in, Veil automatically falls back to anonymous **VK Teams** guest TURN (`vkteams`) without needing an account or call URL. You can also sign in under **Settings -> VK account** (or use open **Yandex Telemost** links `telemost.yandex.ru/j/...` in `vkh` / `-telemost`).

## Transferring Keys to Phone via QR

Open **Servers -> card menu (`⋮`) -> Show QR** and scan it with Veil on Android (**Servers -> Add server -> Scan a QR code**). Treat QR screenshots like private keys — the code contains your full `veil://…` credentials.

## Subscriptions & Server Selection

Paste an `https://…` subscription URL via **Servers -> Add subscription**. Click **Choose a server** on the subscription card to pick any server from the list; switching while connected cleanly reconnects once and resets counters.

## Service Metadata & Editing a Subscription

Server cards show the service description, device usage (`3/8 devices`) and traffic quota when the server reports them; a low quota gets a warning, and an exhausted quota stops at the error instead of retrying silently. Use **Servers -> card menu -> Edit URL** (or **Edit link**) to replace the source of an existing profile without deleting it; your chosen server inside a subscription is kept when the provider rewrites its link strings.

## Coexisting with Other Proxies (Karing / v2rayN)

If another tool already owns the Windows system proxy, Veil refuses to silently overwrite it and shows a prompt on `Home`:
- **Replace it with Veil** — takes over WinINET temporarily and restores the prior setting when disconnected or quit.
- **Use TUN instead** — routes all IPv4 UDP+TCP traffic at L3 (needs administrator rights; if running un-elevated, click **Restart as administrator** in `Settings -> Capture` or inside the `Access is denied` error card on `Home` to relaunch via UAC).

## Kill Switch

Available in **Settings -> Capture -> Block traffic when the tunnel drops** (`TUN` mode only, off by default). While connected, Windows Firewall allows outbound traffic only through `veil-core.exe`, the TUN adapter, and LAN/router DNS, restoring prior firewall policy on exit.

## Tray & Window Closing

Closing the window hides Veil to the notification area without dropping the tunnel (`Quit Veil` in the tray menu tears down routes/proxy cleanly before exiting). Adjust this under **Settings -> Window**.

## Troubleshooting

1. Check the error banner on `Home` (`handshake timeout`, proxy conflict, offline).
2. Open `?` in the top bar for `core <version>` diagnostics.
3. Share your core version, error text, and the last lines from the `Log` panel (never share your `veil://` link).
