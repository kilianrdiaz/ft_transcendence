import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '../../services/http'
import { notificationsApi, type ApiNotification } from '../../services/notifications'
import { secondary } from '../ui/styles'
import { friendsApi } from '../../services/friends'
import { invitationsApi } from '../../services/invitations'
import { useAuth } from '../../app/AuthProvider'
import { useApp } from '../../app/AppProvider'
import { features } from '../../config/features'

function notificationText(notification: ApiNotification) {
  const data = notification.data ?? {}
  const title = typeof data.title === 'string' ? data.title : null
  const name = typeof data.displayName === 'string' ? data.displayName : null
  if (notification.type.includes('FRIEND')) return name ? `${name}: solicitud o actualización de amistad` : 'Nueva solicitud o actualización de amistad'
  if (notification.type.includes('EVENT') || notification.type.includes('INVIT')) return title ? `Invitación o actualización: ${title}` : 'Tienes una nueva invitación o actualización de evento'
  return typeof data.message === 'string' ? data.message : 'Nueva notificación'
}
export function NotificationsBell() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { events } = useApp()
  const seenKey = `planly-preview-notifications-${user?.id ?? 'anon'}`
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<ApiNotification[]>([])
  const [available, setAvailable] = useState(true)
  const [error, setError] = useState('')
  const container = useRef<HTMLDivElement>(null)
  const load = useCallback(async () => {
    try {
      if (!features.notificationsApi) throw new ApiError(404, 'Notificaciones pendientes de backend')
      setNotifications(await notificationsApi.list()); setAvailable(true)
    }
    catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setAvailable(false)
        // Temporary, clearly labelled fallback until backend A implements Notification API.
        // This is not a server-persisted read receipt.
        try {
          const [requests, invitations] = await Promise.all([friendsApi.requests(), invitationsApi.mine()])
          const seen: string[] = JSON.parse(localStorage.getItem(seenKey) ?? '[]') as string[]
          const pending = requests.filter(r => r.addresseeId === user?.id).map(r => ({
            id: `friend-${r.id}`, type: 'FRIEND_REQUEST',
            data: { displayName: r.requester.displayName },
            createdAt: r.createdAt, readAt: seen.includes(`friend-${r.id}`) ? new Date().toISOString() : null,
          }))
          const invited = invitations.filter(i => i.status === 'INVITED').map(i => ({
            id: `invite-${i.eventId}`, type: 'EVENT_INVITATION',
            data: { eventId: i.eventId, title: events.find(e => e.id === i.eventId)?.title ?? 'Nuevo plan' },
            createdAt: new Date().toISOString(), readAt: seen.includes(`invite-${i.eventId}`) ? new Date().toISOString() : null,
          }))
          setNotifications([...pending, ...invited])
        } catch (fallbackError) { setError(fallbackError instanceof Error ? fallbackError.message : 'No se pudieron cargar los avisos') }
        return
      }
      setError(err instanceof Error ? err.message : 'No se pudieron cargar los avisos')
    }
  }, [seenKey, user?.id, events])
  useEffect(() => {
    void load()
    const timer = window.setInterval(() => { void load() }, 30000)
    return () => window.clearInterval(timer)
  }, [load, available])
  useEffect(() => {
    const handler = (e: PointerEvent) => { if (!container.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', handler)
    return () => document.removeEventListener('pointerdown', handler)
  }, [])
  const unread = notifications.filter(n => !n.readAt)
  async function read(notification: ApiNotification) {
    setError('')
    try {
      if (!notification.readAt) {
        if (available) await notificationsApi.read(notification.id)
        else {
          const seen = JSON.parse(localStorage.getItem(seenKey) ?? '[]') as string[]
          localStorage.setItem(seenKey, JSON.stringify(Array.from(new Set([...seen, notification.id]))))
        }
      }
      setNotifications(old => old.map(n => n.id === notification.id ? { ...n, readAt: new Date().toISOString() } : n))
      const data = notification.data ?? {}
      setOpen(false)
      if (typeof data.eventId === 'string') navigate('/my-events')
      else if (notification.type.includes('FRIEND')) navigate('/friends')
      else if (typeof data.conversationId === 'string') navigate(`/messages/${encodeURIComponent(data.conversationId)}`)
    } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo marcar como leída') }
  }
  async function readAll() {
    try {
      if (available) await notificationsApi.readAll()
      else {
        const seen = JSON.parse(localStorage.getItem(seenKey) ?? '[]') as string[]
        localStorage.setItem(seenKey, JSON.stringify(Array.from(new Set([...seen, ...notifications.map(n => n.id)]))))
      }
      setNotifications(old => old.map(n => ({ ...n, readAt: n.readAt ?? new Date().toISOString() })))
    }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudieron marcar las notificaciones') }
  }
  return <div ref={container} className="relative">
    <button type="button" className={`${secondary} relative`} aria-label={`Notificaciones${unread.length ? `: ${unread.length} sin leer` : ''}`} aria-expanded={open} onClick={() => { setOpen(v => !v); if (!open) void load() }}>
      <span aria-hidden="true">🔔</span>{unread.length > 0 && <span className="rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white">{unread.length > 99 ? '99+' : unread.length}</span>}
    </button>
    {open && <div role="dialog" aria-label="Notificaciones" className="absolute right-0 top-12 z-50 max-h-[70vh] w-[min(90vw,360px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white">
      <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Notificaciones</h2><button type="button" className="text-xs font-semibold text-violet-600 dark:text-violet-300" disabled={!unread.length} onClick={() => void readAll()}>Marcar todas como leídas</button></div>
      {!available && <p className="mb-3 rounded-lg bg-amber-50 p-2 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200">Modo provisional: solicitudes e invitaciones pendientes; leídos guardados solo en este navegador. El backend A debe implementar la persistencia real.</p>}
      {notifications.length === 0 ? <p className="text-sm text-slate-500">No tienes notificaciones.</p>
        : <ul className="space-y-2">{notifications.map(n => <li key={n.id}><button type="button" onClick={() => void read(n)} className={`w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-violet-50 dark:hover:bg-slate-800 ${n.readAt ? 'opacity-60' : 'border-l-4 border-violet-600 bg-violet-50 dark:bg-violet-950/40'}`}><strong>{notificationText(n)}</strong><small className="mt-1 block text-slate-500">{new Date(n.createdAt).toLocaleString('es-ES')}</small></button></li>)}</ul>}
      {error && <p role="alert" className="mt-2 text-xs text-rose-600">{error}</p>}
    </div>}
  </div>
}
