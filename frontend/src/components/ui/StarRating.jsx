export default function StarRating({ rating=0, max=5, size='sm', interactive=false, onChange }) {
  return (
    <span className="inline-flex gap-0.5">
      {Array.from({length:max},(_,i) => i+1).map(i => (
        <span key={i}
          onClick={interactive ? () => onChange?.(i) : undefined}
          className={`${size==='sm'?'text-sm':size==='lg'?'text-2xl':'text-xl'} ${i<=Math.round(rating)?'star-gold':'star-empty'} ${interactive?'cursor-pointer hover:star-gold':''} transition-colors`}>
          ★
        </span>
      ))}
    </span>
  );
}
