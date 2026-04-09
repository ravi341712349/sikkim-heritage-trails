import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, Camera, Map, Award, LogOut, Sparkles, ArrowRight, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAllFeedback } from '../services/api';
import PageLayout from '../components/layout/PageLayout';
import { FadeUp } from '../hooks/useFadeIn';

function readStoredArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getSafeFeedbackRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.feedback)) return payload.feedback;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

const BADGE_RULES = [
  { id: 'heritage_explorer', icon: Award, label: 'Heritage Explorer', desc: 'Written 3+ reviews', tone: '#b86a50', check: (reviews) => reviews.length >= 3 },
  { id: 'photographer', icon: Camera, label: 'Photographer', desc: 'Uploaded 3+ photos', tone: '#5f86b1', check: (_, photos) => photos >= 3 },
  { id: 'trip_master', icon: Map, label: 'Trip Master', desc: 'Used the Trip Planner', tone: '#4e9b72', check: () => readStoredArray('trip_list').length > 0 },
];

function ProfileStat({ value, label, icon, tone }) {
  const Icon = icon;

  return (
    <div className="profile-stat-card">
      <div className="profile-stat-icon" style={{ '--profile-tone': tone }}>
        <Icon size={18} />
      </div>
      <div className="profile-stat-value">{value}</div>
      <div className="profile-stat-label">{label}</div>
    </div>
  );
}

export default function ProfilePage() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    getAllFeedback()
      .then((r) => {
        const feedbackRows = getSafeFeedbackRows(r?.data);
        setMyReviews(feedbackRows.filter((f) => f?.email === user.email));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [navigate, user]);

  const memberSince = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' })
    : 'recently';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const tripStops = readStoredArray('trip_list').length;
  const earnedBadges = BADGE_RULES.filter((b) => b.check(myReviews, 0));

  if (!user) return null;

  return (
    <PageLayout>
      <div className="profile-shell">
        <FadeUp>
          <section className="profile-hero">
          <div className="profile-hero-card">
            <div className="profile-identity">
              {user.photoURL ? (
                <img src={user.photoURL} alt="avatar" className="profile-avatar" />
              ) : (
                <div className="profile-avatar profile-avatar-fallback">
                  {(user.displayName || user.email)?.[0]?.toUpperCase()}
                </div>
              )}

              <div className="profile-identity-copy">
                <div className="profile-chip-row">
                  <span className="profile-chip">
                    <Sparkles size={13} />
                    <span>Member Profile</span>
                  </span>
                  {isAdmin && (
                    <Link to="/monastery-admin-2026" className="profile-chip profile-chip-admin">
                      <Shield size={13} />
                      <span>Admin Access</span>
                    </Link>
                  )}
                </div>
                <h1 className="profile-title">{user.displayName || 'Heritage Explorer'}</h1>
                <p className="profile-email">{user.email}</p>
                <p className="profile-meta">Member since {memberSince}</p>
              </div>
            </div>

            <button onClick={handleLogout} className="profile-logout-btn">
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
          </section>
        </FadeUp>

        <FadeUp delay={60}>
          <section className="profile-section">
          <div className="profile-stat-grid">
            <ProfileStat value={myReviews.length} label="Reviews Written" icon={Star} tone="#d7a244" />
            <ProfileStat value={earnedBadges.length} label="Badges Earned" icon={Award} tone="#b86a50" />
            <ProfileStat value={tripStops} label="Trip Stops Saved" icon={Map} tone="#4e9b72" />
          </div>
          </section>
        </FadeUp>

        <FadeUp delay={100}>
          <section className="profile-section">
          <div className="profile-section-head">
            <div>
              <p className="profile-eyebrow">Recognition</p>
              <h2 className="profile-section-title">Earned badges</h2>
            </div>
          </div>

          <div className="profile-badge-grid">
            {BADGE_RULES.map((badge) => {
              const earned = badge.check(myReviews, 0);
              const Icon = badge.icon;

              return (
                <div key={badge.id} className={`profile-badge-card ${earned ? 'is-earned' : ''}`}>
                  <div className="profile-badge-icon" style={{ '--profile-tone': badge.tone }}>
                    <Icon size={20} />
                  </div>
                  <div className="profile-badge-title">{badge.label}</div>
                  <div className="profile-badge-copy">{badge.desc}</div>
                  <div className={`profile-badge-status ${earned ? 'is-earned' : ''}`}>
                    {earned ? 'Earned' : 'Locked'}
                  </div>
                </div>
              );
            })}
          </div>
          </section>
        </FadeUp>

        <FadeUp delay={140}>
          <section className="profile-section">
          <div className="profile-section-head">
            <div>
              <p className="profile-eyebrow">Journal</p>
              <h2 className="profile-section-title">My reviews ({myReviews.length})</h2>
            </div>
          </div>

          {loading ? (
            <div className="profile-empty-card">Loading your reviews…</div>
          ) : myReviews.length === 0 ? (
            <div className="profile-empty-card">
              <div className="profile-empty-title">No reviews yet</div>
              <p className="profile-empty-copy">
                Start building your monastery journal by exploring a place and sharing what you noticed there.
              </p>
              <Link to="/monasteries" className="profile-empty-action">
                <span>Explore Monasteries</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="profile-review-list">
              {myReviews.map((r) => (
                <div key={r.id} className="profile-review-card">
                  <div className="profile-review-top">
                    <div>
                      <Link to={`/monasteries/${r.monastery_id}`} className="profile-review-link">
                        {r.monastery_name}
                      </Link>
                      <p className="profile-review-date">
                        {new Date(r.submitted_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                    <div className="profile-review-stars">{'★'.repeat(r.rating)}</div>
                  </div>
                  <p className="profile-review-copy">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
          </section>
        </FadeUp>
      </div>
    </PageLayout>
  );
}
