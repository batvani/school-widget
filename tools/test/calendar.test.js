// Tests for the calendar page (calendar/index.html) in Chromium, served as GitHub Pages would
// serve it (with the files tools/holidays.js builds): the grade and city from the link, the
// right feed for the class, Apple / Google / copy, and nothing loaded from anywhere else.
// node tools/test/calendar.test.js
const fs = require("fs"), path = require("path"), assert = require("assert");
const { chromium } = require("playwright");
const { SITE, SITE_DIR, open: openSite } = require("./site");
const { WEBCAL } = require("../urls");

const { test, finish } = require("./harness");

(async () => {
  const browser = await chromium.launch();
  // the page on a given day (the class is worked out from the school year now)
  async function open(query, day = "2026-11-23T12:00:00") {
    const { page, ctx, requests } = await openSite(browser, SITE + "calendar/" + query, { date: day, wait: 200 });
    const href = s => page.$eval(s, e => e.getAttribute("href")).catch(() => null);
    return { page, ctx, requests, href };
  }

  await test("from the app: grade 8 and Варна filled in → the feed of the class of 2031 with Варна", async () => {
    const o = await open("?grade=8&city=" + encodeURIComponent("Варна"));
    assert.strictEqual(await o.page.$eval("#g", e => e.value), "8");
    assert.strictEqual(await o.page.$eval("#c", e => e.value), "Варна");
    assert.strictEqual(await o.href("#apple"), WEBCAL + "calendar/feeds/2031-varna.ics");
    assert.strictEqual(await o.href("#google"), "https://calendar.google.com/calendar/r?cid=" + encodeURIComponent(WEBCAL + "calendar/feeds/2031-varna.ics"));
    await o.page.click("#copy");
    assert.deepStrictEqual(await o.page.evaluate(() => window.__copied), [SITE + "calendar/feeds/2031-varna.ics"]);
    assert(o.requests.every(u => u.startsWith(SITE)), o.requests.join(" "));
    await o.ctx.close();
  });
  await test("no grade yet: no buttons until one is picked; no city = the plain feed", async () => {
    const o = await open("");
    assert.strictEqual(await o.href("#apple"), null);
    await o.page.selectOption("#g", "12");
    assert.strictEqual(await o.href("#apple"), WEBCAL + "calendar/feeds/2027.ics");
    await o.ctx.close();
  });
  await test("next school year: the same grade is the next class (the feed follows the class)", async () => {
    const o = await open("?grade=8", "2027-09-20T12:00:00");
    assert.strictEqual(await o.href("#apple"), WEBCAL + "calendar/feeds/2032.ics");
    await o.ctx.close();
  });
  await test("English; an unknown city is ignored", async () => {
    const o = await open("?lang=en&grade=3&city=Atlantis");
    assert.strictEqual(await o.page.$eval("#c", e => e.value), "");
    assert(/Add to Apple Calendar/.test(await o.page.textContent("#apple")));
    await o.ctx.close();
  });
  await test("the feeds.json can't load: says so", async () => {
    fs.renameSync(path.join(SITE_DIR, "calendar/feeds.json"), path.join(SITE_DIR, "calendar/feeds.x"));
    const o = await open("?grade=8");
    assert(/не се зареди/.test(await o.page.textContent("main")));
    fs.renameSync(path.join(SITE_DIR, "calendar/feeds.x"), path.join(SITE_DIR, "calendar/feeds.json"));
    await o.ctx.close();
  });

  await browser.close();
  finish();
})().catch(e => { console.error(e); process.exit(1); });
