import {useEffect,useMemo,useState,type FormEvent,type ReactNode} from 'react'
import {useApp} from '../../app/AppProvider'
import {categories,defaultEventForm,eventColors} from '../../data/mockData'
import {findOverlaps} from '../../utils/overlaps'
import type {EventFormValues,Visibility} from '../../types'
import {ImagePicker} from '../ui/ImagePicker'
import {FriendPicker} from './FriendPicker'
import {field,primary,secondary,sectionTitle,surface} from '../ui/styles'
function Field({label,children}:{label:string;children:ReactNode}){return <label className="grid gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">{label}{children}</label>}
export function EventFormDialog(){
 const {creating,editingEvent,initialDate,closeCreate,saveEvent,friends,events}=useApp()
 const [form,setForm]=useState<EventFormValues>(()=>defaultEventForm())
 const [error,setError]=useState(''),[busy,setBusy]=useState(false)
 useEffect(()=>{
   if(!creating)return
   setForm(editingEvent?{
     title:editingEvent.title,description:editingEvent.description,location:editingEvent.location,
     date:editingEvent.date,time:editingEvent.time,endTime:editingEvent.endTime,
     category:editingEvent.category,color:editingEvent.color,imageUrl:editingEvent.imageUrl,
     visibility:editingEvent.visibility,inviteeIds:[],
   }:defaultEventForm(initialDate))
   setError('')
 },[creating,editingEvent,initialDate])
 const conflicts=useMemo(()=>creating?findOverlaps(form,events.filter(e=>e.owned||e.attending),editingEvent?.id):[],[creating,form,events,editingEvent?.id])
 if(!creating)return null
 async function submit(e:FormEvent<HTMLFormElement>){
   e.preventDefault()
   if(!form.title.trim()||!form.date||!form.time)return
   const start=new Date(`${form.date}T${form.time}:00`).getTime()
   const end=new Date(`${form.date}T${form.endTime}:00`).getTime()
   if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start){setError('La hora de fin debe ser posterior al inicio.');return}
   setBusy(true);setError('')
   try{await saveEvent(form)}catch(err){setError(err instanceof Error?err.message:'Error al guardar el evento')}finally{setBusy(false)}
 }
 return <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/70 p-4" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)closeCreate()}}>
  <section role="dialog" aria-modal="true" aria-labelledby="event-form-title" className={`${surface} max-h-[95vh] w-full max-w-xl overflow-y-auto p-5 sm:p-7`}>
   <div className="mb-6 flex items-center justify-between gap-4"><h2 id="event-form-title" className={sectionTitle}>{editingEvent?'Editar evento':'Crear evento'}</h2><button type="button" disabled={busy} className={secondary} onClick={closeCreate}>✕</button></div>
   <form className="grid gap-4" onSubmit={e=>void submit(e)}>
    <ImagePicker label="Foto del evento" value={form.imageUrl} onChange={imageUrl=>setForm(old=>({...old,imageUrl}))}/>
    <Field label="Título"><input className={field} required minLength={2} maxLength={100} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Ej. Cena en la terraza"/></Field>
    <Field label="Descripción"><textarea className={`${field} min-h-24 resize-y`} maxLength={3000} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="¿En qué consiste el plan?"/></Field>
    <div className="grid gap-4 sm:grid-cols-3"><Field label="Fecha"><input type="date" required className={field} value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></Field><Field label="Inicio"><input type="time" required className={field} value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></Field><Field label="Fin"><input type="time" required className={field} value={form.endTime} onChange={e=>setForm({...form,endTime:e.target.value})}/></Field></div>
    <Field label="Ubicación"><input className={field} maxLength={180} value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="¿Dónde quedáis?"/></Field>
    <div className="grid gap-4 sm:grid-cols-2"><Field label="Categoría"><select className={field} value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></Field><Field label="Privacidad"><select className={field} value={form.visibility} onChange={e=>setForm({...form,visibility:e.target.value as Visibility,inviteeIds:e.target.value==='PERSONAL'?[]:form.inviteeIds})}><option value="PUBLIC">Público</option><option value="SHARED">Solo amigos</option><option value="PRIVATE">Solo invitados</option><option value="PERSONAL">Solo yo</option></select></Field></div>
    <fieldset className="space-y-2"><legend className="text-sm font-semibold">Color del evento</legend><div className="flex flex-wrap gap-2">{eventColors.map(c=><button type="button" key={c.value} title={c.label} aria-label={`Color ${c.label}`} aria-pressed={form.color===c.value} onClick={()=>setForm({...form,color:c.value})} className={`size-9 cursor-pointer rounded-full border-4 shadow-sm ${form.color===c.value?'border-slate-900 dark:border-white':'border-white dark:border-slate-800'}`} style={{backgroundColor:c.value}}/>)}</div></fieldset>
    {form.visibility!=='PERSONAL'&&<FriendPicker friends={friends.filter(f=>!editingEvent?.participants.some(p=>p.userId===f.id))} selected={form.inviteeIds} onChange={inviteeIds=>setForm({...form,inviteeIds})}/>} 
    {conflicts.length>0&&<div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200"><strong>⚠ Coincide con {conflicts.length} plan(es)</strong><ul className="mt-1 list-inside list-disc">{conflicts.map(c=><li key={c.id}>{c.title} ({c.time}–{c.endTime})</li>)}</ul><p className="mt-2">Puedes cambiar la hora o guardar igualmente.</p></div>}
    {error&&<p role="alert" className="text-sm font-semibold text-rose-600">{error}</p>}
    <p className="text-xs text-slate-500">Los eventos y las imágenes se guardan en el servidor y podrán verse desde otros dispositivos.</p>
    <div className="mt-3 flex justify-end gap-3"><button type="button" disabled={busy} className={secondary} onClick={closeCreate}>Cancelar</button><button type="submit" disabled={busy} className={primary}>{busy?'Guardando…':editingEvent?'Guardar cambios':conflicts.length?'Crear igualmente':'Crear evento'}</button></div>
   </form>
  </section>
 </div>
}
