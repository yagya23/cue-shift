export function assert(ok, message) {
  if (!ok) throw new RangeError(message)
}
const lines = (s) =>
  s
    .trim()
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
function number(s, min = 0, max = 1e6) {
  const n = Number(s)
  assert(
    typeof s === 'string' &&
      s.trim() &&
      Number.isFinite(n) &&
      n >= min &&
      n <= max,
    'Expected a number between ' + min + ' and ' + max,
  )
  return n
}
function integer(s, min = 0, max = 1000000) {
  const value = number(s, min, max)
  assert(Number.isInteger(value), 'Expected a whole number')
  return value
}
function fields(s, n, sep = '|') {
  const a = s.split(sep).map((x) => x.trim())
  assert(
    a.length === n && a.every(Boolean),
    'Expected ' + n + ' fields separated by ' + sep,
  )
  return a
}
export function compute(input) {
  const [head, ...cues] = lines(input),
    shift = integer(head, -86400000, 86400000)
  assert(cues.length, 'Supply captions')
  const stamp = (t) =>
    [
      Math.floor(t / 3600000),
      Math.floor(t / 60000) % 60,
      Math.floor(t / 1000) % 60,
    ]
      .map((v) => String(v).padStart(2, '0'))
      .join(':') +
    ',' +
    String(t % 1000).padStart(3, '0')
  const sorted = cues
    .map((s) => {
      const [x, y, text] = fields(s, 3)
      const a = integer(x, 0, 86400000) + shift,
        b = integer(y, 0, 86400000) + shift
      assert(b > a, 'End must follow start')
      return [Math.max(0, a), b, text]
    })
    .filter((r) => r[1] > 0)
    .sort((a, b) => a[0] - b[0])
  let last = 0
  const rows = sorted.map(([a, b, text], i) => {
    const overlap = Math.max(0, Math.min(last, b) - a)
    last = Math.max(last, b)
    return [i + 1, stamp(a) + ' --> ' + stamp(b), text, overlap]
  })
  return {
    summary:
      rows.length + ' cues · ' + (cues.length - rows.length) + ' dropped',
    columns: ['Cue', 'Timing', 'Caption', 'Overlap ms'],
    rows,
  }
}
export const example =
  '-250\n100 | 2500 | Welcome\n2300 | 4100 | Today we explore the valley.\n5100 | 6000 | Follow me.'
