import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Mountain, Star, Send, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { getMonastery, getMonasteryFeedback, submitFeedback } from '../services/api';
import PageLayout from '../components/layout/PageLayout';
import StarRating from '../components/ui/StarRating';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { enrichMonastery } from '../data/monasteryVisuals';
import { FadeUp } from '../hooks/useFadeIn';

const TABS = ['Overview', 'Architecture', 'Festivals', 'Virtual Tour', 'Reviews'];

function ImageCarousel({ images = [] }) {
  const [idx, setIdx] = useState(0);
  if (!images.length) return null;

  return (
    <div className="relative h-[62vh] min-h-[420px] overflow-hidden bg-black">
      {images.map((src, i) => (
        <img key={i} src={src} alt="" loading="lazy" className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${i === idx ? 'opacity-100' : 'opacity-0'}`} />
      ))}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08),rgba(10,10,12,0.72))]" />
      {images.length > 1 && (
        <>
          <button onClick={() => setIdx((idx - 1 + images.length) % images.length)} className="absolute left-6 top-1/2 -translate-y-1/2 premium-icon-btn">
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => setIdx((idx + 1) % images.length)} className="absolute right-6 top-1/2 -translate-y-1/2 premium-icon-btn">
            <ChevronRight size={18} />
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {images.map((_, i) => (
              <button key={i} onClick={() => setIdx(i)} className={`h-2 rounded-full transition-all ${i === idx ? 'w-8 bg-[var(--gold)]' : 'w-2 bg-white/45'}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ReviewForm({ monasteryId, monasteryName, onSubmit }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ rating: 5, comment: '', visitor_name: user?.displayName || '', email: user?.email || '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!form.comment.trim() || !form.visitor_name) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      await submitFeedback({ ...form, monastery_id: monasteryId, monastery_name: monasteryName });
      toast.success('Review submitted');
      onSubmit();
    } catch {
      toast.error('Failed to submit');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="premium-shell p-7 text-center">
        <p className="premium-section-title mb-4">Sign in to write a review</p>
        <Link to="/login" className="btn-gold">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="premium-shell p-7">
      <h4 className="premium-section-title mb-5">Write a Review</h4>
      <div className="mb-4">
        <label className="apple-eyebrow mb-2 block">Your Rating</label>
        <StarRating rating={form.rating} interactive size="lg" onChange={(r) => setForm((f) => ({ ...f, rating: r }))} />
      </div>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <input value={form.visitor_name} onChange={(e) => setForm((f) => ({ ...f, visitor_name: e.target.value }))} placeholder="Your name" className="premium-input" />
        <input value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="Email" className="premium-input" />
      </div>
      <textarea value={form.comment} onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))} rows={5} placeholder="Share your experience visiting this monastery..." className="premium-input resize-none mb-4" />
      <button onClick={handleSubmit} disabled={loading} className="btn-gold">
        <Send size={12} /> {loading ? 'Submitting...' : 'Submit Review'}
      </button>
    </div>
  );
}

export default function MonasteryDetailPage() {
  const { id } = useParams();
  const [monastery, setMonastery] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [activeTab, setActiveTab] = useState('Overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMonastery(id).then((r) => setMonastery(enrichMonastery(r.data))).finally(() => setLoading(false));
    getMonasteryFeedback(id).then((r) => setReviews(r.data)).catch(() => {});
  }, [id]);

  if (loading) {
    return (
      <PageLayout>
        <div className="skeleton h-[55vh]" />
      </PageLayout>
    );
  }

  if (!monastery) {
    return (
      <PageLayout>
        <div className="text-center py-32 font-cinzel text-[var(--gold)] text-2xl">Monastery not found</div>
      </PageLayout>
    );
  }

  const addToTrip = () => {
    const list = JSON.parse(localStorage.getItem('trip_list') || '[]');
    if (!list.find((x) => x.id === monastery.id)) {
      localStorage.setItem('trip_list', JSON.stringify([...list, monastery]));
      toast.success(`${monastery.name} added to Trip Planner`);
    } else {
      toast('Already in your trip planner');
    }
  };

  return (
    <PageLayout>
      <ImageCarousel images={monastery.images} />

      <FadeUp className="bg-[#0e0e10] border-b border-white/8 px-6 py-3">
        <div className="page-width flex items-center gap-2 text-xs text-white/48">
          <Link to="/" className="hover:text-white">Home</Link>
          <span>/</span>
          <Link to="/monasteries" className="hover:text-white">Monasteries</Link>
          <span>/</span>
          <span className="text-[var(--gold)]">{monastery.name}</span>
        </div>
      </FadeUp>

      <div className="page-width py-12">
        <div className="grid grid-cols-[1.15fr_0.55fr] gap-8 items-start">
          <FadeUp>
            <div>
            <span className="premium-mini-tag mb-4 inline-flex">{monastery.district}</span>
            <h1 className="apple-title mb-3">{monastery.name}</h1>
            <div className="flex items-center gap-5 text-sm text-white/58 mb-8">
              <span className="flex items-center gap-2"><StarRating rating={monastery.avg_rating} /> {monastery.avg_rating?.toFixed(1)}</span>
              <span>{monastery.review_count} reviews</span>
              <span>Est. {monastery.established}</span>
            </div>

            <div className="flex gap-2 mb-8">
              {TABS.map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`premium-pill ${activeTab === tab ? 'premium-pill-active' : ''}`}>
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === 'Overview' && (
              <div className="space-y-6">
                <div className="premium-shell p-8">
                  <div className="font-cormorant text-[1.36rem] leading-[1.8] text-white/74">
                    {monastery.history?.split('\n\n').map((p, i) => <p key={i} className="mb-5 last:mb-0">{p}</p>)}
                  </div>
                </div>
                <div className="premium-shell p-8">
                  <p className="apple-eyebrow mb-3">Cultural Significance</p>
                  <div className="font-cormorant text-[1.18rem] leading-[1.8] text-white/68">
                    {monastery.cultural_significance?.split('\n\n').map((p, i) => <p key={i} className="mb-4 last:mb-0">{p}</p>)}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Architecture' && (
              <div className="premium-shell p-8 font-cormorant text-[1.28rem] leading-[1.8] text-white/72">
                {monastery.architecture?.split('\n\n').map((p, i) => <p key={i} className="mb-5 last:mb-0">{p}</p>)}
              </div>
            )}

            {activeTab === 'Festivals' && (
              <div className="grid gap-4">
                {monastery.festivals?.map((f, i) => (
                  <div key={i} className="premium-list-card">
                    <div className="premium-list-accent bg-[var(--gold)]" />
                    <div>
                      <div className="premium-card-title mb-2">{f.name}</div>
                      <div className="flex gap-4 text-sm text-white/56 mb-3">
                        <span>{f.month}</span>
                        <span>{f.duration}</span>
                      </div>
                      <p className="text-white/68 leading-7">{f.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'Virtual Tour' && (
              <div className="premium-shell p-8">
                {monastery.panorama_url ? (
                  <div className="relative aspect-video bg-black overflow-hidden rounded-[24px]">
                    <iframe src={`https://pannellum.org/api/viewer/?panorama=${encodeURIComponent(monastery.panorama_url)}&autoLoad=true&autoRotate=-2`} className="w-full h-full border-0" title="Virtual Tour" allowFullScreen />
                  </div>
                ) : (
                  <div className="premium-empty-state">Virtual tour coming soon for {monastery.name}.</div>
                )}
              </div>
            )}

            {activeTab === 'Reviews' && (
              <div className="space-y-6">
                <div className="premium-shell p-7">
                  <div className="flex items-center gap-8">
                    <div className="text-center">
                      <div className="font-cinzel text-[var(--gold)] text-6xl">{monastery.avg_rating?.toFixed(1) || '—'}</div>
                      <StarRating rating={monastery.avg_rating} size="lg" />
                      <div className="text-sm text-white/48 mt-2">{monastery.review_count} reviews</div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-4">
                  {reviews.map((r) => (
                    <div key={r.id} className="premium-shell p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="premium-card-title">{r.visitor_name}</div>
                          <div className="text-sm text-white/45">{new Date(r.submitted_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                        </div>
                        <StarRating rating={r.rating} />
                      </div>
                      <p className="text-white/68 leading-7">{r.comment}</p>
                    </div>
                  ))}
                  {reviews.length === 0 && <div className="premium-empty-state">No reviews yet. Be the first.</div>}
                </div>
                <ReviewForm monasteryId={monastery.id} monasteryName={monastery.name} onSubmit={() => {
                  getMonastery(id).then((r) => setMonastery(enrichMonastery(r.data))).finally(() => setLoading(false));
                  getMonasteryFeedback(id).then((r) => setReviews(r.data)).catch(() => {});
                }} />
              </div>
            )}
            </div>
          </FadeUp>

          <FadeUp delay={100} className="space-y-5">
            <div className="premium-shell p-6">
              <p className="apple-eyebrow mb-3">Quick Facts</p>
              <div className="space-y-4">
                {[
                  { icon: Mountain, label: 'District', value: monastery.district },
                  { icon: Clock, label: 'Timings', value: monastery.timings },
                  { icon: DollarSign, label: 'Entry Fee', value: monastery.entry_fee },
                  { icon: MapPin, label: 'Nearest Town', value: monastery.nearest_town },
                  { icon: Star, label: 'Established', value: monastery.established },
                  { icon: Mountain, label: 'Altitude', value: monastery.altitude },
                ].map(({ icon, label, value }) => {
                  const Icon = icon;
                  return (
                    <div key={label} className="flex items-start gap-3">
                      <Icon size={15} className="text-[var(--gold)] mt-1 flex-shrink-0" />
                      <div>
                        <div className="text-xs uppercase tracking-[0.2em] text-white/36 mb-1">{label}</div>
                        <div className="text-white/82">{value}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button onClick={addToTrip} className="btn-gold w-full justify-center">
              <Plus size={14} /> Add to Trip Planner
            </button>

            {monastery.location && (
              <div className="premium-shell p-6">
                <p className="apple-eyebrow mb-3">Location</p>
                <iframe
                  loading="lazy"
                  className="w-full h-64 border-0 rounded-[20px]"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${monastery.location.lng - 0.05},${monastery.location.lat - 0.05},${monastery.location.lng + 0.05},${monastery.location.lat + 0.05}&layer=mapnik&marker=${monastery.location.lat},${monastery.location.lng}`}
                  title="Location map"
                />
                <p className="text-sm text-white/46 mt-3">{monastery.address}</p>
              </div>
            )}
          </FadeUp>
        </div>
      </div>
    </PageLayout>
  );
}
