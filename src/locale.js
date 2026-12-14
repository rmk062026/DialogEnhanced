// Only extension UI strings are translated. Application labels stay untouched.
export function uiLanguage(language) {
  if (language !== 'auto') return language;
  return /^(nb|nn|no)(-|$)/i.test(navigator.language) ? 'nb' : 'en';
}

const phrases = {
  auto:['Automatic','Automatisk'],
  welcome:['Welcome to Dialog Enhanced','Velkommen til Dialog Enhanced'],
  hint:['Dialog keeps its own appearance. Use the sliders button to change it anytime.',
        'Dialog beholder sitt eget utseende. Du kan endre det når som helst med innstillingsknappen.'],
  keep:['Keep original appearance','Behold opprinnelig utseende'],
  night:['Enable dark mode','Slå på mørkt tema'],
  modern:['Enable Modern Desktop','Bruk moderne skrivebord'],
  customize:['Customize manually','Tilpass selv'],
  dismiss:['Dismiss','Lukk'],
  general:['General','Generelt'], appearance:['Appearance','Utseende'],
  layout:['Layout','Oppsett'], features:['Components','Komponenter'],
  advanced:['Advanced','Avansert'], diagnostics:['Diagnostics','Diagnostikk'], about:['About','Om'],
  enabled:['Enable enhancements','Aktiver tilpasninger'], language:['Language','Språk'],
  theme:['Theme','Tema'], dark:['Dark','Mørkt'], light:['Light','Lyst'], system:['System','System'],
  accent:['Accent','Aksentfarge'], size:['Font size','Skriftstørrelse'], radius:['Corner radius','Hjørneradius'],
  typography:['Enhanced typography','Forbedret typografi'], animations:['Animations','Animasjoner'],
  original:['Original','Opprinnelig'], enhanced:['Enhanced','Forbedret'], desktop:['Modern Desktop','Moderne skrivebord'],
  density:['Density','Tetthet'], compact:['Compact','Kompakt'], comfortable:['Comfortable','Luftig'],
  sidebar:['Sidebar width','Bredde på sidefelt'], content:['Content width','Innholdsbredde'],
  collapsed:['Icons only','Bare ikoner'], card:['Card size','Kortstørrelse'],
  small:['Small','Liten'], medium:['Medium','Middels'], large:['Large','Stor'],
  illustrations:['Show decorative illustrations','Vis dekorative illustrasjoner'],
  navigation:['Navigation styling','Navigasjonsstil'], calendar:['Calendar','Kalender'],
  components:['Forms, dialogs and tables','Skjemaer, dialoger og tabeller'],
  goals:['Goals and progress','Mål og fremdrift'], secondary:['Contacts, placement and profile','Kontakter, praksis og profil'],
  dashboard:['Dashboard and shortcuts','Oversikt og snarveier'], messages:['Messages','Meldinger'],
  documents:['Documents','Dokumenter'], logbook:['Logbook','Loggbok'], menus:['Menus and notifications','Menyer og varsler'],
  import:['Import','Importer'], export:['Export','Eksporter'], reset:['Reset defaults','Tilbakestill'],
  report:['Export diagnostics','Eksporter diagnostikk'], inspect:['Inspect','Undersøk'],
  focusSample:['Inspect focus','Undersøk fokus'],
  help:['Choose Inspect and hover, or Inspect focus and tab to a control. After four seconds a local report shows only reviewed style details.',
        'Velg Undersøk og pek på et element, eller velg Undersøk fokus og bruk Tab. Etter fire sekunder vises en lokal rapport med utvalgte stildetaljer.'],
  caption:['Desktop uses the existing navigation on screens at least 1080 × 520 px. Smaller screens keep the bottom bar.',
           'Skrivebordsvisning bruker den eksisterende navigasjonen fra 1080 × 520 px. Mindre skjermer beholder bunnmenyen.'],
  intro:['An unofficial modification, independent of Proplan and service providers. Settings are stored locally in Tampermonkey.',
         'En uoffisiell tilpasning uten tilknytning til Proplan eller tjenesteleverandørene. Innstillingene lagres lokalt i Tampermonkey.'],
  close:['Close settings','Lukk innstillinger'], open:['Dialog Enhanced settings','Innstillinger for Dialog Enhanced'],
  expand:['Expand sidebar','Utvid sidefeltet'], collapse:['Collapse sidebar','Slå sammen sidefeltet'],
  paused:['Enhancements paused.','Tilpasninger er slått av.'],
  loadError:['Could not load preferences. Using defaults.','Kunne ikke laste innstillinger. Bruker standardverdier.'],
  saveError:['Changes apply here but could not be saved.','Endringene gjelder her, men kunne ikke lagres.'],
  restored:['Defaults restored.','Standardinnstillinger gjenopprettet.'],
  imported:['Preferences imported.','Innstillinger importert.'],
  invalid:['Invalid settings. Choose a Dialog Enhanced JSON file up to 8 KB.','Ugyldige innstillinger. Velg en JSON-fil fra Dialog Enhanced på maks 8 kB.'],
  exportError:['Could not export file.','Kunne ikke eksportere filen.'],
  noSample:['No sample. Try again over a page element.','Ingen prøve. Prøv igjen over et element på siden.']
};

export function translate(key,language) {
  return phrases[key]?.[language === 'nb' ? 1 : 0] ?? '';
}
