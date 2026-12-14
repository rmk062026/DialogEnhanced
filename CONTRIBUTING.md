# Contributing and releasing

Use **Issues → New issue** for a bug or feature request in Norwegian or English. Include only synthetic data. Follow [SECURITY.md](SECURITY.md) for private reports.

## Local development

Use Node.js 24, npm and Git. Build with Node alone. Tests use a separate Playwright Firefox binary and temporary profiles.

```sh
npm ci --ignore-scripts
npx playwright install firefox
npm run check:files
npm test
npm run preview
```

Open [the preview](http://127.0.0.1:8080/preview/). Press Ctrl+C to stop. The loopback server exposes only the preview and its source modules. The preview uses localStorage. Browser tests fulfill page requests with synthetic fixtures and stub Tampermonkey storage. They never require sign-in.

- Edit `src/preferences.js` for defaults and validation. Preserve the preferences key and migrate older objects before changing field names or types.
- `src/main.js` mounts the settings host and theme. `src/panel.js` manages the closed shadow root. Diagnostics use explicit allowlists in `src/diagnostics.js`.
- `src/theme.js` assembles the CSS modules in `styles/`. Verify selectors against public markup or sanitized examples. Preserve status colors and focus indicators.
- `build.js` combines named imports and source modules in dependency order. Settings translations live in `src/locale.js`. Keep imports on single lines and top-level names unique. For new files update the build, preview, preview server and distribution inventory as applicable.
- `npm run build` writes one ignored file at `dist/dialog-enhanced.user.js`. Local builds omit update links. Never distribute the development build as a release.

## Extending coverage

Review [COVERAGE.md](COVERAGE.md) before changing detection. Keep the anchored regex in `src/platform.js` shared between metadata and runtime. Test positive and negative shell fixtures before broadening recognition. Keep provider branding separate. The development preview bypasses the platform gate locally and is never bundled.

The palette, layout values, status colors and interaction tokens live in `src/tokens.js`. In component CSS, place dark palette rules first, optional geometry below `/* layout */` and desktop-only geometry below `/* desktop */`. Keep these section markers intact. Prefix optional border and shadow declarations in geometry sections with `/* paint */` so Original theme can omit them. Set explicit foreground and background pairs for new surfaces and test late-injected styles in synthetic fixtures.

## Before the first public push

1. Keep the [MIT license](LICENSE) in source distributions and standalone builds. Check that contributions are original or compatible with the license.
2. Check your Git author name and email before committing. Use a GitHub no-reply address if preferred. Review `git status --short --ignored`, `git diff --cached`, and all commits including author metadata. Run `npm run check:files` before pushing. Its path allowlist cannot detect sensitive content inside permitted files. Never force-add ignored files or upload a ZIP of the workspace.
3. Keep private feedback, exports, local browser data and upstream application bundles outside Git. Use only synthetic fixtures. Never publish provider assets.
4. When publication is authorized, enable private vulnerability reporting and Issues on GitHub, protect the default branch and restrict creation, movement and deletion of `v*` tags to trusted maintainers. Require review for workflow changes. The publishing job needs permission to write release assets.

## Publishing a stable version

Only perform the following steps when publication is intended. Branch pushes and pull requests run CI without creating a release.

1. Use a stable numeric version higher than the last release. For a new version run `npm version patch --no-git-tag-version` or select minor or major. Update CHANGELOG.md with the version and date.
2. Run the tests and distribution check. Review and merge the version, lockfile, source and changelog. Wait for CI to pass on the exact commit.
3. From that clean, reviewed commit, create and push one annotated tag. The tag push triggers publication.

```sh
version=$(node -p "require('./package.json').version")
git show-ref --verify --quiet "refs/tags/v$version" || git tag -a "v$version" -m "Dialog Enhanced $version"
test "$(git rev-parse "v$version^{commit}")" = "$(git rev-parse HEAD)" || exit 1
git push origin "v$version"
```

4. Check the **Tagged release** workflow. It derives the repository from GitHub, rejects mismatched tags and tests the generated bundle before passing only the userscript to the write-enabled job. The job checks version ordering and publishes the existing tag as latest. GitHub also supplies source archives of the committed tree.
5. Verify the asset, its version and both update URLs. Install it in a disposable Firefox profile with Tampermonkey. On the next release, verify update detection and persistence of a custom preference. Never replace an existing release to repair a bad build. Publish a higher patch version.

The stable endpoint for both directives is `https://github.com/OWNER/REPOSITORY/releases/latest/download/dialog-enhanced.user.js`. The manager reads the version from the same standalone file it downloads. Keep the repository path, filename, script name, namespace and storage key stable. A change of release host may require a manual update. Keep unrelated releases out of this repository.

For a local rehearsal, set `RELEASE_REPOSITORY` to the intended GitHub owner/repository and `RELEASE_TAG` to the matching v-prefixed version for one invocation of `npm test`. This only builds and tests. Run `npm run build` afterward without these variables to restore a development file.
