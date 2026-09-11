/* Reusable, escaped HTML views. No external rendering or search dependencies. */
window.Northstar = (() => {
  const documents = window.NORTHSTAR_DOCUMENTS;
  const categories = window.NORTHSTAR_CATEGORIES;
  const escape = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const category = (id) => categories.find((c) => c.id === id);
  const bySlug = (id) => documents.find((d) => d.slug === id);
  const url = (d) =>
    `document.html?id=${encodeURIComponent(typeof d === "string" ? d : d.slug)}`;
  const date = (value) =>
    value
      ? new Date(`${value}T00:00:00Z`).toLocaleDateString("en-AU", {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        })
      : "Not applicable";
  const status = (d) =>
    `<span class="tag status-${d.status.toLowerCase().replace(" ", "-")}">${escape(d.status)}</span>`;
  const link = (d) => `<a href="${url(d)}">${escape(d.title)}</a>`;
  const heading = (title, description, eyebrow = "Employee reference portal") =>
    `<header class="page-heading"><p class="eyebrow">${escape(eyebrow)}</p><h1 class="title is-2">${escape(title)}</h1><p class="intro">${escape(description)}</p></header>`;
  const crumbs = (items) =>
    `<nav class="breadcrumb is-small" aria-label="Breadcrumb"><ul><li><a href="index.html">Home</a></li>${items.map((item, i) => `<li${i === items.length - 1 ? ' class="is-active"' : ""}>${i === items.length - 1 ? `<span aria-current="page">${escape(item.label)}</span>` : `<a href="${escape(item.href)}">${escape(item.label)}</a>`}</li>`).join("")}</ul></nav>`;
  const contactRoles = [
    [
      "people",
      "People and Culture Team",
      "Employment, leave, workplace concerns and document feedback.",
      "people",
    ],
    [
      "ict",
      "ICT Service Desk",
      "System access, equipment, suspicious messages and urgent cyber incidents.",
      "ict",
    ],
    [
      "whs",
      "WHS Coordinator",
      "Hazards, injuries, safety controls and emergency preparation.",
      "whs",
    ],
    [
      "privacy",
      "Privacy Officer",
      "Personal information requests, sharing questions and data breaches.",
      "privacy",
    ],
    [
      "finance",
      "Finance Team",
      "Purchases, delegation checks, claims and supplier records.",
      "finance",
    ],
    [
      "risk",
      "Risk and Compliance",
      "Conflicts, governance, records, confidential concerns and policy exceptions.",
      "risk",
    ],
    [
      "ai",
      "AI Governance Contact",
      "Use-case assessments, service approvals and responsible AI guidance.",
      "ai",
    ],
    [
      "facilities",
      "Facilities Team",
      "Site access, keys, visitors, lost property and building issues.",
      "facilities",
    ],
    [
      "customers",
      "Customer Services Lead",
      "Service complaints, communication barriers and external engagements.",
      "customers",
    ],
    [
      "operations",
      "Operations Team",
      "Operational continuity, sustainability and work planning.",
      "operations",
    ],
  ];
  function header(page) {
    const active = page === "document" ? "policies" : page;
    return `<a class="skip-link" href="#main">Skip to content</a><header class="site-header"><nav class="navbar site-navbar" aria-label="Primary navigation"><div class="container"><div class="navbar-brand"><a class="navbar-item site-brand" href="index.html"><span class="brand-mark" aria-hidden="true">✦</span><span>Northstar<span class="brand-caption">Policies & procedures</span></span></a><button class="navbar-burger" aria-label="Open navigation" aria-controls="siteNav" aria-expanded="false"><span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span></button></div><div id="siteNav" class="navbar-menu"><div class="navbar-end">${[
      ["home", "index.html", "Home"],
      ["policies", "policies.html", "Policies"],
      ["procedures", "standard-operating-procedures.html", "Procedures"],
      ["categories", "categories.html", "Categories"],
      ["help", "help.html", "Help & contacts"],
    ]
      .map(
        ([key, href, label]) =>
          `<a class="navbar-item${active === key ? " is-active" : ""}" href="${href}"${active === key ? ' aria-current="page"' : ""}>${label}</a>`,
      )
      .join(
        "",
      )}<div class="navbar-item"><button class="button is-light is-small" data-open-search aria-haspopup="dialog">Search <span class="shortcut" aria-hidden="true">/</span></button></div></div></div></div></nav></header>`;
  }
  function footer() {
    return `<footer class="footer site-footer"><div class="container"><div class="footer-top"><a class="site-brand" href="index.html">Northstar</a><nav aria-label="Footer"><a href="policies.html">Policies and Procedures</a><a href="help.html#people">People and Culture</a><a href="help.html#ict">ICT Support</a><a href="help.html#whs">WHS</a><a href="${url("privacy-policy")}">Privacy</a><a href="help.html#accessibility">Accessibility</a><a href="help.html#feedback">Document feedback</a></nav></div><p class="muted is-size-7">Northstar — Fictional training organisation · Western Australia</p><p class="muted is-size-7">Illustrative organisational requirements for learning. This portal is not legal advice. Printed copies are uncontrolled.</p></div></footer>`;
  }
  function card(d) {
    return `<article class="card document-card"><div class="card-content"><div class="document-labels"><span class="eyebrow">${escape(d.documentType)}</span>${status(d)}</div><h3 class="title is-5">${link(d)}</h3><p>${escape(d.summary)}</p><div class="card-meta"><p>${escape(category(d.category).name)}</p><p>Version ${escape(d.version)} · Reviewed ${date(d.reviewedDate)}</p></div><a class="document-action" href="${url(d)}">View ${d.documentType.toLowerCase()} <span aria-hidden="true">→</span><span class="sr-only">: ${escape(d.title)}</span></a></div></article>`;
  }
  function result(d) {
    return `<a class="search-result" href="${url(d)}"><span class="result-title">${escape(d.title)}</span><span class="result-meta">${escape(category(d.category).name)} · ${escape(d.documentType)} · ${escape(d.status)}</span><span class="result-description">${escape(d.summary)}</span></a>`;
  }
  function categoryGrid(level = 3) {
    return `<div class="category-grid">${categories.map((c, i) => `<a class="category-link" href="policies.html?category=${c.id}"><span class="category-number" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><div><h${level}>${escape(c.name)}</h${level}><p>${escape(c.description)}</p><span class="muted is-size-7">${documents.filter((d) => d.category === c.id && !["Draft", "Superseded"].includes(d.status)).length} published documents</span></div><span class="category-arrow" aria-hidden="true">↗</span></a>`).join("")}</div>`;
  }
  function home() {
    const recent = documents
      .filter((d) => d.documentType === "Policy" && d.status === "Current")
      .sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate))
      .slice(0, 3);
    return `${heading("Northstar Policies & Procedures", "Find Northstar policies, procedures and guidance for everyday work.", "Welcome to Northstar")}
      <section class="home-search" aria-labelledby="find-policy"><h2 id="find-policy" class="label">Find a policy</h2><button class="search-trigger" data-open-search aria-haspopup="dialog"><span aria-hidden="true">⌕</span><span>Search policies by name…</span><span class="search-trigger-hint" aria-hidden="true">Search <kbd>/</kbd></span></button><p class="muted is-size-7 mt-2">Search policies and procedures by title, or <a href="policies.html">browse the full library</a>.</p></section>
      <section class="section-block" aria-labelledby="everyday"><div class="section-heading"><h2 id="everyday" class="title is-4">Everyday tasks</h2><a href="standard-operating-procedures.html">All procedures <span aria-hidden="true">→</span></a></div><div class="quick-actions">${[
        [
          "report-a-workplace-incident",
          "Report an incident",
          "Safety & wellbeing",
        ],
        ["request-annual-leave", "Request leave", "People & Culture"],
        ["report-a-phishing-email", "Report phishing", "ICT support"],
        ["request-system-access", "Request access", "Systems & accounts"],
      ]
        .map(
          ([id, title, sub]) =>
            `<a href="${url(id)}"><span class="quick-action-title">${title} <span aria-hidden="true">↗</span></span><span class="muted is-size-7">${sub}</span></a>`,
        )
        .join("")}</div></section>
      <section class="section-block" aria-labelledby="frequent"><div class="section-heading"><h2 id="frequent" class="title is-4">Frequently accessed</h2><span class="muted is-size-7">Essentials for everyday work</span></div><div class="frequent-links">${["code-of-conduct", "acceptable-use-of-ict-policy", "working-from-home-remote-work-policy", "artificial-intelligence-acceptable-use-policy"].map((id) => `<a href="${url(id)}">${escape(bySlug(id).title)} <span aria-hidden="true">→</span></a>`).join("")}</div></section>
      <section class="section-block" aria-labelledby="browse"><div class="section-heading"><h2 id="browse" class="title is-4">Browse by category</h2><a href="categories.html">Explore categories <span aria-hidden="true">→</span></a></div>${categoryGrid()}</section>
      <section class="section-block" aria-labelledby="recent"><div class="section-heading"><h2 id="recent" class="title is-4">Recently updated policies</h2><a href="policies.html">View library <span aria-hidden="true">→</span></a></div><div class="document-grid">${recent.map(card).join("")}</div></section>
      <section class="section-block" aria-labelledby="attention"><h2 id="attention" class="title is-4">Needs your attention</h2><div class="attention-layout"><div class="notice"><p class="eyebrow">Updated guidance</p><h3 class="title is-5">Using AI at work?</h3><p>Review the updated generative AI requirements before your next AI-assisted task. Check facts, protect information and record material assistance.</p><a href="${url("generative-ai-policy")}">Read the Generative AI Policy →</a></div><div class="notice notice-neutral"><p class="eyebrow">Review in progress</p><h3 class="title is-5">Personal devices at work</h3><p>The BYOD policy is under review. Published controls still apply; send feedback to ICT before 30 September 2026.</p><a href="${url("bring-your-own-device-policy")}">Review the BYOD requirements →</a></div></div></section>
      <section class="section-block help-strip" aria-labelledby="help-title"><div><h2 id="help-title" class="title is-4">A little help finding your way</h2><p class="muted">Ask the team responsible for your question.</p></div><div><a href="help.html#people">Contact People & Culture →</a><a href="help.html#ict">Contact ICT Support →</a><a href="help.html#feedback">Suggest a document correction →</a><a href="forms.html">Forms & request checklists →</a></div></section><aside class="emergency-note"><strong>Emergency or immediate danger?</strong> In Australia, call <a href="tel:000">000</a>. Follow your site emergency plan. <a href="${url("report-a-workplace-incident")}">Incident reporting guidance →</a></aside>`;
  }
  function library(procedures = false) {
    return `${crumbs([{ label: procedures ? "Procedures" : "Policies" }])}${heading(procedures ? "Procedures" : "Policy library", procedures ? "Practical steps, clear responsibilities and the records you need to keep." : "Search by name, topic or team. Find the requirements that apply to your work.")}
    <form id="library-filters" role="search" aria-label="Filter documents"><div class="field"><label class="label" for="library-query">Search ${procedures ? "procedures" : "the library"}</label><div class="control"><input class="input is-medium" id="library-query" name="q" type="search" placeholder="Try remote access, leave or security…"></div></div><div class="filter-grid">${[
      ["category", "Category", categories.map((c) => [c.id, c.name])],
      [
        "type",
        "Document type",
        (procedures
          ? ["Procedure"]
          : ["Policy", "Procedure", "Standard", "Guide"]
        ).map((t) => [t, t]),
      ],
      [
        "status",
        "Status",
        ["Current", "Under review", "Draft", "Superseded"].map((t) => [t, t]),
      ],
      [
        "owner",
        "Department / owner",
        [...new Set(categories.map((c) => c.owner))].map((t) => [t, t]),
      ],
    ]
      .map(
        ([id, label, options]) =>
          `<div class="field"><label class="label" for="filter-${id}">${label}</label><div class="select is-fullwidth"><select id="filter-${id}" name="${id}"${procedures && id === "type" ? " disabled" : ""}><option value="">${id === "status" ? "Published (current & under review)" : `All ${id === "category" ? "categories" : id === "type" ? "types" : "owners"}`}</option>${options.map(([value, text]) => `<option value="${escape(value)}"${procedures && value === "Procedure" ? " selected" : ""}>${escape(text)}</option>`).join("")}</select></div></div>`,
      )
      .join(
        "",
      )}</div><div class="filter-bottom"><p class="muted is-size-7">Drafts and superseded versions appear only when selected in Status.</p><button class="button is-light" type="reset">Clear filters</button></div></form>
    <section class="section-block" aria-labelledby="results-title"><div class="section-heading"><h2 class="title is-4" id="results-title">Documents</h2><p id="result-count" class="muted" role="status" aria-live="polite"></p></div><div id="library-results" class="document-grid"></div><div id="pagination" class="pagination-controls"></div></section>`;
  }
  function metadata(d) {
    return `<dl class="metadata">${[
      ["Policy owner", d.owner],
      ["Approved by", d.approvedBy],
      ["Version", d.version],
      [
        "Effective date",
        d.effectiveDate ? date(d.effectiveDate) : "Not yet effective",
      ],
      ["Next review", date(d.reviewDate)],
      ["Classification", d.classification],
      ["Status", d.status],
    ]
      .map(
        ([key, value]) =>
          `<div><dt>${d.documentType === "Procedure" && key === "Policy owner" ? "Procedure owner" : key}</dt><dd>${escape(value)}</dd></div>`,
      )
      .join("")}</dl>`;
  }
  function documentPage(d) {
    if (!d)
      return `${heading("Document not found", "This link does not identify a document in the Northstar library.")}<a class="button is-link" href="policies.html">Browse the policy library</a>`;
    const cat = category(d.category);
    const related = d.relatedDocuments.map(bySlug).filter(Boolean);
    const procedure = d.documentType === "Procedure";
    const anchors = d.sections.map((s) => ({
      label: s.heading,
      id: s.heading.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    }));
    anchors.push(
      {
        label: procedure
          ? "Related documents"
          : "Related procedures & policies",
        id: "related-documents",
      },
      { label: "Help and contacts", id: "help-and-contacts" },
      { label: "References", id: "references" },
      { label: "Document control", id: "document-control" },
    );
    return `${crumbs([{ label: procedure ? "Procedures" : "Policies", href: procedure ? "standard-operating-procedures.html" : "policies.html" }, { label: cat.name, href: `policies.html?category=${cat.id}` }, { label: d.title }])}
      <header class="page-heading document-heading"><div class="document-labels"><p class="eyebrow">${escape(d.id)} · ${escape(d.documentType)}</p>${status(d)}</div><h1 class="title is-2">${escape(d.title)}</h1><p class="intro">${escape(d.summary)}</p><div class="document-tools"><a href="policies.html?category=${cat.id}">${escape(cat.name)}</a><button class="button is-small is-light" id="print-document">Print document</button></div></header>
      ${d.statusNote ? `<aside class="notice lifecycle-notice"><strong>${escape(d.status)}</strong><p>${escape(d.statusNote)}</p>${["Draft", "Superseded"].includes(d.status) ? `<a href="${url(d.relatedDocuments[0])}">Open the current policy →</a>` : ""}</aside>` : ""}
      <div class="document-layout"><aside class="document-sidebar"><details class="toc" open><summary>On this page</summary><nav aria-label="On this page">${anchors.map((a) => `<a href="#${a.id}">${escape(a.label)}</a>`).join("")}</nav></details><div class="sidebar-contact"><p class="label">Document owner</p><p>${escape(d.owner)}</p><a href="help.html#${d.contact}">Contact the team →</a><a href="#related-documents">Related documents →</a></div></aside><article class="document-body"><section class="document-metadata" aria-label="Document metadata">${metadata(d)}</section><div class="content policy-content">${d.sections.map((s, i) => `<section id="${anchors[i].id}"><h2>${escape(s.heading)}</h2>${s.text ? `<p>${escape(s.text)}</p>` : ""}${s.items ? `<ul>${s.items.map((t) => `<li>${escape(t)}</li>`).join("")}</ul>` : ""}${s.steps ? `<ol class="procedure-steps">${s.steps.map((t) => `<li>${escape(t)}</li>`).join("")}</ol>` : ""}</section>`).join("")}
      <section id="related-documents"><h2>${procedure ? "Related documents" : "Related procedures"}</h2><ul>${
        related
          .filter((r) => procedure || r.documentType === "Procedure")
          .map((r) => `<li>${link(r)}</li>`)
          .join("") ||
        `<li><a href="standard-operating-procedures.html?category=${cat.id}">Browse ${escape(cat.name)} procedures</a></li>`
      }</ul>${
        procedure
          ? ""
          : `<h2>Related policies</h2><ul>${related
              .filter((r) => r.documentType !== "Procedure")
              .map((r) => `<li>${link(r)}</li>`)
              .join("")}</ul>`
      }</section>
      <section id="help-and-contacts"><h2>Help and contacts</h2><p>Contact <a href="help.html#${d.contact}">${escape(contactRoles.find((c) => c[0] === d.contact)[1])}</a> for interpretation, approvals or follow-up. Quote ${escape(d.id)} and version ${escape(d.version)} when asking about this document.</p><p><a href="help.html#feedback">Report a document issue or suggest a correction.</a></p></section>
      <section id="references"><h2>References</h2>${d.references.length ? `<ul>${d.references.map((r) => `<li><a href="${escape(r.url)}">${escape(r.title)}</a></li>`).join("")}</ul>` : "<p>This document sets internal Northstar requirements. Read it with the related documents and any applicable contract, approved register or employment instrument.</p>"}<p class="muted is-size-7">Fictional teaching content, not legal advice. External guidance supports interpretation; its application must be checked for the activity and organisation.</p></section>
      <section id="document-control"><h2>Document control</h2><div class="table-container" tabindex="0" role="region" aria-label="Document revision table"><table class="table is-fullwidth"><caption>Latest recorded revision</caption><thead><tr><th>Version</th><th>Reviewed</th><th>Change</th></tr></thead><tbody><tr><td>${escape(d.version)}</td><td>${date(d.reviewedDate)}</td><td>${escape(d.changeSummary)}</td></tr></tbody></table></div><p>Owner: ${escape(d.owner)}. Review earlier after a material incident, organisational change or change to relevant requirements. Printed copies are uncontrolled; verify status in the portal before use.</p></section></div></article></div>`;
  }
  function help() {
    return `${crumbs([{ label: "Help & contacts" }])}${heading("Help & contacts", "Find the team responsible for a question, request or concern.")}<aside class="emergency-note"><strong>Immediate emergency in Australia: <a href="tel:000">call 000</a>.</strong> Follow the local emergency plan. For urgent workplace or cyber incidents, use the reporting procedures immediately.</aside><div class="notice notice-neutral mt-5"><strong>Training contact directory</strong><p>The addresses below are fictional examples and do not deliver to Northstar. In a learning activity, send requests through the channel nominated by your trainer. This portal does not submit requests or store reports. Do not enter real personal, confidential or incident information.</p></div><div class="contact-grid section-block">${contactRoles.map(([id, title, description, mail]) => `<section id="${id}" class="contact-entry"><h2 class="title is-5">${title}</h2><p>${description}</p><p class="muted is-size-7 mt-3">Example address: ${mail}@northstar.example</p><a href="${id === "ict" ? url("report-a-cybersecurity-incident") : id === "whs" ? url("report-a-workplace-incident") : id === "privacy" ? url("report-a-privacy-breach") : `policies.html?owner=${encodeURIComponent(id === "people" ? "People and Culture" : id === "finance" ? "Finance" : id === "facilities" ? "Facilities" : id === "customers" ? "Customer Services" : id === "operations" ? "Operations" : "Risk and Compliance")}`}">${["ict", "whs", "privacy"].includes(id) ? "Open reporting procedure" : "Browse team documents"} →</a></section>`).join("")}</div><section id="accessibility" class="reading-section section-block"><h2 class="title is-4">Accessibility</h2><p>You can navigate this portal with a keyboard, zoom your browser and use the search without a mouse. Press Escape to close search and return to the control that opened it. Ask Customer Services for an alternative format through your training channel if a document is difficult to use.</p></section><section id="feedback" class="reading-section section-block"><h2 class="title is-4">Document feedback</h2><p>Send the document title, identifier, version, section and proposed correction to the document owner through your training channel. Explain the issue without including real sensitive information. The owner checks the suggestion, records a decision and seeks approval before publication.</p><a href="forms.html">Use a request or feedback checklist →</a></section>`;
  }
  function forms() {
    return `${crumbs([{ label: "Forms & request checklists" }])}${heading("Forms & request checklists", "Prepare the information an approving team needs.")}<p class="notice notice-neutral">These are preparation checklists for training, not submission forms. Use your trainer’s nominated channel and fictional information. Nothing is sent or saved by this page.</p><div class="contact-grid section-block">${[
      [
        "Incident report",
        "report-a-workplace-incident",
        [
          "Date, time and location",
          "Observed event and immediate risks",
          "Assistance and immediate controls",
          "People involved using fictional identifiers",
          "Follow-up owner and report reference",
        ],
      ],
      [
        "System access request",
        "request-system-access",
        [
          "User role and manager",
          "System and business purpose",
          "Required permissions and end date",
          "Manager and system owner approvals",
        ],
      ],
      [
        "Purchase request",
        "request-procurement-approval",
        [
          "Business need and cost centre",
          "Quotes and whole-of-life cost",
          "Supplier and specialist reviews",
          "Independent delegate approval",
        ],
      ],
      [
        "Leave request",
        "request-annual-leave",
        [
          "Leave type and dates",
          "Balance check",
          "Coverage and handover plan",
          "Manager decision",
        ],
      ],
      [
        "AI use-case proposal",
        "ai-procurement-and-approval-procedure",
        [
          "Business sponsor and purpose",
          "Service and proposed data classes",
          "Affected people and human review",
          "Risks, controls and evaluation plan",
          "ICT, Privacy, Risk and financial approvals",
        ],
      ],
      [
        "Document feedback",
        "document-control-policy",
        [
          "Document ID and version",
          "Section and issue",
          "Suggested change and reason",
          "Owner review and decision",
        ],
      ],
    ]
      .map(
        ([title, id, fields]) =>
          `<section class="contact-entry"><h2 class="title is-5">${title}</h2><ul class="checklist">${fields.map((f) => `<li>${f}</li>`).join("")}</ul><a href="${url(id)}">Read the related requirements →</a></section>`,
      )
      .join("")}</div>`;
  }
  function modal() {
    return `<div id="policy-search-modal" class="modal" role="dialog" aria-modal="true" aria-labelledby="search-modal-title" hidden><div class="modal-background" data-close-search></div><div class="modal-card"><header class="modal-card-head"><div><h2 id="search-modal-title" class="modal-card-title">Find a policy</h2><p class="muted is-size-7 mt-2">Search policy and procedure titles by name.</p></div><button class="delete" aria-label="Close policy search" data-close-search></button></header><section class="modal-card-body"><label class="label" for="modal-query">Policy or procedure name</label><input id="modal-query" class="input" type="search" placeholder="Try security or remote…" autocomplete="off" aria-describedby="search-hint"><p id="search-hint" class="muted is-size-7 mt-2">Type to search. Use Tab or arrow keys to explore results.</p><p id="modal-count" class="muted is-size-7 mt-4" role="status" aria-live="polite"></p><div id="modal-results"></div></section><footer class="modal-card-foot"><a href="policies.html">Open the full library →</a><span class="muted is-size-7">Esc to close</span></footer></div></div>`;
  }
  function search(query, pool = documents, titleOnly = false) {
    const q = query.trim().toLocaleLowerCase("en-AU");
    const words = q.split(/\s+/).filter(Boolean);
    const ranked = pool
      .map((d) => {
        const title = d.title.toLocaleLowerCase("en-AU");
        const haystack = titleOnly
          ? title
          : `${title} ${d.summary} ${category(d.category).name} ${d.owner} ${d.keywords.join(" ")}`.toLocaleLowerCase(
              "en-AU",
            );
        const score = !q
          ? 0
          : title === q
            ? 4
            : title.startsWith(q)
              ? 3
              : title.includes(q)
                ? 2
                : words.every((w) => haystack.includes(w))
                  ? 1
                  : -1;
        return { d, score };
      })
      .filter((r) => r.score >= 0);
    return ranked
      .sort((a, b) => b.score - a.score || a.d.title.localeCompare(b.d.title))
      .map((r) => r.d);
  }
  return {
    documents,
    categories,
    escape,
    category,
    bySlug,
    url,
    date,
    status,
    header,
    footer,
    heading,
    crumbs,
    home,
    library,
    documentPage,
    help,
    forms,
    modal,
    card,
    result,
    categoryGrid,
    search,
  };
})();
