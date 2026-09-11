/* Optional browser regression check. Set PUPPETEER_MODULE to an installed
   puppeteer/puppeteer-core module and CHROME_PATH to your browser executable. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const puppeteer = require(process.env.PUPPETEER_MODULE || "puppeteer");
const base = process.env.NORTHSTAR_URL || "http://127.0.0.1:8000/";
(async () => {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH,
    headless: true,
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    async function go(route) {
      await page.goto(base + route, { waitUntil: "networkidle0" });
      await page.waitForSelector("main h1");
    }
    async function overflow(label) {
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `Horizontal overflow: ${label}`,
      );
    }
    const widths = [375, 430, 768, 1024, 1440];
    for (const width of widths) {
      await page.setViewport({ width, height: 1000, deviceScaleFactor: 1 });
      for (const route of [
        "index.html",
        "policies.html",
        "standard-operating-procedures.html",
        "categories.html",
        "help.html",
        "forms.html",
        "document.html?id=working-from-home-remote-work-policy",
        "document.html?id=report-a-workplace-incident",
      ]) {
        await go(route);
        await overflow(`${width}: ${route}`);
        assert.equal(await page.$$eval("main h1", (h) => h.length), 1);
      }
      await go("index.html");
      const bulma = await page.$eval(".navbar", (e) =>
        getComputedStyle(e).getPropertyValue("--bulma-navbar-background-color"),
      );
      assert(bulma.trim(), "Bulma did not load");
      if (width < 1024) {
        await page.click(".navbar-burger");
        assert.equal(
          await page.$eval(".navbar-burger", (e) =>
            e.getAttribute("aria-expanded"),
          ),
          "true",
        );
        assert(
          await page.$eval(
            "#siteNav",
            (e) => getComputedStyle(e).display !== "none",
          ),
        );
        await overflow(`${width}: open menu`);
        await page.focus("#siteNav a");
        await page.keyboard.press("Escape");
        assert.equal(
          await page.$eval(".navbar-burger", (e) =>
            e.getAttribute("aria-expanded"),
          ),
          "false",
        );
      }
      await page.click(".search-trigger");
      assert.equal(
        await page.evaluate(() => document.activeElement.id),
        "modal-query",
      );
      assert(await page.$eval("#main", (e) => e.inert));
      await page.type("#modal-query", "security");
      assert(
        (
          await page.$$eval("#modal-results a", (els) =>
            els.map((e) => e.textContent),
          )
        ).some((t) => t.includes("Information Security Policy")),
      );
      await overflow(`${width}: search modal`);
      const modalFits = await page.$eval(".modal-card", (e) => {
        const r = e.getBoundingClientRect();
        return (
          r.left >= 0 &&
          r.right <= innerWidth &&
          r.top >= 0 &&
          r.bottom <= innerHeight
        );
      });
      assert(modalFits, `Modal outside viewport at ${width}`);
      await page.keyboard.press("ArrowDown");
      assert(
        await page.evaluate(() =>
          document.activeElement.classList.contains("search-result"),
        ),
      );
      await page.keyboard.press("ArrowUp");
      assert.equal(
        await page.evaluate(() => document.activeElement.id),
        "modal-query",
      );
      await page.keyboard.press("Escape");
      assert(await page.$eval("#policy-search-modal", (e) => e.hidden));
      assert(
        await page.evaluate(() =>
          document.activeElement.classList.contains("search-trigger"),
        ),
      );
      assert(!(await page.$eval("#main", (e) => e.inert)));
      console.log(`PASS: responsive routes, menu and search at ${width}px`);
    }
    await go(
      "policies.html?category=technology&type=Policy&owner=Information+Technology",
    );
    assert(
      (await page.$eval("#result-count", (e) => e.textContent)).includes(
        "document",
      ),
    );
    assert(
      (
        await page.$$eval(".card-meta", (els) => els.map((e) => e.textContent))
      ).every((t) => t.includes("Information Technology")),
    );
    await page.select("#filter-status", "Draft");
    assert.equal(
      await page.$eval("#library-results h3", (e) => e.textContent),
      "No documents found",
    );
    await page.click("#empty-clear");
    await page.waitForFunction(
      () =>
        document.querySelector("#library-query").value === "" &&
        document.querySelectorAll(".document-card").length > 0,
    );
    await page.select("#filter-status", "Draft");
    assert.equal(
      await page.$eval(".document-card h3", (e) => e.textContent),
      "AI Governance Policy — proposed revision",
    );
    await page.click(".document-card h3 a");
    await page.waitForSelector(".lifecycle-notice");
    assert(
      (await page.$eval(".lifecycle-notice", (e) => e.textContent)).includes(
        "Consultation copy",
      ),
    );
    await go("policies.html?status=Superseded");
    assert.equal(
      await page.$eval(".document-card h3", (e) => e.textContent),
      "Remote Access Policy — archived version",
    );
    await go("standard-operating-procedures.html?q=phishing");
    assert(
      (
        await page.$$eval(".document-card .eyebrow", (els) =>
          els.map((e) => e.textContent),
        )
      ).every((t) => t === "Procedure"),
    );
    await go("policies.html");
    await page.click('[data-page="2"]');
    assert(new URL(page.url()).searchParams.get("page") === "2");
    for (const [route, title] of [
      ["whs.html", "Work Health and Safety Policy"],
      ["ethics.html", "Code of Conduct"],
      ["intellectual-property.html", "Intellectual Property Policy"],
    ]) {
      await go(route);
      assert.equal(await page.$eval("h1", (e) => e.textContent), title);
    }
    await go("document.html?id=not-a-document");
    assert.equal(
      await page.$eval("h1", (e) => e.textContent),
      "Document not found",
    );
    await go("index.html");
    await page.keyboard.press("/");
    await page.waitForSelector(".modal.is-active");
    await page.type("#modal-query", "zzznotfound");
    assert.equal(
      await page.$eval("#modal-results h3", (e) => e.textContent),
      "No policies found",
    );
    await page.focus(".modal-card-foot a");
    await page.keyboard.press("Tab");
    assert(
      await page.evaluate(() =>
        document.activeElement.matches("[data-close-search].delete"),
      ),
    );
    await page.keyboard.down("Shift");
    await page.keyboard.press("Tab");
    await page.keyboard.up("Shift");
    assert(
      await page.evaluate(() =>
        document.activeElement.matches(".modal-card-foot a"),
      ),
    );
    await page.click(".delete");
    assert(await page.$eval("#policy-search-modal", (e) => e.hidden));
    await page.click(".search-trigger");
    await page.click(".modal-background", { offset: { x: 5, y: 5 } });
    assert(await page.$eval("#policy-search-modal", (e) => e.hidden));
    await page.click(".search-trigger");
    await page.type("#modal-query", "remote access policy");
    await page.keyboard.press("Enter");
    await page.waitForSelector(".document-heading");
    assert.equal(
      await page.$eval("h1", (e) => e.textContent),
      "Remote Access Policy",
    );
    // Screenshots are local review artifacts, kept outside the repository.
    const output = process.env.SCREENSHOT_DIR || "/tmp/northstar-review";
    fs.mkdirSync(output, { recursive: true });
    await page.setViewport({ width: 1440, height: 1000 });
    await go("index.html");
    await page.screenshot({
      path: path.join(output, "home-desktop.png"),
      fullPage: true,
    });
    await page.setViewport({ width: 375, height: 900 });
    await go("index.html");
    await page.screenshot({
      path: path.join(output, "home-mobile.png"),
      fullPage: true,
    });
    await page.click(".search-trigger");
    await page.type("#modal-query", "security");
    await page.screenshot({ path: path.join(output, "search-mobile.png") });
    await go("document.html?id=remote-access-policy");
    await page.screenshot({
      path: path.join(output, "document-mobile.png"),
      fullPage: true,
    });
    assert.deepEqual(errors, []);
    console.log(
      "PASS: filters, pagination, aliases, lifecycle states, unknown documents, modal focus trap, keyboard activation and no runtime errors.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
