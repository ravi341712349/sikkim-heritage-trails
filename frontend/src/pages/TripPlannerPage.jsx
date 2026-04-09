import { useState, useEffect } from 'react';
import { Trash2, Map, RotateCcw, ChevronUp, ChevronDown, Navigation, Clock, MapPin } from 'lucide-react';
import { getMonasteries, optimizeTrip } from '../services/api';
import PageLayout from '../components/layout/PageLayout';
import toast from 'react-hot-toast';
import { enrichMonasteries } from '../data/monasteryVisuals';
import { FadeUp } from '../hooks/useFadeIn';

const GOOGLE_MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

function buildOsmTripMapUrl(trip) {
  const points = trip
    .map((m) => m.location)
    .filter((location) => location?.lat && location?.lng);

  if (!points.length) return null;

  const lats = points.map((point) => point.lat);
  const lngs = points.map((point) => point.lng);
  const padding = 0.18;
  const bbox = [
    Math.min(...lngs) - padding,
    Math.min(...lats) - padding,
    Math.max(...lngs) + padding,
    Math.max(...lats) + padding,
  ].join(',');
  const center = points[0];

  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${center.lat},${center.lng}`;
}

export default function TripPlannerPage() {
  const [all, setAll] = useState([]);
  const [trip, setTrip] = useState(() => {
    try { return JSON.parse(localStorage.getItem('trip_list') || '[]'); } catch { return []; }
  });
  const [search, setSearch] = useState('');
  const [optimized, setOptimized] = useState(null);
  const [optimizing, setOptimizing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMonasteries({ sort: 'name' })
      .then((r) => setAll(enrichMonasteries(r.data)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { localStorage.setItem('trip_list', JSON.stringify(trip)); }, [trip]);

  const addToTrip = (m) => {
    if (trip.find((x) => x.id === m.id)) return toast('Already in your trip');
    setTrip((prev) => [...prev, m]);
    toast.success(`${m.name} added!`);
  };

  const removeFromTrip = (id) => setTrip((prev) => prev.filter((x) => x.id !== id));
  const moveUp = (i) => { if (i === 0) return; const t = [...trip]; [t[i - 1], t[i]] = [t[i], t[i - 1]]; setTrip(t); };
  const moveDown = (i) => { if (i === trip.length - 1) return; const t = [...trip]; [t[i], t[i + 1]] = [t[i + 1], t[i]]; setTrip(t); };

  const optimize = async () => {
    if (trip.length < 2) return toast.error('Add at least 2 monasteries');
    setOptimizing(true);
    try {
      const ids = trip.map((m) => m.id);
      const r = await optimizeTrip(ids);
      setOptimized(r.data);
      toast.success('Route optimized!');
    } catch {
      toast.error('Optimization failed. Check your API key.');
    } finally {
      setOptimizing(false);
    }
  };

  const filteredAll = all.filter(
    (m) => !trip.find((t) => t.id === m.id) && m.name.toLowerCase().includes(search.toLowerCase()),
  );

  const mapWaypoints = trip.slice(1, -1).map((m) => `${m.location?.lat},${m.location?.lng}`).filter(Boolean).join('|');
  const googleMapUrl = trip.length > 0 && GOOGLE_MAPS_KEY
    ? `https://www.google.com/maps/embed/v1/directions?key=${GOOGLE_MAPS_KEY}&origin=${trip[0]?.location?.lat},${trip[0]?.location?.lng}&destination=${trip[trip.length - 1]?.location?.lat},${trip[trip.length - 1]?.location?.lng}${mapWaypoints ? `&waypoints=${mapWaypoints}` : ''}`
    : null;
  const mapUrl = googleMapUrl || buildOsmTripMapUrl(trip);

  const itinerary = optimized?.itinerary || (trip.length ? [
    ...Array(Math.ceil(trip.length / 2)).fill(0).map((_, i) => ({
      day: i + 1,
      stops: trip.slice(i * 2, i * 2 + 2),
    })),
  ] : []);

  return (
    <PageLayout>
      <div className="relative py-32 px-4 premium-page-hero overflow-hidden">
        <img
          src="https://commons.wikimedia.org/wiki/Special:FilePath/Rumtek%20Monastery%20seen%20from%20across%20courtyard%2C%20Sikkim.jpg"
          className="absolute inset-0 w-full h-full object-cover"
          alt=""
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,7,9,0.44),rgba(7,7,9,0.64),rgba(7,7,9,0.94))]" />
        <FadeUp className="relative z-10 text-center max-w-4xl mx-auto">
          <p className="apple-eyebrow mb-4">Build Your Journey</p>
          <h1 className="apple-title mb-4">Trip Planner</h1>
          <p className="apple-copy px-6">
            Select monasteries, arrange your sequence, and turn inspiration into a day-wise route with a more refined planning experience.
          </p>
        </FadeUp>
      </div>

      <div className="page-width py-12">
        <div className="grid grid-cols-1 xl:grid-cols-[0.88fr_1.12fr] gap-8">
          <div className="space-y-6">
            <FadeUp>
              <div className="premium-shell p-6">
              <p className="apple-eyebrow mb-3">Step 1</p>
              <h2 className="premium-section-title mb-4">Add Monasteries</h2>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search monasteries to add..."
                className="premium-input mb-3"
              />
              <div className="premium-list-wrap">
                {loading ? (
                  <div className="premium-empty-state">Loading...</div>
                ) : filteredAll.length === 0 ? (
                  <div className="premium-empty-state">All monasteries added or none match your search.</div>
                ) : (
                  filteredAll.map((m) => (
                    <button key={m.id} onClick={() => addToTrip(m)} className="premium-selector-row">
                      <img src={m.heroImage || m.images?.[0]} alt={m.name} className="premium-selector-thumb" />
                      <div className="flex-1 text-left min-w-0">
                        <div className="premium-card-title truncate">{m.name}</div>
                        <div className="text-sm text-white/50">{m.district} · Est. {m.established}</div>
                      </div>
                      <span className="premium-pill premium-pill-active">Add</span>
                    </button>
                  ))
                )}
              </div>
              </div>
            </FadeUp>

            <FadeUp delay={100}>
              <div className="premium-shell p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="apple-eyebrow mb-1">Step 2</p>
                  <h2 className="premium-section-title">Your Trip ({trip.length})</h2>
                </div>
                {trip.length > 0 && (
                  <button onClick={() => { setTrip([]); setOptimized(null); }} className="premium-text-link">
                    Clear all
                  </button>
                )}
              </div>

              {trip.length === 0 ? (
                <div className="premium-empty-state">Add monasteries above to begin building your route.</div>
              ) : (
                <div className="flex flex-col gap-3 mb-4">
                  {trip.map((m, i) => (
                    <div key={m.id} className="premium-trip-row">
                      <div className="premium-trip-index">{i + 1}</div>
                      <img src={m.heroImage || m.images?.[0]} alt={m.name} className="premium-trip-thumb" />
                      <div className="flex-1 min-w-0">
                        <div className="premium-card-title truncate">{m.name}</div>
                        <div className="text-sm text-white/50">{m.district}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => moveUp(i)} className="premium-icon-btn"><ChevronUp size={14} /></button>
                        <button onClick={() => moveDown(i)} className="premium-icon-btn"><ChevronDown size={14} /></button>
                        <button onClick={() => removeFromTrip(m.id)} className="premium-icon-btn"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {trip.length >= 2 && (
                <button onClick={optimize} disabled={optimizing} className="btn-gold w-full justify-center">
                  {optimizing ? <RotateCcw size={16} className="animate-spin" /> : <Navigation size={16} />}
                  {optimizing ? 'Optimizing...' : 'Optimize Route'}
                </button>
              )}
              </div>
            </FadeUp>
          </div>

          <div className="space-y-6">
            <FadeUp delay={80}>
              <div className="premium-shell p-6">
              <p className="apple-eyebrow mb-3">Step 3</p>
              <h2 className="premium-section-title mb-4">Route Map</h2>
              <div className="premium-map-frame">
                {mapUrl ? (
                  <iframe src={mapUrl} className="w-full h-full border-0" loading="lazy" title="Trip Map" allowFullScreen />
                ) : (
                  <div className="premium-empty-state h-full">
                    {trip.length === 0 ? (
                      <>
                        <Map size={42} className="mx-auto mb-3 opacity-40" />
                        Add monasteries to see the route map.
                      </>
                    ) : googleMapUrl ? (
                      <>
                        <Map size={42} className="mx-auto mb-3 opacity-40" />
                        Route map unavailable for this selection.
                      </>
                    ) : (
                      <>
                        <Map size={42} className="mx-auto mb-3 opacity-40" />
                        Showing a live location map without the Google Maps key.
                      </>
                    )}
                  </div>
                )}
              </div>
              </div>
            </FadeUp>

            {itinerary.length > 0 && (
              <FadeUp delay={160}>
                <div className="premium-shell p-6">
                <p className="apple-eyebrow mb-3">Step 4</p>
                <h2 className="premium-section-title mb-5">Day-wise Itinerary</h2>
                <div className="flex flex-col gap-4">
                  {itinerary.map((day) => (
                    <div key={day.day} className="premium-itinerary-card">
                      <div className="premium-itinerary-head">Day {day.day}</div>
                      <div className="p-5 flex flex-col gap-4">
                        {day.stops.map((stop, si) => (
                          <div key={stop.id || si} className="flex items-start gap-3">
                            <div className="flex flex-col items-center">
                              <div className="premium-itinerary-pin">
                                <MapPin size={12} />
                              </div>
                              {si < day.stops.length - 1 && <div className="premium-itinerary-line" />}
                            </div>
                            <div className="flex-1 pb-2">
                              <div className="premium-card-title">{stop.name}</div>
                              <div className="text-sm text-white/50">{stop.district} · {stop.nearest_town}</div>
                              {stop.distance_to_next && (
                                <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-white/42">
                                  <span className="flex items-center gap-1"><Navigation size={11} />{stop.distance_to_next}</span>
                                  <span className="flex items-center gap-1"><Clock size={11} />{stop.time_to_next}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                </div>
              </FadeUp>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
