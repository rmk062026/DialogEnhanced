# Privacy

Dialog Enhanced is an unofficial project independent of Proplan and the service providers. This statement covers the userscript, not Dialog, Firefox, Tampermonkey or GitHub.

- **Scope** — The script checks top-level HTTPS sites matching `dialog.<one-label>.no` locally for compatible Dialog layout and navigation before storage access or UI changes. Automatic language uses the browser language locally. Styling is local. The script does not read credentials, cookies, authentication tokens, form values from Dialog or application records. It does not intercept requests, change backend data or bypass access controls.
- **Storage** — The only grants are `GM_getValue` and `GM_setValue`. One preferences object contains theme, layout, interface language, dimensions, density, accent and switches. All compatible providers use the same design preferences in a single Tampermonkey entry. On first use the script saves a complete default record so the welcome card appears once. No site history or account information is stored. Reset overwrites preferences with defaults for this script entry. For deletion, remove the stored script data in Tampermonkey. Remove exported files separately.
- **Networking** — The script sends no requests and contains no analytics or remote runtime dependencies. When checking or installing release updates, Tampermonkey contacts GitHub and its download infrastructure. These services receive ordinary connection information such as an IP address. Update checks are controlled in Tampermonkey.
- **Files** — Settings export creates a local JSON file. Import reads only a file you select, validates known keys and accepts up to 8 KiB. Existing preferences change only after validation.

## Optional local diagnostics

Open **Diagnostics → Inspect** and hover over a component, or use **Inspect focus** and tab to it. After four seconds the panel returns with one sample. Reopen settings during the delay to cancel. The report covers the targeted element and up to nine ancestors. Closing the panel clears it. Exporting saves a separate local file only on request.

The report contains reviewed tag and class names, a selector assembled from those names, computed colors, position and display types, font metrics, selected color properties, potential surface mismatches and estimated contrast. Unknown classes are omitted. It excludes text, IDs, URLs, input values and arbitrary attributes. Ratios below 4.5 are flagged for review. Gradients, opacity and layered backgrounds can require manual review. Keep exports private.

The development preview uses synthetic data and separate loopback-origin localStorage. Clear that site's storage to remove preview preferences.
