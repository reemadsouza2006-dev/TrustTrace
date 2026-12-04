import { useEffect, useState } from 'react';
import { FileWarning, Home as HomeIcon, Image, Link2, MessageSquare, Siren } from 'lucide-react';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import MessageScanner from './pages/MessageScanner.jsx';
import UrlScanner from './pages/UrlScanner.jsx';
import ComingSoon from './pages/ComingSoon.jsx';

// Single source of truth for routes + nav. Hash routing: no router dependency.
const soon = (title, icon, text) => () => <ComingSoon title={title} icon={icon} text={text} />;
const ROUTES = [
  { id: 'home', label: 'Home', icon: HomeIcon, Page: Home },
  { id: 'message', label: 'Message Scanner', icon: MessageSquare, Page: MessageScanner },
  { id: 'url', label: 'URL Scanner', icon: Link2, Page: UrlScanner },
  { id: 'screenshot', label: 'Screenshot Scanner', icon: Image, soon: true, Page: soon('Screenshot Scanner', Image, 'Upload a screenshot of a suspicious chat and have its text checked.') },
  { id: 'emergency', label: 'Emergency Help', icon: Siren, soon: true, Page: soon('Emergency Help', Siren, 'Step-by-step help if you have already shared details or sent money.') },
  { id: 'report', label: 'Report Cybercrime', icon: FileWarning, soon: true, Page: soon('Report Cybercrime', FileWarning, 'Guidance on reporting a scam to the authorities.') },
];

const read = () => (ROUTES.find((r) => r.id === window.location.hash.slice(1)) || ROUTES[0]).id;

export default function App() {
  const [id, setId] = useState(read);
  useEffect(() => {
    const onHash = () => { setId(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const { Page } = ROUTES.find((r) => r.id === id);
  return (
    <Layout nav={ROUTES} current={id}>
      <Page />
    </Layout>
  );
}
