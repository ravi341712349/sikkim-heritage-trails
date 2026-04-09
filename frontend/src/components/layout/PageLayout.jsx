import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import ScrollToTopBtn from '../ui/ScrollToTopBtn';

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function PageLayout({ children, noFooter = false }) {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div key={pathname} className="page-stage">
          {children}
        </div>
      </main>
      {!noFooter && <Footer />}
      <ScrollToTopBtn />
    </div>
  );
}
