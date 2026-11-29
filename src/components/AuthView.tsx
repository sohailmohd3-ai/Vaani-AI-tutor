import React, { useState } from "react";
import { ArrowRight, AudioWaveform, Eye, EyeOff } from "lucide-react";
import { NATIVE_LANGUAGES } from "../data/scenarios";

interface AuthViewProps {
  initialPhone: string;
  initialName: string;
  initialLanguage: string;
  onAuthenticate: (payload: {
    phone: string;
    name?: string;
    nativeLanguage?: string;
  }) => void;
}

export function AuthView({
  initialPhone,
  initialName,
  initialLanguage,
  onAuthenticate,
}: AuthViewProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [phone, setPhone] = useState(initialPhone || "98765 43210");
  const [password, setPassword] = useState("••••••••");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState(initialName || "");
  const [nativeLanguage, setNativeLanguage] = useState(
    initialLanguage || NATIVE_LANGUAGES[0]
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    if (mode === "signup" && name.trim().length < 2) {
      setError("Please enter your name to personalize your coach.");
      return;
    }
    if (password.trim().length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    setError(null);
    onAuthenticate({
      phone: phone.trim(),
      name: mode === "signup" ? name.trim() : undefined,
      nativeLanguage: mode === "signup" ? nativeLanguage : undefined,
    });
  };

  return (
    <section
      aria-label="Sign in to Vaani Tutor"
      className="min-h-screen flex items-center justify-center px-4 py-8 bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface"
    >
      <div className="w-full max-w-md flex flex-col gap-6">
        <header className="flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
            <AudioWaveform className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[28px] leading-[34px] tracking-tight text-balance">
              Vaani Tutor
            </h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-xs">
              Practice natural spoken English from Hindi, Hinglish, or regional
              languages.
            </p>
          </div>
        </header>

        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-5">
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container"
          >
            <button
              role="tab"
              aria-selected={mode === "login"}
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`min-h-[40px] py-2 px-3 rounded-full text-sm font-semibold transition-colors whitespace-nowrap ${
                mode === "login"
                  ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                  : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
              }`}
            >
              Sign in
            </button>
            <button
              role="tab"
              aria-selected={mode === "signup"}
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className={`min-h-[40px] py-2 px-3 rounded-full text-sm font-semibold transition-colors whitespace-nowrap ${
                mode === "signup"
                  ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                  : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
              }`}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === "signup" && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="auth-name"
                    className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >
                    Your name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full min-h-[44px] rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2 text-base text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="auth-lang"
                    className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >
                    Native / everyday language
                  </label>
                  <select
                    id="auth-lang"
                    value={nativeLanguage}
                    onChange={(e) => setNativeLanguage(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2 text-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                  >
                    {NATIVE_LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="auth-phone"
                className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                Phone number
              </label>
              <div className="flex items-center min-h-[44px] rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 focus-within:border-light-primary dark:focus-within:border-dark-primary">
                <span className="font-mono text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant pr-3 border-r border-light-outline-variant dark:border-dark-outline-variant tabular-nums">
                  +91
                </span>
                <input
                  id="auth-phone"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-transparent border-0 py-2 pl-3 text-base text-light-on-surface dark:text-dark-on-surface focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="auth-password"
                className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                Password
              </label>
              <div className="flex items-center min-h-[44px] rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 focus-within:border-light-primary dark:focus-within:border-dark-primary">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent border-0 py-2 text-base text-light-on-surface dark:text-dark-on-surface focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="min-h-[40px] min-w-[40px] -mr-2 flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs font-medium text-light-error dark:text-dark-error"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] mt-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary hover:bg-light-primary-container text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary dark:hover:opacity-90 font-semibold text-sm transition-all active:scale-[0.98]"
            >
              <span>
                {mode === "login"
                  ? "Sign in to practice"
                  : "Create account & start"}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
