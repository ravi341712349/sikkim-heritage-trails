import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Calendar, MapPin, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import PageLayout from '../components/layout/PageLayout';
import { FadeUp } from '../hooks/useFadeIn';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const FESTIVALS = [
  { name: 'Losar (Tibetan New Year)', monastery: 'Rumtek Monastery', monasterySlug: 'rumtek-monastery', month: 1, day: 28, district: 'East Sikkim', duration: '3 days', color: '#7B2D2D', description: 'The most important festival of the Tibetan Buddhist calendar, celebrating the New Year with prayers, masked dances, butter lamp offerings, and community feasts. Rumtek comes alive with colorful thangkas displayed on the monastery walls.' },
  { name: 'Bumchu Festival', monastery: 'Tashiding Monastery', monasterySlug: 'tashiding-monastery', month: 1, day: 15, district: 'West Sikkim', duration: '1 day', color: '#2D5B7B', description: 'Sikkim\'s most sacred ceremony, during which a sealed vessel of holy water is opened and its level read as a divine prophecy for the year ahead. Thousands of pilgrims climb to Tashiding to receive the blessed water.' },
  { name: 'Losar', monastery: 'Pemayangtse Monastery', monasterySlug: 'pemayangtse-monastery', month: 1, day: 28, district: 'West Sikkim', duration: '2 days', color: '#7B2D2D', description: 'New Year celebrations at the mother monastery of Sikkim featuring the display of the magnificent Zandog Palri sculpture and elaborate ceremonial dances.' },
  { name: 'Cham Dance Festival', monastery: 'Pemayangtse Monastery', monasterySlug: 'pemayangtse-monastery', month: 1, day: 10, district: 'West Sikkim', duration: '3 days', color: '#2D7B4F', description: 'Spectacular masked dances by resident monks. Each dance enacts mythological battles between Buddhist deities and demonic forces, with intricate choreography and elaborate papier-mache costumes.' },
  { name: 'Saga Dawa', monastery: 'Multiple Monasteries', monasterySlug: 'rumtek-monastery', month: 4, day: 20, district: 'All Districts', duration: '1 day', color: '#7B6B2D', description: 'The holiest day in the Tibetan Buddhist calendar, commemorating the birth, enlightenment, and parinirvana of Shakyamuni Buddha. Observed with prayers, processions, and butter lamp ceremonies at all monasteries across Sikkim.' },
  { name: 'Guru Rinpoche Tshechu', monastery: 'Dubdi Monastery', monasterySlug: 'dubdi-monastery', month: 5, day: 15, district: 'West Sikkim', duration: '2 days', color: '#5B2D7B', description: 'Celebrations honoring Padmasambhava at Sikkim\'s oldest monastery. Special pujas and teachings are held in honor of the master who brought Buddhism to Tibet and the Himalayas.' },
  { name: 'Drukpa Tshechi', monastery: 'Enchey Monastery', monasterySlug: 'enchey-monastery', month: 6, day: 10, district: 'East Sikkim', duration: '1 day', color: '#7B4F2D', description: 'Commemorates the first sermon of the Buddha at Sarnath with prayers and teachings. Enchey\'s resident monks lead an all-day ceremony of mantra recitation and ritual offerings.' },
  { name: 'Pang Lhabsol', monastery: 'Yuksom Monastery', monasterySlug: 'yuksom-monastery', month: 7, day: 20, district: 'West Sikkim', duration: '2 days', color: '#4F7B2D', description: 'A uniquely Sikkimese festival venerating Kangchenjunga as the protective deity of the kingdom. Elaborate costumed warrior dances are performed in the open ceremonial grounds of historic Yuksom.' },
  { name: 'Tihar', monastery: 'Ralang Monastery', monasterySlug: 'ralang-monastery', month: 9, day: 28, district: 'South Sikkim', duration: '5 days', color: '#7B7B2D', description: 'Festival of lights celebrated at Ralang with thousands of butter lamps illuminating the monastery and surrounding village, blending Buddhist and Nepali Hindu traditions in South Sikkim\'s unique cultural synthesis.' },
  { name: 'Enchey Cham Dance', monastery: 'Enchey Monastery', monasterySlug: 'enchey-monastery', month: 11, day: 15, district: 'East Sikkim', duration: '2 days', color: '#2D7B7B', description: 'One of Gangtok\'s most spectacular festivals. Monks in elaborate masks perform sacred dances in the monastery courtyard, enacting cosmic battles between dharma and ignorance.' },
  { name: 'Kagyed Dance', monastery: 'Rumtek Monastery', monasterySlug: 'rumtek-monastery', month: 11, day: 10, district: 'East Sikkim', duration: '2 days', color: '#7B2D2D', description: 'Sacred masked dance ceremony at Rumtek performed on the eve of Tibetan New Year. Depicts the ritual destruction of evil forces through elaborate choreographed dances accompanied by long horns, drums, and cymbals.' },
  { name: 'Kagyed Dance Festival', monastery: 'Ralang Monastery', monasterySlug: 'ralang-monastery', month: 11, day: 18, district: 'South Sikkim', duration: '2 days', color: '#4F2D7B', description: 'Principal annual festival of Ralang Monastery. Monks perform the Kagyed ritual dances depicting the subjugation of evil spirits, followed by the symbolic destruction of a torma representing obstacles to the Dharma.' },
];

export default function FestivalsPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [selected, setSelected] = useState(null);
  const [filterDistrict, setFilterDistrict] = useState('All');

  const year = 2026;
  const firstDay = new Date(year, currentMonth, 1).getDay();
  const daysInMonth = new Date(year, currentMonth + 1, 0).getDate();
  const districts = ['All', ...new Set(FESTIVALS.map((f) => f.district))];

  const monthFestivals = FESTIVALS.filter(
    (f) => f.month === currentMonth && (filterDistrict === 'All' || f.district === filterDistrict || f.district === 'All Districts'),
  );

  return (
    <PageLayout>
      <div className="relative py-32 px-4 premium-page-hero overflow-hidden">
        <img
          src="https://commons.wikimedia.org/wiki/Special:FilePath/Pemayangtse%20Monastery%2C%20Pelling%2C%20West%20Sikkim%2014.jpg"
          className="absolute inset-0 w-full h-full object-cover"
          alt=""
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,7,9,0.42),rgba(7,7,9,0.62),rgba(7,7,9,0.94))]" />
        <FadeUp className="relative z-10 text-center max-w-4xl mx-auto">
          <p className="apple-eyebrow mb-4">Sacred Calendar</p>
          <h1 className="apple-title mb-4">Festival Calendar</h1>
          <p className="apple-copy px-6">
            Witness the living traditions of Tibetan Buddhism through a cleaner calendar, richer monthly context, and better cultural storytelling.
          </p>
        </FadeUp>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <FadeUp>
          <div className="premium-shell p-5 md:p-6 mb-8">
          <div className="flex flex-col xl:flex-row gap-5 xl:items-center xl:justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setCurrentMonth((m) => (m - 1 + 12) % 12)} className="premium-icon-btn">
                <ChevronLeft size={18} />
              </button>
              <div>
                <p className="apple-eyebrow mb-1">Current View</p>
                <h2 className="premium-section-title">{MONTHS[currentMonth]} {year}</h2>
              </div>
              <button onClick={() => setCurrentMonth((m) => (m + 1) % 12)} className="premium-icon-btn">
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="flex gap-2 flex-wrap">
              {districts.map((d) => (
                <button
                  key={d}
                  onClick={() => setFilterDistrict(d)}
                  className={`premium-pill ${filterDistrict === d ? 'premium-pill-active' : ''}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          </div>
        </FadeUp>

        <div className="grid grid-cols-1 xl:grid-cols-[1.25fr_0.75fr] gap-8">
          <FadeUp delay={80}>
            <div className="premium-shell overflow-hidden">
            <div className="grid grid-cols-7 border-b border-white/8">
              {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
                <div key={d} className="premium-calendar-head">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {[...Array(firstDay)].map((_, i) => (
                <div key={`e${i}`} className="premium-calendar-cell premium-calendar-empty" />
              ))}

              {[...Array(daysInMonth)].map((_, i) => {
                const day = i + 1;
                const dayFests = monthFestivals.filter((f) => f.day === day);
                const isToday = new Date().getDate() === day && new Date().getMonth() === currentMonth && new Date().getFullYear() === year;

                return (
                  <div key={day} className={`premium-calendar-cell ${isToday ? 'premium-calendar-today' : ''}`}>
                    <div className={`premium-calendar-date ${isToday ? 'premium-calendar-date-active' : ''}`}>{day}</div>
                    <div className="flex flex-col gap-1">
                      {dayFests.map((f, fi) => (
                        <button
                          key={fi}
                          onClick={() => setSelected(f)}
                          className="premium-calendar-event"
                          style={{ backgroundColor: f.color }}
                        >
                          {f.name}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            </div>
          </FadeUp>

          <FadeUp delay={140}>
            <div className="premium-shell p-6">
            <p className="apple-eyebrow mb-3">Monthly Highlights</p>
            <h3 className="premium-section-title mb-5">
              {monthFestivals.length > 0 ? `Festivals in ${MONTHS[currentMonth]}` : `No festivals in ${MONTHS[currentMonth]}`}
            </h3>
            <div className="flex flex-col gap-4">
              {monthFestivals.length === 0 && (
                <div className="premium-empty-state">
                  No scheduled festivals appear in this month for the current filter.
                </div>
              )}
              {monthFestivals.map((f, i) => (
                <button key={i} className="premium-list-card text-left" onClick={() => setSelected(f)}>
                  <div className="premium-list-accent" style={{ backgroundColor: f.color }} />
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="premium-mini-date">{String(f.day).padStart(2, '0')} {MONTHS[f.month].slice(0, 3).toUpperCase()}</span>
                      <span className="premium-mini-tag">{f.district}</span>
                    </div>
                    <h4 className="premium-card-title mb-2">{f.name}</h4>
                    <div className="flex flex-wrap gap-3 text-sm text-white/56">
                      <span className="flex items-center gap-1"><MapPin size={13} />{f.monastery}</span>
                      <span className="flex items-center gap-1"><Clock size={13} />{f.duration}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            </div>
          </FadeUp>
        </div>
      </div>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="premium-modal" onClick={(e) => e.stopPropagation()}>
            <div className="premium-modal-ribbon" style={{ backgroundColor: selected.color }} />
            <div className="p-7">
              <div className="flex items-start justify-between gap-6 mb-5">
                <div>
                  <span className="premium-mini-tag mb-3 inline-flex">{selected.district}</span>
                  <h3 className="premium-section-title mb-2">{selected.name}</h3>
                  <div className="flex flex-wrap gap-4 text-sm text-white/56">
                    <span className="flex items-center gap-1"><Calendar size={13} />{MONTHS[selected.month]} {selected.day}, {year}</span>
                    <span className="flex items-center gap-1"><Clock size={13} />{selected.duration}</span>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} className="premium-icon-btn"><X size={18} /></button>
              </div>
              <p className="apple-copy text-left mb-6">{selected.description}</p>
              <Link to={`/monasteries/${selected.monasterySlug}`} onClick={() => setSelected(null)} className="btn-gold">
                View Monastery
              </Link>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
