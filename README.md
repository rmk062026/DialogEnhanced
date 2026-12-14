# Dialog Enhanced

**Norsk** · [English](#english) · [Changelog](CHANGELOG.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md)

En uoffisiell tilpasning av [Dialog](https://dialog.jobloop.no/) for Firefox med Tampermonkey. Prosjektet er uavhengig av Jobloop og er verken utviklet eller godkjent av dem.

## Norsk

Dialog Enhanced gir deg mørk visning, automatisk temavalg, egen aksentfarge, justerbar tekststørrelse og to nivåer for avstand mellom elementer. Du kan styre utseendet på navigasjon, kalender, kort og skjemaer hver for seg.

### Installasjon og oppdatering

1. Installer [Tampermonkey for Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/).
2. Åpne **Releases** på GitHub-siden til dette prosjektet. Velg den nyeste stabile utgaven.
3. Klikk på **dialog-enhanced.user.js** under **Assets**. Sjekk at skriptet bare gjelder `https://dialog.jobloop.no/*`, og bekreft installasjonen i Tampermonkey.
4. Last Dialog på nytt. Åpne innstillingene med knappen nederst til høyre.

Har du installert skriptet manuelt tidligere? Eksporter innstillingene først. Installer utgivelsen som en oppdatering av samme skript. Hvis du får to oppføringer, deaktiver den gamle og importer innstillingene i den nye før du fjerner den gamle.

Tampermonkey kan hente nye stabile utgaver fra GitHub når automatiske oppdateringer er aktivert. Innstillingene beholdes ved oppdatering av samme oppføring. Velg **Original light** for original visning, eller slå av **Enable enhancements** for å fjerne stilendringene. Deaktiver skriptet i Tampermonkey og last siden på nytt for å skjule knappen også.

### Personvern og tilbakemeldinger

Skriptet lagrer bare innstillinger og sender ingen data fra Dialog. Lokal diagnostikk er valgfritt. Unngå å dele personopplysninger, skjermbilder fra Dialog eller diagnostikkfiler i offentlige saker.

Bruk **Issues → New issue** for å melde feil eller foreslå funksjoner. Beskriv problemet med oppdiktede eksempler. Følg [sikkerhetsrutinen](SECURITY.md) ved sikkerhetsproblemer.

Den opprinnelige kildekoden til Dialog Enhanced er tilgjengelig under [MIT-lisensen](LICENSE). Lisensen omfatter ikke Jobloops kode, varemerker eller grafikk.

## English

Dialog Enhanced is an unofficial Firefox userscript for [Dialog](https://dialog.jobloop.no/). **It is independent of Jobloop and is not affiliated with, developed by or endorsed by Jobloop.**

Choose a dark theme or follow your system, adjust accent color, text size and spacing, and customize navigation, calendars, cards and forms. Motion respects your reduced-motion preference.

### Install and update

1. Install [Tampermonkey for Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/).
2. On this project's GitHub page, open **Releases** and select the latest stable release.
3. Under **Assets**, select **dialog-enhanced.user.js**. Confirm the script matches only `https://dialog.jobloop.no/*` and approve installation in Tampermonkey.
4. Reload Dialog and open the sliders button near the lower right.

If Firefox saves the file, use Tampermonkey's file import option. For an older manual installation, export your settings first and update the existing script entry. If a second entry appears, disable the older one and import your backup into the new entry before removing the old one.

Release builds support Tampermonkey's automatic updates from GitHub. Check your manager's update settings if needed. Updates to the same entry retain your preferences. Select **Original light** to use Dialog's appearance or turn off **Enable enhancements** to remove page styling. Disable the script and reload to remove the launcher too.

### Feedback and development

Use **Issues → New issue** for bugs and feature requests. Include synthetic examples only. Never post private screenshots or diagnostic exports. Report security concerns [privately](SECURITY.md).

See [development and release instructions](CONTRIBUTING.md) for the local preview, Firefox tests and tagging procedure. See [privacy](PRIVACY.md) for local diagnostics and update traffic. Styling depends on Dialog's markup and can change when the site updates. Tests use synthetic data and do not certify authenticated pages.

### License

Original Dialog Enhanced code is licensed under the [MIT License](LICENSE). No license is granted here for Jobloop assets, branding or application code.
