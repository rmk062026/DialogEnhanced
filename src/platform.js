// One DNS label, 1–63 ASCII characters (including browser-normalized IDNs).
// build.js serializes this same literal into the Tampermonkey header.
export const providerURL = /^https:\/\/dialog\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.no\/.*$/;

export function activatePlatform(activate) {
  // Check the normalized authority only. Don't read paths, query strings or fragments.
  if (window.top !== window || location.protocol !== 'https:' ||
      !providerURL.test(location.origin + '/') || document.getElementById('dialog-enhanced-ui')) return;
  if (!document.body?.matches('.mat-typography.mat-app-background')) return;
  const root = document.querySelector('body > app-root');
  if (!root) return;

  // Observe direct insertions only along the shell. The outlet alone is generic
  // Angular markup, so also require Dialog navigation or a known routed header.
  const observer = new MutationObserver(check);
  const timeout = setTimeout(()=>observer.disconnect(),30000);
  function check() {
    observer.disconnect();
    if (!root.isConnected || document.getElementById('dialog-enhanced-ui')) {
      clearTimeout(timeout);
      return;
    }
    function child(parent, selector) {
      if (!parent) return null;
      observer.observe(parent,{childList:true});
      return parent.querySelector(':scope > '+selector);
    }
    const layout = child(root,'app-layout');
    const content = child(layout,'.content-padding');
    const navigation = child(layout,'app-footer-nav-bar');
    if (!navigation || !child(content,'router-outlet')) return;

    const route = child(content,':is(app-home,app-goals,app-contacts,app-work-placement,app-chat,app-documents,app-activities,app-logbook,app-my-profile)');
    const toolbar = child(child(route,'app-header-nav-bar'),'mat-toolbar');
    const footer = child(navigation,'footer');
    const link = child(footer,'a.text-blue-300');
    const caption = child(link,'div.text-xs');
    if (!toolbar && !(caption && link.querySelector(':scope > mat-icon'))) return;

    observer.disconnect();
    clearTimeout(timeout);
    activate();
  }
  check();
}
