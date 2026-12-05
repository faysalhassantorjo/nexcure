import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, Check, Circle } from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { Button } from '@/src/components/common/Button';
import { useToast } from '@/src/components/common/Toast';

export function RegisterPage() {
  const { registerUser } = useLabData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasMinLength = password.length >= 8;
  const hasLetterAndNumber = /[A-Za-z]/.test(password) && /[0-9]/.test(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password !== confirmPassword) {
      setErrorMsg('Password confirmation does not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerUser({ username, email, password });
      if (!result.ok) {
        setErrorMsg(result.error ?? 'Unable to complete registration.');
        return;
      }
      showToast({
        variant: 'success',
        title: 'Account created',
        description: 'You are now signed in with the Members System Role.',
      });
      navigate('/portal', { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="max-w-[460px] mx-auto space-y-6">
        <div className="space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#69736D]">
            Member Registration
          </p>
          <h1 className="text-3xl font-medium tracking-tight text-[#28312D]">
            Create your research account
          </h1>
          <p className="text-sm text-[#69736D] leading-relaxed">
            Register with a unique username, valid email address, and password. New accounts begin
            with the Members System Role.
          </p>
        </div>

        <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-[8px] bg-[#F5EBEB] border border-[#E6CECE] text-xs text-[#7A3333] leading-relaxed"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="register-username"
                className="block text-xs font-medium text-[#28312D] mb-1.5"
              >
                Username
              </label>
              <input
                id="register-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. e.vance"
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] placeholder:text-[#8A928D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              />
              <p className="text-[11px] text-[#69736D] mt-1">
                3–32 characters using letters, numbers, dots, underscores, or hyphens.
              </p>
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-xs font-medium text-[#28312D] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@institution.org"
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] placeholder:text-[#8A928D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-medium text-[#28312D] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full h-10 pl-3 pr-10 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] placeholder:text-[#8A928D] focus:bg-white focus:border-[#24352F] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#69736D] hover:text-[#28312D]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-xs font-medium text-[#28312D] mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full h-10 pl-3 pr-10 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] placeholder:text-[#8A928D] focus:bg-white focus:border-[#24352F] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#69736D] hover:text-[#28312D]"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="p-3 rounded-[8px] bg-[#F6F7F5] border border-[#E3E7E3] space-y-1.5">
              <RequirementItem met={hasMinLength} label="At least 8 characters" />
              <RequirementItem
                met={hasLetterAndNumber}
                label="Contains at least one letter and one number"
              />
              <RequirementItem met={passwordsMatch} label="Passwords match" />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={submitting}
                className="w-full"
              >
                <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </form>

          <div className="mt-5 pt-5 border-t border-[#E3E7E3] flex items-center justify-between text-xs text-[#69736D]">
            <span>Already have an account?</span>
            <Link to="/login" className="font-medium text-[#24352F] hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function RequirementItem({ met, label }: { met: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      {met ? (
        <Check className="w-3.5 h-3.5 text-[#24352F] shrink-0" />
      ) : (
        <Circle className="w-3 h-3 text-[#8A928D] shrink-0" />
      )}
      <span className={met ? 'text-[#24352F] font-medium' : 'text-[#69736D]'}>{label}</span>
    </div>
  );
}
