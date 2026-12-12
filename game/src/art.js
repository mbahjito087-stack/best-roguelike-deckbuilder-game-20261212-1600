// Procedural SVG portraits. Every creature is drawn from layered shapes in
// code — no image files — so the whole game stays a handful of text files.
// Each portrait is a 200x200 viewBox string the renderer drops into a card.

function eye(x, y, r, fill = '#0b1622') {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>
          <circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff8e6"/>`;
}

const PORTRAITS = {
  husk: (t) => `
    <ellipse cx="100" cy="168" rx="58" ry="12" fill="#000" opacity=".35"/>
    <path d="M52 168 Q40 92 74 58 Q100 34 128 56 Q160 84 150 168 Z" fill="${t}" opacity=".9"/>
    <path d="M52 168 Q40 92 74 58 Q86 46 100 42 Q84 96 88 168 Z" fill="#ffffff" opacity=".22"/>
    ${eye(82, 92, 9)}${eye(120, 92, 9)}
    <path d="M76 132 Q100 118 126 132 Q112 148 100 146 Q86 148 76 132Z" fill="#0b1622" opacity=".8"/>
    <circle cx="64" cy="70" r="7" fill="#e8fff6" opacity=".8"/><circle cx="140" cy="76" r="5" fill="#e8fff6" opacity=".7"/>
    <circle cx="132" cy="128" r="6" fill="#e8fff6" opacity=".6"/>
    <path d="M40 150 Q20 138 26 118 M162 150 Q182 136 174 114" stroke="${t}" stroke-width="11" fill="none" stroke-linecap="round"/>`,
  moth: (t) => `
    <ellipse cx="100" cy="170" rx="46" ry="10" fill="#000" opacity=".35"/>
    <path d="M96 92 Q30 30 18 74 Q10 116 92 122Z" fill="${t}" opacity=".75"/>
    <path d="M104 92 Q170 30 182 74 Q190 116 108 122Z" fill="${t}" opacity=".75"/>
    <path d="M94 118 Q44 128 52 158 Q58 182 96 140Z" fill="${t}" opacity=".55"/>
    <path d="M106 118 Q156 128 148 158 Q142 182 104 140Z" fill="${t}" opacity=".55"/>
    <ellipse cx="100" cy="116" rx="17" ry="46" fill="#5b4632"/>
    <circle cx="100" cy="72" r="19" fill="#6d563d"/>
    ${eye(92, 70, 6, '#201407')}${eye(108, 70, 6, '#201407')}
    <path d="M90 56 Q70 30 52 34 M110 56 Q130 30 148 34" stroke="#6d563d" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="58" cy="82" r="9" fill="#fff3cf" opacity=".85"/><circle cx="142" cy="82" r="9" fill="#fff3cf" opacity=".85"/>`,
  wraith: (t) => `
    <ellipse cx="100" cy="176" rx="50" ry="10" fill="#000" opacity=".4"/>
    <path d="M100 26 Q146 26 148 88 Q149 128 138 172 L122 146 L106 174 L92 148 L76 172 L64 144 Q52 120 54 84 Q56 26 100 26Z" fill="${t}" opacity=".82"/>
    <path d="M100 26 Q126 26 138 52 Q112 44 84 58 Q70 66 58 62 Q66 26 100 26Z" fill="#ffffff" opacity=".28"/>
    ${eye(82, 84, 8, '#101d3a')}${eye(118, 84, 8, '#101d3a')}
    <ellipse cx="100" cy="118" rx="11" ry="17" fill="#101d3a" opacity=".85"/>
    <path d="M56 108 Q28 118 30 142 M144 108 Q172 118 170 142" stroke="${t}" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/>`,
  gull: (t) => `
    <ellipse cx="100" cy="172" rx="54" ry="11" fill="#000" opacity=".35"/>
    <path d="M100 62 Q150 66 158 118 Q162 160 128 168 L70 168 Q40 158 44 112 Q48 66 100 62Z" fill="${t}"/>
    <path d="M52 104 Q18 84 14 46 Q52 58 76 88Z" fill="#cfd9de"/>
    <path d="M148 104 Q182 84 186 46 Q148 58 124 88Z" fill="#cfd9de"/>
    <circle cx="100" cy="58" r="27" fill="#ffffff"/>
    <path d="M100 66 L146 78 L100 90Z" fill="#f4a940"/>
    <circle cx="128" cy="80" r="4" fill="#c0392b"/>
    ${eye(90, 52, 6)}${eye(112, 50, 6)}
    <path d="M76 40 Q100 26 126 40" stroke="#9fb2ba" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M82 168 L80 184 M118 168 L120 184" stroke="#f4a940" stroke-width="6" stroke-linecap="round"/>`,
  knight: (t) => `
    <ellipse cx="100" cy="176" rx="56" ry="11" fill="#000" opacity=".4"/>
    <path d="M62 170 L70 84 Q100 66 130 84 L138 170Z" fill="#2e5d3a"/>
    <path d="M70 84 Q100 66 130 84 L126 116 Q100 104 74 116Z" fill="${t}" opacity=".85"/>
    <path d="M100 30 Q132 30 132 66 Q132 92 100 98 Q68 92 68 66 Q68 30 100 30Z" fill="#3c7a4b"/>
    <rect x="78" y="60" width="44" height="9" rx="4" fill="#0b1a10"/>
    <circle cx="90" cy="64" r="3.4" fill="#d8ffd0"/><circle cx="110" cy="64" r="3.4" fill="#d8ffd0"/>
    <path d="M100 30 Q96 8 76 4 M104 30 Q116 10 136 12" stroke="${t}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M138 96 L176 40 L184 46 L152 108Z" fill="#cfe8d2"/>
    <path d="M52 104 Q30 116 36 148 Q40 168 62 164 L64 112Z" fill="#2e5d3a"/>
    <circle cx="50" cy="134" r="9" fill="${t}" opacity=".8"/>`,
  choir: (t) => `
    <ellipse cx="100" cy="176" rx="58" ry="11" fill="#000" opacity=".4"/>
    <path d="M34 172 Q30 104 52 84 Q72 66 84 92 L84 172Z" fill="${t}" opacity=".55"/>
    <path d="M166 172 Q170 104 148 84 Q128 66 116 92 L116 172Z" fill="${t}" opacity=".55"/>
    <path d="M64 174 Q58 78 100 62 Q142 78 136 174Z" fill="${t}" opacity=".9"/>
    <circle cx="100" cy="56" r="24" fill="#e9ddff"/>
    <ellipse cx="100" cy="66" rx="8" ry="12" fill="#241239"/>
    ${eye(90, 48, 5, '#241239')}${eye(110, 48, 5, '#241239')}
    <circle cx="58" cy="92" r="15" fill="#d9c8ff" opacity=".8"/><circle cx="142" cy="92" r="15" fill="#d9c8ff" opacity=".8"/>
    <ellipse cx="58" cy="98" rx="5" ry="8" fill="#241239"/><ellipse cx="142" cy="98" rx="5" ry="8" fill="#241239"/>
    <text x="30" y="52" font-size="26" fill="#e9ddff" opacity=".8">♩</text>
    <text x="152" y="42" font-size="20" fill="#e9ddff" opacity=".7">♪</text>`,
  warden: (t) => `
    <ellipse cx="100" cy="180" rx="70" ry="12" fill="#000" opacity=".5"/>
    <path d="M38 178 Q30 96 62 58 Q100 22 140 58 Q172 96 164 178Z" fill="#40231c"/>
    <path d="M62 58 Q100 22 140 58 Q128 44 100 42 Q72 44 62 58Z" fill="${t}" opacity=".8"/>
    <path d="M52 44 Q30 18 12 26 Q34 34 44 60Z" fill="${t}"/>
    <path d="M148 44 Q170 18 188 26 Q166 34 156 60Z" fill="${t}"/>
    ${eye(78, 92, 10, '#2a0e06')}${eye(122, 92, 10, '#2a0e06')}
    <circle cx="78" cy="92" r="4" fill="#ffb35c"/><circle cx="122" cy="92" r="4" fill="#ffb35c"/>
    <path d="M66 138 Q100 122 134 138 L126 156 L112 142 L100 158 L88 142 L74 156Z" fill="#f6e3d3"/>
    <path d="M100 104 L92 122 L108 122Z" fill="${t}" opacity=".7"/>
    <path d="M34 140 Q10 132 12 106 M166 140 Q190 132 188 106" stroke="#40231c" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="166" r="10" fill="#ffb35c" opacity=".9"/>`,
};

// The keeper: hooded figure with the great lamp, shown on the left of combat.
export function keeperSvg() {
  return `<svg viewBox="0 0 200 200" class="portrait" aria-hidden="true">
    <ellipse cx="100" cy="178" rx="52" ry="11" fill="#000" opacity=".45"/>
    <circle cx="138" cy="66" r="34" fill="#ffd98a" opacity=".22"/>
    <path d="M58 178 Q54 104 78 76 Q100 56 122 76 Q144 104 142 178Z" fill="#1d3a4a"/>
    <path d="M78 76 Q100 56 122 76 Q128 96 118 112 Q100 124 82 112 Q72 96 78 76Z" fill="#2c5468"/>
    <circle cx="100" cy="92" r="17" fill="#f0c8a0"/>
    ${eye(94, 90, 3.4)}${eye(106, 90, 3.4)}
    <path d="M92 104 Q100 109 108 104" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M76 66 Q100 44 124 66 L118 56 Q100 40 82 56Z" fill="#f4a940"/>
    <path d="M122 118 Q140 104 140 88" stroke="#1d3a4a" stroke-width="13" fill="none" stroke-linecap="round"/>
    <rect x="126" y="52" width="26" height="34" rx="5" fill="#3a2c1c"/>
    <rect x="131" y="58" width="16" height="22" rx="3" fill="#ffd98a"/>
    <path d="M132 52 Q139 40 146 52" stroke="#3a2c1c" stroke-width="4" fill="none"/>
    <path d="M66 132 L134 132" stroke="#f4a940" stroke-width="5" stroke-linecap="round" opacity=".8"/>
  </svg>`;
}

export function creatureSvg(art, tint) {
  const draw = PORTRAITS[art] ?? PORTRAITS.husk;
  return `<svg viewBox="0 0 200 200" class="portrait" aria-hidden="true">${draw(tint)}</svg>`;
}

// Small glyphs for map rooms and intents, kept as text so they scale cleanly.
export const ROOM_GLYPH = {
  battle: '⚔', elite: '☠', event: '?', rest: '☾', shop: '◈', boss: '♛', start: '⌂',
};
export const INTENT_GLYPH = {
  attack: '⚔', defend: '⛨', buff: '▲', debuff: '▼',
};
