// Strategy: bid just above cost (3 points per capacity unit) whenever a
// valid bid exists and the order fits the remaining capacity; pass
// otherwise. Seat 1 wins ties, so it bids the minimum; seat 2 bids one
// point more when the ceiling allows. Fully deterministic.
const fs = require("fs");
const indir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outdir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = fs.readdirSync(indir)[0];
const text = fs.readFileSync(indir + "/" + name, "utf8").trim().split("\n");
const count = parseInt(text[0], 10);
const answers = [];
for (let i = 1; i <= count; i++) {
  const parts = text[i].split(" ").map(Number);
  const size = parts[1];
  const ceiling = parts[2];
  const capacity = parts[3];
  const seat = parts[4];
  const cost = 3 * size;
  if (size > capacity || ceiling <= cost) {
    answers.push("pass");
  } else {
    answers.push(String(Math.min(ceiling, cost + (seat === 1 ? 1 : 2))));
  }
}
fs.mkdirSync(outdir, { recursive: true });
fs.writeFileSync(
  outdir + "/" + name.replace(/\.in$/, ".out"),
  answers.join("\n") + "\n"
);
