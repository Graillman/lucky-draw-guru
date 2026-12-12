# Real Wheel Picker — UX research digest (11 Dec 2026)

Companion to CHARTER.md: what the sources say, what to do with it, and where the charter needs a correction.
Contents: 0 method · 1 findings on 17 topics · 2 courses and books · 3 wheel sites · 4 thirty recommendations · 5 corrections to the charter.

## 0. Method, limits, how to read the tags
- Tool: WebSearch (standard mode) only. It returned result TITLES and URLs, never page text; WebFetch was off-limits. So every URL below was seen in a search result today, but no page was re-read today.
- [T] = the fact is visible in a result title or URL seen today. [R] = source and URL confirmed today; the content and figures are recalled from the document (reliable enough to design on; re-read the page before quoting it in public copy). [U] = unverified: figure or attribution uncertain, do not rely on it.
- URLs are given in the form seen (some without "www", Apple HIG pages under their ".md" address: drop the suffix for the normal page); tracking parameters removed. Nothing is quoted; titles are titles.
- First pages to re-read if WebFetch is granted: N1, K4, R3, R5, P1, CK3, S2, S6. IDs (N1, K5 …) are used by sections 4 and 5.

## 1. Findings by topic

### 1.1 Navigation
- N1 [R] Hiding the main navigation roughly halved its use on desktop: 27 % of cases with a hidden menu against 48–50 % with visible or combined navigation; on phones 57 % against 86 %. Hidden menus also lengthened tasks and raised perceived difficulty (179 remote participants, 6 sites).
  Source: NN/g (Pernice, Budiu), "Hamburger Menus and Hidden Navigation Hurt UX Metrics", 2016, https://www.nngroup.com/articles/hamburger-menus/ ; method: https://www.nngroup.com/articles/hidden-navigation-methodology/
- N2 [R] The same team's advice: on desktop show the top-level links; on phones show them all when there are four or fewer, otherwise pair a menu with direct links to the priorities. A homepage that lists every option (navigation hub) suits task sites where one visit uses one branch.
  Source: NN/g, https://www.nngroup.com/articles/find-navigation-desktop-not-hamburger/ ; https://www.nngroup.com/articles/find-navigation-mobile-even-hamburger/ ; Budiu, "Basic Patterns for Mobile Navigation: A Primer", 2015, https://www.nngroup.com/articles/mobile-navigation-patterns/
- N3 [T count, R content] NN/g's menu checklist now has 17 guidelines: menus visible on large screens and in familiar places, familiar words with the keyword first, enough contrast, a marker for the current page, large click targets.
  Source: NN/g, "Menu-Design Checklist: 17 UX Guidelines", 2024 update, https://www.nngroup.com/articles/menu-design/
- N4 [R] Mega menus work when every option shows at once in labelled groups, without scrolling; on hover, wait about 0.5 s before opening and before closing. They are a desktop pattern; on touch, open on tap.
  Source: NN/g (Nielsen, Li), "Mega Menus Work Well for Site Navigation", 2009, rev. 2017, https://www.nngroup.com/articles/mega-menus-work-well/ ; failures: https://www.nngroup.com/articles/mega-menus-gone-wrong/
- N5 [R] Bottom and tab bars are for three to five top-level destinations of similar weight, and for navigation only, never for actions.
  Source: Google, Material Design (v1), "Bottom navigation", https://m1.material.io/components/bottom-navigation.html ; Apple HIG, "Tab bars", https://developer.apple.com/design/human-interface-guidelines/tab-bars.md
- N6 [R] A sticky header must stay small (content-to-chrome ratio), contrast with the page and move little; showing it only on scroll-up is a valid variant.
  Source: NN/g, "Sticky Headers: 5 Ways to Make Them Better", https://www.nngroup.com/articles/sticky-headers/

### 1.2 Choice and attention
- C1 [R] Hick–Hyman: decision time grows with the logarithm of the number of equally likely options. It describes quick choices among known alternatives, so it argues for fewer simultaneous actions and for staged steps (progressive disclosure: the few most-used options first, the rest one labelled step away), not for a magic count.
  Source: Yablonski, Laws of UX, "Hick's Law", https://lawsofux.com/hicks-law/ ; Nielsen, "Progressive Disclosure", 2006, https://nngroup.com/articles/progressive-disclosure/
- C2 [R] There is no magic number. Miller's 7±2 measured recall from short-term memory, and NN/g says it does not cap visible menu items (they are recognised, not recalled); later estimates are nearer 3–4 chunks [T]. Choice overload is conditional: a 24-jam display drew more visitors but 3 % bought, against 30 % with 6 jams, yet a meta-analysis of 50 experiments found a mean effect near zero.
  Source: Nielsen, "Short-Term Memory and Web Usability", 7 Dec 2009 [T], https://nngroup.com/articles/short-term-memory-and-web-usability/ ; https://www.blog.theteamw.com/2009/10/28/100-things-you-should-know-about-people-3-the-magic-number-3-or-3-to-4/ ; Iyengar & Lepper 2000, https://faculty.washington.edu/jdb/345/345%20Articles/Iyengar%20&%20Lepper%20(2000).pdf ; Scheibehenne et al. 2010, https://ideas.repec.org/a/oup/jconrs/v37y2010i3p409-425.html
- C3 [R] Fitts: pointing time rises with distance and falls with target size. Frequent actions should be large and near where attention already is; screen edges help mice, not fingers.
  Source: NN/g (Budiu), "Fitts's Law and Its Applications in UX", 2022, https://nngroup.com/articles/fitts-law
- C4 [R] Von Restorff (isolation) effect: the one item that differs is noticed and remembered. It works for a single primary action, fails when several things shout, and must not rest on colour alone. Serial position: the first and last items of a row are recalled best.
  Source: Laws of UX, https://lawsofux.com/ ; IxDF, https://ixdf.org/literature/article/serial-position-effect-how-to-create-better-user-interfaces
- C5 [R] Jakob's law: people spend most of their time on other sites and expect yours to behave the same way.
  Source: NN/g video, "Jakob's Law of Internet User Experience", https://nngroup.com/videos/jakobs-law-internet-ux/ ; https://lawsofux.com/jakobs-law/index.md
- C6 [R] Banner blindness: people skip ads and anything that looks or sits like one (top banner, right rail, boxed promo with a picture); genuine features styled like ads are skipped too, and in-feed ads on phones are scrolled past.
  Source: NN/g (Pernice), "Banner Blindness Revisited: Users Dodge Ads on Mobile and Desktop", 2018, https://nngroup.com/articles/banner-blindness-old-and-new-findings

### 1.3 Controls
- K1 [R] A switch is for a binary setting that takes effect at once; its short label names what is on; its two states must differ by more than colour. Inside anything that needs "Save", a checkbox is the right control.
  Source: NN/g, "Toggle-Switch Guidelines", https://www.nngroup.com/articles/toggle-switch-guidelines/ ; video "Checkboxes vs. Switches in Forms", https://www.nngroup.com/videos/checkboxes-vs-switches-forms/ ; Apple HIG, "Toggles", https://developer.apple.com/design/human-interface-guidelines/toggles.md
- K2 [R] A segmented control holds a few closely related, mutually exclusive choices that change a view or state. Apple caps it at about five segments on iPhone (five to seven on wide layouts), with contents of similar width and no mixing of text and icons. [U] Material 3 Expressive reportedly replaces segmented buttons by connected button groups.
  Source: Apple HIG, "Segmented controls", https://developer.apple.com/design/human-interface-guidelines/segmented-controls.md ; Android, "Button groups", https://developer.android.com/develop/ui/compose/components/button-group
- K3 [T/R] Icons need text labels [T]; very few icons are understood by everyone (home, print, search); the label must be visible all the time, not on hover.
  Source: NN/g (Harley), "Icon Usability", 2014, https://www.nngroup.com/articles/icon-usability/ ; video "Yes, Icons Need Text Labels", https://www.nngroup.com/videos/icon-text-labels/
- K4 [R] Button hierarchy: Apple asks for a hit area of at least 44×44 pt and for only one or two visually prominent buttons per view, set apart by style rather than size. Refactoring UI: primary solid, secondary outlined or low-contrast, tertiary link-like, and a destructive action is not automatically big and red.
  Source: Apple HIG, "Buttons", https://developer.apple.com/design/human-interface-guidelines/buttons.md ; Wathan & Schoger, https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886
- K5 [R] Confirmation dialogs protect only rare, costly, irreversible actions; used routinely they are dismissed by habit; when used, the buttons name the action. Undo is the better default. Reset/Clear buttons in forms cause more accidental loss than benefit.
  Source: Nielsen, "Confirmation Dialogs Can Prevent User Errors — If Not Overused", 2018, https://www.nngroup.com/articles/confirmation-dialog/ ; Raskin, "Never Use a Warning When you Mean Undo", A List Apart, 2007 [T], https://alistapart.com/article/neveruseawarning ; Nielsen, "Reset and Cancel Buttons", 16 Apr 2000 [T], https://www.nngroup.com/articles/reset-and-cancel-buttons/
- K6 [R] Steppers (− / +) suit small adjustments of a number, need large buttons on both sides, and must also let people type the value.
  Source: NN/g, article on input steppers, https://nngroup.com/articles/input-steppers

### 1.4 Forms and lists
- F1 [R] Labels above fields are read fastest (one eye movement per label and field) and cope best with long translations; left-aligned labels are slowest.
  Source: Penzo, "Label Placement in Forms", UXmatters, Jul 2006 [T], https://www.uxmatters.com/mt/archives/2006/07/label-placement-in-forms.php ; Wroblewski, "Web Form Design" (2008), deck: https://static.lukew.com/WebForms_LukeW_101209.pdf
- F2 [T] Multi-column form layouts are less intuitive and more error-prone: fields get skipped or read in the wrong order.
  Source: Baymard Institute, https://baymard.com/blog/avoid-multi-column-forms
- F3 [T title, R detail] Placeholder text used as a label disappears on typing, burdens memory, looks like a pre-filled value and usually fails contrast.
  Source: NN/g, "Placeholders in Form Fields Are Harmful", https://www.nngroup.com/videos/placeholders-form-fields/
- F4 [R] Validate a field when the person leaves it, not on the first keystroke; clear the error the moment it is fixed; say how to fix it. Group related fields under a short heading and size each field to its expected content.
  Source: Baymard, https://baymard.com/blog/inline-form-validation ; NN/g, "Website Forms Usability: Top 10 Recommendations", https://nngroup.com/articles/web-form-design/
- F5 [R] Postel's law for inputs: accept every reasonable format, output one clean one. For a list of names that means newline, comma, semicolon or tab as separators, trimmed spaces, ignored blank lines.
  Source: Laws of UX ("Postel's Law"), https://lawsofux.com/

### 1.5 Typography and readability
- T1 [R] Line length: 45–75 characters is the classic comfortable measure for one column, 66 the ideal, 40–50 for narrow columns (Bringhurst). Baymard advises 50–75; WCAG's AAA criterion allows at most 80 (40 for CJK); Butterick accepts 45–90.
  Source: https://webtypography.net/2.1.2 ; https://baymard.com/blog/line-length-readability ; https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation ; https://practicaltypography.com/line-length.html
- T2 [R, T for Butterick] Line spacing: WCAG 1.4.12 (AA) requires that nothing breaks when users set line height to 1.5×, paragraph spacing to 2×, letter spacing to 0.12× and word spacing to 0.16× the font size. Butterick's range for body text is 120–145 % of the size.
  Source: https://www.w3.org/WAI/WCAG22/Understanding/text-spacing ; https://practicaltypography.com/line-spacing.html
- T3 [T/R] Size: WCAG sets no minimum. US health-literacy guidance says at least 16 px [T]. Lighthouse flags pages where under 60 % of the text is 12 px or more [R]. Apple's default body size is 17 pt and its floor 11 pt [R]. An eye-tracking study with 104 readers found 18-pt text best for comprehension on desktop [R].
  Source: https://odphp.health.gov/healthliteracyonline/design-easy-scanning/use-readable-font-thats-least-16-pixels ; https://developer.chrome.com/docs/lighthouse/seo/font-size ; https://developer.apple.com/design/human-interface-guidelines/typography.md ; Rello, Pielot, Marcos, "Make It Big!", CHI 2016, https://researchr.org/publication/RelloPM16
- T4 [R] No font is fastest for everyone: with 352 readers and 16 fonts, a person's best and worst font differed by about 35 % in speed, and people did not read fastest in the font they preferred.
  Source: Nielsen, "Best Font for Online Reading: No Single Answer", 2020, https://nngroup.com/articles/best-font-for-online-reading ; Wallace et al., https://research.adobe.com/publication/towards-individuated-reading-experiences-different-fonts-increase-reading-speed-for-different-individuals
- T5 [R] Capitals: running text in all caps reads slower (Tinker's legibility studies). For one or two words read at a glance the result reverses: uppercase, wider and larger letters were read faster than lowercase or condensed ones. Butterick: caps for less than one line, with 5–12 % letter-spacing.
  Source: https://en.wikipedia.org/wiki/Miles_Tinker ; NN/g, article on glanceable fonts, https://www.nngroup.com/articles/glanceable-fonts/ ; https://practicaltypography.com/summary-of-key-rules.html

### 1.6 Colour and contrast
- CO1 [R] WCAG 2.2, SC 1.4.3 (AA): text at least 4.5:1 against its background; 3:1 for large text, meaning 18 pt (24 px) or 14 pt bold (about 18.7 px) and up. SC 1.4.11 (AA): 3:1 for whatever is needed to identify a control or its state (input boundary, switch track, focus ring) and for meaningful graphics. Disabled controls, logos and decoration are exempt.
  Source: https://w3.org/WAI/WCAG22/Understanding/contrast-minimum.html ; https://w3.org/WAI/WCAG22/Understanding/non-text-contrast
- CO2 [T/R] SC 1.4.1 (Level A [T]): colour may not be the only carrier of information. About 1 man in 12 and 1 woman in 200 have a colour-vision deficiency [T].
  Source: https://w3c.github.io/wcag/understanding/use-of-color ; https://www.utmb.edu/accessibility/digital/100-days-of-a11y/100-days-article/days-of-a11y/2024/04/03/3.-color-blindness ; https://www.colourblindawareness.org/colour-blindness/
- CO3 [T] "60-30-10" is a home-decoration rule of thumb that reached UI through blog posts; no usability study surfaced behind it today, and decorators themselves debate it. A starting proportion, not evidence.
  Source: https://www.homebuilding.co.uk/home-improvements/60-30-10-rule ; https://www.livingetc.com/us/advice/is-the-60-30-10-rule-outdated ; https://uxplanet.org/the-60-30-10-rule-a-simple-way-to-creating-catchy-user-interfaces-e9e2cf957213
- CO4 [R] Dark or light: with normal vision, dark text on a light ground gives better acuity and proofreading; dark mode helps some low-vision users, so it should be a choice. Material's dark theme uses dark grey #121212 rather than black, desaturated accents, lighter overlays for elevation, and 15.8:1 between white text and the base surface.
  Source: NN/g (Budiu), "Dark Mode vs. Light Mode: Which Is Better?", 2020, https://www.nngroup.com/articles/dark-mode/ ; https://m2.material.io/design/color/dark-theme
- CO5 [R] Grey text on a coloured surface looks washed out: tint the text with the surface's hue instead. Build hierarchy with weight and colour before size.
  Source: Wathan & Schoger, Refactoring UI (2018), https://refactoringui.com/
- CO6 [R, vendor research] Google reports 46 studies with more than 18,000 participants behind Material 3 Expressive: bolder colour, size and containment on the key action let people find it up to four times faster.
  Source: Google Design, "Better, Easier, Emotional UX", 2025, https://design.google/library/expressive-material-design-google-research

### 1.7 Layout, symmetry, balance, white space
- L1 [R] Proximity: things placed close together are read as one group, so a label must sit nearer its own control than the next one, and equal gaps everywhere erase structure. Common region: a shared border or background groups even more strongly; reserve it for real groups.
  Source: NN/g, https://www.nngroup.com/articles/gestalt-proximity/ ; https://www.nngroup.com/articles/common-region/
- L2 [R] Refactoring UI: choose spacing and type sizes from a fixed scale (4, 8, 12, 16, 24, 32, 48, 64 …); start with too much white space and remove; separate with spacing, a background shift or a shadow before a border; de-emphasise the secondary rather than enlarge the primary.
  Source: https://refactoringui.com/ ; https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886
- L3 [R; T for the paper's title] Balance can be symmetrical (calm, formal), asymmetrical (dynamic) or radial, and a layout should use few sizes (NN/g suggests no more than three). In an experiment, left–right symmetry raised beauty ratings of web pages, for men only.
  Source: NN/g (Gordon), "5 Principles of Visual Design in UX", 2020, https://www.nngroup.com/articles/principles-visual-design/ ; Tuch, Bargas-Avila, Opwis, "Symmetry and aesthetics in website design: It's a man's business", 2010, https://datalearner.com/academic/journal-papers/0747-5632/volumes-and-issues/121/paper-detail/33975
- L4 [R] First impressions form in about 17–50 ms; pages with low visual complexity that look like their category (high prototypicality) are judged most appealing. Attractive interfaces are then judged easier to use and forgiven small flaws (26 ATM layouts, 252 people), which also hides problems in tests.
  Source: Tuch et al. / Google Research, "Users love simple and familiar designs…", Aug 2012, https://research.google/blog/users-love-simple-and-familiar-designs-why-websites-need-to-make-a-great-first-impression/ ; NN/g (Moran), https://www.nngroup.com/articles/aesthetic-usability-effect/
- L5 [R] White space: with margins, 20 readers read more slowly but understood more and were more satisfied; line spacing changed preference, not performance. The popular "+20 % comprehension" figure is [U].
  Source: Chaparro et al., "Reading Online Text: A Comparison of Four White Space Layouts", 2004, https://portfolio.erau.edu/en/publications/reading-online-text-a-comparison-of-four-white-space-layouts/
- L6 [T pattern name, R numbers] "Center stage": give the main task the largest, central area and arrange tools around it. Breakpoints with a rationale: Android/Material window classes are compact under 600 dp, medium 600–839, expanded from 840; spacing on an 8-dp grid (4 dp for small parts).
  Source: IxDF on Tidwell's pattern, https://ixdf.org/literature/article/center-stage-help-the-user-focus-on-what-s-important ; https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes ; https://m1.material.io/layout/metrics-keylines.html

### 1.8 Touch and mobile
- M1 [T/R] WCAG 2.2, SC 2.5.8 (AA): targets of at least 24×24 CSS px [T], or smaller ones spaced so that 24-px circles centred on them do not overlap; inline links are exempt. SC 2.5.5 (AAA): 44×44 CSS px.
  Source: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum ; https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced ; https://marcom.wwu.edu/accessibility/guide/minimum-target-size-controls-24-24-pixels
- M2 [R] Platform sizes: Apple 44×44 pt; Android/Material 48×48 dp (about 9 mm) with 8 dp between targets; NN/g 1 cm × 1 cm physical.
  Source: https://developer.apple.com/design/tips ; https://support.google.com/accessibility/android/answer/7101858 ; https://web.dev/articles/accessible-tap-targets ; https://www.nngroup.com/articles/touch-target-size/
- M3 [R] How phones are held, from 1,333 street observations: one hand 49 %, cradled in two hands 36 %, two-handed 15 %; grips change constantly.
  Source: Hoober, "How Do Users Really Hold Mobile Devices?", UXmatters, Feb 2013, https://uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php
- M4 [R] Hoober's later data: people look at and tap the middle of the screen most accurately, and accuracy drops toward edges and corners. So the main content goes in the centre, secondary actions on the top and bottom edges, and edge targets are made bigger; the popular thumb-zone map oversimplifies. [U] His sizes: about 7 mm in the centre, 11–12 mm at top and bottom.
  Source: Hoober, "Design for Fingers, Touch, and People, Part 3", UXmatters, Jul 2017, https://www.uxmatters.com/mt/archives/2017/07/design-for-fingers-touch-and-people-part-3.php
- M5 [T] Mobile Safari zooms the page when a focused input has a font size under 16 px.
  Source: Judis, "Mobile Safari doesn't zoom into form inputs with minimum 16px", https://www.stefanjudis.com/notes/mobile-safari-doesnt-zoom-into-form-inputs-with-minimum-16px ; CSS-Tricks, https://css-tricks.com/?p=339455
- M6 [R] Right-to-left: set the direction on the root element and mirror layout, direction-carrying icons and progress; do not mirror media controls, numbers or logos.
  Source: W3C, "Structural markup and right-to-left text in HTML", https://w3.org/International/questions/qa-html-dir ; Material (v1), https://m1.material.io/usability/bidirectionality.html

### 1.9 Reading on the web
- R1 [R] People scan: 79 % of test users scanned a new page and 16 % read word by word; on an average page there is time for at most 28 % of the words, 20 % being more realistic.
  Source: Nielsen, "How Users Read on the Web", 1 Oct 1997 [T], https://nngroup.com/articles/how-users-read-on-the-web ; Nielsen, "How Little Do Users Read?", 2008, https://nngroup.com/articles/how-little-do-users-read/
- R2 [R; T for Krug] Rewriting a page to be concise, scannable and objective raised measured usability by 124 %. Put the conclusion first (inverted pyramid). Krug's third law: halve the words, then halve them again.
  Source: Morkes & Nielsen, 1997, https://nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web ; https://www.nngroup.com/articles/inverted-pyramid/ ; https://www.goodreads.com/quotes/7957178-get-rid-of-half-the-words-on-each-page-then
- R3 [R] Attention by depth: 57 % of viewing time goes above the fold and 74 % to the first two screenfuls (80 % above the fold in 2010).
  Source: NN/g (Fessenden), "Scrolling and Attention", 2018, https://www.nngroup.com/articles/scrolling-and-attention/
- R4 [R] The F-pattern is what eyes do when text offers no cues, and it loses right-hand and lower content. Headings, keyword-first phrases, lists and bold produce the efficient "layer-cake" scan instead.
  Source: NN/g, https://nngroup.com/articles/f-shaped-pattern-reading-web-content/ ; https://nngroup.com/articles/text-scanning-patterns-eyetracking/ ; https://www.nngroup.com/articles/layer-cake-pattern-scanning/
- R5 [R, re-read before relying on it] Zigzag layouts (image and text swapping sides): eye-tracking shows longer, less efficient scans, with decorative images skipped; acceptable for a few short blocks whose images carry information.
  Source: NN/g, https://nngroup.com/articles/zigzag-page-layout ; https://www.nngroup.com/articles/gazeplots-zigzag/
- R6 [R] Illusion of completeness: a first screen that looks finished (full-height hero, wide empty band) stops people scrolling. Let the next section show, or signal it.
  Source: NN/g, https://www.nngroup.com/articles/illusion-of-completeness/ ; https://nngroup.com/articles/page-fold-manifesto

### 1.10 FAQ and accordions
- A1 [R] Accordions suit pages where each visitor needs only a few of many sections, and long phone pages. Avoid them when most people need most of the content: extra taps, content hidden from scanning.
  Source: NN/g, "Accordions on Desktop: When and How to Use", https://www.nngroup.com/articles/accordions-on-desktop/ ; https://www.nngroup.com/articles/accordions-complex-content/ ; video "Accordions: 5 Scenarios to Avoid Them", https://www.nngroup.com/videos/avoid-accordions/
- A2 [R] FAQs still help when the questions are truly frequent, phrased in visitors' words, grouped and maintained; they do not excuse an unclear interface.
  Source: NN/g, "FAQs Still Deliver Great Value", https://www.nngroup.com/articles/faqs-deliver-value/ ; https://www.nngroup.com/articles/faq-ux-deconstructed/
- A3 [T position, R reasons] Government content teams reject the FAQ format: questions bury the keyword behind "How do I…", duplicate other content and reflect the organisation's view rather than the user's.
  Source: GDS (Richards), "FAQs: why we don't have them", 25 Jul 2013, https://gds.blog.gov.uk/2013/07/25/faqs-why-we-dont-have-them/ ; NZ Government, "FAQs — do not use them", https://digital.govt.nz/standards-and-guidance/design-and-ux/content-design-guidance/content-structure/faqs-do-not-use-them
- A4 [R] GOV.UK's accordion: only when users need a few sections; several can be open at once; a show-all control; never hide what everyone needs. Keyboard and ARIA behaviour is specified by the W3C pattern.
  Source: https://design-system.service.gov.uk/components/accordion ; https://www.w3.org/WAI/ARIA/apg/patterns/accordion
- A5 [T dates, R scope] Google restricted FAQ rich results to authoritative government and health sites on 8 Aug 2023 and, per the trade press, dropped them for all sites in 2026. FAQ markup no longer buys space in results.
  Source: https://developers.google.com/search/blog/2023/08/howto-faq-changes ; https://searchengineland.com/google-to-no-longer-support-faq-rich-results-476957 ; https://www.seroundtable.com/google-drops-faq-rich-results-41298.html ; https://www.techwyse.com/news/ai-search/google-faq-rich-results-deprecated-2026

### 1.11 Footers and legal links
- FO1 [R] Footers serve people who reached the end without finding something, or who look for standard items: contact, who runs the site, legal and privacy, a "doormat" of the main links, secondary tasks.
  Source: NN/g, "Footers 101: Design Patterns and When to Use Each", https://nngroup.com/articles/footers ; video "Footers Are Underrated", https://www.nngroup.com/videos/footers/
- FO2 [T] French law requires identification notices on a business website (publisher identity and contact, host).
  Source: Service-Public Entreprendre, "Mentions obligatoires sur le site internet d'une entreprise", https://entreprendre.service-public.gouv.fr/vosdroits/F37351 ; https://www.economie.gouv.fr/entreprises/site-internet-mentions-obligatoires
- FO3 [R] Consent must be as easy to withdraw as to give, at any time: a permanent "Cookies" link or icon on every page.
  Source: CNIL, cookie FAQ, https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/FAQ

### 1.12 Cookie banners
- CK1 [T principle, R detail] CNIL: refusing must be as simple as accepting: a refuse control on the first layer with the same ease and visibility; no pre-ticked boxes; scrolling is not consent; remember the choice (six months suggested). In January 2022 Google (€150 M) and Facebook (€60 M) were fined for making refusal harder.
  Source: https://www.cnil.fr/refuser-les-cookies-doit-etre-aussi-simple-quaccepter-mise-en-conformite-de-tous-les-organismes ; https://cnil.fr/fr/bannieres-cookies-trompeuses-la-cnil-met-en-demeure-des-editeurs-de-sites-web
- CK2 [R; T for the date] EDPB task force (report of 18 Jan 2023): most authorities treat a first layer with "accept" but no "reject" as an infringement; pre-ticked boxes are invalid; button colour and contrast must not mislead; a persistent way to withdraw is required.
  Source: https://www.edpb.europa.eu/our-work-tools/our-documents/other/report-work-undertaken-cookie-banner-taskforce_en
- CK3 [R] Design steers consent: only 11.8 % of banners on the top 10,000 UK sites met minimum legal requirements; removing the reject button from the first page raised consent by 22–23 points; putting granular choices on the first page lowered it by 8–20 points.
  Source: Nouwens et al., "Dark Patterns after the GDPR", CHI 2020, https://arxiv.org/abs/2001.02479v1
- CK4 [T headline, R detail] Carnegie Mellon's evaluation called common consent notices close to unusable; its best variant showed accept, reject and options together, plus a persistent control to change the decision later.
  Source: Habib et al., "Okay, whatever", CHI 2022, https://cylab.cmu.edu/news/2022/05/16-cookies.html ; https://www.ftc.gov/system/files/ftc_gov/pdf/PrivacyCon-2022-Habib-Li-Young-Cranor-Okay-whatever-An-Evaluation-of-Cookie-Consent-Interfaces.pdf
- CK5 [R] Performance: load the consent script asynchronously; never let the banner push content down (use a fixed overlay); check that it is neither the LCP element nor the source of slow interactions.
  Source: web.dev, "Best practices for cookie notices", https://web.dev/articles/cookie-notice-best-practices
- CK6 [T requirement, R dates] Google requires a certified consent platform integrated with the IAB framework to serve ads to users in the EEA and UK (since 16 Jan 2024) and Switzerland (31 Jul 2024).
  Source: https://support.google.com/adsense/answer/13554116 ; NN/g overview: https://www.nngroup.com/articles/cookie-permissions/

### 1.13 Motion and delight
- MO1 [R] Most interface animations should last 100–500 ms, frequent ones the shortest, with ease-out for things entering. Material (v1): about 300 ms on phones (225 in, 195 out, up to 375 for large moves), 150–200 ms on desktop, little above 400 ms.
  Source: NN/g, "Executing UX Animations: Duration and Motion Characteristics", https://nngroup.com/articles/animation-duration ; https://m1.material.io/motion/duration-easing.html
- MO2 [R] Peak–end rule: remembered quality follows the most intense moment and the ending, not the duration (cold-water study: 60 s against 60 s plus 30 slightly milder seconds; most chose to repeat the longer one). It is a finding about discomfort; applying it to delight is extrapolation.
  Source: Kahneman, Fredrickson, Schreiber, Redelmeier, Psychological Science, 1993, https://www.psychologicalscience.org/journals/psychological-science/j.1467-9280.1993.tb00589.x/ ; https://lawsofux.com/peak-end-rule/
- MO3 [R] Delight has two layers: surface (animation, sound, witty copy) and deep (it works, fast, without friction). Surface delight on a frustrating product irritates.
  Source: NN/g, "A Theory of User Delight", https://www.nngroup.com/articles/theory-user-delight/ ; https://www.nngroup.com/articles/pillars-user-delight/
- MO4 [T levels and the 3 s, R rest] WCAG: 2.3.3 (AAA) motion triggered by interaction can be switched off unless essential; 2.2.2 (A) anything moving on its own for over 5 s beside other content needs pause, stop or hide; 2.3.1 (A) no more than three flashes per second; 1.4.2 (A) sound that starts by itself and lasts over 3 s needs a control.
  Source: https://w3.org/WAI/WCAG21/Understanding/animation-from-interactions ; https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide ; https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html ; https://www.w3.org/WAI/WCAG21/Understanding/audio-control.html ; https://www.w3.org/WAI/standards-guidelines/act/rules/aaa1bf/proposed
- MO5 [R] Vestibular triggers: motion over a large part of the screen, spinning, parallax, mismatched directions. Honour prefers-reduced-motion by swapping the movement for a fade or an instant change, not by removing the feedback.
  Source: Head, "Designing Safer Web Animation For Motion Sensitivity", A List Apart, Sep 2015, https://alistapart.com/article/designing-safer-web-animation-for-motion-sensitivity ; web.dev, https://web.dev/articles/prefers-reduced-motion

### 1.14 Perceived performance and Core Web Vitals
- P1 [R; T for the INP date] Good means LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1; poor means LCP > 4 s, INP > 500 ms, CLS > 0.25. A page passes when the 75th percentile of real visits is good, phones and desktops judged separately. INP replaced FID on 12 March 2024.
  Source: web.dev, "How the Core Web Vitals metrics thresholds were defined", https://web.dev/articles/defining-core-web-vitals-thresholds ; https://web.dev/vitals/ ; https://web.dev/blog/inp-cwv-march-12
- P2 [R] Three limits: 0.1 s feels instant, 1 s keeps the train of thought, 10 s loses attention. Doherty and Thadani (IBM, 1982) put the productivity threshold at 400 ms.
  Source: NN/g, https://www.nngroup.com/articles/website-response-times/ ; video https://www.nngroup.com/videos/3-response-time-limits-interaction-design/ ; https://lawsofux.com/doherty-threshold/
- P3 [R; T for the 53 %] Slowness costs visits: bounce probability rises 32 % when load time goes from 1 s to 3 s (Google, 2017); 53 % of mobile visits leave after 3 s (DoubleClick, 2016); a 0.1 s gain lifted retail conversions by 8.4 % (Deloitte, 2020). Shop data: directional only for a free tool.
  Source: https://thinkwithgoogle.com/_qs/documents/57/mobile-page-speed-new-industry-benchmarks.pdf ; https://www.marketingdive.com/news/google-53-of-mobile-users-abandon-sites-that-take-over-3-seconds-to-load/426070/ ; https://web.dev/case-studies/milliseconds-make-millions
- P4 [R] Layout shift comes from media without dimensions, ads, embeds and banners without reserved space, content inserted above existing content, and font swaps. Reserve each ad slot with a minimum height sized for the likeliest creative.
  Source: web.dev, "Optimize Cumulative Layout Shift", https://web.dev/articles/optimize-cls ; Google Publisher Tag, "Minimize layout shift", https://developers.google.com/publisher-tag/guides/minimize-layout-shift
- P5 [R] Fonts: WOFF2, subsets, self-hosting (or preconnect), preloading only what the first screen needs, a deliberate font-display value, fallback metrics matched to avoid shifts.
  Source: web.dev, https://web.dev/articles/font-best-practices
- P6 [R] Waiting feedback: none under about 1 s, a skeleton or spinner for a few seconds, a percent bar beyond about 10 s.
  Source: NN/g, https://nngroup.com/articles/skeleton-screens/ ; https://nngroup.com/articles/progress-indicators

### 1.15 Trust and credibility
- TR1 [R] Stanford's ten guidelines: make accuracy easy to verify; show a real organisation; show expertise; show the people; make contact easy; look professional for your purpose; be useful and easy; update often; restrain promotional content and separate ads from content; avoid every error, typos included.
  Source: Fogg, Stanford Persuasive Technology Lab, "Stanford Guidelines for Web Credibility", 2002, https://credibility.stanford.edu/guidelines
- TR2 [R; T for the journal reference] Looks decide first: in 2,684 people's comments on credibility, 46.1 % cited the visual design, 28.5 % the information structure, 25.1 % the information focus. Appeal judgments made after 50 ms agree closely with those made after longer viewing.
  Source: Fogg et al., "How Do People Evaluate a Web Site's Credibility?", Consumer Reports WebWatch, 2002, https://advocacy.consumerreports.org/research/how-do-people-evaluate-a-web-sites-credibility ; Lindgaard et al., Behaviour & Information Technology 25, 115–126, 2006, https://tandfonline.com/doi/abs/10.1080/01449290500330448
- TR3 [R] Four trust factors on a page: design quality, up-front disclosure, comprehensive-correct-current content, and links to the wider web.
  Source: NN/g, "Trustworthiness in Web Design: 4 Credibility Factors", https://nngroup.com/articles/trustworthy-design/
- TR4 [R] Randomness source: Math.random() is not cryptographically secure; crypto.getRandomValues() is the browser's strong generator.
  Source: MDN, "Crypto: getRandomValues() method", https://developer.mozilla.org/nl/docs/Web/API/Crypto/getRandomValues ; https://developer.mozilla.org/en-US/docs/Glossary/Random_Number_Generator
- TR5 [R; T for the reference] Operational transparency: people value a result more when they can watch the work that produces it, even at the price of a wait. A visible spin is that work. Precedent for verifiable draws: RANDOM.ORG keeps public records of giveaway drawings.
  Source: Buell & Norton, "The Labor Illusion: How Operational Transparency Increases Perceived Value", Management Science 57(9), 2011, https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.1110.1376 ; https://giveaways.random.org/faq
- TR6 [T policy names, R figures] Ads and trust: Google's publisher policies cover ads that interfere with content or invite accidental clicks, ads on screens without publisher content, and more ads than content; for game-like pages AdSense suggests 150 px between the play area and an ad. The Better Ads Standards exclude on phones, among others, pop-ups, large sticky ads and an ad density above 30 % of the main content's height.
  Source: https://support.google.com/publisherpolicies/answer/11035030 ; https://support.google.com/publisherpolicies/answer/11112688 ; https://support.google.com/publisherpolicies/answer/11169917 ; https://support.google.com/adsense/answer/1346295 ; https://support.google.com/webtools/answer/7073774

### 1.16 Calls to action and microcopy
- MC1 [R] A generic "Get started" does not say what will happen and makes people hesitate; the label should name the outcome.
  Source: NN/g, "'Get Started' Stops Users", https://nngroup.com/articles/get-started/
- MC2 [T for the 4 Ss, R rest] Link and button labels should be specific, sincere, substantial and succinct; "Learn more" fails on information scent and when read out of context.
  Source: NN/g, "Better Link Labels: 4 Ss for Encouraging Clicks", https://nngroup.com/articles/better-link-labels/ ; https://nngroup.com/articles/learn-more-links
- MC3 [T] Microcopy has three jobs: inform, influence, interact.
  Source: NN/g, "The 3 I's of Microcopy", https://www.nngroup.com/articles/3-is-of-microcopy/
- MC4 [R] Translation length: the shorter the English string, the more it grows. IBM's table: up to 10 characters, 200–300 %; 11–20, 180–200 %; 21–30, 160–180 %; 31–50, 140–160 %; over 70, 130 %.
  Source: W3C Internationalization, "Text size in translation", 2007, https://w3.org/International/articles/article-text-size
- MC5 [R] Interface wording: the words users already use, sentence case, a verb on each button, one term per action.
  Source: GOV.UK, "Writing for user interfaces", https://gov.uk/service-manual/design/writing-for-user-interfaces ; "Writing for GOV.UK", https://www.gov.uk/guidance/content-design/writing-for-gov-uk ; Nielsen's heuristic 2, https://www.nngroup.com/articles/ten-Usability-heuristics/

### 1.17 Search result snippets
- S1 [R] Google builds the title link from several sources (title element, main visible heading, og:title, other prominent text, link anchors). It asks for a unique, descriptive, concise title per page, no keyword stuffing or boilerplate, the brand added briefly, and the same language and script as the page.
  Source: Google Search Central, "Influencing your title links in search results", https://developers.google.com/search/docs/appearance/title-link
- S2 [R; T for 61 % and 76 %] After its 2021 title system, Google said it still used the title element about 87 % of the time. Independent counts are lower: 61.6 % of 80,959 titles rewritten (Zyppy, 2022), 76 % changed in Q1 2025. Titles of about 51–60 characters were rewritten least.
  Source: https://developers.google.com/search/blog/2021/09/more-info-about-titles ; https://zyppy.com/seo/google-title-rewrites/ ; https://searchengineland.com/google-changed-76-of-title-tags-in-q1-2025-heres-what-that-means-454847
- S3 [R] Snippets come mainly from the page's own content; the meta description is used when it describes the page better. Google sets no length limit and truncates to fit the device; each page needs its own description with concrete facts.
  Source: Google Search Central, "Control your snippets in search results", https://developers.google.com/search/docs/appearance/snippet
- S4 [R; T for Portent] Google rewrote meta descriptions 62.78 % of the time in Ahrefs' sample and over 70 % in Portent's.
  Source: https://ahrefs.com/blog/meta-description-study/ ; https://www.searchenginejournal.com/google-rewrites-meta-descriptions-over-70-of-the-time/382140
- S5 [U] Display limits are not documented by Google. SEO tools quote about 600 px (roughly 50–60 characters) for titles, and about 920 px on desktop and 680 px on phones (roughly 155 and 120 characters) for descriptions.
  Source (pointers, not read): https://zyppy.com/title-tags/meta-title-tag-length/ ; https://www.sistrix.com/?p=151231 ; https://searchengineland.com/title-tag-length-388468
- S6 [T for Sistrix, R for Backlinko] Position dominates click-through: the first organic result gets about 28.5 % (Sistrix) or 27.6 % (Backlinko), about ten times the tenth. Within a position, Backlinko saw the best rate for titles of 40–60 characters and a small gain for positive wording (correlations, not experiments).
  Source: https://www.blogdumoderateur.com/?p=52743 ; https://backlinko.com/google-ctr-stats

## 2. Courses and books worth following
One line each: what it is, and the one idea that matters most for this site.
1. Nielsen Norman Group, articles and UX Certification (nngroup.com) — evidence before taste: visible navigation and plain labels beat clever ones (N1, K3).
2. Krug, "Don't Make Me Think, Revisited" (3rd ed., 2014) — a screen must explain itself; halve the words, twice (R2). https://pearson.com/en-us/subject-catalog/p/don-t-make-me-think-revisited-a-common-sense-approach-to-web-usability/P200000000385/9780133597264
3. Norman, "The Design of Everyday Things" (revised 2013) — signifiers, mapping, feedback: a control sits beside what it changes and every action gets a visible answer. https://jnd.org/the-design-of-everyday-things-revised-and-expanded/
4. Wathan & Schoger, "Refactoring UI" (2018) — hierarchy by de-emphasis, fixed spacing and type scales, fewer borders (L2, CO5). https://refactoringui.com/
5. Yablonski, "Laws of UX" (site; O'Reilly book, 2nd ed.) — Jakob's law: be the wheel tool people already know (C5). https://lawsofux.com/ ; https://oreilly.com/library/view/laws-of-ux/9781098146955/ch04.html
6. Material Design 3 and the Android design docs — 48-dp targets, emphasis levels for buttons, window size classes (M2, L6).
7. Apple Human Interface Guidelines — 44-pt targets, one or two prominent buttons, about five segments at most (K2, K4, M2).
8. GOV.UK Government Design Principles and Design System — start with user needs, do less; scepticism about FAQs and accordions (A3, A4). https://gov.uk/guidance/government-design-principles
9. Baymard Institute, research articles — form and readability rules drawn from large-scale usability testing: one column, labels above, 50–75 characters (F2, F4, T1).
10. Google UX Design Professional Certificate (Coursera) — the process habit: test with about five people before shipping; Nielsen (19 Mar 2000 [T]) estimated five users reveal about 85 % of problems [R]. https://www.coursera.org/professional-certificates/google-ux-design ; https://nngroup.com/articles/why-you-only-need-to-test-with-5-users/
Also worth a place on the shelf: WCAG 2.2 itself (https://w3.org/TR/WCAG/), web.dev's Learn courses, Wroblewski's "Web Form Design", Hoober's "Touch Design for Mobile Interfaces", Butterick's "Practical Typography" (https://practicaltypography.com/).

## 3. What the best wheel sites do
Limit: the tool showed titles and URLs only, so no review text (Reddit, app stores, Trustpilot, Product Hunt) could be read. Three kinds of statement, kept apart.

OBSERVED TODAY (titles and URLs in search results)
- W1 Fairness is the genre's standing doubt: independent pages carry titles such as "Is Wheel of Names Fair? Can It Be Rigged?", "Can a Random Wheel Really Be Fair?", "How we use the Web Crypto API to build a truly fair random name picker wheel".
  URLs: https://allwheel.pages.dev/blog/is-wheel-of-names-fair ; https://spinwheelifyofficial.blogspot.com/2026/04/can-random-wheel-really-be-fair.html ; https://dev.to/ismailgunaydin/how-we-use-the-web-crypto-api-to-build-a-truly-fair-random-name-picker-wheel-4565
- W2 Wheel of Names is the reference everyone positions against: "7 best alternatives to Wheel of Names in 2026", an AlternativeTo page, many look-alike sites.
  URLs: https://ahaslides.com/blog/alternative-to-wheel-of-names/ ; https://alternativeto.net/software/wheel-of-names/about/ ; https://wheelofnames.com/ ; https://pickerwheel.com/
- W3 Teachers are a core, vocal audience: "Best Spinners and Pickers for Online Learning", "Teaching Tips Thursday: Wheel of Names", "Which spin wheel is best for the classroom", "Benefits of using randomised selection tools to enhance student engagement in the classroom".
  URLs: https://www.weareteachers.com/online-spinners-and-pickers/ ; https://blogs.chapman.edu/academics/2021/03/25/teaching-tips-thursday-wheel-of-names/ ; https://www.techloy.com/which-spin-wheel-is-best-for-the-classroom/ ; https://icie.ieseg.fr/author/anaisandreosso/
- W4 "Free" and "no sign-up" are promised in the very titles of competing pages ("Free tool · No sign-up needed", "#1 Free Name Picker Wheel Online"). App-store names follow one formula: "Spin The Wheel - Random Picker", "Picker Wheel - Spin Decisions".
  URLs: https://wheel-of-names.pythonware.com/ ; https://namesonwheel.github.io/ ; https://apps.apple.com/app/id1467343690 ; https://apps.apple.com/app/id6504763525
- W5 Review hubs exist but were unreadable here: Trustpilot lists 44 reviews for spinthewheel.io; Product Hunt has a reviews page for a "Wheel of Names" product.
  URLs: https://nl.trustpilot.com/review/spinthewheel.io ; https://www.producthunt.com/products/wheel-of-names-free-random-picker/reviews
- W6 Side finding about our own site: the preview host is in a search index — https://lucky-draw-guru.pages.dev/blog/is-wheel-of-names-really-random appeared twice in today's results. Check that the pages.dev host is noindexed or redirected, so it does not duplicate realwheelpicker.com.

RECALLED, NOT RE-OBSERVED TODAY (from prior knowledge of the sites; may be out of date — open the sites to confirm)
- W7 wheelofnames.com: the wheel fills the left and centre; an entries panel sits on the right (Entries and Results tabs, one name per line, Shuffle and Sort); the wheel itself is the spin control; the result opens in a dialog with a remove-winner button, confetti and sound; the top bar is a row of text commands (Customize, New, Open, Save, Share, Gallery); its FAQ answers the rigging question.
- W8 pickerwheel.com: a spin button in the hub of the wheel; an inputs panel beside it; modes for normal, elimination and accumulation; optional weights; a menu of sibling wheels; long how-to and FAQ text under the tool; ads, with a paid ad-free plan.
- W9 Shared conventions: tool before text; the list editable without leaving the wheel; fullscreen; sound toggle; share link; remove-the-winner flow; no account needed to spin.

INFERENCE (mine, to be tested)
- W10 The genre has set expectations (C5): wheel visible at once, tap the wheel to spin, entries beside it on desktop and below it on phones, a result dialog offering "remove and spin again".
- W11 Likely praise: instant start, no account, customisation. Likely complaints: ads close to the wheel, suspicion of rigging, lists lost on reload. None of this could be confirmed from review text today.

## 4. Thirty recommendations for realwheelpicker.com, ranked by expected impact
Each is one sentence; the brackets name the findings that justify it. "House value" marks a number no source gives.
1. Render the first screen as static, size-reserved HTML and CSS (wheel box with a fixed aspect ratio, ad slots with a min-height, consent banner as a fixed overlay) so that phone field data reach CLS ≤ 0.1 and INP ≤ 200 ms at the 75th percentile. [P1, P3, P4, CK5]
2. Keep the featured tools as visible text links in the bar from 600 px of width, and on phones show the top two or three as visible links beside a labelled "More tools" entry instead of a lone hamburger icon. [N1, N2, L6]
3. Keep exactly one filled button per screen, the launch button, and also let a tap on the wheel start the spin, since that is the genre's habit. [K4, C3, C4, C5, W7, W10]
4. Make every tappable element at least 44×44 CSS px (48 px high for the launch button and anything on the bottom edge), 8 px apart, and give every input a 16 px font. [M1, M2, M4, M5]
5. Put one line about fairness directly under the wheel and on the result card (drawn in the browser by the cryptographic generator, nothing sent to a server), linking to the method and verification page. [TR1, TR3, TR4, TR5, W1]
6. Show a consent banner whose first layer has "Accept all" and "Reject all" in the same size and style plus a "Customise" link, as a bottom overlay that never moves the page, and keep a permanent "Cookies" link in the footer. [CK1, CK2, CK3, CK5, FO3]
7. Keep every ad at least 150 px, or one full content block, away from the wheel, the launch button and the list tools, use no sticky or overlay ad on tool screens, and hold phone ad density under 30 % of the content height. [TR6, C6]
8. Replace confirmations on Clear, Remove and Reset by the immediate action plus an "Undo" toast of about 6–8 s (house value), and keep "Clear" low-emphasis and away from the launch button. [K5]
9. Build the result card with the winner in large type, the winner's chance when weights differ, a primary "Spin again", a secondary "Remove winner and spin again", and sharing, leaving the wheel visible behind and closing on outside tap or Esc. [MO2, MO3, W7, W9]
10. On the weighted wheel, keep the "this wheel is weighted" caption in the same viewport as the wheel in every state (normal, fullscreen, embed, shared link) at 4.5:1 or better, and print the odds on the result card. [TR1, TR3, CO1]
11. When prefers-reduced-motion is set, replace the rotation by a fade of at most 500 ms to the result with no confetti, and give everyone a visible "Skip" during the spin. [MO1, MO4, MO5]
12. Give every icon a visible text label (bar, tiles, list tools), name the overflow entry "More tools", and never rely on a tooltip. [K3, N3]
13. Use a switch only for an instant on/off whose label names the ON state, a segmented control for two to five exclusive views, and a checkbox wherever Save or Apply follows. [K1, K2]
14. Label the entries box above the field ("Names — one per line"), drop any placeholder used as a label, accept newline, comma, semicolon and tab on paste, show a live count, and keep the list in local storage. [F1, F3, F5, W11]
15. Edit weights with a number field that has − and + steppers and accepts typing, showing the resulting percentage live beside it, and use no slider. [K6, F4]
16. Show the tool complete and uncropped on the first screen and add a visible sign that the page continues, such as the next heading peeking by 24–40 px or a "How it works ↓" link. [R3, R6]
17. Rewrite the text under each tool with headings that state the answer, the conclusion in the first sentence, paragraphs of three lines at most and steps as lists, aiming at half the current word count. [R1, R2, R4]
18. Keep text on one start-aligned axis, 60–70 characters wide on desktop, and swap image and text sides only where the image explains a step. [R5, T1]
19. Keep four to six real questions in native details/summary elements that can stay open together, with the keyword first in each question, move answers that explain a control next to that control, and add no FAQ markup for search features. [A1, A2, A3, A4, A5]
20. Set body text at 16–18 px with line-height 1.5, titles at 1.15–1.25, and capitals only on labels of one or two words with added letter-spacing. [T1, T2, T3, T5]
21. Run a contrast pass: 4.5:1 for text (3:1 from 24 px, or 18.7 px bold), 3:1 for input boundaries, switch tracks and focus rings on white cards, and an automatic dark or light label per wheel slice and per coloured tile. [CO1, CO5]
22. Present each tool as colour plus glyph plus name, always together, and check the palette under protan and deutan simulation. [CO2, C4]
23. Use no fixed-width buttons, allow labels to wrap to two lines, budget 100–200 % extra length for English strings of ten characters or fewer, and take screenshots in German, Russian, Vietnamese, Hindi, Thai and Arabic for every new string. [MC4, M6]
24. Leave the title of /tirage-au-sort-pondere alone; on pages already ranking on page one, test titles of 55–60 characters at most with the query words first and the brand last, give each page a unique description that opens with a concrete benefit, and expect no click gain from snippet edits on pages ranked beyond 20. [S1, S2, S3, S4, S6]
25. Put on every page a footer with who runs the site and how to reach them, the legal notice, privacy, cookies, the language switcher and the full list of tools. [FO1, FO2, FO3, TR1]
26. Limit persistent chrome on phones to a header of 56 px at most (or one that hides on scroll-down) and a launch foot that never covers the wheel, and never stack header, foot, banner and ad together. [N6, TR6]
27. Serve self-hosted WOFF2 subsets per script, preload only the title face used on the first screen, and match the fallback font's metrics to avoid shifts. [P4, P5]
28. Show a pressed state within 100 ms on every control, spin for about 4–5 s with ease-out (house value to test) and expose the duration under "More options". [P2, MO1, C1]
29. Offer a dark theme only as an option that follows prefers-color-scheme, with surfaces near #121212, desaturated accents and contrast re-checked, light staying the default. [CO4]
30. Before release, watch five people (a teacher, a giveaway host, a party host, a parent, a shopkeeper) do two tasks on a phone — draw one of ten names, build a 70/30 wheel — and fix whatever two of them stumble on. [section 2, item 10]

## 5. Corrections to CHARTER.md
What the sources contradict or nuance, rule by rule. Rules not listed (1, 4, 5, 8, 20, 21) stand as written.
- Rule 2 — Right for desktop (27 % against 48–50 %). Add the phone figures (57 % against 86 %) and the remedy when there are more than four destinations: visible priorities plus a menu. [N1, N2]
- Rule 3 — The "5–7" cap is not supported by its citations. Miller's number concerns recall and NN/g says it does not apply to visible menus; Hick gives a logarithmic cost, not a threshold; choice-overload evidence is mixed. Keep small groups, justify them by scanning cost and grouping, and use platform caps where they exist (about five segments, three to five bar destinations). [C1, C2, L1, K2, N5]
- Rule 6 — "2–3 exclusive views" is a house choice: Apple allows about five segments on a phone. [K2]
- Rule 7 — Stands. NN/g counts very few universal icons, so "More tools" must be a word, and the close "×" still needs an accessible name. [K3]
- Rule 9 — 44 px is Apple's figure and WCAG's AAA level; AA is 24 px with a spacing alternative; the 8-px gap comes from Android. Targets on screen edges deserve more. The 16-px input rule is browser behaviour reported by developers, not an Apple guideline. [M1, M2, M4, M5]
- Rule 10 — Add the definition of large text (24 px, or about 18.7 px bold) and that 3:1 also covers states and focus indicators; disabled controls are exempt. [CO1]
- Rule 11 — Bringhurst's 45–75 describes one print-like column; Baymard says 50–75; WCAG AAA allows 80; a phone line of 35–45 characters is normal. "No all caps" holds for sentences, while one- or two-word glance labels may be uppercase. Line-height 1.5 is for paragraphs; titles need less. [T1, T2, T5]
- Rule 12 — "Borders last" must not break SC 1.4.11: an input or a switch still needs a 3:1 boundary or an equivalent cue. [CO1, L1, L2]
- Rule 13 — 60-30-10 has no research behind it (a decorators' rule of thumb). Keep the restraint, and cite instead the isolation effect, colour-not-alone and the visual-complexity findings. [CO3, C4, CO2, L4]
- Rule 14 — Jakob's law supports "wheel first, list beside it, tap the wheel to spin"; it does not support page-centring: as recalled (W7, not re-observed) the reference site puts the wheel left of a list panel. Centring is an aesthetic choice with some support in L3. "Nothing cropped" also needs the continuation cue of R6.
- Rule 15 — Add INP ≤ 200 ms at the 75th percentile as the measurable form of "at once". Peak–end comes from research on discomfort, so "the result is the peak" is a design hypothesis, and it only pays once the basics work. [P1, MO2, MO3]
- Rule 16 — "Alternating layouts for rhythm" runs against NN/g's zigzag findings (R5; re-read that article before deciding). A FAQ accordion is fine on phones, but sources disagree on FAQs as a format (A2 against A3) and FAQ rich results no longer exist (A5).
- Rule 17 — Legal belongs in the footer (FO1–FO3). Trust does not: it forms within 50 ms from design quality and grows with up-front disclosure, so one fairness line belongs beside the tool. [TR2, TR3]
- Rule 18 — Name the criteria (MO4) and specify the reduced-motion replacement (a fade, no rotation, no confetti) rather than only "respect". [MO5]
- Rule 19 — The thresholds are "≤", judged at the 75th percentile of field data, phones and desktops separately. The consent banner and ad slots are the main CLS and INP risks. [P1, P4, CK5]
- Rule 22 — Supported: Google rewrites most titles anyway, so look at the title actually displayed before editing one. [S2]
- Decisions "Undo instead of a confirm" and "three option rows, then More options" — Supported. [K5, C1]
- Decision "odds hidden by default on the weighted wheel" (not reopened) — It leans against up-front disclosure (TR3) and against the natural reading of slice area as chance, so the caption carries the honesty of the screen: see recommendation 10.
- Missing from the charter — Rules for the consent banner (1.12), for ad placement (TR6, C6) and for translation length (MC4).
