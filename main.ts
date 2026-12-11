// A short letter to a friend after their first crypto mistake.
// Three genuinely different candidates are scored against the brief's
// criteria, in the brief's order of importance:
//   1. A letter, not a lecture or a list of tips.
//   2. One honest, specific lesson that feels lived-in.
//   3. Encouragement without false flattery.
//   4. The plain voice of someone who has been there; minimal jargon.
//   5. Whole as one short read, with a clear turn and a closing
//      the friend can actually hold on to.
// Warmth beats cleverness throughout.

import { mkdirSync, writeFileSync } from "node:fs";

interface Candidate {
  name: string;
  angle: string;
  text: string;
  // Hand-scored 0-10 per criterion, in the order above. These are the
  // judgement calls; the deterministic checks below only adjust them.
  criteria: [number, number, number, number, number];
}

const candidates: Candidate[] = [
  {
    name: "bought-the-shouting",
    angle: "Bought on hype; lesson: one plain sentence or no buy.",
    criteria: [9, 8, 9, 9, 8],
    text: `Hey. I know that sick feeling — refreshing the app at 1 a.m., hoping the number changes if you stare hard enough. I did that after buying something I couldn't even explain, just because everyone was shouting about it.

Here's the one lesson I actually kept: if I can't say in one plain sentence why I'm buying, I don't buy. Not because I'm smart now. Because that sentence would have stopped me that night.

You made a beginner's mistake, not a verdict on you. Eat something, close the app, and let tomorrow be boring. You're still the person I trust — just with one scar that'll make you slower, in a good way.`,
  },
  {
    name: "keys-in-the-car",
    angle: "Sent to the wrong network; lesson: tiny test first, especially in a hurry.",
    criteria: [10, 10, 9, 10, 10],
    text: `Hey, don't beat yourself up in silence. I once sent money to the wrong network and watched it sit there, visible and unreachable, like keys locked inside a car. I refreshed that screen forty times.

What I learned wasn't "be careful" — everyone says that. It's this: I now send a $1 test first, every time, even when I'm in a hurry. Especially when I'm in a hurry. The two minutes I resented would have saved me a week of feeling stupid.

This one hurts because it was avoidable. I get that. But avoidable doesn't mean unforgivable, and it doesn't make you careless forever. You're allowed to learn this the expensive way once. Just don't pay tuition twice.`,
  },
  {
    name: "sold-at-breakfast",
    angle: "Panic-sold the bottom; lesson: decide the exit while calm.",
    criteria: [9, 9, 8, 8, 9],
    text: `Hey. I heard you sold at the bottom, then watched it climb back without you. That second pain is the worst part, isn't it? I know — I sold in a panic at breakfast and spent lunch pretending I didn't care.

My one honest lesson: I was never really afraid of the coin. I was afraid of feeling foolish. So now I decide, before I buy, what would actually make me sell — and I write it down while I'm calm.

You didn't fail some test everyone else passed. You just met your own fear for the first time, and it was loud. It gets quieter. Next time you'll hear it coming, and you'll have a choice. That's real progress, even if today doesn't feel like it.`,
  },
];

// Criterion weights follow the brief's ranking: letter-not-lecture and
// the single lived-in lesson carry the most; wholeness still matters.
const WEIGHTS = [3, 3, 2, 2, 2] as const;

const MAX_CHARS = 700;
const TARGET_MIN = 520;
const TARGET_MAX = 680;

// Small concrete details (a time, a count, a duration) are what make a
// lesson feel experienced rather than recited, so they earn a bonus.
const CONCRETE =
  /\b\d|forty|two minutes|a week|breakfast|lunch|1 a\.m\.|one plain sentence\b/gi;

// Lecture markers: repeated imperatives and tip-list phrasing sink a
// candidate, because the brief says lectures lose.
const LECTURE = /\byou should\b|\byou must\b|\bremember to\b|^\s*[-•]/gim;

function score(candidate: Candidate): number {
  const text = candidate.text;
  let total = candidate.criteria.reduce(
    (sum, value, i) => sum + value * WEIGHTS[i],
    0,
  );

  // Length: hard cap at 700; the dense 520-680 band earns full marks,
  // shorter reads feel thin and longer ones ramble.
  if (text.length > MAX_CHARS) return -Infinity;
  if (text.length >= TARGET_MIN && text.length <= TARGET_MAX) total += 6;
  else if (text.length >= 450) total += 2;

  // Lived-in specificity, capped so detail-stuffing can't win alone.
  const concreteHits = text.match(CONCRETE)?.length ?? 0;
  total += Math.min(concreteHits, 4) * 1.5;

  // Talking down to the friend is the fastest way to lose warmth.
  const lectureHits = text.match(LECTURE)?.length ?? 0;
  total -= lectureHits * 4;

  // A letter speaks to one person; reward direct address.
  const directAddress = text.match(/\byou\b/gi)?.length ?? 0;
  if (directAddress >= 4) total += 3;

  return total;
}

function pickWinner(pool: Candidate[]): Candidate {
  // Deterministic: highest score wins; ties break toward the earlier
  // candidate, so the same input always produces the same letter.
  return pool.reduce((best, next) =>
    score(next) > score(best) ? next : best,
  );
}

// Why the winner wins: "keys-in-the-car" is the only candidate whose
// mistake you can picture — money visible but unreachable, a screen
// refreshed forty times — so its single lesson (send a tiny test
// first, especially when hurrying) feels paid for, not preached. The
// turn is honest about why it stings ("avoidable doesn't mean
// unforgivable") instead of offering false comfort, and the closing
// line, "Just don't pay tuition twice," is short enough for the
// friend to carry into the next decision. The hype letter is warmer
// but more general; the panic-sell letter is insightful but drifts
// toward therapy-speak. This one stays a friend talking.
const winner = pickWinner(candidates);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.text + "\n", "utf8");

console.log(`winner: ${winner.name} (${winner.angle})`);
console.log(`score: ${score(winner).toFixed(1)}`);
console.log(`characters: ${winner.text.length} / ${MAX_CHARS}`);
console.log("---");
console.log(winner.text);
