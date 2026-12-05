// The repository and its GitHub Pages address, read from school-widget.js (its `const REPO = "…", PAGES = "…";`
// line stays the one source) for the tools and tests.
const fs = require("fs"), path = require("path");
const m = fs.readFileSync(path.join(__dirname, "..", "school-widget.js"), "utf8").match(/\nconst REPO = "([^"]+)", PAGES = "([^"]+)";/);
if (!m) throw new Error('school-widget.js: no `const REPO = "…", PAGES = "…";` line');
const REPO = m[1], PAGES = m[2];
module.exports = { REPO, PAGES, GITHUB: "https://github.com/" + REPO, WEBCAL: PAGES.replace(/^https:/, "webcal:") };
