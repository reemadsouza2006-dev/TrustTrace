import { useEffect, useState } from 'react';
import { FileWarning, Home as HomeIcon, Image, Link2, MessageSquare, Siren } from 'lucide-react';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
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

const read = () => (ROUTES.find((r) => r.id === window.location.hash.slice(1)) || ROUTES[0]).id;

export default function App() {
  const [id, setId] = useState(read);
  const [sessionHistory, setSessionHistory] = useState([]);
  useEffect(() => {
    const onHash = () => { setId(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const { Page } = ROUTES.find((r) => r.id === id);
  return (
    <Layout nav={ROUTES} current={id}>
      <Page history={sessionHistory} onRecordScan={(entry) => setSessionHistory((prev) => [...prev, entry])} />
    </Layout>
  );
}
