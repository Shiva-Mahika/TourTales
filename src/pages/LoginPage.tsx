import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { User } from '../types.ts';

export function LoginPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { redirectTo?: string } | null)?.redirectTo;

  const [mode, setMode] = useState<'standard' | 'admin_setup'>('standard');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Admin bootstrap status
  const [adminStatus, setAdminStatus] = useState<{
    adminClaimed: boolean;
    envPasscodeConfigured: boolean;
  } | null>(null);
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [passcode, setPasscode] = useState('');

  useEffect(() => {
    fetch('/api/auth/admin-status')
      .then((r) => r.json())
      .then((d) => setAdminStatus(d))
      .catch(() => {});
  }, []);

  const routeAfterLogin = (user: User) => {
    if (redirectTo) {
      navigate(redirectTo);
      return;
    }
    if (user.role === 'admin') navigate('/admin');
    else if (user.role === 'business') navigate('/business');
    else navigate('/dashboard');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sign-in failed.');
      setSession(data.token, data.user);
      routeAfterLogin(data.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/claim-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: adminName,
          email: adminEmail,
          password: adminPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not claim admin account.');
      setSession(data.token, data.user);
      navigate('/admin');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasscodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/admin-passcode-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminEmail, passcode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid admin passcode.');
      setSession(data.token, data.user);
      navigate('/admin');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[520px] mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="space-y-2 text-center">
        <p className="text-xs font-medium uppercase tracking-wider text-[#B85328]">
          Account Access
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#11223A]">Sign in to TourTales</h1>
        <p className="text-sm text-[#3A4D66]">
          Access your saved itineraries, business guest schedules, or admin tools.
        </p>
      </div>

      {adminStatus && (!adminStatus.adminClaimed || adminStatus.envPasscodeConfigured) && (
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F2EDE3] rounded-lg">
          <button
            type="button"
            onClick={() => {
              setMode('standard');
              setError('');
            }}
            className={`py-2 text-xs font-semibold rounded-md transition-colors ${
              mode === 'standard' ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
            }`}
          >
            Tourist / Business / Admin
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('admin_setup');
              setError('');
            }}
            className={`py-2 text-xs font-semibold rounded-md transition-colors ${
              mode === 'admin_setup' ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
            }`}
          >
            {adminStatus.envPasscodeConfigured ? 'Admin Passcode' : 'First-Run Admin Setup'}
          </button>
        </div>
      )}

      {mode === 'standard' ? (
        <form
          onSubmit={handleLogin}
          className="rounded-2xl border border-[#DFD8CA] bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-1.5">
            <label htmlFor="loginEmail" className="text-sm font-semibold text-[#11223A]">
              Email Address
            </label>
            <input
              id="loginEmail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#B85328]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="loginPassword" className="text-sm font-semibold text-[#11223A]">
              Password
            </label>
            <input
              id="loginPassword"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#B85328]"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 px-3.5 py-2.5 text-xs text-[#7A1E1F]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 text-sm font-semibold rounded-lg bg-[#B85328] text-white hover:bg-[#943F1C] disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>

          <p className="text-center text-xs text-[#5E6D82]">
            New to TourTales?{' '}
            <Link to="/register" className="font-semibold text-[#B85328] hover:underline">
              Create a Tourist or Business account
            </Link>
          </p>
        </form>
      ) : adminStatus?.envPasscodeConfigured ? (
        <form
          onSubmit={handlePasscodeLogin}
          className="rounded-2xl border border-[#DFD8CA] bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[#11223A]">
            <ShieldCheck size={18} className="text-[#B85328]" />
            Server Admin Passcode Access
          </div>
          <div className="space-y-1.5">
            <label htmlFor="adminEmailPass" className="text-sm font-semibold text-[#11223A]">
              Admin Email (optional)
            </label>
            <input
              id="adminEmailPass"
              type="email"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="admin@tourtales.local"
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="adminPasscode" className="text-sm font-semibold text-[#11223A]">
              Admin Passcode
            </label>
            <input
              id="adminPasscode"
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
            />
          </div>
          {error && <p className="text-xs text-[#7A1E1F]">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 text-sm font-semibold rounded-lg bg-[#11223A] text-white"
          >
            {submitting ? 'Verifying...' : 'Sign In as Admin'}
          </button>
        </form>
      ) : (
        <form
          onSubmit={handleClaimAdmin}
          className="rounded-2xl border border-[#DFD8CA] bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#11223A]">
              <ShieldCheck size={18} className="text-[#B85328]" />
              Claim First Platform Admin Account
            </div>
            <p className="text-xs text-[#5E6D82]">
              No administrator has been configured yet. Create the initial admin account below;
              this setup locks automatically once claimed.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="claimName" className="text-sm font-semibold text-[#11223A]">
              Administrator Name
            </label>
            <input
              id="claimName"
              type="text"
              required
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="claimEmail" className="text-sm font-semibold text-[#11223A]">
              Administrator Email
            </label>
            <input
              id="claimEmail"
              type="email"
              required
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="claimPassword" className="text-sm font-semibold text-[#11223A]">
              Password (minimum 8 characters)
            </label>
            <input
              id="claimPassword"
              type="password"
              required
              minLength={8}
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
            />
          </div>
          {error && <p className="text-xs text-[#7A1E1F]">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 text-sm font-semibold rounded-lg bg-[#11223A] text-white"
          >
            {submitting ? 'Setting up Admin...' : 'Claim Admin Account'}
          </button>
        </form>
      )}
    </div>
  );
}
