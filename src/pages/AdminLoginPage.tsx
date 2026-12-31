import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, Loader2, ArrowLeft, ShieldAlert } from 'lucide-react';
import { supabase } from '../lib/supabase';

const ADMIN_UID = import.meta.env.VITE_ADMIN_UID;

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const checkExistingSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!isMounted) return;

      if (session?.user && ADMIN_UID && session.user.id === ADMIN_UID) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        setIsCheckingSession(false);
      }
    };

    checkExistingSession();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!ADMIN_UID) {
      setError(
        'Admin configuration is missing (VITE_ADMIN_UID). Please check your .env.local file.'
      );
      return;
    }

    setIsLoading(true);

    try {
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError) {
        setError('Invalid email or password. Please try again.');
        setIsLoading(false);
        return;
      }

      if (!data.user || data.user.id !== ADMIN_UID) {
        await supabase.auth.signOut();
        setError('Unauthorized: This account does not have admin access.');
        setIsLoading(false);
        return;
      }

      navigate('/admin/dashboard', { replace: true });
    } catch {
      setError('Something went wrong while signing in. Please try again.');
      setIsLoading(false);
    }
  };

  if (isCheckingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#EAF2FF]/40">
        <Loader2 className="h-8 w-8 animate-spin text-[#1746A2]" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-br from-[#152747] via-[#1746A2] to-[#1e56c2] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#EAF2FF]/90 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Public Website
        </Link>

        <div className="rounded-3xl bg-white p-8 shadow-2xl sm:p-10">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#1746A2]">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#152747]">
              Admin Login
            </h1>
            <p className="mt-1.5 text-sm text-[#152747]/70">
              Milky Moon Recruitment Consultancy
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-semibold text-[#152747]"
              >
                Admin Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#152747]/40" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 py-3 pl-10 pr-4 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1746A2]/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-[#152747]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#152747]/40" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 py-3 pl-10 pr-11 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1746A2]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#152747]/50 hover:text-[#152747]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1746A2] px-6 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:bg-[#123884] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In to Dashboard'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
