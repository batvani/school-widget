// Nothing personal in the repo: every file git would publish (tracked, or new and not ignored) is searched
// 1. for what is personal in any repo: home folders, LAN addresses, email addresses;
// 2. for the words in a private list that is never in the repo itself:
//      locally  ~/.config/school-widget/private-words.txt  (or PRIVATE_WORDS_FILE=<file>)
//      GitHub   the repository secret PRIVATE_WORDS (the same lines), given to the test as an env variable
//    One word or phrase per line, case ignored, "#" starts a comment. With no list this test is skipped
//    (shown in npm test's total); the workflows set REQUIRE_PRIVATE_WORDS, so there it fails instead.
// Pictures are not searched.
// Usage: node tools/test/privacy.test.js
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), assert = require("assert");
const { testSync, skip, finish } = require("./harness");
const ROOT = path.join(__dirname, "..", "..");

const files = cp.execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], { cwd: ROOT }).toString().split("\0")
  .filter(f => f && !/\.(png|jpe?g|gif|ico)$/i.test(f) && fs.existsSync(path.join(ROOT, f)) && fs.statSync(path.join(ROOT, f)).isFile())
  .map(f => ({ f, body: fs.readFileSync(path.join(ROOT, f), "utf8") }));

const PERSONAL = [
  ["a home folder", /(?:\/home|\/Users|C:\\Users)[\\/][A-Za-z][\w.-]*/],
  ["a LAN address", /\b(?:192\.168|10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/],
  ["an email address", /[\w.%+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/i],
];
testSync(`no home folders, LAN addresses or email addresses (${files.length} files)`, () => {
  const hits = [];
  for (const { f, body } of files) for (const [what, re] of PERSONAL) { const m = body.match(re); if (m) hits.push(`${f}: ${what} (${m[0]})`); }
  assert.deepStrictEqual(hits, []);
});

const file = process.env.PRIVATE_WORDS_FILE || path.join(os.homedir(), ".config", "school-widget", "private-words.txt");
const text = process.env.PRIVATE_WORDS || (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null);
if (text == null && !process.env.REQUIRE_PRIVATE_WORDS) skip("no private words", `no word list: ${file} or PRIVATE_WORDS`);
else testSync("no private words", () => {
  assert(text != null, "no word list, and REQUIRE_PRIVATE_WORDS is set (the secret PRIVATE_WORDS is missing)");
  const words = text.split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith("#")).map(s => s.toLowerCase());
  const hits = [];
  for (const { f, body } of files) {
    const low = body.toLowerCase();
    for (const w of words) if (low.includes(w)) hits.push(`${f}: "${w}"`);
    if (words.some(w => f.toLowerCase().includes(w))) hits.push(`${f}: in the file name`);
  }
  // the words themselves are never printed in CI logs (they are a secret there)
  const show = h => process.env.GITHUB_ACTIONS ? h.replace(/: ".*"$/, ": a private word") : h;
  assert(!hits.length, hits.map(show).join("\n"));
});
finish();
