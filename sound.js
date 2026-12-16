const track = new Audio('assets/night.mp3')
track.loop = true
let context, water, activeSpeech
let level = 0
let started = false

function noise(duration, frequency, volume, loop) {
  const buffer = context.createBuffer(1, context.sampleRate * duration, context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  const source = context.createBufferSource()
  source.buffer = buffer
  source.loop = loop
  const filter = context.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = frequency
  const gain = context.createGain()
  const now = context.currentTime
  gain.gain.value = 0
  gain.gain.linearRampToValueAtTime(volume, now + duration * .25)
  if (!loop) gain.gain.linearRampToValueAtTime(0, now + duration)
  source.connect(filter).connect(gain).connect(context.destination)
  source.start()
  return { source, gain }
}

export function syncSound(state, interacted = false) {
  started ||= interacted
  level = state.sound ? state.volume / 100 : 0
  if (!level) stopSpeaking()
  if (!started) return
  track.volume = level * .42
  if (!state.music || !level) track.pause()
  else if (track.paused) track.play().catch(() => {})
  if (!window.AudioContext) return
  if (level) {
    context ??= new AudioContext()
    if (context.state === 'suspended') context.resume()
  }
  if (state.pose === 'shower' && level) {
    water ??= noise(3, 2400, .17 * level, true)
    water.gain.gain.setTargetAtTime(.17 * level, context.currentTime, .15)
  } else if (water) {
    water.gain.gain.setTargetAtTime(0, context.currentTime, .055)
    water.source.stop(context.currentTime + .4)
    water = null
  }
}

export function effect(action) {
  if (!level || !context) return
  const now = context.currentTime
  if (action === 'hug' || action === 'kiss') {
    // A short voiced exhalation with changing pitch and a soft noise component.
    noise(1.3, 1100, .048 * level, false)
    const voice = context.createOscillator()
    voice.setPeriodicWave(context.createPeriodicWave(new Float32Array(9),
      new Float32Array([0, 1, .46, .15, .18, .13, .09, .04, .02])))
    voice.frequency.setValueAtTime(220, now)
    voice.frequency.linearRampToValueAtTime(action === 'kiss' ? 293 : 260, now + .29)
    voice.frequency.exponentialRampToValueAtTime(175, now + 1.06)
    const gain = context.createGain()
    gain.gain.value = 0
    gain.gain.linearRampToValueAtTime(.052 * level, now + .24)
    gain.gain.exponentialRampToValueAtTime(.001, now + 1.08)
    voice.connect(gain).connect(context.destination)
    voice.start()
    voice.stop(now + 1.1)
    return
  }
  const notes = action === 'wine' ? [1318, 1976] : action === 'door' ? [146, 110] : [659, 987]
  notes.forEach((note, i) => {
    const tone = context.createOscillator()
    const gain = context.createGain()
    const t = now + .075 * i
    tone.frequency.value = note
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(level * .045, t + .015)
    gain.gain.exponentialRampToValueAtTime(.0001, t + .7)
    tone.connect(gain).connect(context.destination)
    tone.start(t)
    tone.stop(t + .7)
  })
}

export function stopSpeaking() {
  if (!activeSpeech) return
  activeSpeech = null
  window.speechSynthesis.cancel()
  document.querySelector('.voice').classList.remove('reading')
}

export function speak(line, error) {
  if (activeSpeech) return stopSpeaking()
  const synth = window.speechSynthesis
  const voices = synth?.getVoices().filter(v => v.lang.startsWith('vi'))
  if (!voices?.length) return error('Thiết bị chưa có giọng đọc tiếng Việt.')
  const utterance = new SpeechSynthesisUtterance(line)
  utterance.voice = voices.find(v => /HoaiMy|Linh|female|Anvi/i.test(v.name)) ?? voices[0]
  utterance.lang = 'vi-VN'
  utterance.rate = .94
  utterance.volume = level
  activeSpeech = utterance
  document.querySelector('.voice').classList.add('reading')
  utterance.onend = () => { if (activeSpeech === utterance) stopSpeaking() }
  utterance.onerror = () => {
    if (activeSpeech !== utterance) return
    stopSpeaking()
    error('Không thể phát giọng đọc trên thiết bị này.')
  }
  synth.speak(utterance)
}
window.speechSynthesis?.getVoices()
