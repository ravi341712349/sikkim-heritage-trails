import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, MapPin, Star } from 'lucide-react';
import { getMonasteries, getStats } from '../services/api';
import PageLayout from '../components/layout/PageLayout';
import { FadeUp } from '../hooks/useFadeIn';
import { enrichMonasteries } from '../data/monasteryVisuals';

const STORY_PANELS = [
  {
    eyebrow: 'Sacred Architecture',
    title: 'Built for stillness.\nFramed by the Himalayas.',
    body:
      'From hilltop gompas to forest-hidden sanctuaries, every monastery in Sikkim carries a different rhythm, lineage, and atmosphere.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Pemayangtse%20Monastery%2C%20Pelling%2C%20West%20Sikkim%2014.jpg',
  },
  {
    eyebrow: 'Living Heritage',
    title: 'Ancient practice.\nContemporary journey.',
    body:
      'Festival calendars, route planning, real monastery imagery, and cultural context now sit inside one experience that feels more grounded and useful.',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Tashiding%20Monastery%20in%20West%20Sikkim%2001.jpg',
  },
];

export default function HomePage() {
  const [monasteries, setMonasteries] = useState([]);
  const [stats, setStats] = useState({
    total_monasteries: 10,
    total_feedback: 847,
    avg_rating: 4.7,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getMonasteries({ sort: 'rating' }).then((r) => r.data),
      getStats()
        .then((r) => r.data)
        .catch(() => ({ total_monasteries: 10, total_feedback: 847, avg_rating: 4.7 })),
    ])
      .then(([ms, st]) => {
        setMonasteries(enrichMonasteries(ms).slice(0, 4));
        setStats(st);
      })
      .finally(() => setLoading(false));
  }, []);

  const leadMonastery = monasteries[0];
  const secondaryMonasteries = monasteries.slice(1, 4);

  return (
    <PageLayout>
      <section className="apple-hero">
        <div className="apple-hero-media">
          <img
            src="https://commons.wikimedia.org/wiki/Special:FilePath/Rumtek%20Monastery%20alias%20Dharma%20Chakra%20Centre%20near%20Gangtok%20in%20East%20Sikkim%2001.jpg"
            alt="Rumtek Monastery"
            className="apple-hero-image"
          />
        </div>
        <div className="apple-hero-overlay" />
        <div className="apple-hero-content">
          <FadeUp className="max-w-5xl mx-auto text-center px-6">
            <p className="apple-eyebrow mb-5">Monasteries of Sikkim</p>
            <h1 className="apple-display mb-5">
              Sacred places,
              <br />
              presented with more realism.
            </h1>
            <p className="apple-subcopy max-w-3xl mx-auto mb-10">
              Discover Sikkim&apos;s monasteries through authentic imagery, quieter interactions, and a cleaner interface that puts the places first.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/monasteries" className="btn-gold">
                Explore Monasteries <ArrowRight size={14} />
              </Link>
              <Link to="/trip-planner" className="btn-ghost">
                Plan Your Route <Compass size={14} />
              </Link>
            </div>
          </FadeUp>
        </div>
      </section>

      <section className="apple-stats-wrap">
        <div className="max-w-7xl mx-auto px-4">
          <div className="apple-stats-panel">
            {[
              { value: `${(stats.total_feedback || 12847).toLocaleString()}+`, label: 'Annual Visitors' },
              { value: stats.total_monasteries || 10, label: 'Monasteries' },
              { value: stats.total_feedback || 847, label: 'Visitor Reviews' },
              { value: `${(stats.avg_rating || 4.7).toFixed(1)}★`, label: 'Average Rating' },
            ].map((item) => (
              <div key={item.label} className="apple-stat">
                <div className="apple-stat-value">{item.value}</div>
                <div className="apple-stat-label">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="apple-section">
        <FadeUp className="text-center max-w-4xl mx-auto px-6 mb-14">
          <p className="apple-eyebrow mb-4">Featured Collection</p>
          <h2 className="apple-title mb-4">More premium. More direct. More visual.</h2>
          <p className="apple-copy">
            The homepage now leans into large imagery, centered storytelling, and cleaner content blocks so the monasteries feel more like destinations than data cards.
          </p>
        </FadeUp>

        {loading ? (
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6">
            <div className="skeleton h-[34rem] rounded-[34px]" />
            <div className="grid gap-6">
              {[0, 1, 2].map((n) => (
                <div key={n} className="skeleton h-[10.3rem] rounded-[28px]" />
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6">
            {leadMonastery && (
              <Link to={`/monasteries/${leadMonastery.slug || leadMonastery.id}`} className="apple-feature-card card-lift">
                <img
                  src={leadMonastery.heroImage || leadMonastery.images?.[0]}
                  alt={leadMonastery.name}
                  className="apple-feature-image"
                />
                <div className="apple-feature-overlay" />
                <div className="apple-feature-copy">
                  <p className="apple-chip mb-4">{leadMonastery.district}</p>
                  <h3 className="apple-feature-title mb-3">{leadMonastery.name}</h3>
                  <p className="apple-feature-body mb-6">
                    {leadMonastery.history?.split('. ').slice(0, 2).join('. ')}.
                  </p>
                  <span className="apple-inline-link">
                    Learn more <ArrowRight size={14} />
                  </span>
                </div>
                <div className="apple-feature-signature">Premium monastery discovery</div>
              </Link>
            )}

            <div className="grid gap-6">
              {secondaryMonasteries.map((monastery) => (
                <Link
                  key={monastery.id}
                  to={`/monasteries/${monastery.slug || monastery.id}`}
                  className="apple-side-card card-lift"
                >
                  <img
                    src={monastery.heroImage || monastery.images?.[0]}
                    alt={monastery.name}
                    className="apple-side-image"
                  />
                  <div className="apple-side-copy">
                    <p className="apple-chip apple-chip-light mb-3">{monastery.district}</p>
                    <h3 className="apple-side-title mb-2">{monastery.name}</h3>
                    <div className="flex items-center gap-4 text-sm text-[var(--text-muted)]">
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {monastery.nearest_town}
                      </span>
                      <span className="flex items-center gap-1">
                        <Star size={14} className="text-[var(--gold)]" fill="currentColor" />
                        {monastery.avg_rating?.toFixed(1) || '4.8'}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {STORY_PANELS.map((panel, index) => (
        <section key={panel.title} className={`apple-story ${index % 2 ? 'apple-story-reverse' : ''}`}>
          <div className="apple-story-media">
            <img src={panel.image} alt={panel.eyebrow} className="apple-story-image" />
          </div>
          <div className="apple-story-copy">
            <FadeUp className="max-w-xl">
              <p className="apple-eyebrow mb-4">{panel.eyebrow}</p>
              <h2 className="apple-title whitespace-pre-line mb-4">{panel.title}</h2>
              <p className="apple-copy mb-8">{panel.body}</p>
              <Link to="/monasteries" className="apple-inline-link">
                See all monasteries <ArrowRight size={14} />
              </Link>
            </FadeUp>
          </div>
        </section>
      ))}

      <section className="apple-section apple-journey">
        <FadeUp className="text-center max-w-4xl mx-auto px-6 mb-14">
          <p className="apple-eyebrow mb-4">Plan Better</p>
          <h2 className="apple-title mb-4">A smoother route from browsing to visiting.</h2>
          <p className="apple-copy">
            Pick monasteries, compare districts, and move straight into route planning without fighting the interface.
          </p>
        </FadeUp>

        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            ['01', 'Browse by district', 'Scan the most important monasteries through a lighter, image-first collection view.'],
            ['02', 'Open the details', 'Read the history, architecture, timings, and cultural context with less visual clutter.'],
            ['03', 'Build the trip', 'Send shortlisted monasteries into the planner and turn research into an actual route.'],
          ].map(([step, title, body]) => (
            <FadeUp key={step}>
              <div className="apple-process-card">
                <span className="apple-process-number">{step}</span>
                <h3 className="apple-process-title">{title}</h3>
                <p className="apple-process-body">{body}</p>
              </div>
            </FadeUp>
          ))}
        </div>
      </section>
    </PageLayout>
  );
}
