# Northstar Policies & Procedures

A fictional Western Australian employee reference portal for teaching and scenario work. Plain HTML, Bulma 1.0.2, CSS and browser JavaScript; no backend, database, runtime package dependencies or build step.

## Preview and deployment

Run `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/`. The site can also be opened directly from `index.html`; it uses regular scripts rather than fetch or ES modules. JavaScript is required to display the catalogue and documents. A no-script message explains how to request an alternative format.

Deploy the repository root to GitHub Pages (Settings → Pages → Deploy from a branch). All internal paths are relative, including document query-string links, so project subpaths work. `.nojekyll` is retained. Bulma remains pinned to the existing jsDelivr CDN URL; a network connection is needed to load it.

## Architecture and routes

- `index.html`: employee dashboard and title-search modal.
- `policies.html`: library of policies, procedures, standards and guides, with category, type, status and owner filters.
- `standard-operating-procedures.html`: dedicated procedure library.
- `categories.html`: ten topic areas.
- `document.html?id=<slug>`: shared document layout, metadata, contents navigation, references and print action.
- `help.html`: fictional role contacts, accessibility information and document feedback instructions.
- `forms.html`: request preparation checklists; these do not submit or store data.
- `whs.html`, `ethics.html`, `intellectual-property.html`: preserved entry points to the corresponding expanded documents.

`assets/data/catalogue.js` contains category definitions and authored requirements. Each row uses `title | summary | requirements`, with `~` separating requirements. `assets/data/procedures.js` contains task-specific preparation, steps, outcomes and records. Avoid literal `|` and `~` in prose because they delimit fields.

`assets/data/documents.js` assembles these into one document model: identifiers, slugs, metadata, sections, keywords, references and cross-references. Shared category-level scope and responsibility statements keep ownership consistent; requirements and task instructions are authored per document. This file also records specific revisions and separate draft/archive examples. Dates and approvals are fictional authored metadata, not inferred from the current date.

`assets/js/views.js` holds reusable escaped HTML views and search ranking. `assets/js/site.js` composes the selected page and manages navigation, filters, pagination and the modal. `assets/css/site.css` adds Northstar typography, responsive layouts, focus states and print rules to Bulma components.

## Content maintenance

1. Add or revise a row in the appropriate content file. For task procedures, supply all eight fields documented at the top of `procedures.js`.
2. Review the assembled sections and add specific metadata or references in `documents.js` where needed. Keep existing slugs stable; changing a title changes its derived slug unless an explicit override is added.
3. Link related documents by slug. Check approval authority, record ownership and consistency with linked documents.
4. Record the version, effective date, review date and substantive change. Drafts must not have an effective date or imply approval. Superseded versions must link to their replacement.
5. Run `node scripts/check-content.cjs` and inspect the affected pages.

There are 140 documents across ten categories, including the retained intellectual property policy, 21 task-oriented procedures, and separate draft and superseded examples. Published search includes Current and Under review; drafts and superseded versions require an explicit library status filter. Under review does not mean withdrawn. The modal searches titles only, ranks exact and beginning-of-title matches first, and excludes draft/archive examples. The library also searches summaries, categories, owners and keywords. Library filters are reflected in shareable query strings; results paginate in groups of 12.

## Verification

`node scripts/check-content.cjs` needs only Node.js. It checks identifiers, required fields, procedural steps, cross-references, rendered local links, search ranking and missing content.

`scripts/browser-check.cjs` is an optional Puppeteer regression script. Use an existing installation of Puppeteer or Puppeteer Core; no testing package is needed by the deployed portal. Set `PUPPETEER_MODULE` to that module's path, `CHROME_PATH` to the Chrome executable and optionally `NORTHSTAR_URL` to the preview URL. Run `node scripts/browser-check.cjs` while the preview server is running. Screenshots go to `/tmp/northstar-review` by default (`SCREENSHOT_DIR` overrides this).

The browser suite covers 375, 430, 768, 1024 and 1440px; page overflow; mobile navigation; search focus and keyboard activation; focus trapping and restoration; outside-click and Escape dismissal; filters; pagination; lifecycle notices; old URLs; unknown documents; and runtime errors. Visual review should accompany automated checks. Keyboard and browser checks do not constitute formal accessibility certification.

## Teaching boundaries and reference material

Contact addresses use the reserved `.example` domain. They are displayed as examples, not operational mail links. Requests and incident reports must use the trainer's nominated channel. Do not submit real personal information to this teaching resource.

Purchasing thresholds, response targets and approval arrangements are fictional internal rules. They do not establish legal compliance. Safety content references the WA WHS framework; privacy content asks the Privacy Officer to determine applicable coverage rather than assuming every Privacy Act provision applies.

Official guidance consulted for the relevant content:

- [WorkSafe WA: incident notification guidance](https://www.worksafe.wa.gov.au/sites/default/files/announcements/231149_GL_IncidentNotification.pdf)
- [OAIC: small business and Privacy Act coverage](https://www.oaic.gov.au/privacy/privacy-guidance-for-organisations-and-government-agencies/organisations/small-business)
- [OAIC: Notifiable Data Breaches](https://www.oaic.gov.au/privacy/notifiable-data-breaches)
- [Fair Work Ombudsman: flexible working arrangements](https://www.fairwork.gov.au/employment-conditions/flexibility-in-the-workplace/flexible-working-arrangements)

The portal's internal 21-day response target extends to all flexibility requests. It is not a claim that all employees have the same statutory eligibility. Content is illustrative, not legal advice, and should be reviewed before reuse outside training.
