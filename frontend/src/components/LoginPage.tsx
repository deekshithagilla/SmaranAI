import React, { useState } from 'react';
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
} from 'lucide-react';

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  team: string;
}

interface LoginPageProps {
  onLoginSuccess: (user: UserProfile) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('Software Engineer');
  const [team, setTeam] = useState('Product Engineering');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    const derivedName =
      name.trim() ||
      email
        .split('@')[0]
        .replace(/[._]/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase());

    onLoginSuccess({
      name: derivedName,
      email: email.trim(),
      role: mode === 'signup' ? role.trim() || 'Team Member' : 'Team Member',
      team: mode === 'signup' ? team.trim() || 'Engineering' : 'Engineering',
    });
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] grid grid-cols-1 lg:grid-cols-12">
      {/* Left: Clean Light Auth Panel */}
      <div className="lg:col-span-5 bg-white flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14 relative border-r border-slate-200">
        <div className="h-1.5 bg-gradient-to-r from-[#0F1B33] via-blue-600 to-violet-600 absolute inset-x-0 top-0" />

        <div className="w-full max-w-md mx-auto">
          {/* Prominent Brand Lockup */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0F1B33] tracking-tight">OpsMemory AI</h1>
              <p className="text-xs text-slate-500">
                Incident response powered by past experience
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#0F1B33] tracking-tight">
              {mode === 'login' ? 'Welcome back' : 'Create your workspace account'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {mode === 'login'
                ? 'Sign in to investigate live incidents and browse saved solutions.'
                : 'Set up your profile to collaborate with your team and retain incident knowledge.'}
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-6 border border-slate-200/70">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-white text-[#0F1B33] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F1B33]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'signup'
                  ? 'bg-white text-[#0F1B33] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F1B33]'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Role (optional)
                    </label>
                    <input
                      type="text"
                      value={role}
                      onChange={e => setRole(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Team (optional)
                    </label>
                    <input
                      type="text"
                      value={team}
                      onChange={e => setTeam(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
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
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <span>{mode === 'login' ? 'Sign In to Workspace' : 'Create Account & Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Right: Authentic Engineering Team Photograph Showcase */}
      <div className="lg:col-span-7 relative min-h-[380px] lg:min-h-screen bg-[#0F1B33] overflow-hidden flex flex-col justify-between">
        <img
          src="/images/team-collab.jpg"
          alt="Software engineering team collaborating on live production diagnostics"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1B33] via-[#0F1B33]/60 to-[#0F1B33]/30" />

        {/* Top Floating Tag */}
        <div className="relative z-10 p-6 sm:p-10 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-medium text-white">
            <Sparkles className="w-3.5 h-3.5 text-violet-300" />
            Powered by Persistent Hindsight Memory
          </span>
        </div>

        {/* Bottom Value Story */}
        <div className="relative z-10 p-6 sm:p-10 lg:p-12 space-y-6 max-w-2xl">
          <div className="space-y-2.5">
            <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight tracking-tight">
              Stop investigating the same production failure from scratch.
            </h2>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              OpsMemory AI investigates symptoms, recalls what fixed similar outages in the past, warns against failed fixes, and learns from every resolution.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white/12 backdrop-blur-md border border-white/15 rounded-xl p-3.5">
              <div className="flex items-center gap-2 text-teal-300 text-xs font-semibold mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Proven Fixes</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                Matches current issues against verified past resolutions.
              </p>
            </div>

            <div className="bg-white/12 backdrop-blur-md border border-white/15 rounded-xl p-3.5">
              <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold mb-1">
                <ShieldAlert className="w-4 h-4" />
                <span>Avoid Dead Ends</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                Flags solutions that previously failed under similar signals.
              </p>
            </div>

            <div className="bg-white/12 backdrop-blur-md border border-white/15 rounded-xl p-3.5">
              <div className="flex items-center gap-2 text-violet-300 text-xs font-semibold mb-1">
                <Sparkles className="w-4 h-4" />
                <span>Continuous Learning</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                Turns every closed summary into lasting team knowledge.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
