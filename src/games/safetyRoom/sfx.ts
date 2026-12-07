/**
 * Tiny synthesised sound effects (Web Audio, no files). Soft and short on purpose.
 * `setSoundOn(false)` mutes everything; the room screen keeps that choice per device.
 */
let ctx: AudioContext | null = null
let on = true
export const setSoundOn = (v: boolean) => { on = v }

function tone(freq: number, dur = .08, type: OscillatorType = 'sine', vol = .06, delay = 0) {
  if (!on) return
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    if (ctx.state === 'suspended') void ctx.resume()
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type; o.frequency.setValueAtTime(freq, t)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur)
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .02)
  } catch { /* audio not available */ }
}

export const sfx = {
  step: () => tone(180 + Math.random() * 40, .05, 'triangle', .018),
  talk: () => tone(520 + Math.random() * 120, .035, 'square', .015),
  open: () => { tone(440, .08, 'triangle'); tone(660, .1, 'triangle', .05, .06) },
  spark: () => [784, 988, 1319].forEach((f, i) => tone(f, .14, 'sine', .05, i * .07)),
  solve: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'triangle', .05, i * .09)),
  unlock: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .06, i * .08)),
  nope: () => { tone(220, .12, 'sawtooth', .03); tone(180, .14, 'sawtooth', .03, .1) },
}
