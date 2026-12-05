// Builds the site GitHub Pages serves (pages.yml runs this; tools/test/site.js serves the same build to the page tests):
// the official days off (holidays.json and the calendar feeds, from holidays/list.json), the landing page at the root,
// install/, ai/ (without ai/tests) and calendar/index.html.
// Usage: node tools/site-build.js <out dir>
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const LANDING = ["index.html", "demo.js", "widgets.js", "widgets.css", "page.js"];

function build(out) {
  const H = require("./holidays");
  fs.mkdirSync(out, { recursive: true });
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, "holidays", "list.json"), "utf8")), err = H.check(doc);
  if (err.length) throw new Error("holidays/list.json:\n  " + err.join("\n  "));
  H.build(doc, out);
  fs.copyFileSync(path.join(ROOT, "calendar", "index.html"), path.join(out, "calendar", "index.html"));
  for (const f of LANDING) fs.copyFileSync(path.join(ROOT, "landing", f), path.join(out, f));
  fs.cpSync(path.join(ROOT, "install"), path.join(out, "install"), { recursive: true });
  fs.cpSync(path.join(ROOT, "ai"), path.join(out, "ai"), { recursive: true, filter: s => s !== path.join(ROOT, "ai", "tests") });
  fs.writeFileSync(path.join(out, ".nojekyll"), "");
  return out;
}

module.exports = { build };
if (require.main === module) {
  if (!process.argv[2]) { console.error("usage: node tools/site-build.js <out dir>"); process.exit(1); }
  console.log("site built in " + build(path.resolve(process.argv[2])));
}
