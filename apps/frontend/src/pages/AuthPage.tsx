import {useState,type FormEvent} from 'react'
import {Link,Navigate,useNavigate} from 'react-router-dom'
import {useAuth} from '../app/AuthProvider'
import {field,primary,surface} from '../components/ui/styles'
import friendsHero from '../assets/hero-friends.webp'
import {ImagePicker} from '../components/ui/ImagePicker'
export function AuthPage({mode}:{mode:'login'|'register'}){
  const {user,login,register}=useAuth()
  const navigate=useNavigate()
  const [email,setEmail]=useState(''),[username,setUsername]=useState(''),[displayName,setDisplayName]=useState('')
  const [password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[avatar,setAvatar]=useState<string|undefined>()
  const [busy,setBusy]=useState(false),[error,setError]=useState('')
  if(user)return <Navigate to="/home" replace/>
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setError('')
    if(mode==='register'&&password!==confirm){setError('Las contraseñas no coinciden.');return}
    setBusy(true)
    try{if(mode==='register')await register({email,username,displayName,password},avatar);else await login(email,password);navigate('/home',{replace:true})}
    catch(err){setError(err instanceof Error?err.message:'No se pudo completar la solicitud')}finally{setBusy(false)}
  }
  return <main className="grid min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white lg:grid-cols-2"><div className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex"><img src={friendsHero} alt="Amigos pasando tiempo juntos" className="absolute inset-0 h-full w-full object-cover opacity-65"/><div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/30 to-slate-950/15"/><Link to="/" className="relative z-10 text-2xl font-extrabold">✦ Planly</Link><div className="relative z-10"><h2 className="max-w-lg text-5xl font-extrabold leading-tight">Organiza planes. Conecta con tus amigos.</h2><p className="mt-4 text-slate-200">Tu calendario social empieza aquí.</p></div></div>
    <div className="flex min-h-screen items-center justify-center p-5 sm:p-9"><section className={`${surface} w-full max-w-lg p-7 sm:p-10`}><Link to="/" className="mb-7 inline-block text-sm font-semibold text-violet-600 dark:text-violet-300">← Volver al inicio</Link><h1 className="text-3xl font-extrabold">{mode==='register'?'Crear una cuenta':'¡Qué bien verte!'}</h1><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{mode==='register'?'Únete para compartir planes y momentos.':'Inicia sesión para acceder a tu calendario social.'}</p>
    <form className="mt-7 grid gap-4" onSubmit={submit}>{mode==='register'&&<><label className="grid gap-1.5 text-sm font-semibold">Nombre visible<input className={field} value={displayName} onChange={e=>setDisplayName(e.target.value)} minLength={2} maxLength={70} required placeholder="Ej. Laura García"/></label><label className="grid gap-1.5 text-sm font-semibold">Nombre de usuario<input className={field} value={username} onChange={e=>setUsername(e.target.value)} minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" required placeholder="Ej. laura_garcia"/></label></>}
      <label className="grid gap-1.5 text-sm font-semibold">Correo electrónico<input className={field} type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nombre@ejemplo.com"/></label>
      <label className="grid gap-1.5 text-sm font-semibold">Contraseña<input className={field} type="password" required minLength={mode==='register'?8:1} autoComplete={mode==='register'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==='register'?'Mínimo 8 caracteres':'Contraseña'}/></label>
      {mode==='register'&&<label className="grid gap-1.5 text-sm font-semibold">Confirmar contraseña<input className={field} type="password" required autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>}
      {mode==='register'&&<ImagePicker value={avatar} onChange={setAvatar} label="Foto de perfil opcional" aspect="square"/>}
      {error&&<p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p>}
      <button type="submit" disabled={busy} className={`${primary} mt-2 w-full`}>{busy?'Procesando…':mode==='register'?'Crear cuenta':'Iniciar sesión'}</button>
    </form><p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">{mode==='register'?'¿Ya tienes cuenta?':'¿Todavía no tienes cuenta?'} <Link className="font-bold text-violet-600 dark:text-violet-300" to={mode==='register'?'/login':'/register'}>{mode==='register'?'Iniciar sesión':'Registrarse'}</Link></p>{mode==='login'&&<p className="mt-4 text-center text-xs text-slate-500">Prueba con make demo: laura@demo.test · Demo1234!</p>}</section></div>
  </main>
}
