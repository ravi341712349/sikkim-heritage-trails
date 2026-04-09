import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-white/8 bg-[radial-gradient(circle_at_top,rgba(120,36,20,0.18),transparent_22%),#09090b] text-white/55">
      <div className="page-width py-14">
        <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/4 px-4 py-2 mb-8">
          <div className="w-7 h-7 rounded-full border border-white/10 bg-white/6 flex items-center justify-center text-[var(--gold)] font-cinzel text-xs">
            M
          </div>
          <div className="font-cinzel text-[0.62rem] tracking-[0.26em] text-white">MONASTERIES OF SIKKIM</div>
        </div>
        <p className="max-w-3xl text-sm leading-7 mb-10">
          Monasteries of Sikkim is a digital guide to Buddhist heritage across the Himalayas, combining real monastery imagery, cultural context, trip planning, and visitor reviews in one place.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div className="space-y-3">
            <p className="text-white text-xs tracking-[0.24em] font-cinzel">Explore</p>
            <Link to="/monasteries" className="block hover:text-white transition-colors">Monasteries</Link>
            <Link to="/festivals" className="block hover:text-white transition-colors">Festivals</Link>
            <Link to="/trip-planner" className="block hover:text-white transition-colors">Trip Planner</Link>
          </div>
          <div className="space-y-3">
            <p className="text-white text-xs tracking-[0.24em] font-cinzel">Discover</p>
            <Link to="/gallery" className="block hover:text-white transition-colors">Gallery</Link>
            <Link to="/about" className="block hover:text-white transition-colors">About</Link>
            <Link to="/profile" className="block hover:text-white transition-colors">Profile</Link>
          </div>
          <div className="space-y-3">
            <p className="text-white text-xs tracking-[0.24em] font-cinzel">Regions</p>
            <Link to="/monasteries?district=East Sikkim" className="block hover:text-white transition-colors">East Sikkim</Link>
            <Link to="/monasteries?district=West Sikkim" className="block hover:text-white transition-colors">West Sikkim</Link>
            <Link to="/monasteries?district=North Sikkim" className="block hover:text-white transition-colors">North Sikkim</Link>
            <Link to="/monasteries?district=South Sikkim" className="block hover:text-white transition-colors">South Sikkim</Link>
          </div>
          <div className="space-y-3">
            <p className="text-white text-xs tracking-[0.24em] font-cinzel">Contact</p>
            <p>Gangtok, Sikkim</p>
            <p>info@monasteriesofsikkim.com</p>
            <p>+91 3592 XXX XXX</p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/8 flex flex-col md:flex-row gap-3 md:items-center md:justify-between text-xs">
          <p>Copyright © 2026 Monasteries of Sikkim. All rights reserved.</p>
          <p>Designed for a calmer, more image-led experience.</p>
        </div>
      </div>
    </footer>
  );
}
