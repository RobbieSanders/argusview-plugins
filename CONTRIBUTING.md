# Submitting a Community Plugin

Thanks for building a connector for ArgusView! This registry follows the same open PR workflow used by Obsidian and Raycast.

## Requirements

Before opening a Pull Request to add or update a plugin in `plugins.json`:

1. **Valid ArgusView Plugin Package (`.avplugin` or `.zip`):**
   - Contains a valid `manifest.json` (`apiVersion: 1`, `id`, `name`, `version`, `entry`, `capabilities`).
   - Runs cleanly inside ArgusView's isolated worker process (`utilityProcess`) with zero native UI rendering.
   - Never writes credentials to disk — uses only the scoped `SecretStore` provided by ArgusView.
2. **Public HTTPS Release Asset:**
   - Host your `.avplugin` file on a public `https://` URL (GitHub Releases recommended).
   - Never use `http://`, URL shorteners, or private/LAN addresses.
3. **SHA-256 Checksum Required:**
   - Include the exact 64-character lowercase hex `sha256` of your `.avplugin` file. ArgusView verifies this checksum before installing to protect users against silent file tampering.
4. **Honest Branding & Licensing:**
   - Set `"unofficial": true` for any connector that is not officially partnered with the hardware vendor.
   - Include open-source license notices for any third-party libraries bundled in your plugin.

## Entry Format (`plugins.json`)

Add your object to the `"plugins"` array:

```json
{
  "id": "my-brand",
  "name": "My Brand Connector",
  "brand": "My Brand",
  "version": "1.0.0",
  "author": "@your-github-handle",
  "summary": "Short 1-2 sentence description of what cameras and features this connector supports.",
  "tags": ["Local LAN", "Live HD/SD"],
  "downloadUrl": "https://github.com/your-handle/argusview-my-brand/releases/download/v1.0.0/my-brand.avplugin",
  "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  "repoUrl": "https://github.com/your-handle/argusview-my-brand",
  "unofficial": true
}
```

## Validate Locally Before Opening a PR

```sh
node scripts/validate.mjs
```

## Updating an Existing Plugin

To ship a new version (e.g. `1.0.1`), open a PR updating `version`, `downloadUrl`, and `sha256` for your plugin entry. Users with an older version installed will automatically see an **Update** button inside ArgusView.
