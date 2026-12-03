/**
 * Minecraft-style pixel head used as the team avatar placeholder.
 * Draws an 8x8 face inside a 10x10 grid so it stays crisp at any size and
 * fills ~80% of the avatar tile.
 */
const FACE = [
  'HHHHHHHH',
  'HHHHHHHH',
  'HSSSSSSH',
  'HSESSESH',
  'HSSSSSDH',
  'HSSMMSDH',
  'HSSSSSDH',
  'SSSSSSDD',
]

const EYE = '#171029'
const MOUTH = '#6a4133'

export function MinecraftHead({
  skin,
  shade,
  hair,
  className,
}: {
  skin: string
  shade: string
  hair: string
  className?: string
}) {
  const fill = (pixel: string) => {
    if (pixel === 'H') return hair
    if (pixel === 'S') return skin
    if (pixel === 'D') return shade
    if (pixel === 'E') return EYE
    return MOUTH
  }

  return (
    <svg
      viewBox="0 0 10 10"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
    >
      <g transform="translate(1 1)">
        {FACE.map((row, y) =>
          row.split('').map((pixel, x) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fill(pixel)} />
          )),
        )}
        {/* subtle sheen across the fringe */}
        <rect x="0" y="0" width="8" height="0.6" fill="#ffffff" opacity="0.14" />
      </g>
    </svg>
  )
}
