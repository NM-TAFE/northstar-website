/* No packages required: validate catalogue integrity and generated internal links. */
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const path = require("node:path");
process.chdir(path.join(__dirname, ".."));
const context = { window: {}, structuredClone, URLSearchParams };
vm.createContext(context);
for (const file of [
  "assets/data/catalogue.js",
  "assets/data/procedures.js",
  "assets/data/documents.js",
  "assets/js/views.js",
])
  vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
const N = context.window.Northstar;
const ids = new Set(),
  slugs = new Set();
for (const d of N.documents) {
  assert(!ids.has(d.id), `Duplicate ID: ${d.id}`);
  ids.add(d.id);
  assert(!slugs.has(d.slug), `Duplicate slug: ${d.slug}`);
  slugs.add(d.slug);
  for (const key of [
    "id",
    "slug",
    "title",
    "summary",
    "documentType",
    "category",
    "owner",
    "version",
    "status",
    "classification",
    "sections",
    "relatedDocuments",
  ])
    assert(d[key], `${d.slug}: missing ${key}`);
  assert(d.sections.length >= 8, `${d.slug}: incomplete content`);
  assert(
    d.sections.every((s) => s.text || s.steps?.length || s.items?.length),
    `${d.slug}: empty section`,
  );
  if (d.documentType === "Procedure")
    assert(
      d.sections.some((s) => s.steps?.length >= 3),
      `${d.slug}: missing steps`,
    );
  for (const related of d.relatedDocuments)
    assert(N.bySlug(related), `${d.slug}: invalid relation ${related}`);
}
for (const html of [
  N.home(),
  N.library(),
  N.library(true),
  N.help(),
  N.forms(),
  N.categoryGrid(),
  ...N.documents.map(N.documentPage),
]) {
  assert(!/undefined|\[object Object\]/.test(html), "Invalid rendered content");
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    if (/^(https?:|tel:|#)/.test(href)) continue;
    const u = new URL(href.replaceAll("&amp;", "&"), "http://localhost/");
    assert(fs.existsSync(u.pathname.slice(1)), `Missing route ${href}`);
    if (u.pathname === "/document.html")
      assert(N.bySlug(u.searchParams.get("id")), `Missing document ${href}`);
  }
}
assert.equal(
  N.search("remote access policy", undefined, true)[0].slug,
  "remote-access-policy",
);
assert(
  N.search("SECURITY", undefined, true).some(
    (d) => d.slug === "information-security-policy",
  ),
);
assert(
  N.search("remote", undefined, true).some(
    (d) => d.slug === "working-from-home-remote-work-policy",
  ),
);
assert(N.search("ICT").length > 0);
assert.equal(N.search("zzzznoresults").length, 0);
console.log(
  `PASS: ${N.documents.length} documents, ${N.categories.length} categories, unique identifiers, complete sections, valid routes and cross-references, search ranking.`,
);
