import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { Button } from '@/src/components/common/Button';
import { useToast } from '@/src/components/common/Toast';

const QUICK_PREVIEW_PROFILES = [
  {
    id: 'res-henrik',
    name: 'Dr. Henrik Lindqvist',
    username: 'hlindqvist',
    role: 'Admin',
    scope: 'Full governance, domains, projects & role assignments',
  },
  {
    id: 'res-amara',
    name: 'Dr. Amara Okafor',
    username: 'aokafor',
    role: 'Researchers',
    scope: 'Create research domains, projects & review join requests',
  },
  {
    id: 'res-samuel',
    name: 'Samuel Chen',
    username: 'schen',
    role: 'Members',
    scope: 'Browse projects & submit join requests',
  },
];

export function LoginPage() {
  const { loginUser, setCurrentUserId } = useLabData();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo =
    (location.state as { from?: string } | null)?.from &&
    typeof (location.state as { from?: string }).from === 'string'
      ? (location.state as { from: string }).from
      : '/portal';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const result = await loginUser({ identifier, password });
      if (!result.ok) {
        setErrorMsg(result.error ?? 'Unable to sign in.');
        return;
      }
      showToast({
        variant: 'success',
        title: 'Signed in',
        description: 'Welcome back to the NexCure Research Portal.',
      });
      navigate(redirectTo, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickPreview = (userId: string, label: string, role: string) => {
    setCurrentUserId(userId);
    showToast({
      variant: 'success',
      title: `Signed in as ${label}`,
      description: `Active System Role: ${role}`,
    });
    navigate(redirectTo, { replace: true });
  };

  return (
    <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="max-w-[460px] mx-auto space-y-6">
        <div className="space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#69736D]">
            NexCure Research Portal
          </p>
          <h1 className="text-3xl font-medium tracking-tight text-[#28312D]">
            Sign in to your account
          </h1>
          <p className="text-sm text-[#69736D] leading-relaxed">
            Access projects, research domains, and institutional workspace tools using your username
            or institutional email.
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
                htmlFor="login-identifier"
                className="block text-xs font-medium text-[#28312D] mb-1.5"
              >
                Username or Email
              </label>
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="username or name@nexcure-lab.org"
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] placeholder:text-[#8A928D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-[#28312D] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={submitting}
                className="w-full"
              >
                <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </form>

          <div className="mt-5 pt-5 border-t border-[#E3E7E3] flex items-center justify-between text-xs text-[#69736D]">
            <span>New to NexCure Research Lab?</span>
            <Link to="/register" className="font-medium text-[#24352F] hover:underline">
              Create an account
            </Link>
          </div>
        </div>

        {/* Passwordless Quick Preview Role Entry */}
        <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#28312D]">
            <ShieldCheck className="w-4 h-4 text-[#24352F]" />
            <span>Quick Preview Access</span>
          </div>
          <p className="text-xs text-[#69736D] leading-relaxed">
            Explore role-specific permissions immediately without credentials, or register a new
            account above.
          </p>
          <div className="divide-y divide-[#E3E7E3] border border-[#E3E7E3] rounded-[8px] overflow-hidden">
            {QUICK_PREVIEW_PROFILES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleQuickPreview(item.id, item.name, item.role)}
                className="w-full text-left px-3.5 py-2.5 bg-white hover:bg-[#F6F7F5] transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#28312D] truncate">
                    {item.name}{' '}
                    <span className="font-mono text-[11px] text-[#8A928D]">@{item.username}</span>
                  </p>
                  <p className="text-[11px] text-[#69736D] truncate">{item.scope}</p>
                </div>
                <span className="text-[11px] font-mono text-[#24352F] whitespace-nowrap shrink-0">
                  {item.role} →
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
