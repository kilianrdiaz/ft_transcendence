import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../app/AuthProvider'
import { useApp } from '../app/AppProvider'
import { Avatar } from '../components/ui/Avatar'
import { field, primary, pageTitle, surface } from '../components/ui/styles'
import { conversationsApi, type ApiConversation, type ApiMessage } from '../services/conversations'
import { createChatSocket, type ChatAck } from '../services/socket'
import type { Socket } from 'socket.io-client'
const merge = (old: ApiMessage[], incoming: ApiMessage) =>
  old.some(m => m.id === incoming.id) ? old : [...old, incoming].sort((a,b) => a.createdAt.localeCompare(b.createdAt))

export function MessagesPage() {
  const { user, loading: authLoading } = useAuth()
  const { friends } = useApp()
  const { chatId } = useParams<{ chatId: string }>()
  const navigate = useNavigate()
  const [chats, setChats] = useState<ApiConversation[]>([])
  const [messages, setMessages] = useState<ApiMessage[]>([])
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [online, setOnline] = useState(false)
  const [busy, setBusy] = useState(false)
  const socketRef = useRef<Socket | null>(null)
  const currentConversationRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (!user) return
    let active = true
    conversationsApi.list().then(data => { if (active) setChats(data) })
      .catch(err => { if (active) setError(err instanceof Error ? err.message : 'No se pudieron cargar los chats') })
    return () => { active = false }
  }, [user?.id])

  useEffect(() => {
    if (!user) return
    const socket = createChatSocket()
    socketRef.current = socket
    socket.on('connect', () => { setOnline(true); setError('') })
    socket.on('disconnect', () => setOnline(false))
    socket.on('connect_error', () => { setOnline(false) })
    socket.on('message:new', (msg: ApiMessage) => {
      if (msg.conversationId === currentConversationRef.current) setMessages(old => merge(old, msg))
    })
    socket.on('conversation:updated', () => { void conversationsApi.list().then(setChats).catch(() => {}) })
    socket.connect()
    return () => { socket.disconnect(); socketRef.current = null }
  }, [user?.id])

  const active = chats.find(c => c.id === chatId) ?? (!chatId ? chats[0] : undefined)
  const activeId = active?.id
  currentConversationRef.current = activeId
  useEffect(() => {
    if (!user || !activeId) return
    let cancelled = false
    const socket = socketRef.current
    const join = () => { socket?.emit('conversation:join', { conversationId: activeId }, (ack: ChatAck) => {
      if (!ack?.ok && !cancelled) setError(ack?.error ?? 'No se pudo abrir el chat')
    }) }
    if (socket?.connected) join()
    socket?.on('connect', join)
    void conversationsApi.messages(activeId).then(data => { if (!cancelled) setMessages(old => data.reduce(merge, old)) })
      .catch(err => { if (!cancelled) setError(err instanceof Error ? err.message : 'Error en el historial') })
    return () => { cancelled = true; socket?.off('connect', join); if (socket?.connected) socket.emit('conversation:leave', { conversationId: activeId }) }
  }, [user?.id, activeId])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!user || !activeId || !draft.trim() || busy) return
    const content = draft.trim()
    setBusy(true); setError('')
    try {
      const socket = socketRef.current
      if (socket?.connected) {
        const ack = await socket.timeout(7000).emitWithAck('message:send', { conversationId: activeId, content }) as ChatAck
        if (!ack.ok) throw new Error(ack.error ?? 'No se pudo enviar')
        if (ack.message) setMessages(old => merge(old, ack.message!))
      } else {
        const msg = await conversationsApi.send(activeId, content)
        setMessages(old => merge(old, msg))
      }
      setDraft('')
      void conversationsApi.list().then(setChats).catch(() => {})
    } catch (err) { setError(err instanceof Error ? err.message : 'Error al enviar') }
    finally { setBusy(false) }
  }
  if (authLoading) return <p>Comprobando sesión…</p>
  if (!user) return <p>Inicia sesión para ver tus mensajes.</p>
  const peer = active?.participants.find(p => p.userId !== user.id)
  function avatarFor(id?: string, apiUrl?: string | null) {
    return apiUrl ?? friends.find(friend => friend.id === id)?.avatarUrl ?? null
  }
  return <>
    <header className="mb-4 flex items-center justify-between"><h1 className={pageTitle}>Mensajes privados</h1><span className={`text-xs font-semibold ${online ? 'text-emerald-600' : 'text-amber-600'}`}>{online ? '● En tiempo real' : '● Reconectando / REST'}</span></header>
    {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">{error}</p>}
    {chats.length === 0 ? <p className="rounded-xl bg-slate-100 p-5 dark:bg-slate-800">Todavía no tienes conversaciones. Entra en Amigos para iniciar una.</p>
      : <div className={`${surface} grid h-[min(70vh,650px)] min-h-96 grid-cols-[80px_minmax(0,1fr)] overflow-hidden sm:grid-cols-[240px_minmax(0,1fr)]`}>
        <div className="overflow-y-auto border-r border-slate-200 dark:border-slate-700">{chats.map(c => {
          const other = c.participants.find(p => p.userId !== user.id)
          return <button key={c.id} type="button" onClick={() => { setMessages([]); navigate(`/messages/${c.id}`) }} className={`flex w-full cursor-pointer items-center gap-3 px-2 py-4 text-left sm:px-4 ${c.id === activeId ? 'bg-violet-100 dark:bg-violet-900/40' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
            <Avatar name={other?.displayName ?? 'Amigo'} imageUrl={avatarFor(other?.userId, other?.avatarUrl)} />
            <span className="hidden min-w-0 sm:block"><strong className="block truncate text-sm">{other?.displayName}</strong><small className="block truncate text-xs text-slate-500 dark:text-slate-400">{c.lastMessage?.content ?? 'Nueva conversación'}</small></span>
          </button>
        })}</div>
        <section className="flex min-w-0 flex-col">
          <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-4 dark:border-slate-700">
            {peer && <Link to={`/profile/${encodeURIComponent(peer.userId)}`} aria-label={`Perfil de ${peer.displayName}`}><Avatar name={peer.displayName} imageUrl={avatarFor(peer.userId, peer.avatarUrl)} /></Link>}
            <div className="min-w-0"><h2 className="truncate font-bold">{peer?.displayName ?? 'Selecciona un chat'} <span className="text-xs font-normal text-slate-500">1 a 1</span></h2>{peer && <Link to={`/profile/${encodeURIComponent(peer.userId)}`} className="text-xs text-violet-600 underline dark:text-violet-300">Ver perfil</Link>}</div>
          </div>
          <div className="flex flex-1 flex-col items-start gap-3 overflow-y-auto p-4" aria-live="polite">{messages.map(m => <div key={m.id} className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${m.senderId === user.id ? 'self-end bg-violet-600 text-white' : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'}`}>{m.content}</div>)}</div>
          <form onSubmit={submit} className="flex gap-2 border-t border-slate-200 p-3 dark:border-slate-700"><input aria-label="Mensaje" value={draft} maxLength={2000} onChange={e => setDraft(e.target.value)} className={field} placeholder="Escribe un mensaje…" disabled={!activeId} /><button type="submit" className={primary} disabled={!activeId || busy || !draft.trim()}>Enviar</button></form>
        </section>
      </div>}
  </>
}
