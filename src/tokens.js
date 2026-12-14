// Light uses Dialog's own surfaces. These fallbacks style added controls and states.
const palettes = {
  dark: {
    bg:'#0D1117', nav:'#161B22', panel:'#1C2128', high:'#21262D', line:'#30363D',
    text:'#E6EDF3', secondary:'#8B949E', muted:'#ABB6C5',
    success:'#68DCA4', pending:'#F6C66B', danger:'#FF9999'
  },
  light: {
    nav:'#F6F8FC', panel:'#FFFFFF', high:'#F0F4F9', line:'#D5DCE7',
    text:'#192334', secondary:'#526075', muted:'#526075',
    success:'#12633F', pending:'#774400', danger:'#A71829'
  }
};

export function designTokens(p,dark,link) {
  const compact = p.density === 'compact';
  const layout = {
    gap:compact ? '6px':'12px', space:compact ? '12px':'20px',
    max:p.content+'px', rail:(p.collapsed ? 76 : p.sidebar)+'px',
    card:({small:156,medium:210,large:300}[p.card])+'px'
  };
  const component = {
    radius:p.radius+'px', font:'system-ui, sans-serif', 'shadow-ink':'rgb(0 0 0 / .16)',
    shadow:'0 0 0 1px var(--de-line), 0 5px 16px var(--de-shadow-ink)',
    scrim:'rgb(8 12 24 / .48)', track:'var(--de-line)', progress:'var(--de-link)',
    badge:'color-mix(in srgb, var(--de-success) 11%, var(--de-nav))'
  };
  const states = {
    accent:p.accent, link, focus:'var(--de-link)', hover:'var(--de-high)',
    tint:'color-mix(in srgb, var(--de-accent) 8%, var(--de-nav))'
  };
  if (p.theme === 'original') {
    return serializeTokens({...layout, radius:component.radius, font:component.font});
  }
  return serializeTokens({...palettes[dark?'dark':'light'],...layout,...component,...states});
}

function serializeTokens(values) {
  return ':root {\n'+Object.entries(values).map(([key,value])=>'  --de-'+key+': '+value+';').join('\n')+'\n}';
}
