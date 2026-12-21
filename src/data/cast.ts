/**
 * The crew of Kestrel-9. Every portrait is original inline SVG art drawn in
 * code: no image files, no third-party assets.
 */

export type CastId = 'vela' | 'you' | 'mara' | 'kenji' | 'tomas' | 'nadia' | 'sol' | 'lila'

export interface CastMember {
  id: CastId
  name: string
  /** Short role line, e.g. "Botanist · Oxygen Garden". */
  role: string
  /** One-line character note. */
  tagline: string
  /** Accent colour. */
  color: string
  /** Portrait background. */
  bg: string
}

export const CAST: Record<CastId, CastMember> = {
  vela: {
    id: 'vela',
    name: 'Vela',
    role: 'Station AI · Hologram guide',
    tagline: 'Calm, precise, and a little too fond of dry jokes.',
    color: '#5ce1e6',
    bg: '#062b3a',
  },
  you: {
    id: 'you',
    name: 'You',
    role: 'Operator 07 · On the console',
    tagline: 'The only person awake on Kestrel-9. For now.',
    color: '#ffb454',
    bg: '#3a2410',
  },
  mara: {
    id: 'mara',
    name: 'Mara Okafor',
    role: 'Botanist · Oxygen Garden',
    tagline: 'Talks to her plants. The plants seem to listen.',
    color: '#7ef0b2',
    bg: '#0b3324',
  },
  kenji: {
    id: 'kenji',
    name: 'Kenji Sato',
    role: 'Comms Engineer · Outer Mast',
    tagline: 'Can fix a dish with a spanner and a bad pun.',
    color: '#5ce1e6',
    bg: '#062c3a',
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Brandt',
    role: 'Reactor Engineer · Core Room',
    tagline: 'Superstitious about numbers. Very good with them.',
    color: '#ffb454',
    bg: '#3a2208',
  },
  nadia: {
    id: 'nadia',
    name: 'Nadia Kern',
    role: 'Shield Technician · Hull',
    tagline: 'Goes outside when everyone else stays in.',
    color: '#c4a1ff',
    bg: '#241340',
  },
  sol: {
    id: 'sol',
    name: 'Captain Sol Arias',
    role: 'Commanding Officer · Nav Pod',
    tagline: 'Steady voice on the radio. Never raises it.',
    color: '#7db8ff',
    bg: '#0b2444',
  },
  lila: {
    id: 'lila',
    name: 'Lila, age 9',
    role: 'A voice from the Archive',
    tagline: 'Sent Kestrel a letter from Earth for her school project.',
    color: '#ff8fb1',
    bg: '#431430',
  },
}

export const CAST_LIST: CastMember[] = ['vela', 'you', 'mara', 'kenji', 'tomas', 'nadia', 'sol', 'lila'].map(
  (id) => CAST[id as CastId],
)

// ----------------------------------------------------------------- portraits

interface PortraitParts {
  skin: string
  skinShade: string
  suit: string
  suitShade: string
  hair: string
  eyes?: string
  mouth?: string
}

const SHIMMER = (cx: number, cy: number, rx: number, ry: number, fill: string, opacity = 0.35) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${opacity}"/>`

/** Shoulders + neck shared by the human crew. */
function bust(p: PortraitParts): string {
  return `
    <path d="M14 120 C17 97 38 86 60 86 C82 86 103 97 106 120 Z" fill="${p.suit}"/>
    <path d="M14 120 C17 97 38 86 60 86 L60 120 Z" fill="${p.suitShade}" opacity="0.5"/>
    <rect x="51" y="64" width="18" height="20" rx="7" fill="${p.skinShade}"/>
    <ellipse cx="37" cy="52" rx="5" ry="7" fill="${p.skin}"/>
    <ellipse cx="83" cy="52" rx="5" ry="7" fill="${p.skin}"/>
    <ellipse cx="60" cy="49" rx="23" ry="26" fill="${p.skin}"/>
  `
}

function eyes(cxL: number, cxR: number, cy: number, fill: string, rx = 3.1, ry = 3.7): string {
  return `
    <ellipse cx="${cxL}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>
    <ellipse cx="${cxR}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>
    <circle cx="${cxL + 1}" cy="${cy - 1.2}" r="1" fill="#ffffff" opacity="0.85"/>
    <circle cx="${cxR + 1}" cy="${cy - 1.2}" r="1" fill="#ffffff" opacity="0.85"/>
  `
}

function brows(cxL: number, cxR: number, y: number, color: string, tilt = 0): string {
  return `
    <path d="M${cxL - 5} ${y} Q${cxL} ${y - 2.4 - tilt} ${cxL + 5} ${y}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
    <path d="M${cxR - 5} ${y} Q${cxR} ${y - 2.4 - tilt} ${cxR + 5} ${y}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
  `
}

function smile(y: number, w: number, color: string, open = false): string {
  if (open) {
    return `<path d="M${60 - w} ${y - 2} Q60 ${y + 7} ${60 + w} ${y - 2} Q60 ${y + 1} ${60 - w} ${y - 2} Z" fill="${color}"/><path d="M${60 - w + 3} ${y - 1} Q60 ${y + 1} ${60 + w - 3} ${y - 1} L${60 + w - 4} ${y - 2.6} L${60 - w + 4} ${y - 2.6} Z" fill="#ffffff" opacity="0.9"/>`
  }
  return `<path d="M${60 - w} ${y} Q60 ${y + 5} ${60 + w} ${y}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>`
}

const ART: Record<CastId, string> = {
  // Vela: hologram with a bob, two buns, a headset and a glowing collar.
  vela: `
    ${SHIMMER(60, 52, 46, 46, '#5ce1e6', 0.16)}
    <path d="M12 120 C15 96 38 85 60 85 C82 85 105 96 108 120 Z" fill="#1f86a0"/>
    <path d="M12 120 C15 96 38 85 60 85 L60 120 Z" fill="#155d72" opacity="0.55"/>
    <path d="M40 90 Q60 102 80 90" fill="none" stroke="#c9fbff" stroke-width="3" stroke-linecap="round"/>
    <rect x="51" y="64" width="18" height="20" rx="7" fill="#8fdfee"/>
    <circle cx="35" cy="40" r="11" fill="#7fe9ff"/>
    <circle cx="85" cy="40" r="11" fill="#7fe9ff"/>
    <path d="M33 56 Q32 28 60 20 Q88 28 87 56 L87 74 Q80 78 78 66 L78 44 L42 44 L42 66 Q40 78 33 74 Z" fill="#7fe9ff"/>
    <ellipse cx="60" cy="50" rx="22" ry="25" fill="#bff6ff"/>
    <path d="M38 44 Q48 26 74 30 Q84 34 83 45 Q70 38 58 42 Q48 44 38 44 Z" fill="#7fe9ff"/>
    <path d="M38 44 Q40 62 46 68 Q40 56 41 46 Z" fill="#7fe9ff"/>
    <path d="M82 44 Q80 62 74 68 Q80 56 79 46 Z" fill="#7fe9ff"/>
    ${eyes(51, 69, 52, '#0b3b4a', 3.3, 4.1)}
    ${brows(51, 69, 44, '#4bb6cc')}
    ${smile(62, 6, '#2a8aa4')}
    <path d="M33 50 Q33 24 60 20 Q87 24 87 50" fill="none" stroke="#1c5a72" stroke-width="4" stroke-linecap="round"/>
    <rect x="27" y="46" width="11" height="15" rx="5" fill="#1c5a72"/>
    <rect x="82" y="46" width="11" height="15" rx="5" fill="#1c5a72"/>
    <circle cx="32.5" cy="53.5" r="2.4" fill="#ffd166"/>
    <circle cx="87.5" cy="53.5" r="2.4" fill="#ffd166"/>
    <path d="M86 58 Q84 66 72 65" fill="none" stroke="#ffd166" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="71" cy="65" r="3" fill="#ffd166"/>
    <path d="M44 96 L52 90 L60 96 L68 90 L76 96" fill="none" stroke="#7fe9ff" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
  `,

  // You: the operator in a warm flight suit, headset pushed up.
  you: `
    ${SHIMMER(60, 52, 46, 46, '#ffb454', 0.16)}
    ${bust({ skin: '#f2c9a0', skinShade: '#d6a37a', suit: '#ff9a3c', suitShade: '#d9771f', hair: '#2a1e18' })}
    <path d="M40 78 L60 96 L80 78 L74 74 L60 86 L46 74 Z" fill="#3a2a1c"/>
    <path d="M34 58 Q32 26 60 22 Q88 26 86 58 Q82 40 66 38 Q48 36 42 48 Q38 54 34 58 Z" fill="#2a1e18"/>
    <path d="M40 34 Q52 24 68 26" fill="none" stroke="#4b382c" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
    ${eyes(51, 69, 52, '#1a1410')}
    ${brows(51, 69, 44, '#2a1e18')}
    ${smile(62, 6, '#7a4a2a')}
    <path d="M32 50 Q32 22 60 18 Q88 22 88 50" fill="none" stroke="#1f2a3d" stroke-width="4" stroke-linecap="round"/>
    <rect x="26" y="46" width="11" height="15" rx="5" fill="#1f2a3d"/>
    <rect x="83" y="46" width="11" height="15" rx="5" fill="#1f2a3d"/>
    <circle cx="31.5" cy="53.5" r="2.4" fill="#ffb454"/>
    <rect x="52" y="100" width="16" height="9" rx="2" fill="#3a2a1c" opacity="0.8"/>
  `,

  // Mara: botanist, curly hair in a puff with a leaf clip, green overalls.
  mara: `
    ${SHIMMER(60, 52, 46, 46, '#7ef0b2', 0.16)}
    ${bust({ skin: '#8a5634', skinShade: '#6e4226', suit: '#2f9e6e', suitShade: '#1f7a52', hair: '#1c1210' })}
    <path d="M60 92 L44 92 L48 104 L60 110 L72 104 L76 92 Z" fill="#f4e6c8" opacity="0.9"/>
    <circle cx="60" cy="26" r="17" fill="#1c1210"/>
    <circle cx="40" cy="34" r="11" fill="#1c1210"/>
    <circle cx="80" cy="34" r="11" fill="#1c1210"/>
    <circle cx="39" cy="52" r="8" fill="#1c1210"/>
    <circle cx="81" cy="52" r="8" fill="#1c1210"/>
    <circle cx="48" cy="22" r="9" fill="#1c1210"/>
    <circle cx="72" cy="22" r="9" fill="#1c1210"/>
    <ellipse cx="60" cy="50" rx="22" ry="25" fill="#8a5634"/>
    <path d="M40 42 Q50 30 70 32 Q80 36 80 44 Q66 38 54 42 Q47 44 40 42 Z" fill="#1c1210"/>
    <path d="M80 36 Q92 30 94 42 Q88 44 82 42 Z" fill="#5ed99a"/>
    <path d="M80 36 Q86 38 90 44" fill="none" stroke="#2f8f62" stroke-width="1.6"/>
    ${eyes(51, 69, 52, '#1a0f0a')}
    ${brows(51, 69, 43, '#1c1210', 1)}
    ${smile(62, 7, '#3a1c12', true)}
    <circle cx="43" cy="59" r="4" fill="#d97a5a" opacity="0.35"/>
    <circle cx="77" cy="59" r="4" fill="#d97a5a" opacity="0.35"/>
  `,

  // Kenji: comms engineer with glasses, spiky hair and a cyan headset.
  kenji: `
    ${SHIMMER(60, 52, 46, 46, '#5ce1e6', 0.16)}
    ${bust({ skin: '#f0c9a4', skinShade: '#d2a57c', suit: '#2396b4', suitShade: '#17738c', hair: '#12161d' })}
    <path d="M46 88 L60 102 L74 88 L68 86 L60 94 L52 86 Z" fill="#0f2233"/>
    <path d="M36 56 L38 30 L46 38 L50 24 L58 34 L64 22 L70 34 L78 26 L82 38 L86 32 L84 56 Q76 36 60 36 Q44 36 36 56 Z" fill="#12161d"/>
    <ellipse cx="60" cy="50" rx="22" ry="25" fill="#f0c9a4"/>
    <path d="M38 48 Q44 34 58 34 Q74 34 82 46 Q68 40 56 42 Q46 44 38 48 Z" fill="#12161d"/>
    ${eyes(51, 69, 52, '#1a1410', 2.8, 3.2)}
    <circle cx="51" cy="52" r="8.5" fill="none" stroke="#dff8ff" stroke-width="2.2"/>
    <circle cx="69" cy="52" r="8.5" fill="none" stroke="#dff8ff" stroke-width="2.2"/>
    <line x1="59.5" y1="52" x2="60.5" y2="52" stroke="#dff8ff" stroke-width="2.2"/>
    ${brows(51, 69, 42, '#12161d', 1)}
    ${smile(64, 5, '#6b4030')}
    <rect x="26" y="46" width="10" height="15" rx="5" fill="#0f2f3d"/>
    <circle cx="31" cy="53.5" r="2.4" fill="#5ce1e6"/>
    <path d="M30 56 Q28 66 40 66" fill="none" stroke="#5ce1e6" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="41" cy="66" r="2.6" fill="#5ce1e6"/>
  `,

  // Tomas: reactor engineer with a copper beard, beanie and goggles pushed up.
  tomas: `
    ${SHIMMER(60, 52, 46, 46, '#ffb454', 0.16)}
    ${bust({ skin: '#f3c6a5', skinShade: '#d4a17c', suit: '#e07a24', suitShade: '#b25a12', hair: '#b4532a' })}
    <path d="M44 92 L60 104 L76 92" fill="none" stroke="#ffd166" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="60" cy="50" rx="22" ry="25" fill="#f3c6a5"/>
    <path d="M38 44 Q40 22 60 20 Q80 22 82 44 Q74 34 60 34 Q46 34 38 44 Z" fill="#1f2a3d"/>
    <rect x="36" y="30" width="48" height="8" rx="4" fill="#2c3d5a"/>
    <circle cx="48" cy="27" r="8" fill="#16202f" stroke="#ffb454" stroke-width="2.5"/>
    <circle cx="72" cy="27" r="8" fill="#16202f" stroke="#ffb454" stroke-width="2.5"/>
    <circle cx="48" cy="27" r="3" fill="#ffb454" opacity="0.7"/>
    <circle cx="72" cy="27" r="3" fill="#ffb454" opacity="0.7"/>
    ${eyes(51, 69, 50, '#1a1410')}
    ${brows(51, 69, 42, '#b4532a', 1)}
    ${smile(60, 6, '#5a2c16')}
    <path d="M40 58 Q44 78 60 82 Q76 78 80 58 Q74 68 60 68 Q46 68 40 58 Z" fill="#b4532a"/>
    <path d="M50 68 Q60 74 70 68 Q66 80 60 82 Q54 80 50 68 Z" fill="#c9653a"/>
  `,

  // Nadia: shield tech with a violet headwrap, hoop earrings and a confident grin.
  nadia: `
    ${SHIMMER(60, 52, 46, 46, '#c4a1ff', 0.16)}
    ${bust({ skin: '#8a5a3a', skinShade: '#6f462b', suit: '#6f55d6', suitShade: '#4f3aa8', hair: '#1c1210' })}
    <path d="M42 86 Q60 98 78 86 L82 92 Q60 106 38 92 Z" fill="#c4a1ff" opacity="0.65"/>
    <ellipse cx="60" cy="50" rx="22" ry="25" fill="#8a5a3a"/>
    <path d="M34 52 Q30 24 60 20 Q90 24 86 52 Q82 38 66 36 Q48 34 34 52 Z" fill="#a77bff"/>
    <path d="M34 52 Q28 44 30 32 Q42 18 60 18 Q82 18 90 34 Q88 42 86 52 Q80 30 60 30 Q42 30 34 52 Z" fill="#7c5be6"/>
    <path d="M84 30 Q98 26 100 40 Q94 46 86 40 Z" fill="#7c5be6"/>
    <circle cx="86" cy="38" r="5" fill="#c4a1ff"/>
    ${eyes(51, 69, 52, '#160d08')}
    ${brows(51, 69, 43, '#2a1a12', 2)}
    ${smile(62, 8, '#3a1c12', true)}
    <circle cx="35" cy="63" r="5" fill="none" stroke="#ffd166" stroke-width="2.2"/>
    <circle cx="85" cy="63" r="5" fill="none" stroke="#ffd166" stroke-width="2.2"/>
    <circle cx="43" cy="59" r="4" fill="#c96a4a" opacity="0.3"/>
    <circle cx="77" cy="59" r="4" fill="#c96a4a" opacity="0.3"/>
  `,

  // Captain Sol Arias: grey hair, navy cap with gold badge, blue uniform.
  sol: `
    ${SHIMMER(60, 52, 46, 46, '#7db8ff', 0.16)}
    ${bust({ skin: '#d9a377', skinShade: '#b8835a', suit: '#2f6fd0', suitShade: '#1f4fa0', hair: '#c9d3e6' })}
    <rect x="36" y="92" width="4" height="12" rx="2" fill="#ffd166"/>
    <rect x="80" y="92" width="4" height="12" rx="2" fill="#ffd166"/>
    <rect x="34" y="106" width="6" height="14" rx="2" fill="#ffd166" opacity="0.8"/>
    <rect x="80" y="106" width="6" height="14" rx="2" fill="#ffd166" opacity="0.8"/>
    <ellipse cx="60" cy="52" rx="22" ry="24" fill="#d9a377"/>
    <path d="M37 46 Q38 32 52 30 Q46 36 44 44 L44 60 Q40 56 37 46 Z" fill="#c9d3e6"/>
    <path d="M83 46 Q82 32 68 30 Q74 36 76 44 L76 60 Q80 56 83 46 Z" fill="#c9d3e6"/>
    <path d="M54 31 Q66 26 78 34 Q70 38 60 36 Q56 34 54 31 Z" fill="#dfe7f5"/>
    ${eyes(51, 69, 52, '#1a1410')}
    ${brows(51, 69, 44, '#9aa6bd')}
    <path d="M50 64 Q60 60 70 64" fill="none" stroke="#b8c1d4" stroke-width="2.6" stroke-linecap="round"/>
    ${smile(67, 4, '#6b4030')}
    <path d="M36 34 Q60 6 84 34 L84 40 Q60 30 36 40 Z" fill="#16264a"/>
    <path d="M32 40 Q60 30 88 40 L88 46 Q60 36 32 46 Z" fill="#0d1a36"/>
    <circle cx="60" cy="30" r="5" fill="#ffd166"/>
    <path d="M56 30 L60 26 L64 30 L60 34 Z" fill="#fff3cf"/>
  `,

  // Lila: a nine-year-old on Earth with pigtails and a pink jumper.
  lila: `
    ${SHIMMER(60, 52, 46, 46, '#ff8fb1', 0.16)}
    <path d="M14 120 C17 98 38 88 60 88 C82 88 103 98 106 120 Z" fill="#ff7fa8"/>
    <path d="M14 120 C17 98 38 88 60 88 L60 120 Z" fill="#e05b86" opacity="0.5"/>
    <rect x="52" y="66" width="16" height="18" rx="7" fill="#e3b48f"/>
    <circle cx="30" cy="56" r="12" fill="#6b3a22"/>
    <circle cx="90" cy="56" r="12" fill="#6b3a22"/>
    <circle cx="27" cy="74" r="6" fill="#6b3a22"/>
    <circle cx="93" cy="74" r="6" fill="#6b3a22"/>
    <rect x="33" y="60" width="9" height="5" rx="2.5" fill="#ffd166"/>
    <rect x="78" y="60" width="9" height="5" rx="2.5" fill="#ffd166"/>
    <ellipse cx="60" cy="52" rx="23" ry="23" fill="#f4c9a8"/>
    <path d="M37 48 Q38 26 60 24 Q82 26 83 48 Q74 34 60 34 Q46 34 37 48 Z" fill="#6b3a22"/>
    <path d="M37 48 Q34 56 38 62" fill="none" stroke="#6b3a22" stroke-width="6" stroke-linecap="round"/>
    <path d="M83 48 Q86 56 82 62" fill="none" stroke="#6b3a22" stroke-width="6" stroke-linecap="round"/>
    ${eyes(51, 69, 53, '#2a1a10', 3.4, 4.2)}
    ${brows(51, 69, 44, '#6b3a22', 1)}
    ${smile(64, 7, '#a0442e', true)}
    <circle cx="46" cy="60" r="1.2" fill="#c98a5a"/>
    <circle cx="49" cy="62" r="1.2" fill="#c98a5a"/>
    <circle cx="71" cy="62" r="1.2" fill="#c98a5a"/>
    <circle cx="74" cy="60" r="1.2" fill="#c98a5a"/>
    <path d="M44 92 Q60 100 76 92" fill="none" stroke="#ffd166" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="4 4"/>
  `,
}

/** Original SVG portrait for a cast member. */
export function portraitSvg(id: CastId, size = 96, className = ''): string {
  const m = CAST[id]
  return `<svg class="portrait ${className}" width="${size}" height="${size}" viewBox="0 0 120 120" role="img" aria-label="Portrait of ${m.name}" style="--c:${m.color};background:${m.bg}">${ART[id]}</svg>`
}
