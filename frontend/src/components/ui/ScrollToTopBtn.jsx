import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
export default function ScrollToTopBtn() {
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const fn = () => setVis(window.scrollY > 500);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  if (!vis) return null;
  return (
    <button onClick={() => window.scrollTo({ top:0, behavior:'smooth' })}
      className="scroll-top-btn">
      <ArrowUp size={15}/>
    </button>
  );
}
