## Plugin Submission / Update

- **Plugin ID:**
- **Plugin Name & Version:**
- **Source Repository URL:**
- **Type:** [ ] New plugin  [ ] Version update  [ ] Metadata fix

### Summary of Changes
<!-- Describe what this plugin supports or what changed in this version -->

### Submission Checklist
- [ ] Ran `node scripts/validate.mjs` locally with zero errors
- [ ] `downloadUrl` points to a public HTTPS release asset (`.avplugin` or `.zip`)
- [ ] `sha256` matches the exact uploaded `.avplugin` file
- [ ] Tested inside ArgusView's isolated plugin worker (`connect`, `listCameras`, live playback)
- [ ] Credentials are stored strictly via ArgusView's `SecretStore` (no plaintext files on disk)
- [ ] `"unofficial": true` is set if not an official vendor partnership
