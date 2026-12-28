import { BrowserRouter, Route, Routes, useParams } from 'react-router-dom';
import { MuseumLayout } from './components/layout/MuseumLayout';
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

export function App() {
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  );
}

export default App;
