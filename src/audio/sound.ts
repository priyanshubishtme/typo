/**
 * Sound hook surface. Phase 3 ships silent no-ops; Phase 6 replaces the bodies
 * with the Web Audio synthesizer and the SpeechSynthesis narrator.
 */
export type SfxName =
  | 'key'
  | 'space'
  | 'error'
  | 'blocked'
  | 'ui'
  | 'start'
  | 'success'
  | 'fail'
  | 'online'
  | 'tick'
  | 'transmit'
  | 'seal'
  | 'crack'
  | 'burn'
  | 'zap'
  | 'static'
  | 'alarm'
  | 'hit'

export interface SfxOptions {
  pitch?: number
  volume?: number
}

export const sfx = {
  unlock(): void {},
  play(_name: SfxName, _options?: SfxOptions): void {},
  setVolumes(_keyboard: number, _effects: number): void {},
  startAmbient(): void {},
  stopAmbient(): void {},
  setAmbientLevel(_level: number): void {},
}

export interface VoiceOptions {
  volume: number
  enabled: boolean
  rate?: number
}

export const voice = {
  configure(_options: VoiceOptions): void {},
  isSupported(): boolean {
    return false
  },
  speak(_text: string, _onEnd?: () => void): boolean {
    return false
  },
  stop(): void {},
  voiceName(): string {
    return ''
  },
}
