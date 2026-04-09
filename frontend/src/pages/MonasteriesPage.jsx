import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Sparkles, ArrowUpRight, MapPinned } from 'lucide-react';
import { motion } from 'framer-motion';
import { getMonasteries } from '../services/api';
import MonasteryCard from '../components/monastery/MonasteryCard';
import PageLayout from '../components/layout/PageLayout';
import toast from 'react-hot-toast';
import { enrichMonasteries } from '../data/monasteryVisuals';

const MotionDiv = motion.div;

const DISTRICTS = ['All', 'East Sikkim', 'West Sikkim', 'North Sikkim', 'South Sikkim'];
const SORTS = [
  { v: 'rating', l: 'Top Rated' },
  { v: 'name', l: 'Name A-Z' },
  { v: 'oldest', l: 'Oldest First' },
  { v: 'newest', l: 'Newest First' },
];

export default function MonasteriesPage() {
  const [searchParams] = useSearchParams();
  const [monasteries, setMonasteries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState(searchParams.get('district') || 'All');
  const [sort, setSort] = useState('rating');
  const [trip, setTrip] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('trip_list') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const params = { sort };
    if (district !== 'All') params.district = district;
    if (search) params.search = search;

    getMonasteries(params)
      .then((response) => setMonasteries(enrichMonasteries(response.data)))
      .finally(() => setLoading(false));
  }, [district, sort, search]);

  const featuredMonastery = monasteries[0];

  const visibleDistrictCount = useMemo(
    () => new Set(monasteries.map((item) => item.district).filter(Boolean)).size,
    [monasteries]
  );

  const averageRating = useMemo(() => {
    if (!monasteries.length) return null;
    const ratings = monasteries
      .map((item) => Number(item.avg_rating))
      .filter((value) => Number.isFinite(value));

    if (!ratings.length) return null;
    return (ratings.reduce((sum, value) => sum + value, 0) / ratings.length).toFixed(1);
  }, [monasteries]);

  const updateSearch = (value) => {
    setLoading(true);
    setSearch(value);
  };

  const updateDistrict = (value) => {
    setLoading(true);
    setDistrict(value);
  };

  const updateSort = (value) => {
    setLoading(true);
    setSort(value);
  };

  const addToTrip = (monastery) => {
    setTrip((prev) => {
      if (prev.find((item) => item.id === monastery.id)) {
        toast('Already in your trip');
        return prev;
      }

      const next = [...prev, monastery];
      localStorage.setItem('trip_list', JSON.stringify(next));
      toast.success(`${monastery.name} added to trip!`);
      return next;
    });
  };

  return (
    <PageLayout>
      <section className="relative overflow-hidden premium-page-hero monastery-hero-shell">
        <img
          src="https://commons.wikimedia.org/wiki/Special:FilePath/Tashiding%20Monastery%20in%20West%20Sikkim%2001.jpg"
          className="absolute inset-0 h-full w-full object-cover monastery-hero-image"
          alt=""
        />
        <div className="absolute inset-0 monastery-hero-overlay" />
        <div className="absolute inset-0 monastery-hero-noise" />

        <div className="page-width relative z-10 py-20 md:py-24">
          <div className="monastery-hero-grid">
            <div className="monastery-hero-copy">
              <span className="monastery-hero-kicker">
                <Sparkles size={14} />
                Sacred Collection
              </span>
              <h1 className="monastery-hero-title">Monasteries worth wandering slowly.</h1>
              <p className="monastery-hero-text">
                Explore Sikkim&apos;s spiritual landmarks through a cleaner, more curated directory designed
                for discovery, planning, and visual inspiration.
              </p>

              <div className="monastery-hero-metrics">
                <div className="monastery-hero-metric">
                  <span className="monastery-hero-metric-value">{loading ? '--' : monasteries.length}</span>
                  <span className="monastery-hero-metric-label">Curated Sites</span>
                </div>
                <div className="monastery-hero-metric">
                  <span className="monastery-hero-metric-value">{loading ? '--' : visibleDistrictCount}</span>
                  <span className="monastery-hero-metric-label">Districts</span>
                </div>
                <div className="monastery-hero-metric">
                  <span className="monastery-hero-metric-value">{loading ? '--' : averageRating || '--'}</span>
                  <span className="monastery-hero-metric-label">Avg. Rating</span>
                </div>
              </div>
            </div>

            <div className="monastery-hero-feature">
              <div className="monastery-hero-feature-card">
                {featuredMonastery?.images?.[0] && (
                  <img
                    src={featuredMonastery.images[0]}
                    alt={featuredMonastery.name}
                    className="monastery-hero-feature-image"
                  />
                )}

                <div className="monastery-hero-feature-content">
                  <div className="monastery-hero-feature-row">
                    <span className="monastery-hero-feature-badge">
                      <MapPinned size={13} />
                      {district === 'All' ? 'Across Sikkim' : district}
                    </span>
                    <span className="monastery-hero-feature-tag">
                      {sort === 'rating' ? 'Top Rated' : 'Sorted Collection'}
                    </span>
                  </div>

                  <h2 className="monastery-hero-feature-title">
                    {featuredMonastery?.name || 'A more refined way to browse sacred places.'}
                  </h2>

                  <p className="monastery-hero-feature-text">
                    {featuredMonastery
                      ? `Currently leading the collection from ${featuredMonastery.district}. Open the full profile to review details, imagery, and planning tools.`
                      : 'Use the filters below to narrow the collection by district, rating, or name.'}
                  </p>

                  <div className="monastery-hero-feature-footer">
                    <span className="monastery-hero-feature-rating">
                      {featuredMonastery?.avg_rating ? `${featuredMonastery.avg_rating.toFixed(1)} / 5` : 'Curated View'}
                    </span>
                    <span className="monastery-hero-feature-link">
                      Browse collection
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="sticky top-[60px] z-30 px-4 py-4 bg-[linear-gradient(180deg,rgba(8,7,10,0.96),rgba(8,7,10,0.82))] backdrop-blur-md border-b border-[rgba(255,255,255,0.06)]">
        <div className="page-width monastery-filter-shell px-5 py-4 flex flex-col gap-4 xl:flex-row xl:items-center">
          <div className="relative w-full xl:max-w-[25rem]">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[rgba(240,232,220,0.45)]" />
            <input
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="Search monasteries..."
              className="monastery-search-input w-full pl-11 pr-10 py-3.5 text-sm outline-none"
            />
            {search && (
              <button
                onClick={() => updateSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--gold)]"
              >
                <X size={11} />
              </button>
            )}
          </div>

          <div className="flex gap-2 flex-wrap">
            {DISTRICTS.map((item) => (
              <button
                key={item}
                onClick={() => updateDistrict(item)}
                className={`monastery-filter-pill ${district === item ? 'monastery-filter-pill-active' : ''}`}
              >
                {item.replace(' Sikkim', '') || item}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 xl:ml-auto w-full xl:w-auto justify-between xl:justify-start">
            <SlidersHorizontal size={14} className="text-[rgba(240,232,220,0.52)]" />
            <select
              value={sort}
              onChange={(event) => updateSort(event.target.value)}
              className="monastery-sort-select text-sm px-4 py-2.5 outline-none"
            >
              {SORTS.map((item) => (
                <option key={item.v} value={item.v}>
                  {item.l}
                </option>
              ))}
            </select>
            <span className="font-cinzel text-[var(--text-muted)] text-[0.58rem] tracking-wider whitespace-nowrap soft-pill monastery-results-pill">
              {loading ? '...' : `${monasteries.length} site${monasteries.length !== 1 ? 's' : ''}`}
            </span>
          </div>
        </div>
      </div>

      <div className="page-width py-14 monastery-collection-shell">
        <div className="monastery-collection-head">
          <div>
            <p className="section-eyebrow mb-3">Collection View</p>
            <h2 className="monastery-section-title">
              {district === 'All'
                ? 'A modern catalogue of sacred architecture'
                : `${district.replace(' Sikkim', '')} district highlights`}
            </h2>
          </div>
          <p className="monastery-section-copy">
            Each card is designed for faster scanning, stronger imagery, and easier trip planning without
            losing the quieter tone of the project.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(8)].map((_, index) => <div key={index} className="skeleton h-80" />)}
          </div>
        ) : monasteries.length === 0 ? (
          <div className="monastery-empty-state">
            <p className="font-cinzel text-[var(--text-muted)] text-xl mb-3">No monasteries found</p>
            <button
              onClick={() => {
                setSearch('');
                setDistrict('All');
              }}
              className="font-cinzel text-[0.65rem] tracking-widest text-[var(--gold)] border border-[rgba(212,160,23,0.3)] px-5 py-2 hover:border-[var(--gold)] transition-colors rounded-full"
            >
              CLEAR FILTERS
            </button>
          </div>
        ) : (
          <MotionDiv layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {monasteries.map((monastery, index) => (
              <motion.div
                key={monastery.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
              >
                <MonasteryCard monastery={monastery} onAddToTrip={addToTrip} />
              </motion.div>
            ))}
          </MotionDiv>
        )}
      </div>

      {trip.length > 0 && (
        <div className="fixed bottom-24 left-6 z-40 monastery-trip-toast">
          <span className="font-cinzel text-[var(--gold)] text-lg font-bold">{trip.length}</span>
          <span className="font-cormorant text-[var(--cream)] text-sm">in trip planner</span>
          <a href="/trip-planner" className="font-cinzel text-[0.58rem] tracking-widest text-[var(--gold)] hover:underline ml-2">
            VIEW {'->'}
          </a>
        </div>
      )}
    </PageLayout>
  );
}
