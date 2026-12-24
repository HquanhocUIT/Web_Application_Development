const matchFormatter = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' })
const sourceFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })
const timeFormatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'UTC' })
export const matchDate = (value: string) => matchFormatter.format(new Date(value))
export const sourceDate = (value: string) => sourceFormatter.format(new Date(value)) + ' UTC'
export const checkedTime = (value: number) => timeFormatter.format(value)
export const signed = (value: number) => value > 0 ? `+${value}` : String(value)
