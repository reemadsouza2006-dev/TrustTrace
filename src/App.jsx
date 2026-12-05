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
  const [sessionHistory, setSessionHistory] = useState([]);
  useEffect(() => {
    const onHash = () => { setId(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const Page = id === 'landing' ? null : ROUTES.find((r) => r.id === id).Page;
  const variant = id === 'landing' ? 'landing' : id === 'emergency' ? 'emergency' : 'app';
  return (
    <>
      <BackgroundSystem variant={variant} />
      <LandingCursor />
      {id === 'landing' ? (
        <Landing onExplore={() => { window.location.hash = '#home'; }} />
      ) : (
        <Layout nav={ROUTES} current={id}>
          <Page history={sessionHistory} onRecordScan={(entry) => setSessionHistory((prev) => [...prev, entry])} />
        </Layout>
      )}
    </>
  );
}
