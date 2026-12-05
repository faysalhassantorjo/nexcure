import React, { useState } from 'react';
import { Check, Circle, Eye, EyeOff, KeyRound, Shield } from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { Button } from '@/src/components/common/Button';
import { useToast } from '@/src/components/common/Toast';

export function PortalChangePasswordPage() {
  const { currentUser, hasStoredPassword, changePassword } = useLabData();
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const hasMinLength = newPassword.length >= 8;
  const hasLetterAndNumber = /[A-Za-z]/.test(newPassword) && /[0-9]/.test(newPassword);
  const differsFromCurrent =
    newPassword.length > 0 && (!currentPassword || newPassword !== currentPassword);
  const matchesConfirm = newPassword.length > 0 && newPassword === confirmNewPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (newPassword !== confirmNewPassword) {
      setErrorMsg('New password confirmation does not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await changePassword({ currentPassword, newPassword });
      if (!result.ok) {
        setErrorMsg(result.error ?? 'Unable to update password.');
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setSuccessMsg(
        `Password updated for @${currentUser.username}. You can now sign in with your username or email and new password.`
      );
      showToast({
        variant: 'success',
        title: 'Password updated',
        description: 'Your account credentials have been updated.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-[#28312D]">Change Password</h1>
          <p className="text-sm text-[#69736D] mt-1">
            Update the password used to sign in with your username or email address.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bg-white border border-[#E3E7E3] rounded-[12px] p-6">
          <div className="flex items-center gap-3 pb-5 border-b border-[#E3E7E3]">
            <div className="w-9 h-9 rounded-[8px] bg-[#E9EEEA] text-[#24352F] flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-medium text-[#28312D]">{currentUser.name}</h2>
              <p className="text-xs text-[#69736D] truncate">
                <span className="font-mono">@{currentUser.username}</span> · {currentUser.email}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="pt-5 space-y-4 max-w-lg" noValidate>
            {!hasStoredPassword && (
              <div className="p-3.5 rounded-[8px] bg-[#F6F7F5] border border-[#E3E7E3] text-xs text-[#69736D] leading-relaxed">
                This showcase account does not have a session password configured yet. Set a new
                password below to enable username/email sign-in for{' '}
                <span className="font-mono text-[#28312D]">@{currentUser.username}</span>.
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-[8px] bg-[#F5EBEB] border border-[#E6CECE] text-xs text-[#7A3333] leading-relaxed"
              >
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="p-3 rounded-[8px] bg-[#E9EEEA] border border-[#CFD6CF] text-xs text-[#24352F] leading-relaxed"
              >
                {successMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="change-current-password"
                className="block text-xs font-medium text-[#28312D] mb-1.5"
              >
                Current Password{' '}
                {!hasStoredPassword && (
                  <span className="text-[#8A928D] font-normal">(optional on initial setup)</span>
                )}
              </label>
              <div className="relative">
                <input
                  id="change-current-password"
                  type={showCurrent ? 'text' : 'password'}
                  autoComplete="current-password"
                  required={hasStoredPassword}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder={
                    hasStoredPassword
                      ? 'Enter your current password'
                      : 'Optional for first-time session password'
                  }
                  className="w-full h-10 pl-3 pr-10 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] placeholder:text-[#8A928D] focus:bg-white focus:border-[#24352F] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((v) => !v)}
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#69736D] hover:text-[#28312D]"
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="change-new-password"
                className="block text-xs font-medium text-[#28312D] mb-1.5"
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id="change-new-password"
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full h-10 pl-3 pr-10 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] placeholder:text-[#8A928D] focus:bg-white focus:border-[#24352F] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#69736D] hover:text-[#28312D]"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="change-confirm-password"
                className="block text-xs font-medium text-[#28312D] mb-1.5"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  id="change-confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className="w-full h-10 pl-3 pr-10 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] placeholder:text-[#8A928D] focus:bg-white focus:border-[#24352F] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={
                    showConfirm ? 'Hide confirm new password' : 'Show confirm new password'
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#69736D] hover:text-[#28312D]"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <Button type="submit" variant="primary" size="md" disabled={submitting}>
                {submitting ? 'Updating Password...' : 'Update Password'}
              </Button>
            </div>
          </form>
        </section>

        <aside className="lg:col-span-4 bg-white border border-[#E3E7E3] rounded-[12px] p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E3E7E3]">
            <Shield className="w-4 h-4 text-[#24352F]" />
            <h2 className="text-sm font-medium text-[#28312D]">Password Requirements</h2>
          </div>

          <div className="space-y-2.5">
            <PasswordCriterion met={hasMinLength} label="At least 8 characters long" />
            <PasswordCriterion
              met={hasLetterAndNumber}
              label="Includes at least one letter and one number"
            />
            <PasswordCriterion
              met={differsFromCurrent}
              label="Different from current password"
            />
            <PasswordCriterion met={matchesConfirm} label="Matches confirmation field" />
          </div>

          <div className="pt-3 border-t border-[#E3E7E3] space-y-1.5 text-xs text-[#69736D] leading-relaxed">
            <p className="font-medium text-[#28312D]">Account Identity</p>
            <p>
              Username: <span className="font-mono text-[#28312D]">@{currentUser.username}</span>
            </p>
            <p>
              Email: <span className="text-[#28312D]">{currentUser.email}</span>
            </p>
            <p>
              System Role: <span className="font-medium text-[#24352F]">{currentUser.systemGroup}</span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function PasswordCriterion({ met, label }: { met: boolean; label: string }) {
  return (
    <div className="flex items-start gap-2 text-xs">
      {met ? (
        <Check className="w-3.5 h-3.5 text-[#24352F] shrink-0 mt-0.5" />
      ) : (
        <Circle className="w-3 h-3 text-[#8A928D] shrink-0 mt-0.5" />
      )}
      <span className={met ? 'text-[#24352F] font-medium' : 'text-[#69736D]'}>{label}</span>
    </div>
  );
}
