import { useEffect, useState } from "react";
import { loginUser, loginWithGoogle } from "../../services/auth";
import {
  UI_ALERT_ERROR,
  UI_ALERT_SUCCESS,
  UI_FIELD_ERROR,
} from "../../styles/ui";
import {
  AUTH_INPUT,
  AUTH_PRIMARY_BTN,
  AUTH_SECONDARY_BTN,
  AuthLayout,
  AuthSpinner,
  EyeIcon,
  GoogleIcon,
} from "./AuthLayout";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginView({ providers, notice = "", onSuccess, onNavigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!providers?.google_enabled || !providers?.google_client_id) return;
    if (document.getElementById("google-gsi-script")) return;
    const script = document.createElement("script");
    script.id = "google-gsi-script";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }, [providers]);

  function validate() {
    const nextErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = "Informe seu e-mail.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Informe um e-mail válido.";
    }
    if (!password) {
      nextErrors.password = "Informe sua senha.";
    }
    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    setSuccessMessage("");

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const response = await loginUser({
        email: email.trim(),
        password,
        remember_me: rememberMe,
      });
      setSuccessMessage("Login realizado com sucesso. Entrando...");
      onSuccess(response, rememberMe);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGoogleLogin() {
    setSubmitError("");
    const gsi = window.google?.accounts?.id;
    if (!gsi || !providers?.google_client_id) {
      setSubmitError(
        "SDK do Google ainda está carregando. Tente novamente em instantes.",
      );
      return;
    }

    gsi.initialize({
      client_id: providers.google_client_id,
      callback: async (credentialResponse) => {
        if (!credentialResponse?.credential) return;
        setIsSubmitting(true);
        try {
          const response = await loginWithGoogle(
            credentialResponse.credential,
            rememberMe,
          );
          setSuccessMessage("Autenticado com Google. Entrando...");
          onSuccess(response, rememberMe);
        } catch (error) {
          setSubmitError(error.message);
        } finally {
          setIsSubmitting(false);
        }
      },
    });
    gsi.prompt();
  }

  return (
    <AuthLayout
      title="Entrar no TaskFlow"
      subtitle="Acesse seu workspace para acompanhar tarefas, sprints e projetos."
      topActionLabel="Criar conta"
      onTopAction={() => onNavigate("/signup")}
      activeSlideIndex={0}
      footer={
        <p className="text-xs text-[#8A8AA8]">
          Ainda não tem uma conta?{" "}
          <button
            type="button"
            onClick={() => onNavigate("/signup")}
            className="font-medium text-[#A594FF] underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            Criar conta
          </button>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {notice && !submitError && !successMessage && (
          <p
            role="status"
            className="rounded-lg border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
          >
            {notice}
          </p>
        )}

        {submitError && (
          <p role="alert" className={UI_ALERT_ERROR}>
            {submitError}
          </p>
        )}

        {successMessage && (
          <p role="status" className={UI_ALERT_SUCCESS}>
            {successMessage}
          </p>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-[11px] font-medium text-[#9898B5]"
          >
            E-mail
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="nome@empresa.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setSubmitError("");
              if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
            }}
            disabled={isSubmitting}
            aria-invalid={errors.email ? "true" : "false"}
            className={AUTH_INPUT}
          />
          {errors.email && (
            <p role="alert" className={UI_FIELD_ERROR}>
              {errors.email}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-[11px] font-medium text-[#9898B5]"
            >
              Senha
            </label>
            <button
              type="button"
              onClick={() => onNavigate("/forgot-password")}
              className="text-[11px] font-medium text-[#9C8CFF] transition-colors hover:text-white"
            >
              Esqueceu sua senha?
            </button>
          </div>

          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setSubmitError("");
                if (errors.password) {
                  setErrors((prev) => ({ ...prev, password: "" }));
                }
              }}
              disabled={isSubmitting}
              aria-invalid={errors.password ? "true" : "false"}
              className={`${AUTH_INPUT} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#787896] transition-colors hover:text-zinc-200"
            >
              <EyeIcon visible={showPassword} />
            </button>
          </div>
          {errors.password && (
            <p role="alert" className={UI_FIELD_ERROR}>
              {errors.password}
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#9898B5] select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            disabled={isSubmitting}
            className="h-4 w-4 rounded border-white/20 bg-[#1E1E2D] accent-[#7C6AF7]"
          />
          <span>Lembrar-me neste dispositivo</span>
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className={AUTH_PRIMARY_BTN}
        >
          {isSubmitting && <AuthSpinner />}
          <span>{isSubmitting ? "Entrando..." : "Entrar"}</span>
        </button>

        {providers?.google_enabled && (
          <>
            <div className="flex items-center gap-3 py-1">
              <span className="h-px flex-1 bg-white/[0.08]" />
              <span className="text-[11px] text-[#6E6E8A]">ou</span>
              <span className="h-px flex-1 bg-white/[0.08]" />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isSubmitting}
              className={AUTH_SECONDARY_BTN}
            >
              <GoogleIcon />
              <span>Continuar com Google</span>
            </button>
          </>
        )}
      </form>
    </AuthLayout>
  );
}
