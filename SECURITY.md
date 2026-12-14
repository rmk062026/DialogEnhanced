# Security policy

The latest stable GitHub release is the supported version. Until the first release, reports about the current source are welcome. This project is independent of Proplan and the service providers.

## Reporting privately

Use **Security → Report a vulnerability** in this repository. If private reporting is unavailable, open a public issue asking only for a private reporting channel. Do not include details of the vulnerability publicly. For issues in Dialog itself, contact your service provider through its official support channels.

Include the userscript version, Firefox and Tampermonkey versions, expected behavior, impact and a minimal reproduction with synthetic data. Never send account details, credentials, tokens, screenshots of authenticated pages, network captures or raw exports. Do not test against other people's accounts or live service data.

Maintainers should confirm the issue in the local preview, coordinate a fix privately, add a regression test and publish a patched version through a new stable tag. If you suspect a compromised release, disable the script and reload Dialog until the release is verified.

## Trust boundaries

Install only the userscript asset from the intended project's GitHub Releases page. Check the anchored HTTPS include for one label under `dialog.*.no` and two storage grants before accepting an update. No runtime downloads, cross-origin grants or API interception are required. Structural detection cannot authenticate a provider. Verify the site independently before signing in. Treat changes to workflows, script identity and release URLs as security-sensitive.
