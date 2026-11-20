import { PlanlyLogo } from "../components/ui/PlanlyLogo";
import { TermsPage } from "./TermsPage";
import { PrivacyPage } from "./PrivacyPage";
import { Button } from "../components/ui/Controls";
import { features } from "../config/features";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent,
} from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useAuth } from "../app/AuthProvider";
import { field, surface } from "../components/ui/styles";
import friendsHero from "../assets/hero-friends.webp";
import { ImagePicker } from "../components/ui/ImagePicker";

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const {
    user,
    login,
    register,
    pendingChallenge,
    verifyTwoFactor,
    cancelTwoFactor,
    beginTwoFactor,
  } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const legal = params.get("legal");
  const legalOpen = legal === "terms" || legal === "privacy";
  const legalRef = useRef<HTMLDialogElement>(null);
  const backdropPressed = useRef(false);
  function outsideLegal(e: PointerEvent<HTMLDialogElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return (
      e.target === e.currentTarget &&
      (e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom)
    );
  }
  function legalLink(document: "terms" | "privacy") {
    const next = new URLSearchParams(params);
    next.set("legal", document);
    return { pathname: location.pathname, search: `?${next.toString()}` };
  }
  function closeLegal() {
    if (location.state?.authLegal === true) navigate(-1);
    else {
      const next = new URLSearchParams(params);
      next.delete("legal");
      setParams(next, { replace: true });
    }
  }
  useEffect(() => {
    const dialog = legalRef.current;
    if (!dialog) return;
    if (legalOpen && !dialog.open) dialog.showModal();
    else if (!legalOpen && dialog.open) dialog.close();
    if (!legalOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [legalOpen]);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [avatar, setAvatar] = useState<string | undefined>();
  const [totp, setTotp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const challenge = fragment.get("challengeId");
    if (features.twoFactorApi && challenge) {
      beginTwoFactor(challenge);
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
    }
  }, [beginTwoFactor]);
  if (user) return <Navigate to="/home" replace />;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (mode === "register" && !/^[A-Za-z0-9_-]{3,20}$/.test(username)) {
      setError(
        "El usuario debe tener de 3 a 20 letras, números, guiones o guiones bajos.",
      );
      return;
    }
    if (mode === "register" && password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setBusy(true);
    try {
      if (pendingChallenge) {
        if (!/^\d{6}$/.test(totp)) {
          setError("Introduce un código de seis dígitos.");
          return;
        }
        await verifyTwoFactor(totp);
        navigate("/home", { replace: true });
      } else if (mode === "register") {
        await register({ email, username, displayName, password }, avatar);
        navigate("/home", { replace: true });
      } else {
        const completed = await login(email, password);
        if (completed) navigate("/home", { replace: true });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo completar la solicitud",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-[1600px] min-w-0 bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <aside className="hidden min-w-0 lg:sticky lg:top-0 lg:flex lg:min-h-dvh lg:flex-col lg:justify-center lg:gap-6 lg:bg-violet-100 lg:p-6 xl:p-10 dark:lg:bg-violet-950">
        <Link
          to="/"
          className="flex w-fit items-center gap-2 text-2xl font-extrabold"
        >
          <PlanlyLogo className="size-12" />
          Planly
        </Link>
        <img
          src={friendsHero}
          alt="Amigos compartiendo un plan"
          className="block max-h-[54dvh] w-full rounded-2xl object-contain"
        />
        <div>
          <h2 className="max-w-lg text-2xl font-extrabold leading-tight xl:text-4xl">
            Organiza planes. Conecta con tus amigos.
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-violet-200">
            Tu calendario social empieza aquí.
          </p>
        </div>
      </aside>
      <div className="flex min-w-0 items-start justify-center px-3 py-5 sm:px-8 sm:py-10 lg:min-h-dvh lg:items-center">
        <section
          className={`${surface} w-full min-w-0 max-w-lg p-4 sm:p-7 xl:p-10`}
        >
          <Link
            to="/"
            className="mb-5 inline-block text-sm font-semibold text-violet-600 dark:text-violet-300"
          >
            ← Volver al inicio
          </Link>
          <div className="mb-5 flex items-center gap-2 text-xl font-extrabold lg:hidden">
            <PlanlyLogo />
            Planly
          </div>
          <h1 className="text-3xl font-extrabold">
            {pendingChallenge
              ? "Verificar identidad"
              : mode === "register"
                ? "Crear una cuenta"
                : "¡Qué bien verte!"}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {pendingChallenge
              ? "Introduce el código de tu aplicación de autenticación."
              : mode === "register"
                ? "Únete para compartir planes y momentos."
                : "Inicia sesión para acceder a tu calendario social."}
          </p>
          {params.get("error") === "42" && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-rose-100 p-3 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-200"
            >
              No se pudo iniciar sesión con 42. Vuelve a intentarlo.
            </p>
          )}
          <form className="mt-7 grid gap-4" onSubmit={submit}>
            {pendingChallenge ? (
              <>
                <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
                  Código 2FA
                  <input
                    className={field}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={totp}
                    onChange={(e) => setTotp(e.target.value.replace(/\D/g, ""))}
                    required
                    placeholder="000000"
                  />
                </label>
                <button
                  type="button"
                  className="text-sm text-violet-600 underline"
                  onClick={() => {
                    cancelTwoFactor();
                    setTotp("");
                    setError("");
                  }}
                >
                  Volver al login
                </button>
              </>
            ) : (
              <>
                {mode === "register" && (
                  <>
                    <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
                      Nombre visible
                      <input
                        className={field}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        minLength={2}
                        maxLength={70}
                        required
                        placeholder="Ej. Laura García"
                      />
                    </label>
                    <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
                      Nombre de usuario
                      <input
                        className={field}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        minLength={3}
                        maxLength={20}
                        pattern={"[A-Za-z0-9_\\-]+"}
                        title="3–20 caracteres: letras, números, _ y -"
                        required
                        placeholder="Ej. laura_garcia"
                      />
                    </label>
                  </>
                )}
                <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
                  {mode === "register"
                    ? "Correo electrónico"
                    : "Correo o nombre de usuario"}
                  <input
                    className={field}
                    type={mode === "register" ? "email" : "text"}
                    required
                    autoComplete={mode === "register" ? "email" : "username"}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      mode === "register"
                        ? "nombre@ejemplo.com"
                        : "Correo o nombre de usuario"
                    }
                  />
                </label>
                <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
                  Contraseña
                  <input
                    className={field}
                    type="password"
                    required
                    minLength={mode === "register" ? 8 : 1}
                    maxLength={mode === "register" ? 72 : undefined}
                    autoComplete={
                      mode === "register" ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
                {mode === "register" && (
                  <>
                    <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
                      Confirmar contraseña
                      <input
                        className={field}
                        type="password"
                        required
                        autoComplete="new-password"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                      />
                    </label>
                    <ImagePicker
                      value={avatar}
                      onChange={setAvatar}
                      label="Foto de perfil opcional"
                      aspect="square"
                    />
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Al registrarte aceptas nuestros{" "}
                      <Link
                        to={legalLink("terms")}
                        state={{ authLegal: true }}
                        className="font-semibold text-violet-600 underline dark:text-violet-300"
                      >
                        Términos de servicio
                      </Link>{" "}
                      y declaras haber leído la{" "}
                      <Link
                        to={legalLink("privacy")}
                        state={{ authLegal: true }}
                        className="font-semibold text-violet-600 underline dark:text-violet-300"
                      >
                        Política de privacidad
                      </Link>
                      .
                    </p>
                  </>
                )}
              </>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200"
              >
                {error}
              </p>
            )}
            <Button type="submit" disabled={busy} className="mt-2 w-full">
              {busy
                ? "Procesando…"
                : pendingChallenge
                  ? "Verificar código"
                  : mode === "register"
                    ? "Crear cuenta"
                    : "Iniciar sesión"}
            </Button>
          </form>
          {!pendingChallenge && (
            <>
              <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />o
                continuar con
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
              </div>
              <a
                className="flex w-full items-center justify-center rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
                href="/api/auth/42"
              >
                <svg
                  aria-hidden="true"
                  className="mr-3 h-7 w-8"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M24 12.42l-4.428 4.415H24zm-4.428-4.417l-4.414 4.418v4.414h4.414V12.42L24 8.003V3.575h-4.428zm-4.414 0l4.414-4.428h-4.414zM0 15.996h8.842v4.43h4.412V12.42H4.428l8.826-8.846H8.842L0 12.421z" />
                </svg>
                Entrar con 42
              </a>
              <p className="mt-6 text-center text-sm text-slate-500">
                {mode === "register"
                  ? "¿Ya tienes cuenta?"
                  : "¿Todavía no tienes cuenta?"}{" "}
                <Link
                  className="font-bold text-violet-600 dark:text-violet-300"
                  to={mode === "register" ? "/login" : "/register"}
                >
                  {mode === "register" ? "Iniciar sesión" : "Registrarse"}
                </Link>
              </p>
            </>
          )}
          <div className="mt-5 flex flex-wrap justify-center gap-4 text-xs">
            <Link
              to={legalLink("privacy")}
              state={{ authLegal: true }}
              className="underline"
            >
              Privacidad
            </Link>
            <Link
              to={legalLink("terms")}
              state={{ authLegal: true }}
              className="underline"
            >
              Condiciones
            </Link>
          </div>
        </section>
      </div>
      <dialog
        ref={legalRef}
        aria-label={
          legal === "terms" ? "Términos de servicio" : "Política de privacidad"
        }
        onCancel={(e) => {
          e.preventDefault();
          closeLegal();
        }}
        onPointerDown={(e) => {
          backdropPressed.current = outsideLegal(e);
        }}
        onPointerUp={(e) => {
          if (backdropPressed.current && outsideLegal(e)) closeLegal();
          backdropPressed.current = false;
        }}
        onPointerCancel={() => {
          backdropPressed.current = false;
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-3xl overflow-y-auto rounded-2xl border-0 bg-slate-50 p-0 text-slate-900 shadow-xl backdrop:bg-slate-950/60 dark:bg-slate-950 dark:text-white"
      >
        {legalOpen &&
          (legal === "terms" ? (
            <TermsPage onClose={closeLegal} />
          ) : (
            <PrivacyPage onClose={closeLegal} />
          ))}
      </dialog>
    </main>
  );
}
