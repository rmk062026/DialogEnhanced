# Dialog Enhanced 0.3.2 compatibility and coverage

This inventory describes public static assets and synthetic Firefox tests. No authenticated provider pages or API responses were inspected. The 0.3.0 feedback informed the regression cases. The two requested WebP files were absent, so the cases use the reported symptoms and public selectors.

## Installations

[Proplan describes Dialog](https://www.proplan.no/losninger/tiltak/proplan-tiltak/proplan-tiltak-dialog/) as part of Proplan Tiltak. A product mention alone does not verify a deployment.

| Provider | Public evidence | Runtime policy | Authenticated 0.3.2 verification |
| --- | --- | --- | --- |
| [Jobloop](https://dialog.jobloop.no/) | Public Angular shell, stylesheet, main bundle and linked route templates | Structural check | Pending. User reported success with 0.3.1 |
| [Blå Kors](https://dialog.blakors.no/) | Same shell markers. Main bundle and global stylesheet compared byte for byte with Jobloop | Structural check | Pending, including provider-specific configuration and lazy routes |
| [Joblearn](https://www.joblearn.no/wp-content/uploads/2024/02/Dialog_brukermanual-for-deltakere.pdf) | Participant manual describes Dialog. No installation hostname verified | Same checks apply | No compatibility claim |
| Other matching hosts | Unverified | Same checks apply | No compatibility claim |

## Activation

The [Tampermonkey regex include](https://www.tampermonkey.net/documentation.php?locale=en&q=include) and runtime check use the same expression from `src/platform.js`. HTTPS, one browser-normalized DNS label of 1–63 characters and the Norwegian suffix are required. Nested domains, nonstandard ports, frames and suffix lookalikes are excluded. The legacy namespace preserves script identity. New compatible providers need no registration.

Before accessing storage or mounting UI, require a Material body and direct app-root at document idle. Within 30 seconds, require app-layout, a content-padding router outlet and app-footer-nav-bar plus either a known routed page with its Dialog toolbar or a footer link with the reviewed icon and caption structure. A short-lived observer monitors direct child insertions along this hierarchy, then disconnects. No bundle names, asset downloads or account information are used.

The check recognizes structure, not vendor identity. A matching clone can pass, changed markup can fail, and individual components may differ even when the shell matches. If the shell appears too late, reload on the normal application screen. Firefox fixtures cover delayed insertion, changed and missing assets, unrelated Angular shells, domain boundaries, shared settings, native defaults and welcome actions. Verify the actual Tampermonkey include and signed-in layouts manually before release.

## Component inventory

The main, layout and home route definitions referenced eleven dynamic imports in the reviewed build. The table uses component names instead of guessing private URL paths. The public stylesheet declared 655 distinct Material/MDC variables. All 91 variables assigned by the application styles existed in that file. The userscript overrides a subset. Role-based selectors describe standard HTML/ARIA semantics and may not match every live overlay.

| Area and public evidence | Synthetic coverage | Manual verification still required |
| --- | --- | --- |
| Shell, header and footer — `app-layout`, `.content-padding`, `app-header-nav-bar mat-toolbar`, `app-footer-nav-bar footer`, `.active-route` | All nine theme/layout pairs, live system changes, keyboard collapse, widths, label visibility, restoration | Angular router, zoom, unread counts and long Norwegian labels |
| Dashboard and progress — `app-home`, `app-home-card-slider`, `.active-day-card-list`, `.shortcut-image`, `.bg-sky-700` | Shortcut surfaces, grid sizing, hiding decorative artwork and preserving meaningful alternatives | Real slide measurements, gestures, statistic icons, placement and activity items |
| Goals — `app-goals`, `.main-goal-item`, `.sub-goal-item`, `.progress-badge`, `.spinner-track`, `.spinner-indicator` | Late scoped rules, white list and pale row regression, badges, focus, progress stroke and unchanged progress value | Parentless goals, long descriptions, actual progress animation, `app-goal-dialog` comments and status-specific backgrounds |
| Contacts and placement — `app-contacts .primary-counselor-card`, `app-work-placement`, Material cards and expansion panels | Card and panel surfaces | Contact actions, photos, placement status and expansion |
| Messages — `app-chat .message-width`, `.fixed.w-full` | Bubble toggles and late composer width | Sending, scrolling, attachments, virtual keyboard and removal menus |
| Documents and logbook — `app-documents`, `app-logbook`, search bars, Material action and selection lists | List appearance, empty logbook, independent switches | Search, file viewer and upload, new-entry and logbook dialogs |
| Calendar — `app-activities .calendar-container`, `.today-marker-text`, month/week/day classes | Selected dates, today marker, preserved event marker, fixed area width | Live slider, week and day views, absence dialogs, activity and placement rows |
| Profile — `app-my-profile`, profile and picture dialogs | Profile hero surface and synthetic menu | Edit forms, program accordion and picture picker |
| Notifications, profile menu, dropdowns, tooltips | Header template has Material menus. Fixtures check ARIA menu opening, options, tooltip and warning badge colors | Overlay positioning, focus return, actual notification states |
| Forms, lists, tables, dialogs, buttons | Material variables, native forms, table fixture, field focus and dialog backgrounds | Validation, disabled and destructive controls, Angular overlays and provider-specific tables |
| Empty, loading and error states — `app-loading-box`, `mat-spinner`, `mat-error`, `app-page-not-found` | Loading token, validation text, empty list and missing-page color | Network errors, transient notifications, skeletons and retries |
| Consent, access denied, authentication | Public `app-gdpr-consent`, consent dialog and `app-access-denied` identified. No dedicated overrides | Intentionally outside normal layout activation |
| Settings | Seven userscript categories, English/Bokmål, keyboard, imports, storage and migration tested | No separate provider settings route verified |

## Reviewing a new deployment

1. Use public provider links and public shell resources only. Confirm the vendor, exact HTTPS origin, shell and layout independently. Keep downloaded files and screenshots out of the repository.
2. Review static templates, encapsulation specificity, Material variables and responsive behavior. Put any provider branding or deviations in a separate adapter. Neither current provider needs an override.
3. Add synthetic positive and negative fixtures before changing structural checks or metadata. Test unknown versions, lookalike domains, no storage before detection and delayed rendering.
4. Recheck contrast and keyboard behavior with approved manual testing. For missing selectors use local diagnostics. Share only sanitized tag, class and color summaries. Never share raw exports, screenshots, page content, IDs or private URLs.
