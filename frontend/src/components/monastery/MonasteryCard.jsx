import { Link } from 'react-router-dom';
import { Star, Plus, ArrowUpRight } from 'lucide-react';

const DISTRICT_CLS = {
  'East Sikkim': 'badge-east',
  'West Sikkim': 'badge-west',
  'North Sikkim': 'badge-north',
  'South Sikkim': 'badge-south',
};

export default function MonasteryCard({ monastery, onAddToTrip }) {
  const { id, slug, name, district, images, avg_rating, review_count } = monastery;
  const img = images?.[0] || 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=700&q=75';

  return (
    <Link to={`/monasteries/${slug || id}`} className="group monastery-tile monastery-card block overflow-hidden">
      <div className="relative h-[26rem] overflow-hidden">
        <img
          src={img}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover monastery-card-image"
        />
        <div className="absolute inset-0 monastery-card-overlay" />

        <div className="absolute inset-x-0 top-0 p-5 flex items-start justify-between gap-3">
          <span className={`monastery-card-badge ${DISTRICT_CLS[district] || 'badge-south'}`}>
            {district?.replace(' Sikkim', '') || 'Sikkim'}
          </span>
          <div className="monastery-card-rating">
            <Star size={11} className="text-[var(--gold)]" fill="currentColor" />
            <span>{avg_rating?.toFixed(1) || '--'}</span>
            <span className="monastery-card-rating-count">({review_count || 0})</span>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-6">
          <div className="monastery-card-content">
            <p className="monastery-card-eyebrow">Sacred monastery collection</p>
            <h3 className="monastery-card-title">{name}</h3>
            <div className="monastery-card-footer">
              <span className="monastery-card-link">
                View details
                <ArrowUpRight size={14} />
              </span>
              {onAddToTrip && (
                <button
                  onClick={(event) => {
                    event.preventDefault();
                    onAddToTrip(monastery);
                  }}
                  className="monastery-card-add"
                  title="Add to Trip"
                >
                  <Plus size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
