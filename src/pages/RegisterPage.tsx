import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'business' ? 'business' : 'tourist';

  const { setSession } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<'tourist' | 'business'>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'hi'>('en');

  // Business-specific fields
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState<'hotel' | 'cab_agency'>('hotel');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          name,
          email,
          password,
          city,
          preferredLanguage,
          businessName: role === 'business' ? businessName : undefined,
          businessType: role === 'business' ? businessType : undefined,
          phone: role === 'business' ? phone : undefined,
          address: role === 'business' ? address : undefined,
          description: role === 'business' ? description : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed.');

      setSession(data.token, data.user);
      navigate(role === 'business' ? '/business' : '/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[600px] mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="space-y-2 text-center">
        <p className="text-xs font-medium uppercase tracking-wider text-[#B85328]">
          Create Account
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#11223A]">Join TourTales</h1>
        <p className="text-sm text-[#3A4D66]">
          Register as an individual traveler or as a hotel / cab agency partner.
        </p>
      </div>

      {/* Account Role Selector */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F2EDE3] rounded-xl">
        <button
          type="button"
          onClick={() => setRole('tourist')}
          className={`py-2.5 text-xs font-semibold rounded-lg transition-colors ${
            role === 'tourist' ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
          }`}
        >
          Tourist Account
        </button>
        <button
          type="button"
          onClick={() => setRole('business')}
          className={`py-2.5 text-xs font-semibold rounded-lg transition-colors ${
            role === 'business' ? 'bg-white text-[#11223A] shadow-sm' : 'text-[#3A4D66]'
          }`}
        >
          Hotel / Cab Agency
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#DFD8CA] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="regName" className="text-sm font-semibold text-[#11223A]">
              Full Name
            </label>
            <input
              id="regName"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#B85328]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="regEmail" className="text-sm font-semibold text-[#11223A]">
              Email Address
            </label>
            <input
              id="regEmail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#B85328]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="regPassword" className="text-sm font-semibold text-[#11223A]">
              Password (min 6 chars)
            </label>
            <input
              id="regPassword"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#B85328]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="regCity" className="text-sm font-semibold text-[#11223A]">
              City
            </label>
            <input
              id="regCity"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Varanasi or Lucknow"
              className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#B85328]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="regLang" className="text-sm font-semibold text-[#11223A]">
            Preferred Guide Language
          </label>
          <select
            id="regLang"
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'hi')}
            className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#B85328]"
          >
            <option value="en">English</option>
            <option value="hi">Hindi (हिन्दी)</option>
          </select>
        </div>

        {role === 'business' && (
          <div className="pt-4 border-t border-[#E5DFD3] space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#11223A]">
              Business Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="bizName" className="text-sm font-semibold text-[#11223A]">
                  Hotel or Agency Name
                </label>
                <input
                  id="bizName"
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bizType" className="text-sm font-semibold text-[#11223A]">
                  Business Category
                </label>
                <select
                  id="bizType"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value as 'hotel' | 'cab_agency')}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
                >
                  <option value="hotel">Hotel / Guesthouse</option>
                  <option value="cab_agency">Cab / Tour Transport Agency</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="bizPhone" className="text-sm font-semibold text-[#11223A]">
                  Contact Phone
                </label>
                <input
                  id="bizPhone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bizAddress" className="text-sm font-semibold text-[#11223A]">
                  Varanasi Locality / Address
                </label>
                <input
                  id="bizAddress"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bizDesc" className="text-sm font-semibold text-[#11223A]">
                Short Description
              </label>
              <textarea
                id="bizDesc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-[#D4CCC0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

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
          {submitting
            ? 'Creating Account...'
            : role === 'business'
            ? 'Register Business Partner'
            : 'Create Tourist Account'}
        </button>

        <p className="text-center text-xs text-[#5E6D82]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#B85328] hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
