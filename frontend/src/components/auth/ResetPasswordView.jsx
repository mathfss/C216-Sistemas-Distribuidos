import { useEffect, useState } from "react";
import { resetPassword, validateResetToken } from "../../services/auth";
import {
  UI_ALERT_ERROR,
  UI_ALERT_SUCCESS,
  UI_FIELD_ERROR,
} from "../../styles/ui";
import {
  AUTH_INPUT,
  AUTH_PRIMARY_BTN,
  AuthLayout,
  AuthSpinner,
  EyeIcon,
} from "./AuthLayout";
import { getPasswordChecks } from "./RegisterView";

export function ResetPasswordView({ token, onNavigate }) {
  const [validating, setValidating] = useState(true);
  const [tokenState, setTokenState] = useState({ valid: false, reason: "" });
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) {
      setTokenState({
        valid: false,
        reason: "Link de recuperação ausente ou inválido.",
      });
      setValidating(false);
      return undefined;
    }

    setValidating(true);
    validateResetToken(token)
      .then((res) => {
        if (!active) return;
        setTokenState(res);
      })
      .catch((error) => {
        if (!active) return;
        setTokenState({ valid: false, reason: error.message });
      })
      .finally(() => {
        if (active) setValidating(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const passwordChecks = getPasswordChecks(newPassword);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    const nextErrors = {};
    if (!passwordChecks.every((item) => item.ok)) {
      nextErrors.newPassword =
        "A nova senha precisa atender a todos os critérios.";
    }
    if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = "As senhas não coincidem.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const response = await resetPassword({
        token,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setSuccessMessage(response.message);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Definir nova senha"
      subtitle={
        tokenState.email_hint
          ? `Escolha uma nova senha para a conta ${tokenState.email_hint}.`
          : "Crie uma nova senha segura para acessar o TaskFlow."
      }
      topActionLabel="Voltar ao login"
      onTopAction={() => onNavigate("/login")}
      activeSlideIndex={2}
    >
      {validating ? (
        <div className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#191926] px-4 py-3 text-xs text-zinc-300">
          <AuthSpinner />
          <span>Validando link de recuperação...</span>
        </div>
      ) : successMessage ? (
        <div className="space-y-4">
          <p role="status" className={UI_ALERT_SUCCESS}>
            {successMessage}
          </p>
          <button
            type="button"
            onClick={() => onNavigate("/login")}
            className={AUTH_PRIMARY_BTN}
          >
            Ir para o login
          </button>
        </div>
      ) : !tokenState.valid ? (
        <div className="space-y-4">
          <p role="alert" className={UI_ALERT_ERROR}>
            {tokenState.reason ||
              "Este link de recuperação é inválido ou expirou."}
          </p>
          <button
            type="button"
            onClick={() => onNavigate("/forgot-password")}
            className={AUTH_PRIMARY_BTN}
          >
            Solicitar novo link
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
              htmlFor="reset-password"
              className="block text-[11px] font-medium text-[#9898B5]"
            >
              Nova senha
            </label>
            <div className="relative">
              <input
                id="reset-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Digite sua nova senha"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value);
                  setSubmitError("");
                  if (errors.newPassword) {
                    setErrors((prev) => ({ ...prev, newPassword: "" }));
                  }
                }}
                disabled={isSubmitting}
                className={`${AUTH_INPUT} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#787896] hover:text-zinc-200"
              >
                <EyeIcon visible={showPassword} />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {passwordChecks.map((rule) => (
                <span
                  key={rule.id}
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${
                    rule.ok
                      ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-300"
                      : "border-white/[0.07] bg-white/[0.03] text-[#787896]"
                  }`}
                >
                  {rule.ok ? "✓ " : ""}
                  {rule.label}
                </span>
              ))}
            </div>
            {errors.newPassword && (
              <p role="alert" className={UI_FIELD_ERROR}>
                {errors.newPassword}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="reset-confirm-password"
              className="block text-[11px] font-medium text-[#9898B5]"
            >
              Confirmar nova senha
            </label>
            <div className="relative">
              <input
                id="reset-confirm-password"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Repita a nova senha"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  setSubmitError("");
                  if (errors.confirmPassword) {
                    setErrors((prev) => ({ ...prev, confirmPassword: "" }));
                  }
                }}
                disabled={isSubmitting}
                className={`${AUTH_INPUT} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={
                  showConfirm
                    ? "Ocultar confirmação de senha"
                    : "Mostrar confirmação de senha"
                }
                className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#787896] hover:text-zinc-200"
              >
                <EyeIcon visible={showConfirm} />
              </button>
            </div>
            {errors.confirmPassword && (
              <p role="alert" className={UI_FIELD_ERROR}>
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={AUTH_PRIMARY_BTN}
          >
            {isSubmitting && <AuthSpinner />}
            <span>{isSubmitting ? "Salvando..." : "Redefinir senha"}</span>
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
