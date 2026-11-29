import { useState } from "react";
import { requestPasswordReset } from "../../services/auth";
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
} from "./AuthLayout";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordView({ onNavigate }) {
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [sentInfo, setSentInfo] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFieldError("");
    setSubmitError("");

    const trimmed = email.trim();
    if (!EMAIL_REGEX.test(trimmed)) {
      setFieldError("Informe um e-mail válido.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await requestPasswordReset(trimmed);
      setSentInfo(response);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Recuperar senha"
      subtitle="Informe seu e-mail para receber um link seguro de redefinição."
      topActionLabel="Voltar ao login"
      onTopAction={() => onNavigate("/login")}
      activeSlideIndex={2}
      footer={
        <p className="text-xs text-[#8A8AA8]">
          Lembrou a senha?{" "}
          <button
            type="button"
            onClick={() => onNavigate("/login")}
            className="font-medium text-[#A594FF] underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            Voltar para o login
          </button>
        </p>
      }
    >
      {sentInfo ? (
        <div className="space-y-4">
          <div role="status" className={`${UI_ALERT_SUCCESS} leading-relaxed`}>
            <p className="font-medium text-emerald-200">
              Instruções enviadas para {email.trim()}
            </p>
            <p className="mt-1 text-emerald-300/90">{sentInfo.message}</p>
          </div>

          {sentInfo.dev_reset_token && (
            <div className="rounded-lg border border-[#7C6AF7]/30 bg-[#7C6AF7]/10 p-3.5 text-xs">
              <p className="font-medium text-[#C4BAFF]">
                Modo desenvolvimento (SMTP não configurado)
              </p>
              <p className="mt-1 text-[#9E9EC0]">
                Use o atalho abaixo para testar o link de redefinição
                diretamente:
              </p>
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    `/reset-password?token=${encodeURIComponent(sentInfo.dev_reset_token)}`,
                  )
                }
                className="mt-2.5 inline-flex items-center gap-1 font-medium text-white underline decoration-[#A594FF] underline-offset-4 hover:text-[#C4BAFF]"
              >
                <span>Abrir tela de redefinição de senha</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setSentInfo(null)}
            className={AUTH_SECONDARY_BTN}
          >
            Enviar para outro e-mail
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {submitError && (
            <p role="alert" className={UI_ALERT_ERROR}>
              {submitError}
            </p>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="forgot-email"
              className="block text-[11px] font-medium text-[#9898B5]"
            >
              E-mail cadastrado
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="nome@empresa.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setFieldError("");
                setSubmitError("");
              }}
              disabled={isSubmitting}
              aria-invalid={fieldError ? "true" : "false"}
              className={AUTH_INPUT}
            />
            {fieldError && (
              <p role="alert" className={UI_FIELD_ERROR}>
                {fieldError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={AUTH_PRIMARY_BTN}
          >
            {isSubmitting && <AuthSpinner />}
            <span>
              {isSubmitting ? "Enviando..." : "Enviar link de redefinição"}
            </span>
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
