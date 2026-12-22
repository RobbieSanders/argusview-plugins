# How to Build an ArgusView Camera Plugin

ArgusView plugins are small, self-contained Node.js modules that connect a camera brand or service (e.g., Ring, UniFi Protect, Google Nest, Wyze, Eufy, or a custom NVR) into ArgusView's mixed multi-camera dashboard, local AI engine, TimeShift DVR, and alert popups.

**Plugins never write any UI code.** You return simple JSON field descriptions for login, and ArgusView renders the native login, 2FA, camera tiles, and settings screens automatically.

---

## 1. Quick Start (5 Minutes)

1. Clone this repository and copy `sdk/starter-template/` into your own project folder:
   ```sh
   git clone https://github.com/RobbieSanders/argusview-plugins.git
   cp -r argusview-plugins/sdk/starter-template my-camera-plugin
   cd my-camera-plugin
   ```
2. Check the TypeScript interface definitions in [`sdk/index.d.ts`](sdk/index.d.ts) for every supported method and field.
3. Edit `manifest.json` and `index.cjs` (or bundle TypeScript with `esbuild` into `index.cjs` so your plugin has zero runtime `node_modules` dependencies).

---

## 2. Package Structure

A minimal plugin folder only needs two files:

```text
my-camera-plugin/
├── manifest.json
└── index.cjs
```

### `manifest.json`

```json
{
  "id": "my-brand",
  "name": "My Brand",
  "version": "1.0.0",
  "apiVersion": 1,
  "entry": "index.cjs",
  "description": "Connect My Brand cameras to ArgusView.",
  "author": "@your-github-handle",
  "homepage": "https://github.com/your-handle/argusview-my-brand",
  "capabilities": ["rtsp"]
}
```

- `id`: lowercase letters, numbers, and hyphens (`2–41` chars). Cannot be `rtsp`, `onvif`, or `bridge`.
- `capabilities`: any combination of `"rtsp"`, `"hls"`, `"webrtc"`, `"mjpeg"`, `"history"`, `"pushEvents"`.

---

## 3. Core Methods (`index.cjs`)

Export an object (or async factory function) implementing `ArgusPlugin` (see [`sdk/index.d.ts`](sdk/index.d.ts)):

| Method | Required? | What it does |
| --- | --- | --- |
| `setupSchema()` | Optional | Returns declarative form fields (`email`, `password`, `text`, `url`, `number`) rendered natively by ArgusView. |
| `connect(instanceId, config, secrets)` | **Required** | Signs in and saves renewable tokens into `secrets` (`SecretStore`). Return `{ status: 'connected' }`, `{ status: 'mfa_required', prompt }`, or `{ status: 'error', message }`. |
| `verify(instanceId, code, secrets)` | Optional | Completes 2FA / SMS / email verification when `connect()` returned `mfa_required`. |
| `listCameras(instanceId, secrets, label)` | **Required** | Returns an array of `ProviderCamera` objects with stream URLs (`rtsp`, `hls`, `webrtc`, or `mjpeg`) and `capabilities`. |
| `offerWebRtc(instanceId, cameraKey, sdpOffer, secrets)` | Optional | Handles WebRTC SDP offer → SDP answer exchange for cloud WebRTC cameras (Ring, Nest, etc.). |
| `fetchSnapshot(instanceId, cameraKey, secrets)` | Optional | Returns a `data:image/jpeg;base64,...` still frame for sleeping battery cameras. |
| `disconnect(instanceId)` | Optional | Cleans up any active sockets/timers when removed. |

### Battery / Cloud Cameras vs. 24/7 Local Cameras

Set `capabilities` accurately on each camera returned by `listCameras()`:
- **Hardwired local RTSP cameras:**
  `{ continuousStream: true, localAiSupported: true, dvrSupported: true, audio: true }`
- **Battery / rate-limited cloud cameras (e.g., Ring battery cams):**
  `{ continuousStream: false, localAiSupported: false, dvrSupported: false, audio: true }`
  → ArgusView automatically switches those tiles to **Snapshot + Click-to-Live + Auto-Sleep** mode so you don't drain batteries!

### Security Rules (Required for Registry Approval)
1. **Never write credentials to disk.** Always store tokens/passwords exclusively via the `secrets` (`SecretStore`) object passed to your methods — ArgusView encrypts them using Windows DPAPI.
2. **Keep dependencies bundled.** Bundle your plugin into a single `index.cjs` (e.g. via `esbuild`) so users don't need Node.js or `npm install` on their PC.
3. **Never ship obfuscated/minified-only closed binaries.** Source code should be publicly inspectable in your `repoUrl`.

---

## 4. Test Locally

1. **Automated SDK harness check:**
   ```sh
   node ../argusview-plugins/sdk/harness.mjs .
   ```
2. **Live test inside ArgusView:**
   - Open **ArgusView** → **Add a camera** → **Other brands & plugins** → expand **Install manually** → click **Import folder** and select your plugin folder.
   - Sign in and verify live streaming, audio, and error handling.

---

## 5. Pack as `.avplugin` & Submit to the Registry

1. Pack your plugin folder into a `.avplugin` archive and print its SHA-256 checksum:
   ```sh
   node ../argusview-plugins/sdk/pack-plugin.mjs ./my-camera-plugin
   ```
2. Create a **GitHub Release** on your plugin's repository and upload `my-brand.avplugin`.
3. Open a **Pull Request** on [RobbieSanders/argusview-plugins](https://github.com/RobbieSanders/argusview-plugins) adding your entry (with the exact `sha256` and `https://` release URL) to `plugins.json`. See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the checklist.

Once merged, every ArgusView user sees your plugin automatically inside the app's **Community plugins** browser!
