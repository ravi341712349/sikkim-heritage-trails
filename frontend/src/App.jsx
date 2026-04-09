import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ScrollToTop } from './components/layout/PageLayout';
import HomePage from './pages/HomePage';
import MonasteriesPage from './pages/MonasteriesPage';
import MonasteryDetailPage from './pages/MonasteryDetailPage';
import FestivalsPage from './pages/FestivalsPage';
import TripPlannerPage from './pages/TripPlannerPage';
import GalleryPage from './pages/GalleryPage';
import ProfilePage from './pages/ProfilePage';
import { AboutPage, LoginPage } from './pages/StaticPages';
import { AdminLoginPage, AdminPanel } from './pages/AdminPages';

function DesktopExperienceGate({ children }) {
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= 1100);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1100);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!isDesktop) {
    return (
      <div className="desktop-only-screen">
        <div className="desktop-only-panel">
          <p className="apple-eyebrow mb-4">Desktop Recommended</p>
          <h1 className="apple-title mb-4">Open this website on a PC display.</h1>
          <p className="apple-copy max-w-2xl mx-auto">
            This version is intentionally optimized for larger screens to preserve the visual layout, monastery imagery, and premium reading experience.
          </p>
        </div>
      </div>
    );
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              fontFamily: 'Cormorant Garamond, serif',
              fontSize: '15px',
              background: 'var(--surface-2)',
              color: 'var(--text-base)',
              border: '1px solid var(--border)',
              borderRadius: '18px',
            },
            success: { iconTheme: { primary: 'var(--gold)', secondary: 'var(--ink)' } },
          }}
        />
        <DesktopExperienceGate>
          <Routes>
            <Route path="/"                       element={<HomePage />} />
            <Route path="/monasteries"            element={<MonasteriesPage />} />
            <Route path="/monasteries/:id"        element={<MonasteryDetailPage />} />
            <Route path="/festivals"              element={<FestivalsPage />} />
            <Route path="/trip-planner"           element={<TripPlannerPage />} />
            <Route path="/gallery"                element={<GalleryPage />} />
            <Route path="/about"                  element={<AboutPage />} />
            <Route path="/login"                  element={<LoginPage />} />
            <Route path="/profile"                element={<ProfilePage />} />
            <Route path="/monastery-admin-2026"   element={<AdminLoginPage />} />
            <Route path="/monastery-admin-2026/*" element={<AdminPanel />} />
          </Routes>
        </DesktopExperienceGate>
      </AuthProvider>
    </BrowserRouter>
  );
}
