import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { BrandLogo } from '../ui/BrandLogo';
import { Modal } from '../ui/Modal';

interface AuthPageProps {
  mode: 'signin' | 'signup';
  onSwitchMode: (mode: 'signin' | 'signup') => void;
  onBackToLanding: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AuthPage: React.FC<AuthPageProps> = ({
  mode,
  onSwitchMode,
  onBackToLanding,
}) => {
  const {
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendPasswordReset,
    continueAsDemoMember,
    pushToast,
  } = useSkillSwap();

  // Sign In state
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showSignInPass, setShowSignInPass] = useState(false);

  // Sign Up state
  const [fullName, setFullName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignUpPass, setShowSignUpPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Shared UI state
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Modals
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [resetLoading, setResetLoading] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const clearErrors = () => {
    setFormError('');
    setFieldErrors({});
  };

  const handleModeSwitch = (target: 'signin' | 'signup') => {
    clearErrors();
    onSwitchMode(target);
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
    const errs: Record<string, string> = {};

    if (!EMAIL_REGEX.test(signInEmail.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (!signInPassword) {
      errs.password = 'Enter your password.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    const res = await signInWithEmail(signInEmail, signInPassword, rememberMe);
    setSubmitting(false);
    if (!res.ok) {
      setFormError(res.message);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
    const errs: Record<string, string> = {};

    if (fullName.trim().length < 2) {
      errs.fullName = 'Full name must be at least 2 characters.';
    }
    if (!EMAIL_REGEX.test(signUpEmail.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (signUpPassword.length < 8) {
      errs.password = 'Password must be at least 8 characters.';
    } else if (!/[A-Za-z]/.test(signUpPassword) || !/[0-9]/.test(signUpPassword)) {
      errs.password = 'Include at least one letter and one number.';
    }
    if (confirmPassword !== signUpPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    if (!acceptedTerms) {
      errs.terms = 'You must accept the Terms and Conditions to create an account.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    const res = await signUpWithEmail(fullName, signUpEmail, signUpPassword);
    setSubmitting(false);
    if (!res.ok) {
      setFormError(res.message);
    }
  };

  const handleGoogleAuth = async () => {
    clearErrors();
    setGoogleLoading(true);
    const res = await signInWithGoogle();
    setGoogleLoading(false);
    if (!res.ok) {
      setFormError(res.message);
    }
  };

  const handlePasswordResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetStatus(null);
    if (!EMAIL_REGEX.test(resetEmail.trim())) {
      setResetStatus({ ok: false, msg: 'Please enter a valid email address.' });
      return;
    }
    setResetLoading(true);
    const res = await sendPasswordReset(resetEmail);
    setResetLoading(false);
    setResetStatus({ ok: res.ok, msg: res.message });
    if (res.ok) {
      pushToast({
        type: 'success',
        title: 'Reset email sent',
        message: res.message,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] dark:bg-[#0B0D14] text-[#171923] dark:text-[#F1F5F9] flex flex-col lg:flex-row">
      {/* Left Brand / Value Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-[44%] xl:w-[42%] bg-[#FFFFFF] dark:bg-[#121521] border-r border-[#E8EAF0] dark:border-[#23283B] p-10 xl:p-14 flex-col justify-between">
        <div>
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#737B8C] dark:text-[#94A3B8] hover:text-[#171923] dark:hover:text-[#F1F5F9] transition-colors mb-10"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to SkillSwap</span>
          </button>

          <BrandLogo />

          <h1 className="mt-8 font-display text-3xl xl:text-4xl font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9] leading-[1.15] [text-wrap:balance]">
            Exchange skills through a verified time-credit ledger.
          </h1>

          <p className="mt-4 text-sm xl:text-base text-[#737B8C] dark:text-[#94A3B8] leading-relaxed max-w-md">
            Teach a 45- or 60-minute session in your strongest discipline and spend earned time
            credits to learn directly from peers.
          </p>

          <div className="mt-10 space-y-4">
            {[
              {
                title: 'Real-time conflict protection',
                desc: 'Automated overlap checks keep your learning and mentoring calendar clean.',
              },
              {
                title: 'Fair 2-hour refund policy',
                desc: 'Cancel at least 2 hours prior for an immediate 100% credit refund.',
              },
              {
                title: 'Firebase-backed authentication',
                desc: 'Encrypted credentials or instant exploration via Demo Member mode.',
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#171923] dark:text-[#F1F5F9]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#737B8C] dark:text-[#94A3B8] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 border-t border-[#E8EAF0] dark:border-[#23283B] flex items-center justify-between text-xs text-[#737B8C] dark:text-[#94A3B8]">
          <span>Built by Adarsh Sharma</span>
          <span className="font-mono tabular-nums">Roll No. 2601030110</span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-8 py-8 sm:py-12">
        <div className="w-full max-w-[440px] mx-auto">
          {/* Mobile top header */}
          <div className="lg:hidden flex items-center justify-between gap-2 mb-8">
            <button type="button" onClick={onBackToLanding}>
              <BrandLogo />
            </button>
            <div className="flex items-center gap-2 shrink-0">
              <span
                title="Adarsh Sharma · Roll No. 2601030110"
                className="inline-flex items-center px-2 py-1 rounded-lg bg-[#5146E5]/[0.07] dark:bg-[#635BFF]/15 border border-[#5146E5]/20 dark:border-[#635BFF]/30 text-[11px] font-mono font-semibold text-[#5146E5] dark:text-[#A5B4FC] tabular-nums whitespace-nowrap"
              >
                Roll No. 2601030110
              </span>
              <button
                type="button"
                onClick={onBackToLanding}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#737B8C] dark:text-[#94A3B8] hover:text-[#171923] dark:hover:text-[#F1F5F9]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
            </div>
          </div>

          <div className="bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-2xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
            <div className="hidden lg:flex items-center justify-between gap-3 mb-6">
              <BrandLogo />
              <span
                title="Adarsh Sharma · Roll No. 2601030110"
                className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#5146E5]/[0.07] dark:bg-[#635BFF]/15 border border-[#5146E5]/20 dark:border-[#635BFF]/30 text-xs font-mono font-semibold text-[#5146E5] dark:text-[#A5B4FC] tabular-nums whitespace-nowrap shrink-0"
              >
                Roll No. 2601030110
              </span>
            </div>

            {mode === 'signin' ? (
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9]">
                  Welcome back
                </h2>
                <p className="mt-1.5 text-sm text-[#737B8C] dark:text-[#94A3B8]">
                  Sign in to access your SkillSwap workspace and time-credit wallet.
                </p>

                <form onSubmit={handleSignInSubmit} className="mt-6 space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="signin-email"
                      className="block text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] mb-1.5"
                    >
                      Email address
                    </label>
                    <div className="relative">
                      <Mail
                        className="w-4 h-4 text-[#737B8C] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="signin-email"
                        type="email"
                        autoComplete="email"
                        value={signInEmail}
                        onChange={(e) => setSignInEmail(e.target.value)}
                        placeholder="you@university.edu"
                        className={`w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border text-sm text-[#171923] dark:text-[#F1F5F9] placeholder:text-[#737B8C] transition-colors ${
                          fieldErrors.email
                            ? 'border-[#E5484D]'
                            : 'border-[#E8EAF0] dark:border-[#23283B] focus:border-[#5146E5]'
                        }`}
                      />
                    </div>
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-[#E5484D]">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="signin-password"
                        className="block text-xs font-semibold text-[#171923] dark:text-[#F1F5F9]"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setResetEmail(signInEmail);
                          setResetStatus(null);
                          setForgotOpen(true);
                        }}
                        className="text-xs font-medium text-[#5146E5] dark:text-[#A5B4FC] hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock
                        className="w-4 h-4 text-[#737B8C] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="signin-password"
                        type={showSignInPass ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={signInPassword}
                        onChange={(e) => setSignInPassword(e.target.value)}
                        placeholder="Enter your password"
                        className={`w-full h-11 pl-10 pr-11 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border text-sm text-[#171923] dark:text-[#F1F5F9] placeholder:text-[#737B8C] transition-colors ${
                          fieldErrors.password
                            ? 'border-[#E5484D]'
                            : 'border-[#E8EAF0] dark:border-[#23283B] focus:border-[#5146E5]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignInPass((v) => !v)}
                        aria-label={showSignInPass ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#737B8C] hover:text-[#171923] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]"
                      >
                        {showSignInPass ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p className="mt-1 text-xs text-[#E5484D]">{fieldErrors.password}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-0.5">
                    <label className="inline-flex items-center gap-2 text-xs text-[#737B8C] dark:text-[#94A3B8] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-[#E8EAF0] dark:border-[#23283B] accent-[#5146E5]"
                      />
                      <span>Remember me on this device</span>
                    </label>
                  </div>

                  {formError && (
                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#E5484D]/8 border border-[#E5484D]/25 text-xs text-[#E5484D] leading-relaxed">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || googleLoading}
                    className="w-full h-11 rounded-xl bg-[#5146E5] hover:bg-[#4338CA] disabled:opacity-60 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#171923] dark:text-[#F1F5F9]">
                  Create your account
                </h2>
                <p className="mt-1.5 text-sm text-[#737B8C] dark:text-[#94A3B8]">
                  Start with 10 time credits to book your first peer session.
                </p>

                <form onSubmit={handleSignUpSubmit} className="mt-6 space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="block text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] mb-1.5"
                    >
                      Full name
                    </label>
                    <div className="relative">
                      <UserIcon
                        className="w-4 h-4 text-[#737B8C] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="signup-name"
                        type="text"
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Adarsh Sharma"
                        className={`w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border text-sm text-[#171923] dark:text-[#F1F5F9] placeholder:text-[#737B8C] transition-colors ${
                          fieldErrors.fullName
                            ? 'border-[#E5484D]'
                            : 'border-[#E8EAF0] dark:border-[#23283B] focus:border-[#5146E5]'
                        }`}
                      />
                    </div>
                    {fieldErrors.fullName && (
                      <p className="mt-1 text-xs text-[#E5484D]">{fieldErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] mb-1.5"
                    >
                      Email address
                    </label>
                    <div className="relative">
                      <Mail
                        className="w-4 h-4 text-[#737B8C] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="signup-email"
                        type="email"
                        autoComplete="email"
                        value={signUpEmail}
                        onChange={(e) => setSignUpEmail(e.target.value)}
                        placeholder="you@university.edu"
                        className={`w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border text-sm text-[#171923] dark:text-[#F1F5F9] placeholder:text-[#737B8C] transition-colors ${
                          fieldErrors.email
                            ? 'border-[#E5484D]'
                            : 'border-[#E8EAF0] dark:border-[#23283B] focus:border-[#5146E5]'
                        }`}
                      />
                    </div>
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-[#E5484D]">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="signup-password"
                      className="block text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock
                        className="w-4 h-4 text-[#737B8C] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="signup-password"
                        type={showSignUpPass ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={signUpPassword}
                        onChange={(e) => setSignUpPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        className={`w-full h-11 pl-10 pr-11 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border text-sm text-[#171923] dark:text-[#F1F5F9] placeholder:text-[#737B8C] transition-colors ${
                          fieldErrors.password
                            ? 'border-[#E5484D]'
                            : 'border-[#E8EAF0] dark:border-[#23283B] focus:border-[#5146E5]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignUpPass((v) => !v)}
                        aria-label={showSignUpPass ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#737B8C] hover:text-[#171923] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]"
                      >
                        {showSignUpPass ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {fieldErrors.password ? (
                      <p className="mt-1 text-xs text-[#E5484D]">{fieldErrors.password}</p>
                    ) : (
                      <p className="mt-1 text-[11px] text-[#737B8C] dark:text-[#94A3B8]">
                        Minimum 8 characters with letters and numbers.
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="signup-confirm"
                      className="block text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] mb-1.5"
                    >
                      Confirm password
                    </label>
                    <div className="relative">
                      <Lock
                        className="w-4 h-4 text-[#737B8C] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="signup-confirm"
                        type={showConfirmPass ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className={`w-full h-11 pl-10 pr-11 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border text-sm text-[#171923] dark:text-[#F1F5F9] placeholder:text-[#737B8C] transition-colors ${
                          fieldErrors.confirmPassword
                            ? 'border-[#E5484D]'
                            : 'border-[#E8EAF0] dark:border-[#23283B] focus:border-[#5146E5]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPass((v) => !v)}
                        aria-label={showConfirmPass ? 'Hide confirm password' : 'Show confirm password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#737B8C] hover:text-[#171923] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]"
                      >
                        {showConfirmPass ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {fieldErrors.confirmPassword && (
                      <p className="mt-1 text-xs text-[#E5484D]">{fieldErrors.confirmPassword}</p>
                    )}
                  </div>

                  <div>
                    <label className="inline-flex items-start gap-2.5 text-xs text-[#737B8C] dark:text-[#94A3B8] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        className="w-4 h-4 mt-0.5 rounded border-[#E8EAF0] dark:border-[#23283B] accent-[#5146E5]"
                      />
                      <span>
                        I agree to the{' '}
                        <button
                          type="button"
                          onClick={() => setTermsOpen(true)}
                          className="font-semibold text-[#5146E5] dark:text-[#A5B4FC] hover:underline"
                        >
                          Terms and Conditions
                        </button>{' '}
                        and fair time-credit exchange policy.
                      </span>
                    </label>
                    {fieldErrors.terms && (
                      <p className="mt-1 text-xs text-[#E5484D]">{fieldErrors.terms}</p>
                    )}
                  </div>

                  {formError && (
                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#E5484D]/8 border border-[#E5484D]/25 text-xs text-[#E5484D] leading-relaxed">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || googleLoading}
                    className="w-full h-11 rounded-xl bg-[#5146E5] hover:bg-[#4338CA] disabled:opacity-60 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Creating account...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Account</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E8EAF0] dark:bg-[#23283B]" />
              <span className="text-[11px] font-medium text-[#737B8C] dark:text-[#94A3B8]">
                or continue with
              </span>
              <div className="h-px flex-1 bg-[#E8EAF0] dark:bg-[#23283B]" />
            </div>

            {/* Google + Continue as Demo Member */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={submitting || googleLoading}
                className="w-full h-10 rounded-xl border border-[#E8EAF0] dark:border-[#23283B] bg-[#FFFFFF] dark:bg-[#191D2D] hover:bg-[#F8F9FC] dark:hover:bg-[#1E2336] text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] transition-colors inline-flex items-center justify-center gap-2.5"
              >
                {googleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                )}
                <span>Continue with Google</span>
              </button>

              <button
                type="button"
                onClick={() => continueAsDemoMember('overview')}
                className="w-full h-10 rounded-xl border border-[#5146E5]/25 dark:border-[#635BFF]/35 bg-[#5146E5]/[0.04] dark:bg-[#635BFF]/[0.08] hover:bg-[#5146E5]/[0.09] text-xs font-semibold text-[#5146E5] dark:text-[#A5B4FC] transition-colors inline-flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Continue as Demo Member</span>
              </button>
            </div>

            {/* Footer Switch Link */}
            <p className="mt-6 text-center text-xs text-[#737B8C] dark:text-[#94A3B8]">
              {mode === 'signin' ? (
                <>
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('signup')}
                    className="font-semibold text-[#5146E5] dark:text-[#A5B4FC] hover:underline"
                  >
                    Create Account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('signin')}
                    className="font-semibold text-[#5146E5] dark:text-[#A5B4FC] hover:underline"
                  >
                    Sign In
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset your password"
        subtitle="Enter your registered email address and we will send a password reset link."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handlePasswordResetSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="reset-email"
              className="block text-xs font-semibold text-[#171923] dark:text-[#F1F5F9] mb-1.5"
            >
              Email address
            </label>
            <input
              id="reset-email"
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="you@university.edu"
              className="w-full h-11 px-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] text-sm text-[#171923] dark:text-[#F1F5F9]"
            />
          </div>

          {resetStatus && (
            <p
              className={`text-xs rounded-lg px-3 py-2 border ${
                resetStatus.ok
                  ? 'bg-[#16A36A]/10 border-[#16A36A]/25 text-[#16A36A] dark:text-[#4ADE80]'
                  : 'bg-[#E5484D]/10 border-[#E5484D]/25 text-[#E5484D]'
              }`}
            >
              {resetStatus.msg}
            </p>
          )}

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#E8EAF0] dark:border-[#23283B] text-sm font-medium"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={resetLoading}
              className="px-4 py-2 rounded-lg bg-[#5146E5] hover:bg-[#4338CA] text-white text-sm font-semibold inline-flex items-center gap-1.5"
            >
              {resetLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Send Reset Link</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Terms & Conditions Modal */}
      <Modal
        isOpen={termsOpen}
        onClose={() => setTermsOpen(false)}
        title="SkillSwap Terms & Time-Credit Policy"
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-3 text-sm text-[#737B8C] dark:text-[#94A3B8] leading-relaxed">
          <p>
            <strong className="text-[#171923] dark:text-[#F1F5F9]">1. Time-Credit Parity:</strong>{' '}
            Credits represent peer mentorship time and carry no monetary cash value.
          </p>
          <p>
            <strong className="text-[#171923] dark:text-[#F1F5F9]">
              2. 2-Hour Cancellation Rule:
            </strong>{' '}
            Bookings cancelled at least 2 hours before session start receive a 100% automatic credit
            refund. Cancellations within 2 hours forfeit booked credits.
          </p>
          <p>
            <strong className="text-[#171923] dark:text-[#F1F5F9]">
              3. Respectful Peer Conduct:
            </strong>{' '}
            Members commit to punctual attendance, constructive feedback, and honest session
            completion reporting.
          </p>
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setAcceptedTerms(true);
                setTermsOpen(false);
              }}
              className="px-4 py-2 rounded-lg bg-[#5146E5] text-white text-sm font-semibold"
            >
              Accept & Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
