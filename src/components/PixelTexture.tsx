import type { ParticleKind } from '../lib/particles'

// 8x8 pixel grids — Minecraft-style pixel art for each ingredient.
// '.' = transparent. Other letters map to colors per-pattern.

interface Pattern {
  readonly grid: ReadonlyArray<string>
  readonly colors: Readonly<Record<string, string>>
}

const PATTERNS: Readonly<Record<ParticleKind, Pattern>> = {
  sugar: {
    grid: [
      'WLWWWLWW',
      'LWWWWLWW',
      'WWWWWWLW',
      'LWWLWWWW',
      'WWLWWWWL',
      'WLWWWLWW',
      'WWWLWWWW',
      'WWLWWWLW',
    ],
    colors: { W: '#ece2c4', L: '#7a5e28' },
  },
  salt: {
    grid: [
      'WCWWWCWW',
      'WWWWCWWW',
      'CWWWWCWW',
      'WWCWWWWC',
      'WCWWCWWW',
      'WWWCWWWW',
      'CWWWWCWC',
      'WWWCWWWW',
    ],
    colors: { W: '#cfd8de', C: '#3a4854' },
  },
  cookie: {
    grid: [
      '.RTTTTR.',
      'RTTBTTBT',
      'RTTTTBTT',
      'TTBTTTTR',
      'RTTTTBTT',
      'TTBTTTTT',
      'RTTTBTTR',
      '.RTTTTR.',
    ],
    colors: { R: '#5e3618', T: '#a06c38', B: '#1a0a04', '.': 'transparent' },
  },
  flour: {
    grid: [
      'WLWLWLWW',
      'LWWWWLWW',
      'WLWLWWWL',
      'WWWWLWWW',
      'LWWLWWWL',
      'WWLWWWLW',
      'WWWWLWLW',
      'WLWWWWWL',
    ],
    colors: { W: '#e4d8b4', L: '#8c724a' },
  },
  butter: {
    grid: [
      'YYYYYYYY',
      'YYHYYHYY',
      'YHYYYYHY',
      'YYYYYHYY',
      'YHYYYHYY',
      'YYYHYYYY',
      'YYHYYHYY',
      'YYYYYYYY',
    ],
    colors: { Y: '#f0c020', H: '#7a5410' },
  },
  egg: {
    grid: [
      '.WWWWWW.',
      'WHHHHHHW',
      'WHWWWWHW',
      'HWYYYYWH',
      'HWYORYYH',
      'WHWYYYHW',
      'WHHHHHHW',
      '.WWWWWW.',
    ],
    colors: {
      W: '#e8dcb0',
      H: '#7a5e28',
      Y: '#f0bc40',
      O: '#c88018',
      R: '#a45810',
      '.': 'transparent',
    },
  },
  chip: {
    grid: [
      '.DDDDDD.',
      'DDDDDDDD',
      'DDBBBBDD',
      'DDBBBBDD',
      'DDBBBBDD',
      'DDBBBBDD',
      'DDDDDDDD',
      '.DDDDDD.',
    ],
    colors: { D: '#1c0a04', B: '#0a0402', '.': 'transparent' },
  },
  milk: {
    grid: [
      '....X...',
      '...XOX..',
      '..XOOOX.',
      '..XOOOX.',
      '.XOOOOOX',
      '.XOOOOOX',
      '.XXXXXXX',
      '........',
    ],
    colors: { X: '#3a4854', O: '#cad8e0', '.': 'transparent' },
  },
  vanilla: {
    grid: [
      '.YYYY...',
      'YOOOY...',
      'YOAAOY..',
      'YOAAOY..',
      '.YOAOY..',
      '..YOY...',
      '...Y....',
      '........',
    ],
    colors: { Y: '#7a4818', O: '#4a2c08', A: '#1c0c00', '.': 'transparent' },
  },
  leaf: {
    grid: [
      '..GGG.G.',
      '.GGGGGGG',
      '.GLGLGGG',
      'GGGLGLGG',
      'GLGGLGGG',
      'GGLGGGG.',
      '.GGGGG..',
      '..GG....',
    ],
    colors: { G: '#3a6420', L: '#5a8a30', '.': 'transparent' },
  },
  wheat: {
    grid: [
      '...Y....',
      '..YHY...',
      '..YAY...',
      '.YHAHY..',
      '.YHAHY..',
      '..YAY...',
      '..YAY...',
      '...A....',
    ],
    colors: { Y: '#b48820', H: '#7a5810', A: '#3a2808', '.': 'transparent' },
  },
}

interface PixelTextureProps {
  kind: ParticleKind
  size: number
}

export function PixelTexture({ kind, size }: PixelTextureProps) {
  const { grid, colors } = PATTERNS[kind]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      style={{ imageRendering: 'pixelated', display: 'block' }}
      aria-hidden="true"
    >
      {grid.map((row, y) =>
        row.split('').map((ch, x) => {
          const fill = colors[ch]
          if (!fill || fill === 'transparent') return null
          return <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fill} />
        }),
      )}
    </svg>
  )
}

// Per-kind background tile color (for the body/page wash on light bg).
export const TINT_COLOR: Readonly<Record<ParticleKind, string>> = {
  sugar: 'rgba(122, 94, 40, 0.06)',
  salt: 'rgba(58, 72, 84, 0.06)',
  cookie: 'rgba(94, 54, 24, 0.07)',
  flour: 'rgba(140, 114, 74, 0.06)',
  butter: 'rgba(240, 192, 32, 0.06)',
  egg: 'rgba(240, 188, 64, 0.06)',
  chip: 'rgba(28, 10, 4, 0.08)',
  milk: 'rgba(58, 72, 84, 0.06)',
  vanilla: 'rgba(122, 72, 24, 0.06)',
  leaf: 'rgba(58, 100, 32, 0.06)',
  wheat: 'rgba(180, 136, 32, 0.06)',
}

// Encode each pattern as a data-URL background image (40px tile) so the
// page background can adopt the active texture.
function patternToDataUrl(pattern: Pattern): string {
  const cells = pattern.grid
    .map((row, y) =>
      row
        .split('')
        .map((ch, x) => {
          const fill = pattern.colors[ch]
          if (!fill || fill === 'transparent') return ''
          return `<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`
        })
        .join(''),
    )
    .join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" shape-rendering="crispEdges" viewBox="0 0 8 8">${cells}</svg>`
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`
}

export const TILE_URL: Readonly<Record<ParticleKind, string>> = Object.fromEntries(
  (Object.keys(PATTERNS) as ParticleKind[]).map((k) => [k, patternToDataUrl(PATTERNS[k])]),
) as Record<ParticleKind, string>
