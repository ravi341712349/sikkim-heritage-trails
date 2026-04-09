import { useState, useEffect } from 'react';
import { useNavigate, Routes, Route, Link, useLocation } from 'react-router-dom';
import { MessageSquare, Image, LayoutDashboard, LogOut, Star, Eye, TrendingUp, Check, X, Trash2, Users, Shield, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getStats, getAllFeedback, deleteFeedback, getPendingGallery, approvePhoto, deletePhoto, getMonasteries, deleteMonastery, getUsers } from '../services/api';
import toast from 'react-hot-toast';
import { FadeUp } from '../hooks/useFadeIn';

function AdminSectionHeader({ eyebrow, title, subtitle, action = null }) {
  return (
    <div className="admin-page-head">
      <div>
        <p className="admin-eyebrow">{eyebrow}</p>
        <h2 className="admin-page-title">{title}</h2>
        {subtitle && <p className="admin-page-copy">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function StatCard({ icon, label, value, sub, tone = 'var(--gold)' }) {
  const IconComponent = icon;
  return (
    <div className="admin-stat-card">
      <div className="admin-stat-icon" style={{ '--admin-stat-tone': tone }}>
        <IconComponent size={18} />
      </div>
      <div>
        <div className="admin-stat-value">{value}</div>
        <div className="admin-stat-label">{label}</div>
        {sub && <div className="admin-stat-sub">{sub}</div>}
      </div>
    </div>
  );
}

function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getStats().then((r) => setStats(r.data)).catch(() => {});
  }, []);

  if (!stats) return <div className="admin-loading">Loading dashboard…</div>;

  const sentimentTotal = (stats.sentiment?.positive || 0) + (stats.sentiment?.neutral || 0) + (stats.sentiment?.negative || 0);

  return (
    <FadeUp className="admin-content-wrap">
      <AdminSectionHeader
        eyebrow="Overview"
        title="Administrative overview"
        subtitle="A calmer control room for content, moderation, and user activity across the monastery platform."
      />

      <div className="admin-stat-grid">
        <StatCard icon={LayoutDashboard} label="Monasteries" value={stats.total_monasteries} tone="#c88f2a" />
        <StatCard icon={MessageSquare} label="Reviews" value={stats.total_feedback} tone="#4c88b8" />
        <StatCard icon={Image} label="Approved Photos" value={stats.total_gallery} tone="#4f9c71" />
        <StatCard icon={Users} label="Users" value={stats.total_users || 0} tone="#b66f47" />
      </div>

      <div className="admin-feature-grid">
        <div className="admin-surface admin-hero-panel">
          <div className="admin-surface-header">
            <div>
              <p className="admin-eyebrow">Performance</p>
              <h3 className="admin-surface-title">Platform pulse</h3>
            </div>
            <Sparkles size={16} className="text-[var(--gold)]" />
          </div>
          <div className="admin-highlight-row">
            <div>
              <div className="admin-highlight-value">{stats.avg_rating?.toFixed(1) || '—'}</div>
              <div className="admin-highlight-label">Average rating</div>
            </div>
            <div>
              <div className="admin-highlight-value">{stats.top_viewed?.[0]?.view_count?.toLocaleString() || 0}</div>
              <div className="admin-highlight-label">Top-viewed monastery</div>
            </div>
          </div>
          <div className="admin-trend-shell">
            <div className="admin-surface-title-row">
              <span className="admin-inline-title">Visitor Trend</span>
              <span className="admin-inline-meta">Last 30 days</span>
            </div>
            <div className="admin-trend-chart">
              {stats.visitor_trend?.map((d, i) => (
                <div key={i} className="admin-trend-bar-wrap group">
                  <div
                    className="admin-trend-bar"
                    style={{ height: `${Math.max(8, (d.visits / 20) * 100)}%` }}
                  />
                  <div className="admin-trend-tip">{d.date.substring(5)} · {d.visits}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="admin-stack">
          <div className="admin-surface">
            <div className="admin-surface-header">
              <div>
                <p className="admin-eyebrow">Discovery</p>
                <h3 className="admin-surface-title">Most viewed</h3>
              </div>
              <Eye size={15} className="text-white/60" />
            </div>
            <div className="admin-list">
              {stats.top_viewed?.map((m, i) => (
                <div key={m.id} className="admin-list-row">
                  <span className="admin-rank">{String(i + 1).padStart(2, '0')}</span>
                  <div className="admin-list-main">
                    <div className="admin-list-title">{m.name}</div>
                    <div className="admin-list-meta">{m.view_count?.toLocaleString()} views</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-surface">
            <div className="admin-surface-header">
              <div>
                <p className="admin-eyebrow">Review Mood</p>
                <h3 className="admin-surface-title">Sentiment distribution</h3>
              </div>
              <MessageSquare size={15} className="text-white/60" />
            </div>
            <div className="admin-sentiment-list">
              {[['Positive', '#5ea56f', stats.sentiment?.positive], ['Neutral', '#c69441', stats.sentiment?.neutral], ['Negative', '#b65454', stats.sentiment?.negative]].map(([label, color, count]) => {
                const pct = sentimentTotal ? Math.round((count || 0) / sentimentTotal * 100) : 0;
                return (
                  <div key={label}>
                    <div className="admin-sentiment-row">
                      <span>{label}</span>
                      <span>{count || 0} ({pct}%)</span>
                    </div>
                    <div className="admin-sentiment-track">
                      <div className="admin-sentiment-fill" style={{ width: `${pct}%`, backgroundColor: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </FadeUp>
  );
}

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUsers()
      .then((r) => setUsers(r.data))
      .catch((e) => toast.error(e?.response?.data?.detail || 'Failed to load users'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="admin-loading">Loading users…</div>;

  return (
    <FadeUp className="admin-content-wrap">
      <AdminSectionHeader
        eyebrow="Users"
        title="Synced Firebase users"
        subtitle="Profiles appear here after a successful sign-in and backend sync."
      />
      <div className="admin-surface admin-table-shell">
        <table className="admin-table">
          <thead>
            <tr>{['User', 'Email', 'Provider', 'Admin', 'Created', 'Last Login'].map((h) => (
              <th key={h}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.uid}>
                <td>{user.display_name || 'Unnamed user'}</td>
                <td>{user.email}</td>
                <td className="uppercase">{user.provider || 'unknown'}</td>
                <td>{user.is_admin ? 'Yes' : 'No'}</td>
                <td>{user.created_at ? new Date(user.created_at).toLocaleString() : '—'}</td>
                <td>{user.last_login_at ? new Date(user.last_login_at).toLocaleString() : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <p className="admin-empty">No Firebase-backed users synced yet</p>}
      </div>
    </FadeUp>
  );
}

function AdminMonasteries() {
  const [monasteries, setMonasteries] = useState([]);

  useEffect(() => {
    getMonasteries().then((r) => setMonasteries(r.data)).catch(() => {});
  }, []);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteMonastery(id);
      setMonasteries((p) => p.filter((m) => m.id !== id));
      toast.success('Deleted');
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <FadeUp className="admin-content-wrap">
      <AdminSectionHeader
        eyebrow="Catalogue"
        title={`Monasteries (${monasteries.length})`}
        subtitle="Manage the monuments, records, and visitor-facing detail pages."
      />
      <div className="admin-surface admin-table-shell">
        <table className="admin-table">
          <thead>
            <tr>{['Name', 'District', 'Est.', 'Rating', 'Views', 'Actions'].map((h) => (
              <th key={h}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {monasteries.map((m) => (
              <tr key={m.id}>
                <td>
                  <div className="admin-cell-media">
                    <img src={m.images?.[0]} className="admin-thumb" alt="" />
                    <span>{m.name}</span>
                  </div>
                </td>
                <td>{m.district}</td>
                <td>{m.established}</td>
                <td className="text-[var(--gold)]">{m.avg_rating?.toFixed(1) || '—'}</td>
                <td>{m.view_count?.toLocaleString()}</td>
                <td>
                  <div className="admin-action-row">
                    <Link to={`/monasteries/${m.slug}`} className="admin-icon-btn">
                      <Eye size={14} />
                    </Link>
                    <button onClick={() => handleDelete(m.id, m.name)} className="admin-icon-btn admin-icon-btn-danger">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </FadeUp>
  );
}

function AdminFeedback() {
  const [feedback, setFeedback] = useState([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    getAllFeedback().then((r) => setFeedback(r.data)).catch(() => {});
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteFeedback(id);
      setFeedback((p) => p.filter((f) => f.id !== id));
      toast.success('Deleted');
    } catch {
      toast.error('Failed');
    }
  };

  const filtered = filter ? feedback.filter((f) => f.sentiment === filter || f.monastery_name?.toLowerCase().includes(filter)) : feedback;

  return (
    <FadeUp className="admin-content-wrap">
      <AdminSectionHeader
        eyebrow="Reviews"
        title={`Visitor feedback (${feedback.length})`}
        subtitle="Moderate tone, quality, and visitor commentary across the monastery experience."
        action={(
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="admin-filter">
            <option value="">All</option>
            <option value="positive">Positive</option>
            <option value="neutral">Neutral</option>
            <option value="negative">Negative</option>
          </select>
        )}
      />
      <div className="admin-card-list">
        {filtered.map((f) => (
          <div key={f.id} className="admin-surface admin-feedback-card">
            <div className="admin-feedback-top">
              <div>
                <div className="admin-feedback-title">{f.visitor_name}</div>
                <div className="admin-feedback-meta">{f.monastery_name}</div>
              </div>
              <button onClick={() => handleDelete(f.id)} className="admin-icon-btn admin-icon-btn-danger">
                <Trash2 size={14} />
              </button>
            </div>
            <div className="admin-feedback-row">
              <span className="admin-stars">{'★'.repeat(f.rating)}</span>
              <span className={`admin-pill ${f.sentiment === 'positive' ? 'admin-pill-positive' : f.sentiment === 'negative' ? 'admin-pill-negative' : 'admin-pill-neutral'}`}>
                {f.sentiment}
              </span>
            </div>
            <p className="admin-feedback-copy">{f.comment}</p>
            <p className="admin-feedback-date">{new Date(f.submitted_at).toLocaleDateString()}</p>
          </div>
        ))}
        {filtered.length === 0 && <p className="admin-empty">No reviews found</p>}
      </div>
    </FadeUp>
  );
}

function AdminGallery() {
  const [pending, setPending] = useState([]);

  useEffect(() => {
    getPendingGallery().then((r) => setPending(r.data)).catch(() => {});
  }, []);

  const approve = async (id) => {
    try {
      await approvePhoto(id);
      setPending((p) => p.filter((x) => x.id !== id));
      toast.success('Approved');
    } catch {
      toast.error('Failed');
    }
  };

  const reject = async (id) => {
    try {
      await deletePhoto(id);
      setPending((p) => p.filter((x) => x.id !== id));
      toast.success('Rejected');
    } catch {
      toast.error('Failed');
    }
  };

  return (
    <FadeUp className="admin-content-wrap">
      <AdminSectionHeader
        eyebrow="Gallery"
        title={`Pending photos (${pending.length})`}
        subtitle="Approve uploads that deserve a place in the visual archive."
      />
      {pending.length === 0 ? (
        <div className="admin-surface admin-empty">No pending photos to review</div>
      ) : (
        <div className="admin-gallery-grid">
          {pending.map((p) => (
            <div key={p.id} className="admin-surface admin-gallery-card">
              <img src={p.image_url} alt={p.caption} className="admin-gallery-image" />
              <div className="admin-gallery-body">
                <p className="admin-gallery-title">{p.monastery_name}</p>
                <p className="admin-gallery-copy">{p.caption || '—'}</p>
                <p className="admin-gallery-meta">by {p.uploader_name}</p>
                <div className="admin-gallery-actions">
                  <button onClick={() => approve(p.id)} className="admin-action-btn admin-action-btn-approve">
                    <Check size={13} /> Approve
                  </button>
                  <button onClick={() => reject(p.id)} className="admin-action-btn admin-action-btn-reject">
                    <X size={13} /> Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </FadeUp>
  );
}

export function AdminLoginPage() {
  const [email, setEmail] = useState('admin@sikkim.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginWithEmail, logout, isAdmin, isFirebaseConfigured } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAdmin) navigate('/monastery-admin-2026/dashboard');
  }, [isAdmin, navigate]);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await loginWithEmail(email, password);
      if (email !== 'admin@sikkim.com') {
        await logout();
        toast.error('Admin access required');
        return;
      }
      toast.success('Welcome, Admin');
      navigate('/monastery-admin-2026/dashboard');
    } catch (e) {
      toast.error(e.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-auth-shell">
      <div className="admin-auth-showcase">
        <div className="admin-auth-showcase-inner">
          <p className="admin-eyebrow">Private Access</p>
          <h1 className="admin-auth-title">A quieter control room for the monastery archive.</h1>
          <p className="admin-auth-copy">
            Review user activity, moderate uploads, curate monastery data, and keep the platform polished from one more refined administrative space.
          </p>
          <div className="admin-auth-feature">
            <Shield size={16} />
            <span>Firebase-authenticated admin access</span>
          </div>
        </div>
      </div>

      <div className="admin-auth-panel-wrap">
        <div className="admin-auth-panel">
          <div className="admin-auth-badge">
            <Shield size={15} />
            <span>Admin Panel</span>
          </div>
          <h2 className="admin-auth-panel-title">Sign in</h2>
          <p className="admin-auth-panel-copy">
            {isFirebaseConfigured
              ? 'Use the Firebase admin account configured for this project.'
              : 'Demo mode is active for local development.'}
          </p>

          <div className="admin-auth-form">
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="Admin email"
              className="admin-auth-input"
            />
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Password"
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              className="admin-auth-input"
            />
            <button onClick={handleLogin} disabled={loading} className="admin-auth-button">
              <span>{loading ? 'Signing in…' : 'Enter Admin Panel'}</span>
              {!loading && <ArrowRight size={15} />}
            </button>
          </div>

          <p className="admin-auth-note">
            Current admin email: <span>admin@sikkim.com</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export function AdminPanel() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!user || !isAdmin) navigate('/monastery-admin-2026');
  }, [isAdmin, navigate, user]);

  const nav = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/monastery-admin-2026/dashboard' },
    { icon: Shield, label: 'Monasteries', path: '/monastery-admin-2026/monasteries' },
    { icon: MessageSquare, label: 'Feedback', path: '/monastery-admin-2026/feedback' },
    { icon: Image, label: 'Gallery', path: '/monastery-admin-2026/gallery' },
    { icon: Users, label: 'Users', path: '/monastery-admin-2026/users' },
  ];

  if (!user || !isAdmin) return null;

  const activeItem = nav.find((item) => location.pathname === item.path) || nav[0];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <p className="admin-eyebrow">Monasteries Of Sikkim</p>
          <h1>Admin Atelier</h1>
          <p className="admin-sidebar-copy">A richer editorial cockpit for stewardship, moderation, and cultural detail.</p>
        </div>

        <nav className="admin-sidebar-nav">
          {nav.map(({ icon, label, path }) => {
            const IconComponent = icon;
            const active = location.pathname === path;
            return (
              <Link key={path} to={path} className={`admin-nav-link ${active ? 'is-active' : ''}`}>
                <IconComponent size={16} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-chip">
            <div className="admin-user-mark">{user.email?.[0]?.toUpperCase() || 'A'}</div>
            <div>
              <div className="admin-user-label">Signed in as</div>
              <div className="admin-user-email">{user?.email}</div>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="admin-logout-btn"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <FadeUp className="admin-main-topbar">
          <div>
            <p className="admin-eyebrow">Active Section</p>
            <h2 className="admin-topbar-title">{activeItem.label}</h2>
          </div>
          <div className="admin-topbar-chip">
            <Shield size={14} />
            <span>Protected Firebase Session</span>
          </div>
        </FadeUp>

        <Routes>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="monasteries" element={<AdminMonasteries />} />
          <Route path="feedback" element={<AdminFeedback />} />
          <Route path="gallery" element={<AdminGallery />} />
          <Route path="users" element={<AdminUsers />} />
        </Routes>
      </main>
    </div>
  );
}
