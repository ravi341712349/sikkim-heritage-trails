import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown, LogOut, Shield, UserRound, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { label: 'Home',         path: '/' },
  { label: 'Monasteries',  path: '/monasteries' },
  { label: 'Festivals',    path: '/festivals' },
  { label: 'Trip Planner', path: '/trip-planner' },
  { label: 'Gallery',      path: '/gallery' },
  { label: 'About',        path: '/about' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  const closeMenus = () => {
    setMenuOpen(false);
    setUserMenu(false);
  };

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'py-3 bg-[rgba(10,10,12,0.9)] border-b border-white/8 shadow-[0_8px_40px_rgba(0,0,0,0.18)]'
          : 'py-4 bg-[rgba(10,10,12,0.55)]'
      }`}>
        <div className="page-width flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group" onClick={closeMenus}>
            <div className="w-8 h-8 rounded-full border border-white/12 bg-white/6 flex items-center justify-center text-[var(--gold)] font-cinzel text-sm">
              M
            </div>
            <div className="leading-none">
              <div className="font-cinzel text-white text-[0.72rem] tracking-[0.24em]">MONASTERIES</div>
              <div className="font-cinzel text-white/50 text-[0.5rem] tracking-[0.34em] mt-1">OF SIKKIM</div>
            </div>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map(({ label, path }) => (
              <Link key={path} to={path} className={`nav-link ${location.pathname === path ? 'active' : ''}`} onClick={closeMenus}>
                {label}
              </Link>
            ))}
          </div>

          {/* Right: auth */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="relative hidden md:block">
                <button onClick={() => setUserMenu(!userMenu)}
                  className="nav-account-trigger">
                  {user.photoURL
                    ? <img src={user.photoURL} className="nav-account-avatar" alt=""/>
                    : <div className="nav-account-avatar nav-account-avatar-fallback">{user.email?.[0]?.toUpperCase()}</div>
                  }
                  <div className="nav-account-copy">
                    <span className="nav-account-label">Account</span>
                    <span className="nav-account-email">{user.email}</span>
                  </div>
                  <ChevronDown size={11} className={`transition-transform ${userMenu ? 'rotate-180' : ''}`}/>
                </button>
                {userMenu && (
                  <div className="nav-account-menu">
                    <div className="nav-account-menu-top">
                      <div className="nav-account-menu-mark">
                        <Sparkles size={14} />
                      </div>
                      <div>
                        <p className="nav-account-menu-title">Signed in</p>
                        <p className="nav-account-menu-email">{user.email}</p>
                      </div>
                    </div>
                    <Link to="/profile" onClick={closeMenus}
                      className="nav-account-link">
                      <UserRound size={13} />
                      <span>My Profile</span>
                    </Link>
                    {isAdmin && (
                      <Link to="/monastery-admin-2026" onClick={closeMenus}
                        className="nav-account-link nav-account-link-admin">
                        <Shield size={13} />
                        <span>Admin Panel</span>
                      </Link>
                    )}
                    <button onClick={async () => { closeMenus(); await logout(); navigate('/'); }}
                      className="nav-account-link nav-account-link-signout">
                      <LogOut size={13} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="hidden md:inline-block font-cinzel text-[0.62rem] tracking-[0.22em] bg-white/10 text-white px-5 py-2.5 rounded-full hover:bg-white/16 transition-colors border border-white/8" onClick={closeMenus}>
                SIGN IN
              </Link>
            )}

            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-white ml-1">
              {menuOpen ? <X size={20}/> : <Menu size={20}/>}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-[rgba(12,12,14,0.98)] flex flex-col px-8 pt-24 pb-12">
          <div className="flex items-center justify-between mb-6">
            <span className="font-cinzel text-white/45 text-[0.55rem] tracking-[0.35em]">NAVIGATION</span>
            <span className="font-cinzel text-white text-[0.55rem] tracking-[0.35em]">HIMALAYAN EDITION</span>
          </div>
          {NAV_LINKS.map(({ label, path }) => (
            <Link key={path} to={path} onClick={closeMenus}
              className="font-cinzel text-xl tracking-[0.18em] py-4 border-b border-white/8 text-white/72 hover:text-white transition-colors">
              {label}
            </Link>
          ))}
          {!user && (
            <Link to="/login" className="mt-8 text-center font-cinzel text-sm tracking-widest bg-white/10 text-white py-3 rounded-full border border-white/10" onClick={closeMenus}>
              SIGN IN
            </Link>
          )}
        </div>
      )}
    </>
  );
}
