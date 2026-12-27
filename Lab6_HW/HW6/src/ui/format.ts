// The UI has one fixed display locale (English) and UTC timezone. Reading UTC
// fields avoids three eager ICU formatter initializations on the startup path.
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const
const pad = (value: number) => String(value).padStart(2, '0')
function date(value: string | number): Date {
  const result = new Date(value)
  if (!Number.isFinite(result.getTime())) throw new RangeError('Invalid time value')
  return result
}
export const matchDate = (value: string) => {
  const d = date(value)
  return `${pad(d.getUTCDate())} ${months[d.getUTCMonth()]}`
}
export const sourceDate = (value: string) => {
  const d = date(value)
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`
}
export const checkedTime = (value: number) => {
  const d = date(value)
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`
}
export const signed = (value: number) => value > 0 ? `+${value}` : String(value)
