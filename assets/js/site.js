/* Page composition and small progressive interactions for the static portal. */
(() => {
  const N = window.Northstar;
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  const main = document.getElementById("main");
  const documentId = document.body.dataset.document || params.get("id");
  const selected = N.bySlug(documentId);
  document.getElementById("site-header").innerHTML = N.header(
    page === "document" && selected?.documentType === "Procedure"
      ? "procedures"
      : page,
  );
  document.getElementById("site-footer").innerHTML = N.footer();
  const views = {
    home: N.home,
    policies: () => N.library(),
    procedures: () => N.library(true),
    categories: () =>
      `${N.crumbs([{ label: "Categories" }])}${N.heading("Browse by category", "Find related policies, procedures, standards and guides in one place.")}${N.categoryGrid(2)}`,
    document: () => N.documentPage(selected),
    help: N.help,
    forms: N.forms,
  };
  main.innerHTML = `<div class="container">${(views[page] || N.home)()}</div>`;
  document.title = `${main.querySelector("h1").textContent} | Northstar`;
  document.body.insertAdjacentHTML("beforeend", N.modal());

  const burger = document.querySelector(".navbar-burger");
  const nav = document.getElementById("siteNav");
  function setMenu(open) {
    burger.classList.toggle("is-active", open);
    nav.classList.toggle("is-active", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute(
      "aria-label",
      open ? "Close navigation" : "Open navigation",
    );
  }
  burger.addEventListener("click", () =>
    setMenu(burger.getAttribute("aria-expanded") !== "true"),
  );
  nav.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setMenu(false);
      burger.focus();
    }
  });
  burger.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".site-navbar, .modal")) setMenu(false);
  });
  document
    .getElementById("print-document")
    ?.addEventListener("click", () => window.print());
  const toc = document.querySelector(".toc");
  const mobile = matchMedia("(max-width: 768px)");
  function updateToc() {
    if (toc) toc.open = !mobile.matches;
  }
  updateToc();
  mobile.addEventListener("change", updateToc);

  if (page === "policies" || page === "procedures") initialiseLibrary();
  function initialiseLibrary() {
    const form = document.getElementById("library-filters");
    const results = document.getElementById("library-results");
    const count = document.getElementById("result-count");
    const pagination = document.getElementById("pagination");
    const query = document.getElementById("library-query");
    const fields = ["category", "type", "status", "owner"];
    const controls = Object.fromEntries(
      fields.map((key) => [key, document.getElementById(`filter-${key}`)]),
    );
    let currentPage = 1;
    function readUrl() {
      const values = new URLSearchParams(location.search);
      query.value = values.get("q") || "";
      fields.forEach((key) => {
        const value =
          key === "type" && page === "procedures"
            ? "Procedure"
            : values.get(key) || "";
        controls[key].value = [...controls[key].options].some(
          (o) => o.value === value,
        )
          ? value
          : "";
      });
      currentPage = Math.max(1, Number(values.get("page")) || 1);
    }
    function render(updateUrl = true) {
      const chosen = Object.fromEntries(
        fields.map((key) => [key, controls[key].value]),
      );
      const pool = N.documents.filter(
        (d) =>
          (!chosen.category || d.category === chosen.category) &&
          (!chosen.type || d.documentType === chosen.type) &&
          (chosen.status
            ? d.status === chosen.status
            : ["Current", "Under review"].includes(d.status)) &&
          (!chosen.owner || d.owner === chosen.owner),
      );
      const matched = N.search(query.value, pool);
      const pages = Math.max(1, Math.ceil(matched.length / 12));
      currentPage = Math.min(Math.floor(currentPage), pages);
      const start = (currentPage - 1) * 12;
      count.textContent = `${matched.length} document${matched.length === 1 ? "" : "s"} found${matched.length ? ` · Showing ${start + 1}–${Math.min(start + 12, matched.length)}` : ""}`;
      results.innerHTML = matched.length
        ? matched
            .slice(start, start + 12)
            .map(N.card)
            .join("")
        : '<div class="empty-state"><h3 class="title is-5">No documents found</h3><p>Try a shorter search or clear one of the filters.</p><button class="button is-link is-light mt-4" type="button" id="empty-clear">Clear search and filters</button></div>';
      document
        .getElementById("empty-clear")
        ?.addEventListener("click", () => form.reset());
      pagination.innerHTML =
        pages > 1
          ? `<button class="button is-light" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>Previous</button><span>Page ${currentPage} of ${pages}</span><button class="button is-light" data-page="${currentPage + 1}" ${currentPage === pages ? "disabled" : ""}>Next</button>`
          : "";
      if (updateUrl) {
        const next = new URLSearchParams();
        if (query.value.trim()) next.set("q", query.value.trim());
        fields.forEach((key) => {
          if (chosen[key] && !(key === "type" && page === "procedures"))
            next.set(key, chosen[key]);
        });
        if (currentPage > 1) next.set("page", String(currentPage));
        history.replaceState(
          null,
          "",
          `${location.pathname}${next.size ? "?" + next : ""}`,
        );
      }
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      currentPage = 1;
      render();
    });
    query.addEventListener("input", () => {
      currentPage = 1;
      render();
    });
    fields.forEach((key) =>
      controls[key].addEventListener("change", () => {
        currentPage = 1;
        render();
      }),
    );
    form.addEventListener("reset", () => {
      setTimeout(() => {
        currentPage = 1;
        render();
        query.focus();
      }, 0);
    });
    pagination.addEventListener("click", (e) => {
      const button = e.target.closest("[data-page]");
      if (!button) return;
      currentPage = Number(button.dataset.page);
      render();
      document
        .getElementById("results-title")
        .scrollIntoView({ block: "start" });
      results.querySelector("a")?.focus({ preventScroll: true });
    });
    addEventListener("popstate", () => {
      readUrl();
      render(false);
    });
    readUrl();
    render(false);
  }

  const modal = document.getElementById("policy-search-modal");
  const input = document.getElementById("modal-query");
  const results = document.getElementById("modal-results");
  let returnFocus;
  function modalResults() {
    const pool = N.documents.filter((d) =>
      ["Current", "Under review"].includes(d.status),
    );
    const query = input.value.trim();
    const matches = query
      ? N.search(query, pool, true)
      : [
          "code-of-conduct",
          "acceptable-use-of-ict-policy",
          "leave-policy",
          "remote-access-policy",
        ].map(N.bySlug);
    document.getElementById("modal-count").textContent = query
      ? `${matches.length} matching document${matches.length === 1 ? "" : "s"}`
      : "Frequently accessed documents";
    results.innerHTML = matches.length
      ? matches.map(N.result).join("")
      : '<div class="empty-state"><h3 class="title is-5">No policies found</h3><p>Try part of a title, such as “security”, “remote” or “leave”.</p><a href="policies.html">Search by category or topic in the full library →</a></div>';
  }
  function openSearch(trigger) {
    returnFocus = trigger || document.activeElement;
    modal.hidden = false;
    modal.classList.add("is-active");
    document.documentElement.classList.add("is-clipped");
    ["site-header", "main", "site-footer"].forEach(
      (id) => (document.getElementById(id).inert = true),
    );
    input.value = "";
    modalResults();
    input.focus();
  }
  function closeSearch() {
    modal.hidden = true;
    modal.classList.remove("is-active");
    document.documentElement.classList.remove("is-clipped");
    ["site-header", "main", "site-footer"].forEach(
      (id) => (document.getElementById(id).inert = false),
    );
    if (returnFocus?.isConnected) returnFocus.focus();
  }
  document
    .querySelectorAll("[data-open-search]")
    .forEach((el) => el.addEventListener("click", () => openSearch(el)));
  document
    .querySelectorAll("[data-close-search]")
    .forEach((el) => el.addEventListener("click", closeSearch));
  input.addEventListener("input", modalResults);
  modal.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeSearch();
      return;
    }
    const links = [...results.querySelectorAll("a")];
    const index = links.indexOf(document.activeElement);
    if (
      e.key === "ArrowDown" &&
      (document.activeElement === input || index >= 0)
    ) {
      e.preventDefault();
      links[Math.min(index + 1, links.length - 1)]?.focus();
    }
    if (e.key === "ArrowUp" && index >= 0) {
      e.preventDefault();
      (index === 0 ? input : links[index - 1]).focus();
    }
    if (
      e.key === "Enter" &&
      document.activeElement === input &&
      input.value.trim() &&
      links.length
    ) {
      e.preventDefault();
      links[0].click();
    }
    if (e.key === "Tab") {
      const focusable = [...modal.querySelectorAll("button, input, a[href]")];
      const first = focusable[0],
        last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  document.addEventListener("keydown", (e) => {
    const editing = e.target.closest(
      'input,textarea,select,[contenteditable="true"]',
    );
    if (
      e.key === "/" &&
      !editing &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      modal.hidden
    ) {
      e.preventDefault();
      openSearch(document.activeElement);
    }
  });
})();
