import { BrowserRouter, Route, Routes, useParams } from 'react-router-dom';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { useSiteSettings } from './context/useSiteSettings';
import { MuseumLayout } from './components/layout/MuseumLayout';
import { ExhibitionModeModal } from './components/viewer/ExhibitionModeModal';
import { HomePage } from './pages/HomePage';
import { WorksPage } from './pages/WorksPage';
import { WorkDetailPage } from './pages/WorkDetailPage';
import { JournalPage } from './pages/JournalPage';
import { JournalDetailPage } from './pages/JournalDetailPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

function KeyedWorkDetail() {
  const { id } = useParams();
  return <WorkDetailPage key={id} />;
}

function KeyedJournalDetail() {
  const { id } = useParams();
  return <JournalDetailPage key={id} />;
}

function AppShell() {
  const { isExhibitionOpen, exhibitionArtworkId, closeExhibition } = useSiteSettings();

  return (
    <>
      <Routes>
        <Route path="/" element={<MuseumLayout />}>
          <Route index element={<HomePage />} />
          <Route path="works" element={<WorksPage />} />
          <Route path="works/:id" element={<KeyedWorkDetail />} />
          <Route path="journal" element={<JournalPage />} />
          <Route path="journal/:id" element={<KeyedJournalDetail />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="admin" element={<AdminPage />} />
        </Route>
      </Routes>

      {isExhibitionOpen && (
        <ExhibitionModeModal
          initialArtworkId={exhibitionArtworkId}
          onClose={closeExhibition}
        />
      )}
    </>
  );
}

export function App() {
  return (
    <SiteSettingsProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </SiteSettingsProvider>
  );
}

export default App;
