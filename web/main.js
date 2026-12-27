import { play } from './case.js'
import { line } from './scene.js'
import { shift, sf } from './model.js'
import D from './data.json'
const C = D.config, T = D.plans, R = D.rounds, B = D.best, N = Math.round, f1 = x => x.toFixed(1)
const SET = [.99, .97, .94, .9, .85, .8, .72, .62, .5]
// the threshold that flags this share of the faulty parts, by search (the inverse of sf)
const thr = want => { let lo = -4, hi = 8; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (sf(m - C.sep) > want) lo = m; else hi = m } return (lo + hi) / 2 }
const num = x => N(x).toLocaleString('en-US')

play({
  repo: 'flag-less', world: line, look: { exposure: 1, bloom: .3, threshold: 1.05, vignette: .55 }, env: .5, bakeAt: [0, 1.6, 1],
  first: { t: 0, flags: 980, checks: 620, out: 24, caught: 60, title: 'An ordinary shift', go: false }, replay: 'Play again', free: .5,
  views: {
    intro: t => t ? [[-1.2, 3.5, 9.4], [.4, 1.3, -.3], 58] : [[-4.0, 3.0, 7.8], [.2, 1.35, -.4], 54],
    play: t => t ? [[.4, 4.0, 9.0], [1.6, 1.1, -.4], 60] : [[-2.0, 3.4, 7.6], [2.0, 1.2, -.5], 56],
    story: t => t ? [[-.6, 3.7, 9.2], [.8, 1.2, -.4], 58] : [[-1.0, 3.3, 7.6], [2.2, 1.25, -.5], 55]
  },
  game(api) {
    let i = 0, k = 0, two = false; const ok = []
    const cfg = () => ({ ...C, rate: R[i].rate, people: R[i].people })
    const show = lock => {
      const c = cfg(), r = shift(c, thr(SET[k]), two), can = c.people * c.shift * 3600 / c.checkMin
      api.set({ flags: 0, checks: 0, out: 0, caught: 0, title: R[i].name, rate: c.rate, go: false })
      const h = api.html(`<div class="pk"><span>The camera flags this share of the faulty parts</span><button data-v="1" aria-label="Flag less" ${lock || k >= SET.length - 1 ? 'disabled' : ''}>−</button><b>${N(SET[k] * 100)}%</b><button data-v="-1" aria-label="Flag more" ${lock || !k ? 'disabled' : ''}>+</button></div>
      <div class="cv"><span>Before a person sees it</span><button class="s" aria-pressed="${!!two}" ${lock ? 'disabled' : ''}>${two ? 'The computer looks twice' : 'Straight to the person'}</button></div>
      <div class="ex"><span>Flags in this shift</span><b class="${r.flags > can ? 'low' : ''}">${num(r.flags)}</b><small>${c.people === 1 ? 'one person' : 'two people'} can check ${num(can)}</small></div>`)
      h.querySelectorAll('.pk button').forEach(bt => bt.onclick = () => { k = Math.max(0, Math.min(SET.length - 1, k + +bt.dataset.v)); api.snd.tone([bt.dataset.v > 0 ? 420 : 560], 'square', .1, .04, .09); show(); h.querySelector(`[data-v="${bt.dataset.v}"]`)?.focus({ preventScroll: true }) })
      h.querySelector('.s').onclick = () => { two = !two; api.snd.hiss(.25, 1800, .05); show(); h.querySelector('.s')?.focus({ preventScroll: true }) }
    }
    const ask = () => { k = 0; two = false; api.dots(3, i, ok); show(); api.say(R[i].name, R[i].note); api.acts([['Start the shift', go, 'go']], false) }
    const go = () => {
      show(true)
      const c = cfg(), r = shift(c, thr(SET[k]), two)
      api.set({ flags: 0, checks: 0, out: 0, caught: 0, title: R[i].name, rate: c.rate, go: true, speed: 1, reseed: 1 })
      let u = 0; const tick = setInterval(() => {
        u = Math.min(1, u + .04); api.set({ flags: r.flags * u, checks: r.checks * u, out: r.out * u, caught: (c.rate * c.shift * C.bad - r.out) * u })
        if (u >= 1) { clearInterval(tick); if (api.mode === 'play') setTimeout(() => api.mode === 'play' && judge(r, c, can(c)), 700) }
      }, 60)
      api.say('The shift runs', 'Amber parts are the ones the camera flagged. The person pulls off what they can reach in time.')
      api.acts([])
    }
    const can = c => c.people * c.shift * 3600 / c.checkMin
    const judge = (r, c, cap) => {
      const need = [75, 72, 78][i], good = r.caught >= need
      ok.push(good); api.dots(3, i, ok); api.snd[good ? 'good' : 'bad']()
      api.dials([['Faulty parts caught', N(r.caught), '%', r.caught / 100, !good], ['Flags that were right', N(r.right), '%', r.right / 100], ['Reached the customer', N(r.out), ' parts', r.out / 90, !good]])
      const over = r.flags > cap
      api.say(good ? 'A good shift' : over ? 'Too many flags to check' : 'Too few flags',
        good ? (two ? 'The second look threw out most of the false flags, so the person only saw the ones worth seeing.' : `The camera raised ${num(r.flags)} flags and the person could check ${num(cap)}, so almost nothing waited.`)
          : over ? `The camera raised ${num(r.flags)} flags and one shift holds ${num(cap)} checks. The rest went by. Only ${N(r.right)} in 100 flags were really faulty, so most of that work was wasted.`
            : `Only ${N(r.right)} in 100 flags were wrong parts, which is a clean list, but the camera let ${N(100 - r.caught)}% of the faulty parts past without flagging them at all.`)
      api.acts([[i < 2 ? 'Next shift' : 'See how it went', () => { if (++i < 3) ask(); else end() }, 'go']])
    }
    const end = () => {
      api.dots(0, 0, []); api.set({ title: 'Over a year', flags: 980, checks: 840, out: 20, caught: 88, go: false })
      api.dials([['Flag anything faulty', N(T.loud.caught), '% caught', T.loud.caught / 100, true], ['The balanced setting', N(T.mid.caught), '% caught', T.mid.caught / 100], ['A second look first', N(T.two.caught), '% caught', T.two.caught / 100]])
      api.say(`${ok.filter(Boolean).length} of 3 good shifts`, 'A camera that flags everything catches the fewest faulty parts, because nobody can check that many.')
      api.acts([['See the answer', api.story, 'go'], ['Play again', api.again]])
    }
    ask()
  },
  steps: [
    [`${N(T.loud.caught)}%`, 'of faulty parts are caught when the camera flags anything suspicious', `It flags 99% of the faulty ones, but also ${f1(100 * T.loud.flags / (C.rate * C.shift))}% of the good ones. That is ${num(T.loud.flags)} flags in a shift, of which only ${N(T.loud.right)} in 100 are really faulty. One person can check ${num(C.shift * 3600 / C.checkMin)}.`, { title: 'Flag anything', flags: T.loud.flags, checks: T.loud.checks, out: T.loud.out, caught: 40, go: false }],
    [`${N(T.mid.caught)}%`, 'if the camera is turned down to the balanced setting', `Now it misses some faulty parts on purpose, and raises ${num(T.mid.flags)} flags instead of ${num(T.loud.flags)}. Every flag gets looked at, so more faulty parts come off the line, not fewer.`, { title: 'The balanced setting', flags: T.mid.flags, checks: T.mid.checks, out: T.mid.out, caught: 72, go: false }],
    [`${N(T.quiet.caught)}%`, 'if you turn it down until half the flags are right', `A clean list is not the aim either. At this setting the person is busy only ${N(T.quiet.busy)}% of the shift, and the camera is letting faulty parts past without a word.`, { title: 'Half the flags right', flags: T.quiet.flags, checks: T.quiet.checks, out: T.quiet.out, caught: 68, go: false }],
    [`${N(T.two.caught)}%`, 'if the computer looks a second time before the person does', `The same wide first look, then a second model throws out ${N(C.second * 100)}% of the false flags. The person checks ${num(T.two.checks)} parts instead of ${num(T.loud.checks)} and catches more.`, { title: 'A second look', flags: T.two.flags, checks: T.two.checks, out: T.two.out, caught: 80, go: false }],
    [`${num(Math.round((T.loud.out - T.two.out) * 300))} parts`, 'a year is the difference, on one line', `That is ${N(T.loud.out)} faulty parts a shift against ${N(T.two.out)}, over 300 shifts. All the numbers are simulated: the defect rate, how well the camera separates, and how fast a person checks. The first real step is to count, for one shift, how many flags a line actually raises and how many of them anyone opens.`, { title: 'Over a year', flags: T.two.flags, checks: T.two.checks, out: T.two.out, caught: 85, go: false }]]
})
