// Original Zeta Engine chess pieces. Thanks to ZetaChess and Zeta Studio Yazılım.
const foot = '<path d="M12 38h24l3 4v2H9v-2z"/>'
const shapes = {
  p: '<path d="M10 43v-3q0-5 8-9l2-8a9 9 0 0 1-5-8 9 9 0 1 1 18 0q0 5-5 8l2 8q8 4 8 9v3Z"/><path class="i" d="M16 36h16"/>',
  n: '<path d="M11 38q3-9 13-15l-1-4-4 4-8 5-6-5 9-13 5-1V3l7 5q13 3 12 30Z"/><path class="i" d="M28 13q7 7 5 19M9 23l1-1"/><circle cx="17.5" cy="14" r="1.9" class="e"/>',
  b: '<path d="M14 38l4-9Q5 22 24 7q19 15 6 22l4 9Z"/><circle cx="24" cy="6" r="3"/><path class="i" d="M30 14l-7 8M18 30h12"/>',
  r: '<path d="M13 38l3-6V20l-6-5V6h6v5h5V6h6v5h5V6h6v9l-6 5v12l3 6Z"/><path class="i" d="M16 20h16M16 32h16"/>',
  q:
    '<path d="M13 38l2-6L6 13l12 10-3-15 7 13 2-15 3 15 6-13-2 15 11-10-9 19 2 6Z"/>' +
    [
      [6, 13],
      [15, 8],
      [24, 6],
      [33, 8],
      [42, 13],
    ]
      .map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="2.45"/>')
      .join('') +
    '<path class="i" d="M15 32h18M15 28q9-3 18 0"/>',
  k: '<path d="M24 3v10M19 7h10" stroke-width="3"/><path d="M13 38l1-6Q2 18 14 16q3-1 6 2l-1-3q5-8 10 0l-1 3q4-3 7-2 10 4-1 16l1 6Z"/><path class="i" d="M14 32q10-4 20 0M24 19v7"/>',
}
export function piece({ type, color }) {
  const fg = color === 'w' ? '#fff' : '#151d30',
    ink = color === 'w' ? '#141c30' : '#fff'
  return (
    '<svg viewBox="0 0 48 48" aria-hidden="true" fill="' +
    fg +
    '" stroke="#10182a" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" style="--ink:' +
    ink +
    '">' +
    shapes[type] +
    (type === 'p' ? '' : foot) +
    '</svg>'
  )
}
