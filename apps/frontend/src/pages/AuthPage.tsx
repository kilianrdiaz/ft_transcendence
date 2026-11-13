import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../app/AuthProvider'
import { field, primary, surface } from '../components/ui/styles'
import friendsHero from '../assets/hero-friends.webp'
import { ImagePicker } from '../components/ui/ImagePicker'

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, login, register, pendingChallenge, verifyTwoFactor, cancelTwoFactor } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [avatar, setAvatar] = useState<string | undefined>()
  const [totp, setTotp] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (user) return <Navigate to="/home" replace />

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError('')
    if (mode === 'register' && !/^[A-Za-z0-9_-]{3,20}$/.test(username)) {
      setError('El usuario debe tener de 3 a 20 letras, números, guiones o guiones bajos.'); return
    }
    if (mode === 'register' && password !== confirm) { setError('Las contraseñas no coinciden.'); return }
    setBusy(true)
    try {
      if (pendingChallenge) {
        if (!/^\d{6}$/.test(totp)) { setError('Introduce un código de seis dígitos.'); return }
        await verifyTwoFactor(totp)
        navigate('/home', { replace: true })
      } else if (mode === 'register') {
        await register({ email, username, displayName, password }, avatar)
        navigate('/home', { replace: true })
      } else {
        const completed = await login(email, password)
        if (completed) navigate('/home', { replace: true })
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'No se pudo completar la solicitud') }
    finally { setBusy(false) }
  }

  return <main className="grid min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white lg:grid-cols-2">
    <div className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex">
      <img src={friendsHero} alt="Amigos compartiendo un plan" className="absolute inset-0 h-full w-full object-cover opacity-65" />
      <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/30 to-slate-950/15" />
      <Link to="/" className="relative z-10 text-2xl font-extrabold">✦ Planly</Link>
      <div className="relative z-10"><h2 className="max-w-lg text-5xl font-extrabold leading-tight">Organiza planes. Conecta con tus amigos.</h2><p className="mt-4 text-slate-200">Tu calendario social empieza aquí.</p></div>
    </div>
    <div className="flex min-h-screen items-center justify-center p-5 sm:p-9">
      <section className={`${surface} w-full max-w-lg p-7 sm:p-10`}>
        <Link to="/" className="mb-7 inline-block text-sm font-semibold text-violet-600 dark:text-violet-300">← Volver al inicio</Link>
        <h1 className="text-3xl font-extrabold">{pendingChallenge ? 'Verificar identidad' : mode === 'register' ? 'Crear una cuenta' : '¡Qué bien verte!'}</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{pendingChallenge ? 'Introduce el código de tu aplicación de autenticación.' : mode === 'register' ? 'Únete para compartir planes y momentos.' : 'Inicia sesión para acceder a tu calendario social.'}</p>
        {params.get('error') === '42' && <p role="alert" className="mt-4 rounded-xl bg-rose-100 p-3 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-200">No se pudo iniciar sesión con 42. Vuelve a intentarlo.</p>}
        <form className="mt-7 grid gap-4" onSubmit={submit}>
          {pendingChallenge ? <>
            <label className="grid gap-1.5 text-sm font-semibold">Código 2FA
              <input className={field} type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={totp} onChange={e => setTotp(e.target.value.replace(/\D/g, ''))} required placeholder="000000" />
            </label>
            <button type="button" className="text-sm text-violet-600 underline" onClick={() => { cancelTwoFactor(); setTotp(''); setError('') }}>Volver al login</button>
          </> : <>
            {mode === 'register' && <>
              <label className="grid gap-1.5 text-sm font-semibold">Nombre visible<input className={field} value={displayName} onChange={e => setDisplayName(e.target.value)} minLength={2} maxLength={70} required placeholder="Ej. Laura García" /></label>
              <label className="grid gap-1.5 text-sm font-semibold">Nombre de usuario<input className={field} value={username} onChange={e => setUsername(e.target.value)} minLength={3} maxLength={20} pattern="[A-Za-z0-9_-]+" title="3–20 caracteres: letras, números, _ y -" required placeholder="Ej. laura_garcia" /></label>
            </>}
            <label className="grid gap-1.5 text-sm font-semibold">{mode === 'register' ? 'Correo electrónico' : 'Correo o nombre de usuario'}
              <input className={field} type={mode === 'register' ? 'email' : 'text'} required autoComplete={mode === 'register' ? 'email' : 'username'} value={email} onChange={e => setEmail(e.target.value)} placeholder={mode === 'register' ? 'nombre@ejemplo.com' : 'Correo o nombre de usuario'} />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">Contraseña<input className={field} type="password" required minLength={mode === 'register' ? 8 : 1} maxLength={mode === 'register' ? 72 : undefined} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} /></label>
            {mode === 'register' && <>
              <label className="grid gap-1.5 text-sm font-semibold">Confirmar contraseña<input className={field} type="password" required autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} /></label>
              <ImagePicker value={avatar} onChange={setAvatar} label="Foto de perfil opcional" aspect="square" />
              <p className="text-xs text-slate-600 dark:text-slate-300">Al registrarte aceptas nuestros <Link to="/terms" className="font-semibold text-violet-600 underline dark:text-violet-300">Términos de servicio</Link> y declaras haber leído la <Link to="/privacy" className="font-semibold text-violet-600 underline dark:text-violet-300">Política de privacidad</Link>.</p>
            </>}
          </>}
          {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p>}
          <button type="submit" disabled={busy} className={`${primary} mt-2 w-full`}>{busy ? 'Procesando…' : pendingChallenge ? 'Verificar código' : mode === 'register' ? 'Crear cuenta' : 'Iniciar sesión'}</button>
        </form>
        {!pendingChallenge && <>
          <div className="my-5 flex items-center gap-3 text-xs text-slate-500"><div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />o continuar con<div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
          <a className="flex w-full items-center justify-center rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800" href="/api/auth/42">Entrar con 42</a>
          <p className="mt-6 text-center text-sm text-slate-500">{mode === 'register' ? '¿Ya tienes cuenta?' : '¿Todavía no tienes cuenta?'} <Link className="font-bold text-violet-600 dark:text-violet-300" to={mode === 'register' ? '/login' : '/register'}>{mode === 'register' ? 'Iniciar sesión' : 'Registrarse'}</Link></p>
        </>}
        <div className="mt-5 flex justify-center gap-4 text-xs"><Link to="/privacy" className="underline">Privacidad</Link><Link to="/terms" className="underline">Condiciones</Link></div>
      </section>
    </div>
  </main>
}
