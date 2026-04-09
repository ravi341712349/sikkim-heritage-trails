import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PageLayout from '../components/layout/PageLayout';
import toast from 'react-hot-toast';
import { FadeUp } from '../hooks/useFadeIn';

export function AboutPage() {
  return (
    <PageLayout>
      <div className="relative py-32 overflow-hidden premium-page-hero">
        <img
          src="https://commons.wikimedia.org/wiki/Special:FilePath/Pemayangtse%20Monastery%2C%20Pelling%2C%20West%20Sikkim%2014.jpg"
          className="absolute inset-0 w-full h-full object-cover"
          alt=""
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[rgba(7,7,9,0.45)] via-[rgba(7,7,9,0.58)] to-[rgba(7,7,9,0.95)]" />
        <div className="relative z-10 text-center">
          <p className="apple-eyebrow mb-3">About</p>
          <h1 className="apple-title text-white mb-3">Why this project exists</h1>
          <div className="gold-line-wide block mb-4" />
          <p className="apple-copy max-w-3xl mx-auto px-6">
            A more elegant digital window into Sikkim&apos;s monastery heritage, designed to make research, planning, and discovery feel clear and immersive.
          </p>
        </div>
      </div>

      <div className="bg-[var(--ink)] py-20">
        <div className="page-width">
          <div className="grid grid-cols-[1.2fr_0.8fr] gap-8 items-start">
            <FadeUp>
              <div className="premium-shell p-10 font-cormorant text-white/74 text-[1.34rem] leading-[1.9] space-y-7 h-full">
                <p>
                  The monasteries of Sikkim are not simply beautiful places to visit. They are living centres of prayer, ritual, memory, art, and Himalayan identity. Yet many digital experiences flatten them into short descriptions, scattered photos, or travel checklists.
                </p>
                <p>
                  This project was created to present those places with greater dignity. It brings together historical context, authentic imagery, cultural detail, visitor planning, and route building in one experience that feels calmer and more intentional.
                </p>
                <p>
                  The aim is simple: help people understand what they are seeing, travel with more context, and encounter the sacred atmosphere of these monasteries before they ever arrive.
                </p>
              </div>
            </FadeUp>

            <FadeUp>
              <div className="flex flex-col gap-6">
                <div className="premium-shell p-6">
                  <img
                    src="https://commons.wikimedia.org/wiki/Special:FilePath/Tashiding%20Monastery%20in%20West%20Sikkim%2001.jpg"
                    alt="Tashiding Monastery"
                    className="w-full h-64 object-cover rounded-[24px] mb-5"
                  />
                  <p className="apple-eyebrow mb-3">Design Direction</p>
                  <h2 className="premium-section-title mb-4">Made to feel quieter, richer, and more intentional.</h2>
                  <p className="text-white/62 leading-7">
                    The interface now prioritises atmosphere, photography, and reading comfort over clutter, so each page feels closer to a curated heritage guide than a generic travel directory.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="premium-shell p-6">
                    <p className="apple-eyebrow mb-2">Focus</p>
                    <div className="font-cinzel text-4xl text-[var(--gold)] mb-2">Real</div>
                    <p className="text-white/56 leading-7">Authentic monastery imagery and clearer storytelling.</p>
                  </div>
                  <div className="premium-shell p-6">
                    <p className="apple-eyebrow mb-2">Experience</p>
                    <div className="font-cinzel text-4xl text-[var(--gold)] mb-2">Calm</div>
                    <p className="text-white/56 leading-7">Cleaner browsing, smoother planning, and less noise.</p>
                  </div>
                </div>
              </div>
            </FadeUp>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

export function LoginPage() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginWithEmail, registerWithEmail, loginWithGoogle, isFirebaseConfigured } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!email || !password) return toast.error('Fill all fields');
    setLoading(true);
    try {
      if (mode === 'login') await loginWithEmail(email, password);
      else await registerWithEmail(email, password);
      toast.success(mode === 'login' ? 'Welcome back' : 'Account created');
      navigate('/');
    } catch (e) {
      toast.error(e.message || 'Auth failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    try {
      await loginWithGoogle();
      toast.success('Signed in');
      navigate('/');
    } catch (e) {
      toast.error(e.message || 'Google sign-in failed');
    }
  };

  return (
    <div className="login-shell">
      <div className="login-showcase">
        <img
          src="https://commons.wikimedia.org/wiki/Special:FilePath/Rumtek%20Monastery%20alias%20Dharma%20Chakra%20Centre%20near%20Gangtok%20in%20East%20Sikkim%2001.jpg"
          className="login-showcase-image"
          alt=""
        />
        <div className="login-showcase-overlay" />
        <div className="login-showcase-copy">
          <p className="apple-eyebrow mb-4">Member Access</p>
          <h1 className="apple-title text-white mb-5">A better way to plan sacred journeys.</h1>
          <p className="apple-copy max-w-lg">
            Save places, build a route, and keep your monastery research in one refined desktop experience.
          </p>
        </div>
      </div>

      <div className="login-panel-wrap">
        <div className="login-panel">
          <Link to="/" className="premium-text-link inline-flex items-center gap-2 mb-10">
            <ArrowLeft size={14} /> Back to Home
          </Link>

          <p className="apple-eyebrow mb-3">{mode === 'login' ? 'Sign In' : 'Create Account'}</p>
          <h2 className="login-title mb-3">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="login-subtitle mb-8">
            {mode === 'login'
              ? 'Access your saved monastery journey, reviews, and gallery activity.'
              : 'Create an account to save trips and interact with the experience.'}
          </p>

          {!isFirebaseConfigured && (
            <div className="mb-5 rounded-2xl border border-[rgba(207,181,59,0.28)] bg-[rgba(207,181,59,0.08)] px-4 py-3 text-sm text-white/78">
              Demo auth mode is active. You can sign in with `admin@sikkim.com` / `Admin@123`, or create a local account from this page.
            </div>
          )}

          <div className="flex flex-col gap-4 mb-5">
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="Email address"
              className="login-input"
            />
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Password"
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              className="login-input"
            />
            <button onClick={handleSubmit} disabled={loading} className="login-primary-btn">
              {loading ? 'Loading...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </div>

          <div className="login-divider mb-5">or continue with</div>

          <button onClick={handleGoogle} className="login-google-btn">
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-center font-cormorant text-base text-white/54 mt-7">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="text-[var(--gold)] hover:underline">
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
