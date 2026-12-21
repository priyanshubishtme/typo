export type SignalCastId = 'kabir' | 'mira' | 'vela' | 'cook' | 'cat' | 'static'

export interface SignalCastMember {
  id: SignalCastId
  name: string
  role: string
  color: string
  description: string
}

export const SIGNAL_CAST: Record<SignalCastId, SignalCastMember> = {
  kabir: {
    id: 'kabir',
    name: 'Kabir',
    role: 'Station operator',
    color: '#f4b35e',
    description: 'Quiet, tired, and still listening at the desk.',
  },
  mira: {
    id: 'mira',
    name: 'Mira',
    role: 'Astronaut · weak signal',
    color: '#7fc8e8',
    description: 'Calm and tired. Her signal arrives one fragment at a time.',
  },
  vela: {
    id: 'vela',
    name: 'Vela',
    role: 'Station hologram',
    color: '#69e1dc',
    description: 'A small, steady guide who speaks only when it helps.',
  },
  cook: {
    id: 'cook',
    name: 'The cook',
    role: "Mira's diner memory",
    color: '#f2a34e',
    description: 'A warm presence in Mira’s memory of the diner.',
  },
  cat: {
    id: 'cat',
    name: 'The cat',
    role: 'Desk companion',
    color: '#b7c8d8',
    description: 'A quiet cat who rests when the signal steadies.',
  },
  static: {
    id: 'static',
    name: 'Keyboard static',
    role: 'Noisy signal clutter',
    color: '#dc8fe3',
    description: 'Round, clumsy interference. Never evil and never hurt.',
  },
}

export const SIGNAL_CAST_LIST: SignalCastMember[] = Object.values(SIGNAL_CAST)

const portraitArt: Record<SignalCastId, string> = {
  kabir: '<path d="M20 61 24 31 39 20 57 23 67 38 66 63Z" fill="#26243a"/><path d="M25 42 27 31 40 24 56 26 63 39 59 34 44 31 33 37Z" fill="#151827"/><ellipse cx="44" cy="45" rx="17" ry="19" fill="#bd8059"/><path d="M27 89Q29 68 44 67Q61 68 63 89Z" fill="#ae6338"/><path d="M37 67 44 76 52 67Z" fill="#f3d9b2"/><circle cx="38" cy="46" r="2" fill="#211c24"/><circle cx="51" cy="46" r="2" fill="#211c24"/><path d="M39 55Q44 58 49 55" fill="none" stroke="#75463c" stroke-width="2"/>',
  mira: '<circle cx="44" cy="44" r="28" fill="#dcecf2" opacity=".22"/><path d="M20 43Q21 15 44 15Q69 16 69 44L64 57 24 57Z" fill="#587b91"/><path d="M26 41Q28 22 44 22Q61 22 63 41L58 53 31 53Z" fill="#c6dfeb"/><ellipse cx="44" cy="43" rx="13" ry="15" fill="#ba856c"/><path d="M31 39Q34 25 46 27Q56 28 58 39Q49 34 42 36Z" fill="#4a3a39"/><path d="M14 92Q17 64 44 64Q72 64 75 92Z" fill="#779bb0"/><path d="M31 69 44 81 57 69 53 65 44 72 35 65Z" fill="#d6e5e9"/><circle cx="39" cy="43" r="1.8" fill="#222b36"/><circle cx="50" cy="43" r="1.8" fill="#222b36"/><path d="M39 51Q44 53 49 51" fill="none" stroke="#704a43" stroke-width="2"/>',
  vela: '<circle cx="44" cy="44" r="30" fill="#45d4d0" opacity=".2"/><path d="M23 49Q20 18 44 17Q69 19 66 49L61 62 27 62Z" fill="#60d9df"/><circle cx="28" cy="28" r="8" fill="#72eced"/><circle cx="60" cy="28" r="8" fill="#72eced"/><ellipse cx="44" cy="44" rx="16" ry="19" fill="#b9f4f1"/><path d="M28 37Q35 21 51 26L61 38Q48 33 37 37Z" fill="#59c7d7"/><path d="M18 91Q20 69 44 66Q68 69 70 91Z" fill="#277e8c"/><path d="M35 68 44 78 53 68" fill="none" stroke="#d3ffff" stroke-width="3"/><circle cx="39" cy="44" r="2" fill="#174956"/><circle cx="50" cy="44" r="2" fill="#174956"/><path d="M39 52Q44 55 49 52" fill="none" stroke="#3b9298" stroke-width="2"/>',
  cook: '<path d="M23 44Q22 17 45 18Q68 20 66 45L61 58 27 58Z" fill="#55515a"/><ellipse cx="44" cy="45" rx="16" ry="18" fill="#b97b5c"/><path d="M28 39Q34 24 49 26L60 37Q48 34 38 39Z" fill="#e1d7c6"/><path d="M16 91Q19 67 44 67Q70 67 73 91Z" fill="#efe6d3"/><path d="M33 69 44 79 55 69" fill="#ce7951"/><circle cx="39" cy="45" r="2" fill="#2b2525"/><circle cx="50" cy="45" r="2" fill="#2b2525"/><path d="M38 53Q44 58 51 53" fill="none" stroke="#714338" stroke-width="2"/>',
  cat: '<path d="M24 51 25 25 38 35 45 34 59 24 63 53Q62 75 44 76Q25 73 24 51Z" fill="#aebdcb"/><path d="M30 50 31 35 39 42ZM50 42 58 35 58 50Z" fill="#e8a4ad"/><circle cx="36" cy="53" r="2" fill="#243849"/><circle cx="51" cy="53" r="2" fill="#243849"/><path d="M41 60 44 62 47 60M44 62V66" fill="none" stroke="#4c5968" stroke-width="2"/><path d="M24 72Q13 78 18 64" fill="none" stroke="#aebdcb" stroke-width="5"/>',
  static: '<circle cx="44" cy="48" r="30" fill="#b276c8"/><circle cx="34" cy="44" r="5" fill="#f7e99d"/><circle cx="54" cy="44" r="5" fill="#f7e99d"/><circle cx="34" cy="44" r="2" fill="#34254a"/><circle cx="54" cy="44" r="2" fill="#34254a"/><path d="M34 59Q44 54 54 59" fill="none" stroke="#492b59" stroke-width="4"/><circle cx="20" cy="28" r="3" fill="#ffd58d"/><circle cx="68" cy="63" r="4" fill="#82e6df"/>',
}

export function signalPortraitSvg(id: SignalCastId, size = 40): string {
  const member = SIGNAL_CAST[id]
  return `<svg class="signal-portrait signal-portrait-${id}" width="${size}" height="${size}" viewBox="0 0 88 96" role="img" aria-label="${member.name}" style="--cast-color:${member.color}"><rect width="88" height="96" rx="12" fill="#10192a"/><rect x="3" y="3" width="82" height="90" rx="10" fill="${member.color}" opacity=".13"/>${portraitArt[id]}</svg>`
}
