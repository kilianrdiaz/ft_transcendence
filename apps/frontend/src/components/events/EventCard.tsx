import { Link } from 'react-router-dom'
import type { EventItem } from '../../types'
import { shortDate } from '../../utils/dates'
import { readableTextColor } from '../../utils/eventColors'
const emoji: Record<string, string> = { Comida: '🍕', Deporte: '🎾', Música: '🎸', Bienestar: '🧘' }
/** The entire card uses the user's selected color; text is computed for WCAG contrast. */
export function EventCard({ event, onClick }: { event: EventItem; onClick: () => void }) {
  const color = /^#[0-9a-f]{6}$/i.test(event.color) ? event.color : '#7c3aed'
  const foreground = readableTextColor(color)
  return <article className="group overflow-hidden rounded-2xl border border-black/10 shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus-within:outline-2 focus-within:outline-violet-500" style={{ backgroundColor: color, color: foreground }}>
    <button type="button" onClick={onClick} className="block w-full cursor-pointer text-left" aria-label={`Ver evento ${event.title}`}>
      <div className="grid h-40 place-items-center overflow-hidden" style={{ backgroundColor: 'rgba(0,0,0,0.12)' }}>
        {event.imageUrl ? <img src={event.imageUrl} alt="" className="h-full w-full object-cover transition group-hover:scale-105" />
          : <span className="text-6xl drop-shadow-md transition group-hover:scale-110">{emoji[event.category] ?? '✨'}</span>}
      </div>
      <div className="space-y-2.5 p-4">
        <span className="inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold" style={{ backgroundColor: 'rgba(128,128,128,0.16)' }}>{event.category}</span>
        <h3 className="text-base font-bold">{event.title}</h3>
        <p className="text-sm">📅 {shortDate(event.date)} · {event.time}</p>
        <p className="text-sm">📍 {event.location || 'Por confirmar'}</p>
        <div className="border-t pt-3 text-sm font-semibold" style={{ borderColor: foreground === '#ffffff' ? '#ffffff55' : '#11182755' }}>{event.attending ? '✓ Asistiré' : 'Ver evento →'}</div>
      </div>
    </button>
    <div className="px-4 pb-4 text-xs">
      <span>Organizado por </span>
      <Link to={`/profile/${encodeURIComponent(event.ownerId)}`} className="font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2" style={{ color: foreground }}>
        {event.ownerName}
      </Link>
    </div>
  </article>
}
