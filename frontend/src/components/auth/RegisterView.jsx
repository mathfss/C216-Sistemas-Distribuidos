import { useState } from "react";
import { registerUser } from "../../services/auth";
import { UI_ALERT_ERROR, UI_FIELD_ERROR } from "../../styles/ui";
import {
  AUTH_INPUT,
  AUTH_PRIMARY_BTN,
  AuthLayout,
  AuthSpinner,
  EyeIcon,
} from "./AuthLayout";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getPasswordChecks(password) {
  return [
    { id: "len", label: "8+ caracteres", ok: password.length >= 8 },
    { id: "upper", label: "Maiúscula", ok: /[A-Z]/.test(password) },
    { id: "lower", label: "Minúscula", ok: /[a-z]/.test(password) },
    { id: "num", label: "Número", ok: /\d/.test(password) },
  ];
}

export function RegisterView({ onSuccess, onNavigate }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordChecks = getPasswordChecks(password);

  function validate() {
    const nextErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = "Informe seu nome completo.";
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Informe um e-mail válido.";
    }
    if (!passwordChecks.every((item) => item.ok)) {
      nextErrors.password =
        "A senha precisa atender a todos os critérios de segurança.";
    }
    if (password !== confirmPassword) {
      nextErrors.confirmPassword = "As senhas não coincidem.";
    }
    if (!acceptTerms) {
      nextErrors.acceptTerms =
        "Aceite os Termos de Uso e a Política de Privacidade para continuar.";
    }
    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const response = await registerUser({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        confirm_password: confirmPassword,
        accept_terms: acceptTerms,
      });
      onSuccess(response, true);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Criar uma conta"
      subtitle="Configure seu acesso e comece a organizar seu time em poucos segundos."
      topActionLabel="Entrar"
      onTopAction={() => onNavigate("/login")}
      activeSlideIndex={1}
      footer={
        <p className="text-xs text-[#8A8AA8]">
          Já tem uma conta?{" "}
          <button
            type="button"
            onClick={() => onNavigate("/login")}
            className="font-medium text-[#A594FF] underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            Entrar
          </button>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        {submitError && (
          <p role="alert" className={UI_ALERT_ERROR}>
            {submitError}
          </p>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="register-name"
            className="block text-[11px] font-medium text-[#9898B5]"
          >
            Nome completo
          </label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            placeholder="Ex.: Ana Beatriz Costa"
            value={fullName}
            onChange={(event) => {
              setFullName(event.target.value);
              setSubmitError("");
              if (errors.fullName) {
                setErrors((prev) => ({ ...prev, fullName: "" }));
              }
            }}
            disabled={isSubmitting}
            aria-invalid={errors.fullName ? "true" : "false"}
            className={AUTH_INPUT}
          />
          {errors.fullName && (
            <p role="alert" className={UI_FIELD_ERROR}>
              {errors.fullName}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-email"
            className="block text-[11px] font-medium text-[#9898B5]"
          >
            E-mail
          </label>
          <input
            id="register-email"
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
          <label
            htmlFor="register-password"
            className="block text-[11px] font-medium text-[#9898B5]"
          >
            Senha
          </label>
          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Crie uma senha forte"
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

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {passwordChecks.map((rule) => (
              <span
                key={rule.id}
                className={`rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors ${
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

          {errors.password && (
            <p role="alert" className={UI_FIELD_ERROR}>
              {errors.password}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-confirm-password"
            className="block text-[11px] font-medium text-[#9898B5]"
          >
            Confirmação de senha
          </label>
          <div className="relative">
            <input
              id="register-confirm-password"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repita sua senha"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setSubmitError("");
                if (errors.confirmPassword) {
                  setErrors((prev) => ({ ...prev, confirmPassword: "" }));
                }
              }}
              disabled={isSubmitting}
              aria-invalid={errors.confirmPassword ? "true" : "false"}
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
              className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#787896] transition-colors hover:text-zinc-200"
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

        <div className="space-y-1 pt-0.5">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#9898B5] select-none">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(event) => {
                setAcceptTerms(event.target.checked);
                if (errors.acceptTerms) {
                  setErrors((prev) => ({ ...prev, acceptTerms: "" }));
                }
              }}
              disabled={isSubmitting}
              className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[#1E1E2D] accent-[#7C6AF7]"
            />
            <span>
              Concordo com os{" "}
              <span className="text-zinc-200 underline decoration-white/30 underline-offset-2">
                Termos de Uso
              </span>{" "}
              e a{" "}
              <span className="text-zinc-200 underline decoration-white/30 underline-offset-2">
                Política de Privacidade
              </span>
            </span>
          </label>
          {errors.acceptTerms && (
            <p role="alert" className={UI_FIELD_ERROR}>
              {errors.acceptTerms}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={AUTH_PRIMARY_BTN}
        >
          {isSubmitting && <AuthSpinner />}
          <span>{isSubmitting ? "Criando conta..." : "Criar conta"}</span>
        </button>
      </form>
    </AuthLayout>
  );
}
