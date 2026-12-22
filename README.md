# ArgusView Community Plugin Registry

The open, community-driven plugin directory for **ArgusView** — powering both the **in-app Community Plugins browser** and the standalone **GitHub Pages / Cloudflare Pages web directory**.

> **Disclaimer:** Plugins listed in this registry are independent, free, open-source community add-ons. Unofficial connectors are not affiliated with, endorsed by, or supported by ArgusView or any camera manufacturer.

---

## For Users

You don't need GitHub to install plugins:

1. Open **ArgusView** → click **Add a camera** → **Other brands & plugins**.
2. Click **Enable & browse plugins** to see the community catalog right inside the app.
3. Click **Install & Sign In** on any connector — ArgusView verifies its SHA-256 checksum, installs it in an isolated worker process, and opens the native sign-in screen automatically.

*(Or visit the web directory and click **Add to ArgusView** for 1-click install.)*

---

## For Plugin Developers (Submit Your Plugin)

Want your camera connector listed inside ArgusView's Community Plugins browser?

1. **Build your plugin** using the ArgusView Plugin SDK (`manifest.json` + `index.cjs` packed into a `.avplugin` archive).
2. **Publish a GitHub Release** on your plugin's repository with the `.avplugin` file attached, and compute its SHA-256 checksum:
   ```sh
   # Windows PowerShell
   (Get-FileHash .\my-plugin.avplugin -Algorithm SHA256).Hash.ToLower()

   # macOS / Linux
   shasum -a 256 my-plugin.avplugin
   ```
3. **Open a Pull Request** to this repo adding your entry to [`plugins.json`](plugins.json).
   - GitHub Actions automatically runs `node scripts/validate.mjs` to validate your entry, URLs, and checksum format.
   - Once reviewed and merged into `main`, your plugin appears automatically in ArgusView's in-app browser and on the live GitHub Pages site — no ArgusView app update required!

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full submission checklist and guidelines.

---

## Publishing This Repo on GitHub Pages (1-Time Setup)

1. Create a new public GitHub repository (e.g. `argusview-plugins`) and push the contents of this folder to `main`.
2. In your GitHub repo go to **Settings › Pages › Build and deployment › Source** and choose **GitHub Actions**.
3. Push to `main` — `.github/workflows/pages.yml` automatically deploys your live directory to:
   ```text
   https://<your-github-username>.github.io/argusview-plugins/
   ```
4. Point `DEFAULT_COMMUNITY_REGISTRY_URL` in `desktop/src/main/plugins/catalog.ts` at your GitHub Pages (or Cloudflare) URL.
