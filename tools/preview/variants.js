// Renders the medium widget's three layouts side by side (the default, layout=day and layout=list,
// set in the widget's Parameter) at the same moments as final.js, plus a few that are tight for the
// new layouts, into out/variants-<lang>.html (…-light.html with MODE=light).
// Usage: node variants.js [bg|en]; EXTRA="box=room;outline=on" adds Parameter text; then PAGE=variants node check.js [bg|en].
const { cli } = require("./gallery");
cli("variants", require("./scenarios").variants, (base, other, extra) =>
  [["", "medium"], ["layout=day", "mediumDay"], ["layout=list", "mediumList"]]
    .map(([layout, as]) => ({ family: "medium", as, param: [layout, extra].filter(Boolean).join(";") })));
