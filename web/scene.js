// A factory line. A camera on a gantry flags parts as they pass, and one person pulls off what it flags.
import * as T from 'three'
import { builder, S, P, steel, chrome, tex, canvas, blotch, speck, concreteC, r0 } from './stage.js'
const X0 = -11, X1 = 11, BELT = 1.02, lerp = (a, b, t) => a + (b - a) * t

export function line() {
  const scene = new T.Scene(), room = new T.Group(), b = builder(room); scene.add(room)
  scene.fog = new T.FogExp2('#1b2530', .017); scene.background = new T.Color('#121a24')
  // ---- shed: epoxy floor, panel walls, roof trusses
  const floorM = S('#4d6a62', { map: tex(concreteC('#55736a', '#3b544d'), 9, 9), roughness: .42, metalness: .06 })
  const fl = b.add(new T.PlaneGeometry(46, 32), floorM, 0, 0, -2, room); fl.rotation.x = -Math.PI / 2
  const panelC = canvas(512, 512, (g, w, h) => { g.fillStyle = '#c3cbd2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(90,105,118,.5)'; g.fillRect(i * 64, 0, 3, h) } blotch(g, w, h, 18, '70,85,95', .13, 110); speck(g, w, h, 2600, ['#aeb7be', '#d7dde2'], .3, 2) })
  const wallM = S('#b6bfc7', { map: tex(panelC, 7, 2.2), roughness: .62 })
  b.add(new T.PlaneGeometry(40, 9), wallM, 0, 4.5, -9.4, room)
  for (const q of [-1, 1]) { const o = b.add(new T.PlaneGeometry(26, 9), wallM, q * 19, 4.5, 2, room); o.rotation.y = -q * Math.PI / 2 }
  const roof = b.add(new T.PlaneGeometry(40, 26), S('#2c3a46', { roughness: .95 }), 0, 7.2, 2, room); roof.rotation.x = Math.PI / 2
  const tr = steel('#8d98a2', { roughness: .62 })
  for (let i = -2; i < 4; i++) { const z = -8 + i * 4.4; b.box(40, .3, .3, tr, 0, 7, z, room, .04); b.box(40, .22, .22, tr, 0, 6.1, z, room, .03); for (let k = -6; k <= 6; k++) b.box(.16, .95, .16, tr, k * 3.2, 6.55, z, room, .02) }
  for (const [x, z] of [[-13, -8], [13, -8], [-13, 4.4], [13, 4.4]]) b.box(.42, 7, .42, tr, x, 3.5, z, room, .05)
  // ---- lamps
  const lampM = new T.MeshBasicMaterial({ color: new T.Color(2.1, 2.25, 2.4) })
  for (const x of [-7.5, 0, 7.5]) for (const z of [-5.5, 1.5]) { b.box(2.5, .14, .36, S('#39454f'), x, 6.35, z, room, .04); b.add(new T.PlaneGeometry(2.3, .3), lampM, x, 6.26, z, room, false).rotation.x = Math.PI / 2 }
  const lamps = [-7.5, 0, 7.5].map(x => b.point('#dceaf5', 34, x, 6.1, -1.6, 17))
  // ---- the belt
  const frame = steel('#9aa5ae', { roughness: .5 }), dark = S('#2f3a44', { roughness: .55, metalness: .3 })
  const beltC = canvas(512, 64, (g, w, h) => { g.fillStyle = '#242a30'; g.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) { g.fillStyle = i % 2 ? '#2b3239' : '#1e242a'; g.fillRect(i * 8, 0, 4, h) } speck(g, w, h, 900, ['#3a434b', '#161b20'], .4, 1.6) })
  const beltT = tex(beltC, 26, 1), belt = b.add(new T.BoxGeometry(X1 - X0, .07, BELT), S('#272e35', { map: beltT, roughness: .85 }), (X0 + X1) / 2, 1.02, 0, room)
  for (const z of [-1, 1]) { b.box(X1 - X0, .2, .09, frame, (X0 + X1) / 2, 1.11, z * (BELT / 2 + .06), room, .02); b.box(X1 - X0, .36, .14, frame, (X0 + X1) / 2, .82, z * (BELT / 2 + .06), room, .02) }
  for (let i = 0; i <= 10; i++) { const x = lerp(X0 + .6, X1 - .6, i / 10); b.box(.14, .9, .14, frame, x, .45, -.42, room, .02); b.box(.14, .9, .14, frame, x, .45, .42, room, .02); b.box(.3, .12, 1.5, dark, x, .06, 0, room, .03) }
  for (const x of [X0, X1]) { const o = b.cyl(.2, .2, BELT + .02, chrome(), x, 1.02, 0, room, 20); o.rotation.x = Math.PI / 2 }
  // ---- gantry with the camera and a ring light
  const gx = 0.2, gantry = new T.Group(); gantry.position.set(gx, 0, 0); room.add(gantry)
  for (const z of [-1, 1]) b.box(.22, 2.5, .22, dark, 0, 1.25, z * 1.3, gantry, .03)
  b.box(.3, .24, 2.9, dark, 0, 2.5, 0, gantry, .04)
  b.box(.62, .5, .66, S('#1f262c', { roughness: .4, metalness: .4 }), 0, 2.08, 0, gantry, .06)
  b.cyl(.17, .2, .22, S('#10151a', { roughness: .25, metalness: .6 }), 0, 1.79, 0, gantry, 24)
  const ringM = new T.MeshBasicMaterial({ color: new T.Color(.55, 1.5, 2.4) }), ring = b.add(new T.TorusGeometry(.42, .055, 10, 36), ringM, 0, 1.7, 0, gantry, false); ring.rotation.x = Math.PI / 2
  const ringL = b.point('#6fd0ff', 9, gx, 1.6, 0, 4)
  for (const q of [-1, 1]) b.pipe([[0, 2.35, q * 1.1], [0, 2.1, q * .55], [0, 1.95, q * .2]], .035, S('#39434c'), gantry, 14)
  // ---- the person's table and bins, at the far end
  const tab = new T.Group(); tab.position.set(6.8, 0, 1.55); room.add(tab)
  b.box(2.6, .1, 1.5, steel('#b4bec6'), 0, 1.0, 0, tab, .03)
  for (const [a, c] of [[-1.1, -.6], [1.1, -.6], [-1.1, .6], [1.1, .6]]) b.box(.09, 1, .09, frame, a, .5, c, tab, .02)
  const binM = S('#c7562f', { roughness: .8 }), goodBin = S('#2f6f8c', { roughness: .8 })
  const bins = [[-.75, binM], [.75, goodBin]].map(([x, m]) => { const g = new T.Group(); g.position.set(x, 1.06, 0); tab.add(g); b.box(1.1, .04, 1.05, m, 0, .02, 0, g, .01); for (const q of [-1, 1]) { b.box(1.1, .34, .04, m, 0, .19, q * .5, g, .01); b.box(.04, .34, 1.05, m, q * .55, .19, 0, g, .01) } return g })
  // a lamp on the table that shows when a flag is waiting
  const warnM = new T.MeshBasicMaterial({ color: new T.Color(.25, .22, .18) })
  b.cyl(.05, .05, .9, S('#4a545c'), 1.15, 1.5, -.6, tab, 10); b.cyl(.1, .12, .06, S('#3b454d'), 1.15, 1.94, -.6, tab, 12); b.add(new T.SphereGeometry(.09, 16, 10), warnM, 1.15, 2.02, -.6, tab, false)
  // ---- parts on the belt
  const partG = new T.BoxGeometry(.3, .14, .22), okM = steel('#aab4bd', { roughness: .45 }), flagM = S('#f0a32c', { roughness: .4, emissive: '#8a5200', emissiveIntensity: .7 }), badM = S('#d8513a', { roughness: .5 })
  const N = 64, parts = b.inst(partG, okM, N), flagged = b.inst(partG, flagM, N), bad = b.inst(partG, badM, N)
  const M = new T.Object3D()
  // pulled parts piling in the bins
  const pile = b.inst(partG, flagM, 30), pileBad = b.inst(partG, badM, 14)
  // ---- the board
  const board = b.sheet(4.4, 2.6, 820, 490, -4.3, 3.6, -9.3, 0, room, 0)
  b.box(4.6, 2.8, .14, S('#232c34', { roughness: .7 }), -4.3, 3.6, -9.38, room, .03)
  // ---- light
  room.add(new T.HemisphereLight('#cfe2f0', '#2a3a3a', .55))
  const key = b.spot('#eaf4ff', 150, [-1, 6.1, 4], [0, 1.1, 0], .85, .5, 1024, room, 1.3, 26)
  b.spot('#cfe2ff', 70, [7, 5.4, 4], [6.8, 1.1, 1.5], .9, .6, 0, room, 1.5)

  let s = { t: 0, flags: 0, checks: 0, out: 0, caught: 0, rate: 900, cut: 1.4, two: 0, people: 1, go: false, title: '' }, seeded = []
  const seed = () => { seeded = Array.from({ length: N }, (_, i) => ({ u: i / N, bad: r0(i * 7) < .14, flag: r0(i * 3) < .34, pull: r0(i * 5) < .5 })) }
  seed()
  const draw = () => {
    const g = board.g, W = 820, H = 490
    g.fillStyle = '#10171e'; g.fillRect(0, 0, W, H)
    g.fillStyle = '#eaf2f8'; g.font = '700 46px Head'; g.textAlign = 'left'; g.fillText(s.title || 'This shift', 36, 56)
    const rows = [['flags from the camera', s.flags, '#f0a32c'], ['checked by the person', s.checks, '#6fd0ff'], ['faulty parts that got out', s.out, '#e2664a']]
    let y = 128
    for (const [lab, v, c] of rows) {
      g.fillStyle = '#8fa3b4'; g.font = '500 25px Body'; g.fillText(lab, 36, y)
      g.fillStyle = c; g.font = '700 52px Head'; g.textAlign = 'right'; g.fillText(Math.round(v).toLocaleString('en-US'), W - 36, y + 8); g.textAlign = 'left'
      const w = Math.min(1, v / (lab[0] === 'f' ? 1600 : lab[0] === 'c' ? 1000 : 120)) * (W - 72)
      g.fillStyle = '#1d2831'; g.fillRect(36, y + 28, W - 72, 9); g.fillStyle = c; g.fillRect(36, y + 28, w, 9)
      y += 118
    }
    board.up()
  }
  draw()
  return {
    scene, room, live: true,
    set(o) { const was = s.cut; s = { ...s, ...o }; if (o.reseed) seed(); if (was !== s.cut) { } draw() },
    frame(now, dt, calm) {
      const sp = calm ? 0 : (s.go ? 1 : .35) * (s.rate / 900)
      const k = (now / 1000) * sp * .09
      let pi = 0, fi = 0, bi = 0
      for (let i = 0; i < N; i++) {
        const q = seeded[i], u = (q.u + k) % 1, x = lerp(X0 - .8, X1 + .8, u), z = (r0(i * 11) - .5) * .5
        const past = x > gx + .2, show = q.flag && past, pulled = show && q.pull && x > 5.2
        if (pulled) continue
        M.position.set(x, 1.13, z); M.rotation.set(0, (r0(i * 13) - .5) * .9, 0); M.scale.setScalar(1); M.updateMatrix()
        if (q.bad && past && !q.flag) { bad.setMatrixAt(bi++, M.matrix) } else if (show) { flagged.setMatrixAt(fi++, M.matrix) } else { parts.setMatrixAt(pi++, M.matrix) }
      }
      parts.count = pi; flagged.count = fi; bad.count = bi
      parts.instanceMatrix.needsUpdate = flagged.instanceMatrix.needsUpdate = bad.instanceMatrix.needsUpdate = true
      const heap = Math.min(30, Math.round(s.checks / 40)), heapBad = Math.min(14, Math.round(s.caught / 8))
      for (let i = 0; i < 30; i++) { M.position.set(6.8 + .75 - .38 + r0(i * 3) * .76, 1.14 + Math.floor(i / 10) * .1, 1.55 - .35 + r0(i * 5) * .7); M.rotation.set(0, r0(i * 7) * 3, 0); M.scale.setScalar(i < heap ? 1 : .0001); M.updateMatrix(); pile.setMatrixAt(i, M.matrix) }
      for (let i = 0; i < 14; i++) { M.position.set(6.8 - .75 - .34 + r0(i * 3 + 1) * .68, 1.14 + Math.floor(i / 7) * .1, 1.55 - .3 + r0(i * 5 + 2) * .6); M.rotation.set(0, r0(i * 9) * 3, 0); M.scale.setScalar(i < heapBad ? 1 : .0001); M.updateMatrix(); pileBad.setMatrixAt(i, M.matrix) }
      pile.instanceMatrix.needsUpdate = pileBad.instanceMatrix.needsUpdate = true
      const busy = Math.min(1.4, s.flags / 1400), pulse = .5 + .5 * Math.sin(now / (busy > 1 ? 160 : 420))
      warnM.color.setRGB(.2 + 1.9 * busy * pulse, .18 + .8 * busy * pulse * (busy > 1 ? .3 : 1), .15)
      ringM.color.setRGB(.45 + .2 * Math.sin(now / 900), 1.4, 2.3)
      beltT.offset.x = -k * 4.2
    }
  }
}
