import React, { useState, useEffect } from 'react';
import {
  Brain,
  Lock,
  Mail,
  User,
  ArrowRight,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  ShieldAlert,
  Loader2,
} from 'lucide-react';
import { api } from '../api/client';

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  role: string;
  team: string;
}

interface LoginPageProps {
  onLoginSuccess: (user: UserProfile, token: string, rememberMe: boolean) => void;
  initialMode?: 'login' | 'signup';
  onModeChange?: (mode: 'login' | 'signup') => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLoginSuccess,
  initialMode = 'login',
  onModeChange,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('Software Engineer');
  const [team, setTeam] = useState('Product Engineering');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const switchMode = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setError(null);
    if (onModeChange) onModeChange(nextMode);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Please enter your email and password.');
      return;
    }

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const response =
        mode === 'signup'
          ? await api.signup({
              name: name.trim(),
              email: cleanEmail,
              password,
              role: role.trim(),
              team: team.trim(),
            })
          : await api.login({
              email: cleanEmail,
              password,
            });

      onLoginSuccess(response.user, response.token, rememberMe);
    } catch (err: any) {
      setError(
        err?.message ||
          (mode === 'login'
            ? 'Invalid email or password.'
            : 'Unable to create account.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] grid grid-cols-1 lg:grid-cols-12">
      {/* Left: Light Clean Auth Form */}
      <div className="lg:col-span-5 bg-white flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14 relative border-r border-slate-200">
        <div className="h-1.5 bg-gradient-to-r from-blue-600 via-violet-600 to-teal-500 absolute inset-x-0 top-0" />

        <div className="w-full max-w-md mx-auto">
          <div className="flex items-center gap-3.5 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">SmaranAI</h1>
              <p className="text-sm text-slate-500">
                Incident response powered by past experience
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-base text-slate-600 mt-1.5 leading-relaxed">
              {mode === 'login'
                ? 'Sign in with your registered email and password.'
                : 'Register an account to investigate issues and save solutions.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-6 border border-slate-200/80">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
                mode === 'signup'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm space-y-1.5">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
              {mode === 'login' && error.toLowerCase().includes('create an account') && (
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="ml-6 text-xs font-semibold text-blue-700 hover:text-blue-900 underline"
                >
                  Switch to Create Account &rarr;
                </button>
              )}
              {mode === 'signup' && error.toLowerCase().includes('already exists') && (
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="ml-6 text-xs font-semibold text-blue-700 hover:text-blue-900 underline"
                >
                  Switch to Sign In &rarr;
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Role (optional)
                    </label>
                    <input
                      type="text"
                      value={role}
                      onChange={e => setRole(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Team (optional)
                    </label>
                    <input
                      type="text"
                      value={team}
                      onChange={e => setTeam(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={mode === 'signup' ? 6 : 1}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                />
              </div>
              {mode === 'signup' && (
                <p className="text-xs text-slate-500 mt-1">
                  Minimum 6 characters required.
                </p>
              )}
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-600 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Keep me signed in on this browser</span>
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl text-[15px] font-semibold shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign In to Workspace' : 'Create Account & Continue'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Right: Authentic Engineering Collaboration Photograph */}
      <div className="lg:col-span-7 relative min-h-[420px] lg:min-h-screen bg-slate-100 overflow-hidden flex flex-col justify-between">
        <img
          src="/images/team-collab.jpg"
          alt="Software engineering team collaborating on live production diagnostics"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/45 to-slate-900/15" />

        <div className="relative z-10 p-6 sm:p-10">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 text-slate-900 text-sm font-semibold shadow-sm">
            <Sparkles className="w-4 h-4 text-violet-600" />
            Powered by Persistent Hindsight Memory
          </span>
        </div>

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 space-y-6 max-w-2xl">
          <div className="space-y-3">
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight tracking-tight">
              Stop investigating the same production failure from scratch.
            </h2>
            <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
              SmaranAI analyzes symptoms, recalls fixes that worked before, warns against failed attempts, and gets smarter with every resolved incident.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-white">
              <div className="flex items-center gap-2 text-teal-700 text-sm font-bold mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Proven Fixes</span>
              </div>
              <p className="text-sm text-slate-600 leading-snug">
                Matches new issues against verified past solutions.
              </p>
            </div>

            <div className="bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-white">
              <div className="flex items-center gap-2 text-amber-700 text-sm font-bold mb-1">
                <ShieldAlert className="w-4 h-4" />
                <span>Avoid Dead Ends</span>
              </div>
              <p className="text-sm text-slate-600 leading-snug">
                Flags solutions that failed under similar symptoms.
              </p>
            </div>

            <div className="bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-white">
              <div className="flex items-center gap-2 text-violet-700 text-sm font-bold mb-1">
                <Sparkles className="w-4 h-4" />
                <span>Continuous Memory</span>
              </div>
              <p className="text-sm text-slate-600 leading-snug">
                Every resolution strengthens future diagnostics.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
