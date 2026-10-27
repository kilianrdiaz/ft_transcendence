export function localToday(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`
}
export function shortDate(value: string): string {
  return new Date(`${value}T12:00:00`).toLocaleDateString('es-ES', {day:'numeric',month:'short'})
}
export function longDate(value: string): string {
  return new Date(`${value}T12:00:00`).toLocaleDateString('es-ES', {dateStyle:'full'})
}
export function localDateTime(date: string, time: string): Date {
  return new Date(`${date}T${time}:00`)
}
export function plusOneHour(time: string): string {
  const [hours, minutes] = time.split(':').map(Number)
  return `${String((hours + 1) % 24).padStart(2,'0')}:${String(minutes).padStart(2,'0')}`
}
