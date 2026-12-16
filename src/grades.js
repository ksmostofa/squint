// Snellen-style grade lines. A result maps to the line whose denominator is
// nearest (in log space) to 20 × R, where R is the geometric mean of
// (your threshold ÷ reference threshold) across all six dimensions.

export const GRADES = [
  { d: 10, title: "Apex predator", blurb: "You see what the renderer forgot to round." },
  { d: 12, title: "Pixel hawk", blurb: "Design reviews are scared of you." },
  { d: 15, title: "Sharp-eyed", blurb: "Half-pixel nudges do not get past you." },
  { d: 20, title: "Perfect vision", blurb: "Textbook. The reference standard, exactly." },
  { d: 25, title: "Nearly there", blurb: "You catch it on the second look." },
  { d: 30, title: "Mild squint", blurb: "Fine detail slips past now and then." },
  { d: 40, title: "Needs glasses", blurb: "You'd notice. Eventually. In production." },
  { d: 50, title: "Ship it, it's fine", blurb: "Close enough is a design system too." },
  { d: 70, title: "Vibe-coded", blurb: "The model's taste and yours are converging." },
  { d: 100, title: "Can't see the slop", blurb: "Every AI landing page looks great to you." },
  { d: 200, title: "Legally slop", blurb: "You are the target audience for purple gradients." },
];

export const slug = (g) => `20-${g.d}`;

export function gradeFor(ratio) {
  const x = Math.log(20 * ratio);
  let best = GRADES[0];
  for (const g of GRADES) if (Math.abs(Math.log(g.d) - x) < Math.abs(Math.log(best.d) - x)) best = g;
  return best;
}

export function gradeBySlug(s) {
  return GRADES.find((g) => slug(g) === s) || null;
}
