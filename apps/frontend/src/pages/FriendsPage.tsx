import {useCallback,useEffect,useState,type FormEvent} from 'react'
import {useNavigate} from 'react-router-dom'
import {useAuth} from '../app/AuthProvider'
import {useApp} from '../app/AppProvider'
import {Avatar} from '../components/ui/Avatar'
import {PageHeading} from '../components/ui/PageHeading'
import {field,primary,secondary,muted,surface} from '../components/ui/styles'
import {friendsApi,type ApiFriend,type FriendRequest,type SearchUser} from '../services/friends'
import {conversationsApi} from '../services/conversations'
export function FriendsPage(){
 const {token,user}=useAuth();const {reloadFriends}=useApp();const navigate=useNavigate()
 const [friends,setFriends]=useState<ApiFriend[]>([]),[requests,setRequests]=useState<FriendRequest[]>([])
 const [query,setQuery]=useState(''),[results,setResults]=useState<SearchUser[]>([])
 const [error,setError]=useState(''),[info,setInfo]=useState(''),[busy,setBusy]=useState<string|null>(null),[searching,setSearching]=useState(false)
 const refresh=useCallback(async()=>{if(!token)return;const [list,inbox]=await Promise.all([friendsApi.list(token),friendsApi.requests(token)]);setFriends(list);setRequests(inbox)},[token])
 useEffect(()=>{let active=true;if(token)refresh().catch(e=>{if(active)setError(e.message)});return()=>{active=false}},[token,refresh])
 async function search(e:FormEvent){e.preventDefault();if(!token||query.trim().length<2)return;setError('');setSearching(true);try{setResults(await friendsApi.search(query,token))}catch(e){setError(e instanceof Error?e.message:'Error en la búsqueda')}finally{setSearching(false)}}
 async function update(action:string,work:()=>Promise<unknown>){setBusy(action);setError('');setInfo('');try{await work();setInfo('Cambios guardados correctamente.');await refresh();await reloadFriends();if(query.trim().length>=2&&token)setResults(await friendsApi.search(query,token))}catch(e){setError(e instanceof Error?e.message:'No se pudo completar la acción')}finally{setBusy(null)}}
 async function open(otherUserId:string){if(!token)return;await update(`chat-${otherUserId}`,async()=>{const chat=await conversationsApi.startDirect(otherUserId,token);navigate(`/messages/${chat.id}`)})}
 const received=requests.filter(r=>r.addresseeId===user?.id)
 const sent=requests.filter(r=>r.requesterId===user?.id)
 return <><PageHeading title="Amigos" description="Encuentra personas, envía solicitudes y chatea en privado."/>
 {error&&<p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">{error}</p>}{info&&<p role="status" className="text-sm text-emerald-600">{info}</p>}
 <div className="grid gap-5 lg:grid-cols-2">
   <section className={`${surface} p-5 sm:p-7`}><h2 className="mb-3 text-xl font-bold">Buscar amigos</h2><form onSubmit={search} className="flex gap-2"><input className={field} value={query} minLength={2} onChange={e=>setQuery(e.target.value)} placeholder="Nombre o usuario…" aria-label="Buscar usuarios"/><button className={primary} disabled={searching||query.trim().length<2}>{searching?'Buscando…':'Buscar'}</button></form>
   <div className="mt-4 space-y-1">{results.length===0?<p className={muted}>Escribe al menos dos caracteres para buscar usuarios registrados.</p>:results.map(result=><div key={result.id} className="flex items-center gap-3 border-t border-slate-100 py-3 dark:border-slate-700"><Avatar name={result.displayName} imageUrl={result.avatarUrl}/><div className="min-w-0 flex-1"><strong className="block truncate text-sm">{result.displayName}</strong><small className="text-slate-500">@{result.username}</small></div>{result.friendshipStatus==='ACCEPTED'?<span className="text-xs text-emerald-600">✓ Amigos</span>:result.friendshipStatus==='PENDING'?<span className="text-xs text-amber-600">{result.requestDirection==='OUTGOING'?'Enviada':'Pendiente de responder'}</span>:<button type="button" disabled={busy!==null} className={primary} onClick={()=>update(`send-${result.id}`,()=>friendsApi.request(result.id,token!))}>Añadir</button>}</div>)}</div></section>
   <section className={`${surface} p-5 sm:p-7`}><h2 className="mb-3 text-xl font-bold">Solicitudes recibidas ({received.length})</h2>{received.length===0?<p className={muted}>No tienes solicitudes pendientes.</p>:received.map(r=><div key={r.id} className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-3 dark:border-slate-700"><Avatar name={r.requester.displayName} imageUrl={r.requester.avatarUrl}/><strong className="min-w-0 flex-1 truncate text-sm">{r.requester.displayName}</strong><button type="button" disabled={busy!==null} className={primary} onClick={()=>update(`accept-${r.id}`,()=>friendsApi.respond(r.id,'ACCEPTED',token!))}>Aceptar</button><button type="button" disabled={busy!==null} className={secondary} onClick={()=>update(`decline-${r.id}`,()=>friendsApi.respond(r.id,'DECLINED',token!))}>Rechazar</button></div>)}
     {sent.length>0&&<div className="mt-6"><h3 className="mb-2 font-bold">Solicitudes enviadas ({sent.length})</h3>{sent.map(r=><p className="py-1 text-sm text-slate-500" key={r.id}>→ {r.addressee.displayName} · Pendiente</p>)}</div>}
   </section>
 </div>
 <section className={`${surface} p-5 sm:p-7`}><h2 className="mb-4 text-xl font-bold">Mis amigos ({friends.length})</h2>{friends.length===0?<p className={muted}>Todavía no tienes amistades aceptadas. Busca a alguien y envíale una solicitud.</p>:<div className="grid gap-2 sm:grid-cols-2">{friends.map(friend=><div key={friend.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-700"><Avatar name={friend.displayName} imageUrl={friend.avatarUrl}/><div className="min-w-0 flex-1"><strong className="block truncate text-sm">{friend.displayName}</strong><small className="text-slate-500">@{friend.username}</small></div><button type="button" disabled={busy!==null} className={secondary} onClick={()=>open(friend.id)}>Mensaje ↗</button></div>)}</div>}</section>
 <p className={muted}>Las solicitudes y amistades se guardan en PostgreSQL a través de NestJS. Los grupos no forman parte del MVP.</p></>
}
