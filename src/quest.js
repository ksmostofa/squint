// QUEST — Bayesian adaptive threshold estimation (Watson & Pelli, 1983).
//
// We keep a posterior over log10(threshold) on a fixed grid. Each trial is a
// four-alternative forced choice (pick the odd one out), so chance is 25%.
// The psychometric function is a Weibull in stimulus magnitude:
//
//   p(correct | x, T) = γ + (1 − γ − δ) · (1 − exp(−(x / T)^β))
//
// At x = T this gives ≈ 70.5% correct — that is what "your threshold" means.

const GAMMA = 0.25; // 4AFC guess rate
const DELTA = 0.03; // lapse rate (fat-finger taps, blinks)
const BETA = 3.0; // slope
const GRID = 240;

export class Quest {
  /**
   * @param {{min:number,max:number,guess:number,sd?:number}} o
   *   min/max bound the stimulus; guess is the prior mean threshold.
   */
  constructor({ min, max, guess, sd = 0.5 }) {
    this.min = min;
    this.max = max;
    this.lo = Math.log10(min) - 0.3;
    this.hi = Math.log10(max) + 0.3;
    this.grid = new Float64Array(GRID);
    this.post = new Float64Array(GRID);
    const mu = Math.log10(guess);
    for (let i = 0; i < GRID; i++) {
      const g = this.lo + ((this.hi - this.lo) * i) / (GRID - 1);
      this.grid[i] = g;
      this.post[i] = Math.exp(-0.5 * ((g - mu) / sd) ** 2);
    }
    this.normalize();
    this.trials = [];
  }

  static p(x, T) {
    return GAMMA + (1 - GAMMA - DELTA) * (1 - Math.exp(-Math.pow(x / T, BETA)));
  }

  normalize() {
    let s = 0;
    for (let i = 0; i < GRID; i++) s += this.post[i];
    for (let i = 0; i < GRID; i++) this.post[i] /= s;
  }

  /** Posterior mean of log10 threshold. */
  meanLog() {
    let m = 0;
    for (let i = 0; i < GRID; i++) m += this.post[i] * this.grid[i];
    return m;
  }

  sdLog() {
    const m = this.meanLog();
    let v = 0;
    for (let i = 0; i < GRID; i++) v += this.post[i] * (this.grid[i] - m) ** 2;
    return Math.sqrt(v);
  }

  threshold() {
    return 10 ** this.meanLog();
  }

  /**
   * Next stimulus. We test slightly above threshold (≈80% expected correct)
   * so the exam stays brisk instead of grinding at 70% — information loss is
   * small with a slope this steep. `ease` > 1 makes it easier (warm-up).
   */
  next(ease = 1) {
    const T = this.threshold();
    const target = 0.8;
    const k = Math.pow(-Math.log(1 - (target - GAMMA) / (1 - GAMMA - DELTA)), 1 / BETA);
    return clamp(T * k * ease, this.min, this.max);
  }

  update(x, correct) {
    this.trials.push({ x, correct });
    for (let i = 0; i < GRID; i++) {
      const p = Quest.p(x, 10 ** this.grid[i]);
      this.post[i] *= correct ? p : 1 - p;
    }
    this.normalize();
  }
}

export function clamp(v, a, b) {
  return Math.min(b, Math.max(a, v));
}
