import { useState, useEffect } from 'react';
import { Upload, X, ZoomIn } from 'lucide-react';
import { getGallery, uploadPhoto } from '../services/api';
import PageLayout from '../components/layout/PageLayout';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { MONASTERY_VISUALS } from '../data/monasteryVisuals';
import { FadeUp } from '../hooks/useFadeIn';

const GALLERY_SOURCE = [
  ['rumtek-monastery', 'Rumtek Monastery', 'Courtyard light at Rumtek', 'Priya S.'],
  ['pemayangtse-monastery', 'Pemayangtse Monastery', 'Morning clarity over Pemayangtse', 'James W.'],
  ['tashiding-monastery', 'Tashiding Monastery', 'Sacred ridge and prayer flags', 'Ananya P.'],
  ['enchey-monastery', 'Enchey Monastery', 'Historic East Sikkim detailing', 'Michael C.'],
  ['yuksom-monastery', 'Yuksom Monastery', 'Historic Yuksom setting', 'Deepak K.'],
  ['ralang-monastery', 'Ralang Monastery', 'Ralang architecture in soft light', 'Emma B.'],
  ['dubdi-monastery', 'Dubdi Monastery', 'Forest path to Dubdi', 'Kenji T.'],
  ['namdroling-monastery', 'Namdroling Monastery', 'Gilded presence and stillness', 'Sita R.'],
  ['sinon-monastery', 'Sinon Monastery', 'A quieter monastery view', 'Arjun M.'],
  ['ralong-monastery', 'Ralong Monastery', 'South Sikkim monastery atmosphere', 'Clara F.'],
];

const SAMPLE_GALLERY = GALLERY_SOURCE.flatMap(([slug, monastery_name, baseCaption, uploader_name], groupIndex) =>
  (MONASTERY_VISUALS[slug]?.images || []).map((image_url, imageIndex) => ({
    id: `s-${slug}-${imageIndex + 1}`,
    monastery_name,
    uploader_name,
    caption: imageIndex === 0 ? baseCaption : `${baseCaption} · view ${imageIndex + 1}`,
    image_url,
    status: 'approved',
    sort_order: groupIndex * 10 + imageIndex,
  })),
);

export default function GalleryPage() {
  const [photos, setPhotos] = useState(SAMPLE_GALLERY);
  const [filter, setFilter] = useState('All');
  const [lightbox, setLightbox] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ monastery_name: '', caption: '', image_url: '' });
  const { user } = useAuth();

  useEffect(() => {
    getGallery().then((r) => {
      if (r.data.length > 0) setPhotos([...SAMPLE_GALLERY, ...r.data]);
    }).catch(() => {});
  }, []);

  const monasteries = ['All', ...new Set(photos.map((p) => p.monastery_name))];
  const filtered = filter === 'All' ? photos : photos.filter((p) => p.monastery_name === filter);

  const handleUpload = async () => {
    if (!form.image_url || !form.monastery_name) return toast.error('Fill all required fields');
    setUploading(true);
    try {
      await uploadPhoto({ ...form, uploader_uid: user.uid, uploader_name: user.displayName || user.email });
      toast.success('Photo submitted for review!');
      setShowUpload(false);
      setForm({ monastery_name: '', caption: '', image_url: '' });
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <PageLayout>
      <div className="relative py-32 px-4 premium-page-hero overflow-hidden">
        <img
          src={MONASTERY_VISUALS['pemayangtse-monastery'].heroImage}
          className="absolute inset-0 w-full h-full object-cover"
          alt=""
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,7,9,0.4),rgba(7,7,9,0.6),rgba(7,7,9,0.92))]" />
        <FadeUp className="relative z-10 text-center max-w-4xl mx-auto">
          <p className="apple-eyebrow mb-4">Community Photos</p>
          <h1 className="apple-title mb-4">Gallery</h1>
          <p className="apple-copy px-6">
            A more curated visual archive with real monastery imagery and calmer presentation throughout.
          </p>
        </FadeUp>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <FadeUp>
          <div className="premium-shell p-5 md:p-6 mb-8 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
          <div className="flex gap-2 flex-wrap">
            {monasteries.map((m) => (
              <button
                key={m}
                onClick={() => setFilter(m)}
                className={`premium-pill ${filter === m ? 'premium-pill-active' : ''}`}
              >
                {m.replace(' Monastery', '')}
              </button>
            ))}
          </div>
          {user && (
            <button onClick={() => setShowUpload(true)} className="btn-gold">
              <Upload size={12} /> Share a Photo
            </button>
          )}
          </div>
        </FadeUp>

        <FadeUp delay={100}>
          <div className="masonry-grid premium-gallery-grid">
          {filtered.map((photo) => (
            <div key={photo.id} className="masonry-item">
              <button className="premium-gallery-card w-full text-left group" onClick={() => setLightbox(photo)}>
                <img src={photo.image_url} alt={photo.caption} loading="lazy" className="premium-gallery-image" />
                <div className="premium-gallery-overlay">
                  <div>
                    <p className="premium-card-title mb-1">{photo.monastery_name}</p>
                    <p className="text-sm text-white/62">{photo.caption}</p>
                  </div>
                  <ZoomIn size={18} className="text-white" />
                </div>
              </button>
            </div>
          ))}
          </div>
        </FadeUp>
      </div>

      {lightbox && (
        <div className="modal-backdrop" onClick={() => setLightbox(null)}>
          <div className="premium-modal max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <img src={lightbox.image_url} alt={lightbox.caption} className="w-full max-h-[75vh] object-contain bg-black rounded-t-[30px]" />
            <div className="p-6 flex items-center justify-between gap-4">
              <div>
                <p className="premium-card-title">{lightbox.monastery_name}</p>
                <p className="text-sm text-white/55">{lightbox.caption} · by {lightbox.uploader_name}</p>
              </div>
              <button onClick={() => setLightbox(null)} className="premium-icon-btn"><X size={18} /></button>
            </div>
          </div>
        </div>
      )}

      {showUpload && (
        <div className="modal-backdrop" onClick={() => setShowUpload(false)}>
          <div className="premium-modal max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="p-7">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="apple-eyebrow mb-2">Community Submission</p>
                  <h3 className="premium-section-title">Share a Photo</h3>
                </div>
                <button onClick={() => setShowUpload(false)} className="premium-icon-btn"><X size={18} /></button>
              </div>
              <p className="text-sm text-white/55 mb-4">Photos are reviewed before appearing publicly.</p>
              <div className="flex flex-col gap-3">
                <input value={form.image_url} onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))} placeholder="Image URL*" className="premium-input" />
                <select value={form.monastery_name} onChange={(e) => setForm((f) => ({ ...f, monastery_name: e.target.value }))} className="premium-input">
                  <option value="">Select Monastery*</option>
                  {['Rumtek Monastery','Pemayangtse Monastery','Tashiding Monastery','Enchey Monastery','Ralang Monastery','Dubdi Monastery','Yuksom Monastery','Namdroling Monastery','Sinon Monastery','Ralong Monastery'].map((m) => <option key={m}>{m}</option>)}
                </select>
                <input value={form.caption} onChange={(e) => setForm((f) => ({ ...f, caption: e.target.value }))} placeholder="Caption (optional)" className="premium-input" />
                <button onClick={handleUpload} disabled={uploading} className="btn-gold justify-center">
                  {uploading ? 'Submitting...' : 'Submit for Review'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
