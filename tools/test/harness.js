// The one test harness: test(name, fn) runs fn (async or not), prints "  ok  name" or "  FAIL name" with
// the first lines of the error; skip(name, why) counts a test that couldn't run; finish() prints
// "N passed, M failed[, K skipped]" (the line all.js reads) and exits with 1 on a failure. testSync is for files that don't await anything.
let passed = 0, failed = 0, skipped = 0;
function ok(name) { passed++; console.log("  ok  " + name); }
function bad(name, e) { failed++; console.log("  FAIL " + name + "\n       " + (e.stack || e).toString().split("\n").slice(0, 5).join("\n       ")); }
async function test(name, fn) { try { await fn(); ok(name); } catch (e) { bad(name, e); } }
function testSync(name, fn) { try { fn(); ok(name); } catch (e) { bad(name, e); } }
function skip(name, why) { skipped++; console.log("  skip " + name + " (" + why + ")"); }
function finish() { console.log(`\n${passed} passed, ${failed} failed${skipped ? `, ${skipped} skipped` : ""}`); process.exit(failed ? 1 : 0); }
const clone = o => JSON.parse(JSON.stringify(o));
// onPresent for run(): the page's link is followed (the script's shouldAllowRequest), then a moment for its async work
const tap = url => async wv => { wv.shouldAllowRequest({ url }); await new Promise(r => setTimeout(r, 50)); };
// the import links' encodings: base64url of the raw bytes; of the deflated JSON (#z= / school-widget:z:); of the JSON (#d= / school-widget:d:)
const b64url = buf => Buffer.from(buf).toString("base64url");
const encodeZ = obj => b64url(require("zlib").deflateRawSync(Buffer.from(JSON.stringify(obj), "utf8"), { level: 9 }));
const encodeD = obj => b64url(Buffer.from(JSON.stringify(obj), "utf8"));
module.exports = { test, testSync, skip, finish, clone, tap, b64url, encodeZ, encodeD };
