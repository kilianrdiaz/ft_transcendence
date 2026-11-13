import {useState} from 'react'
import {useApp} from '../../app/AppProvider'
import {longDate} from '../../utils/dates'
import {findOverlaps} from '../../utils/overlaps'
import {FriendPicker} from './FriendPicker'
import {primary,secondary,muted,pageTitle,surface} from '../ui/styles'
function Detail(){
 const {selectedEvent:event,closeEvent,toggleAttendance,declineInvitation,openEdit,deleteEvent,friends,inviteFriends,events}=useApp()
 const [newInvites,setNewInvites]=useState<string[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState('')
 if(!event)return null
 const emoji=event.category==='Música'?'🎵':event.category==='Deporte'?'🎾':event.category==='Comida'?'🍕':'✨'
 const available=friends.filter(f=>!event.participants.some(p=>p.userId===f.id))
 const conflicts=!event.owned&&!event.attending?findOverlaps(event,events,event.id):[]
 async function perform(work:()=>Promise<void>){setBusy(true);setError('');try{await work()}catch(e){setError(e instanceof Error?e.message:'Error al procesar la solicitud')}finally{setBusy(false)}}
 return <section role="dialog" aria-modal="true" aria-labelledby="event-details-title" className={`${surface} relative max-h-[90vh] w-full max-w-xl overflow-y-auto`}>
  <button type="button" aria-label="Cerrar" className="absolute right-4 top-4 z-10 grid size-9 cursor-pointer place-items-center rounded-full bg-white text-slate-900 shadow" onClick={closeEvent}>✕</button>
  <div className="grid h-48 place-items-center overflow-hidden bg-linear-to-br from-amber-300 via-pink-400 to-violet-600 text-7xl">{event.imageUrl?<img src={event.imageUrl} alt="Foto del evento" className="h-full w-full object-cover"/>:emoji}</div>
  <div className="space-y-4 p-6"><span className="inline-flex items-center gap-2 rounded-lg bg-violet-100 px-2.5 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-950 dark:text-violet-200"><span className="size-3 rounded-full" style={{backgroundColor:event.color}}/>{event.category}</span><h2 id="event-details-title" className={pageTitle}>{event.title}</h2>
   <p className={muted}>📅 {longDate(event.date)} · {event.time}–{event.endTime}</p><p className={muted}>📍 {event.location||'Por confirmar'}</p><p>{event.description}</p><p className={muted}>Organizado por {event.ownerName} · {event.visibility==='PUBLIC'?'Público':event.visibility==='SHARED'?'Amigos':event.visibility==='PRIVATE'?'Invitados':'Personal'}</p>
   {event.participants.length>0&&<div><h3 className="text-sm font-bold">Invitados y asistentes</h3><p className={muted}>{event.participants.map(p=>`${p.user.displayName} (${p.status==='ACCEPTED'?'asistirá':p.status==='INVITED'?'pendiente':'rechazó'})`).join(' · ')}</p></div>}
   {event.owned&&event.visibility!=='PERSONAL'&&available.length>0&&<div className="space-y-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/50"><FriendPicker friends={available} selected={newInvites} onChange={setNewInvites}/><button type="button" disabled={!newInvites.length||busy} className={secondary} onClick={()=>void perform(async()=>{await inviteFriends(event.id,newInvites);setNewInvites([])})}>Invitar ({newInvites.length})</button></div>}
   {conflicts.length>0&&<div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"><strong>⚠ Tienes {conflicts.length} plan(es) a la misma hora</strong><p>{conflicts.map(c=>c.title).join(" · ")}</p><p>Puedes apuntarte igualmente.</p></div>}
   {error&&<p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
   <div className="flex flex-wrap gap-2 pt-3">
    {!event.owned&&<button type="button" disabled={busy} className={primary} onClick={()=>void perform(()=>toggleAttendance(event.id))}>{event.attending?'✓ Asistiré · Cancelar':event.participantStatus==='INVITED'?'Aceptar invitación':'+ Apuntarme'}</button>}
    {!event.owned&&event.participantStatus==='INVITED'&&<button type="button" disabled={busy} className={secondary} onClick={()=>void perform(()=>declineInvitation(event.id))}>Rechazar invitación</button>}
    {event.owned&&<button type="button" disabled={busy} className={secondary} onClick={()=>openEdit(event.id)}>Editar</button>}
    {event.owned&&<button type="button" disabled={busy} className="cursor-pointer rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:text-rose-300" onClick={()=>{if(window.confirm('¿Quieres eliminar este evento?'))void perform(()=>deleteEvent(event.id))}}>Eliminar</button>}
    <button type="button" className={secondary} onClick={()=>{void navigator.clipboard?.writeText(`${event.title} — ${event.date} ${event.time}`)}}>Copiar plan</button>
   </div>
  </div>
 </section>
}
export function EventDetailsDialog(){const {selectedEvent,closeEvent}=useApp();if(!selectedEvent)return null;return <div className="fixed inset-0 z-30 grid place-items-center bg-slate-950/70 p-4" onMouseDown={e=>{if(e.target===e.currentTarget)closeEvent()}}><Detail key={selectedEvent.id}/></div>}
