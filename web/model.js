// The same shift as in src/belt/model.py. A test checks that both agree.
// error function, good to about 1e-7
const erf = x => {
  const s = Math.sign(x); x = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * x)
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)
  return s * y
}
export const sf = x => 0.5 * (1 - erf(x / Math.SQRT2))

export function shift(c, t, two = false) {
  let hit = sf(t - c.sep), wrong = sf(t)
  if (two) { hit *= 1 - c.secondMiss; wrong *= 1 - c.second }
  const parts = c.rate * c.shift, faulty = parts * c.bad
  const flags = faulty * hit + (parts - faulty) * wrong
  const right = faulty * hit / Math.max(flags, 1e-9)
  const looks = c.tired + (1 - c.tired) * Math.pow(right, 1 / c.firm)
  const can = c.people * c.shift * 3600 / c.checkMin
  const seen = Math.min(1, can / Math.max(flags * looks, 1e-9)) * looks
  const caught = faulty * hit * seen * (1 - c.missed)
  const out = faulty - caught, checks = flags * seen
  return { t, flags, right: 100 * right, seen: 100 * seen, checks, caught: 100 * caught / faulty, out, per10k: 10000 * out / parts, busy: 100 * Math.min(1.5, checks * c.checkMin / (c.people * c.shift * 3600)) }
}
