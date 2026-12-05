// The made-up timetables the tools and tests share (fresh copies each call).
const fs = require("fs"), path = require("path");
const sample2027 = () => JSON.parse(fs.readFileSync(path.join(__dirname, "sample-2027.json"), "utf8"));
// What an AI's answer could hold: an unsure room, a split class (groups), and with { longName: true } also a long ФВС name.
function importSample({ longName = false } = {}) {
  const IMP = sample2027();
  IMP.week["1"][4] = { name: "ПП Информатика", room: "111?" };
  IMP.week["2"][4] = { name: "Английски / Немски", room: "101 / 102", groups: [{ label: "Английски", name: "Английски език", room: "101" }, { label: "Немски", name: "Немски език", room: "102" }] };
  if (longName) IMP.week["3"][5] = { name: "Физическо възпитание и спорт" };
  return IMP;
}
module.exports = { sample2027, importSample };
