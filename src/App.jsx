import { useEffect, useState } from 'react';
import { FileWarning, Home as HomeIcon, Image, Link2, MessageSquare, Siren } from 'lucide-react';
import Layout from './components/Layout.jsx';
import LandingCursor from './components/LandingCursor.jsx';
import BackgroundSystem from './components/BackgroundSystem.jsx';
import Home from './pages/Home.jsx';
import Landing from './pages/Landing.jsx';
import MessageScanner from './pages/MessageScanner.jsx';
import UrlScanner from './pages/UrlScanner.jsx';
import ScreenshotScanner from './pages/ScreenshotScanner.jsx';
import EmergencyHelp from './pages/EmergencyHelp.jsx';
import ReportCybercrime from './pages/ReportCybercrime.jsx';

// Single source of truth for routes + nav. Hash routing: no router dependency.
const ROUTES = [
  { id: 'home', label: 'Home', icon: HomeIcon, Page: Home },
  { id: 'message', label: 'Message Scanner', icon: MessageSquare, Page: MessageScanner },
  { id: 'url', label: 'URL Scanner', icon: Link2, Page: UrlScanner },
  { id: 'screenshot', label: 'Screenshot Scanner', icon: Image, Page: ScreenshotScanner },
  { id: 'emergency', label: 'Emergency Help', icon: Siren, Page: EmergencyHelp },
  { id: 'report', label: 'Report Cybercrime', icon: FileWarning, Page: ReportCybercrime },
];

const read = () => {
  const hash = window.location.hash.slice(1);
  if (!hash) return 'landing';
  return (ROUTES.find((r) => r.id === hash) || ROUTES[0]).id;
};

export default function App() {
  const [id, setId] = useState(read);
  const [activeSection, setActiveSection] = useState(() => (read() === 'landing' ? 'home' : read()));
  const [sessionHistory, setSessionHistory] = useState([]);

  useEffect(() => {
    const onHash = () => {
      const next = read();
      setId(next);
      if (next !== 'landing') {
        setActiveSection(next);
        setTimeout(() => {
          document.getElementById(next)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 40);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (id === 'landing') {
      document.documentElement.classList.remove('tt-app-snap');
      return;
    }
    document.documentElement.classList.add('tt-app-snap');
    const sections = ROUTES.map((r) => document.getElementById(r.id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) setActiveSection(visible[0].target.id);
      },
      { threshold: [0.25, 0.55] }
    );
    sections.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('tt-app-snap');
    };
  }, [id]);

  const variant = id === 'landing' ? 'landing' : activeSection === 'emergency' ? 'emergency' : 'app';
  const recordScan = (entry) => setSessionHistory((prev) => [...prev, entry]);

  return (
    <>
      <BackgroundSystem variant={variant} />
      <LandingCursor />
      {id === 'landing' ? (
        <Landing onExplore={() => { window.location.hash = '#home'; }} />
      ) : (
        <Layout nav={ROUTES} current={activeSection}>
          <div className="space-y-12">
            {ROUTES.map(({ id: secId, Page }) => (
              <section key={secId} id={secId} className="tt-app-section py-4">
                <Page history={sessionHistory} onRecordScan={recordScan} />
              </section>
            ))}
          </div>
        </Layout>
      )}
    </>
  );
}
