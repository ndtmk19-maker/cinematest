/**
 * Optional, synthesized cinema sound design (no audio files): projector whirr, countdown beeps, curtain swish.
 * Only ever started from an explicit user gesture; muted state persists.
 */
let ctx: AudioContext | null = null
let master: GainNode | null = null
let whirr: { stop: () => void } | null = null
let enabled = localStorage.getItem('tmv-sound') === 'on'
const listeners = new Set<(on: boolean) => void>()

export const soundOn = () => enabled
export const onSound = (fn: (on: boolean) => void) => {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

function ensure() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0.5
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export function setSound(on: boolean) {
  enabled = on
  localStorage.setItem('tmv-sound', on ? 'on' : 'off')
  if (!on) stopProjector()
  else ensure()
  listeners.forEach((l) => l(on))
}
export const setVolume = (v: number) => master && (master.gain.value = v)

function noiseBuffer(c: AudioContext, secs = 2) {
  const b = c.createBuffer(1, c.sampleRate * secs, c.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return b
}

export function startProjector() {
  if (!enabled || whirr) return
  const c = ensure()
  const src = c.createBufferSource()
  src.buffer = noiseBuffer(c)
  src.loop = true
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 900
  bp.Q.value = 0.8
  const g = c.createGain()
  g.gain.value = 0.0
  // 24 fps shutter flutter
  const lfo = c.createOscillator()
  lfo.frequency.value = 24
  const lfoGain = c.createGain()
  lfoGain.gain.value = 0.05
  lfo.connect(lfoGain).connect(g.gain)
  src.connect(bp).connect(g).connect(master!)
  g.gain.linearRampToValueAtTime(0.09, c.currentTime + 1.2)
  src.start()
  lfo.start()
  whirr = {
    stop: () => {
      g.gain.linearRampToValueAtTime(0, c.currentTime + 0.8)
      setTimeout(() => {
        src.stop()
        lfo.stop()
      }, 900)
    },
  }
}
export function stopProjector() {
  whirr?.stop()
  whirr = null
}

export function beep(freq = 1000, dur = 0.08) {
  if (!enabled) return
  const c = ensure()
  const o = c.createOscillator()
  const g = c.createGain()
  o.frequency.value = freq
  g.gain.setValueAtTime(0.18, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur)
  o.connect(g).connect(master!)
  o.start()
  o.stop(c.currentTime + dur)
}

export function swish(dur = 1.2) {
  if (!enabled) return
  const c = ensure()
  const src = c.createBufferSource()
  src.buffer = noiseBuffer(c, dur)
  const f = c.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.setValueAtTime(300, c.currentTime)
  f.frequency.linearRampToValueAtTime(2400, c.currentTime + dur * 0.5)
  f.frequency.linearRampToValueAtTime(400, c.currentTime + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0, c.currentTime)
  g.gain.linearRampToValueAtTime(0.25, c.currentTime + dur * 0.4)
  g.gain.linearRampToValueAtTime(0, c.currentTime + dur)
  src.connect(f).connect(g).connect(master!)
  src.start()
}

export const tick = () => beep(2400, 0.015)
