# Dialog Enhanced

**Norsk** · [English](#english) · [Changelog](CHANGELOG.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md)

En uoffisiell tilpasning av [Proplan Tiltak Dialog](https://www.proplan.no/losninger/tiltak/proplan-tiltak/proplan-tiltak-dialog/) for Firefox med Tampermonkey. Prosjektet er uavhengig av Proplan, Jobloop og Blå Kors.

## Norsk

Dialog Enhanced gir deg mørk visning, automatisk temavalg, egen aksentfarge, justerbar tekststørrelse og to nivåer for avstand mellom elementer. Du kan styre utseendet på navigasjon, kalender, kort og skjemaer hver for seg.

### Installasjon og oppdatering

1. Installer [Tampermonkey for Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/).
2. Åpne **Releases** på GitHub-siden til dette prosjektet. Velg den nyeste stabile utgaven.
3. Klikk på **dialog-enhanced.user.js** under **Assets**. Sjekk at skriptet bruker et forankret regulært uttrykk for `https://dialog.*.no/*`, og bekreft installasjonen i Tampermonkey.
4. Last Dialog på nytt. Åpne innstillingene med knappen nederst til høyre.

Har du installert skriptet manuelt tidligere? Eksporter innstillingene først. Installer utgivelsen som en oppdatering av samme skript. Hvis du får to oppføringer, deaktiver den gamle og importer innstillingene i den nye før du fjerner den gamle.

Tampermonkey kan hente nye stabile utgaver fra GitHub når automatiske oppdateringer er aktivert. Innstillingene beholdes ved oppdatering av samme oppføring. Velg **Opprinnelig** for både tema og oppsett for original visning, eller slå av **Aktiver tilpasninger** for å fjerne stilendringene. Deaktiver skriptet i Tampermonkey og last siden på nytt for å skjule knappen også.

### Kompatibilitet og oppsett i 0.3.2

Skriptet støtter kompatible installasjoner på `https://dialog.*.no/*`, der stjernen står for ett domenenavn uten punktum. Skriptet sjekker strukturen i Dialog før det leser innstillinger eller viser knappen. Utseendeinnstillinger deles mellom leverandører i samme skriptoppføring. Se [kompatibilitetsoversikten](COVERAGE.md).

Ved første bruk beholder Dialog sitt opprinnelige utseende. Velkomstkortet kan lukkes eller ignoreres. Du kan også velge mørkt tema, moderne skrivebord eller manuell tilpasning. Språket følger nettleseren (norsk bokmål eller engelsk). Tilbakestilling gjenoppretter originalvisningen uten å vise kortet på nytt. Tidligere lagrede valg beholdes. Eldre installasjoner uten lagrede innstillinger behandles som nye.

Ved lokal oppgradering kan du erstatte innholdet i den eksisterende skriptoppføringen med `dist/dialog-enhanced.user.js`. Lagre endringen og last siden på nytt.

Åpne **General → Language → Norsk bokmål** for norske innstillinger. Velg tema og oppsett hver for seg under **Generelt**. Skriptet endrer ikke språket i Dialog.

- **Opprinnelig** beholder plasseringen av elementene i Dialog.
- **Forbedret** beholder bunnmenyen. Brukere som oppgraderer fra 0.2 beholder dette oppsettet og de lagrede valgene sine.
- **Moderne skrivebord** bruker de eksisterende lenkene i et sidefelt fra 1080 × 520 piksler. På mindre skjermer vises bunnmenyen. Bruk knappen øverst til venstre for å veksle mellom ikoner og tekst.

Under **Oppsett** kan du justere bredden på sidefeltet og innholdet, kortstørrelse og tetthet. **Utseende** styrer blant annet avrunding og animasjoner. Under **Komponenter** kan du skjule dekorative illustrasjoner. Sikkerhetskopiering og tilbakestilling ligger under **Avansert**.

### Personvern og tilbakemeldinger

Skriptet lagrer bare innstillinger og sender ingen data fra Dialog. Lokal diagnostikk er valgfritt. Unngå å dele personopplysninger, skjermbilder fra Dialog eller diagnostikkfiler i offentlige saker.

Bruk **Issues → New issue** for å melde feil eller foreslå funksjoner. Beskriv problemet med oppdiktede eksempler. Følg [sikkerhetsrutinen](SECURITY.md) ved sikkerhetsproblemer.

Den opprinnelige kildekoden til Dialog Enhanced er tilgjengelig under [MIT-lisensen](LICENSE). Lisensen omfatter ikke leverandørenes kode, varemerker eller grafikk.

## English

Dialog Enhanced is an unofficial Firefox userscript for [Proplan Tiltak Dialog](https://www.proplan.no/losninger/tiltak/proplan-tiltak/proplan-tiltak-dialog/). **It is independent of Proplan, Jobloop, Blå Kors and other service providers. None of them sponsors or endorses this project.**

Choose a dark theme or follow your system, adjust accent color, text size and spacing, and customize navigation, calendars, cards and forms. Motion respects your reduced-motion preference.

### Install and update

1. Install [Tampermonkey for Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/).
2. On this project's GitHub page, open **Releases** and select the latest stable release.
3. Under **Assets**, select **dialog-enhanced.user.js**. Confirm the script uses an anchored `@include` regex for `https://dialog.*.no/*` and approve installation in Tampermonkey.
4. Reload Dialog and open the sliders button near the lower right.

If Firefox saves the file, use Tampermonkey's file import option. For an older manual installation, export your settings first and update the existing script entry. If a second entry appears, disable the older one and import your backup into the new entry before removing the old one.

Release builds support Tampermonkey's automatic updates from GitHub. Check your manager's update settings if needed. Updates to the same entry retain your preferences. Select **Original** for both theme and layout to use Dialog's appearance or turn off **Enable enhancements** to remove page styling. Disable the script and reload to remove the launcher too.

### Compatibility in 0.3.2

| Provider | Public evidence | Activation |
| --- | --- | --- |
| [Jobloop](https://dialog.jobloop.no/) | Reviewed public shell and static build | Requires compatible structure |
| [Blå Kors](https://dialog.blakors.no/) | Matching public shell, identical main JavaScript and stylesheet | Requires compatible structure |
| [Joblearn](https://www.joblearn.no/wp-content/uploads/2024/02/Dialog_brukermanual-for-deltakere.pdf) | Participant guide only | No verified installation URL |
| Other matching hosts | Synthetic tests only | Requires compatible structure |

The anchored [Tampermonkey include](https://www.tampermonkey.net/documentation.php?locale=en&q=include) accepts one DNS label between `dialog.` and `.no` over HTTPS. No provider registration is required. The script checks the top-level origin and Dialog shell before reading preferences or adding UI. Changed filenames alone do not block activation. Jobloop users reported success with 0.3.1. Signed-in 0.3.2 behavior awaits manual verification. See the [compatibility matrix](COVERAGE.md).

Update the existing Tampermonkey entry with `dist/dialog-enhanced.user.js` for local testing. The historical namespace and preferences key remain unchanged. All compatible providers use the same design preferences on the next load. No application records or diagnostics are exchanged.

### First use

Dialog keeps its own colors, typography, navigation, spacing, cards, corners and illustrations. Only the settings button and a nonblocking welcome card appear. Keep the original appearance, choose dark mode or Modern Desktop independently, or open settings to customize. Close the card with × or Escape while focused. Ignoring it also keeps the defaults. Automatic language uses Bokmål for Norwegian browser languages and English otherwise.

The first compatible visit stores the defaults once. Existing saved settings skip the welcome card. Older installations that never saved preferences and installations with cleared storage look new. Reset restores the native appearance without repeating onboarding. If storage is unavailable, changes may be lost on reload.

Original theme leaves application colors alone in every layout. Accent and dimension values are presets for use with enhancements. Original layout keeps size and spacing controls dormant. Component treatments and extra motion start off. Enable **Components → Dashboard and shortcuts** for desktop shortcut sizing. Diagnostics run only on request.

### Layouts

In **General**, choose your language, theme and layout independently. Only the settings interface is translated. Upgrades from 0.2 retain saved options and use Enhanced until you opt in to Modern Desktop.

| Layout | Behavior |
| --- | --- |
| Original | Keeps Dialog's geometry. Dark mode covers navigation, cards and goal progress. |
| Enhanced | Keeps the bottom navigation and supports spacing adjustments. Light mode stays close to the site's styling. |
| Modern Desktop | Reuses the original links in a left sidebar at 1080 × 520 CSS pixels or larger. Smaller windows and short viewports keep the bottom bar. Both light and dark palettes support the desktop styling. |

Use the upper-left button or focus it and press Enter or Space to switch between expanded navigation and icons. Captions remain accessible. If the expected footer is missing, the sidebar and its toggle stay hidden.

- **Appearance** controls accent, font size, rounding, typography and motion.
- **Layout** adjusts density, shortcut size, sidebar width (200–320 px) and maximum content width (920–1760 px). Desktop-only controls become available in Modern Desktop.
- **Components** controls optional layout treatments for goals, secondary pages, menus, messages, documents and logbook. Turning off a treatment retains the active theme colors. Illustration hiding is restricted to labeled shortcuts. Native routes and application data are untouched.
- **Advanced** contains import, export and reset. **Diagnostics** provides a one-time local hover or keyboard-focus sample. **About** identifies the project.

### Local build and preview

Run `npm run build` with Node.js 24. To try this development build, back up your settings, replace the contents of your existing Tampermonkey entry with `dist/dialog-enhanced.user.js`, save and reload. Local builds omit GitHub update URLs. Use a future tagged release to resume automatic updates.

Run `npm run preview` and open the [synthetic dashboard](http://127.0.0.1:8080/preview/) or [desktop, tablet and mobile preview](http://127.0.0.1:8080/preview/viewports.html). The preview defaults to Modern Desktop and dark mode. It has its own local preferences.

Firefox tests use synthetic pages. Public Angular templates and styles informed selectors for the shell, shortcut cards, chat bubbles, document and logbook lists and header menus. The mock does not run Angular or Tampermonkey. Live focus order, unread badges, overlay positioning, chat scrolling, slider sizing, real device behavior and keyboard navigation across authenticated routes still need manual verification. If a style misses its target, inspect it locally and share only sanitized structural details.

### Feedback and development

Use **Issues → New issue** for bugs and feature requests. Include synthetic examples only. Never post private screenshots or diagnostic exports. Report security concerns [privately](SECURITY.md).

See [development and release instructions](CONTRIBUTING.md) for the local preview, Firefox tests and tagging procedure. See [privacy](PRIVACY.md) for local diagnostics and update traffic. Styling depends on Dialog's markup and can change when the site updates. Tests use synthetic data and do not certify authenticated pages.

### License

Original Dialog Enhanced code is licensed under the [MIT License](LICENSE). The license excludes provider assets, branding and application code.
