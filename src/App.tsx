
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ChaletList } from './pages/ChaletList';
import { ChaletForm } from './pages/ChaletForm';
import { MediaList } from './pages/MediaList';
import { MediaForm } from './pages/MediaForm';
import { FAQList } from './pages/FAQList';
import { FAQForm } from './pages/FAQForm';
import { WhatsAppList } from './pages/WhatsAppList';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<ChaletList />} />
          <Route path="novo" element={<ChaletForm />} />
          <Route path="editar/:id" element={<ChaletForm />} />
          <Route path="media" element={<MediaList />} />
          <Route path="media/novo" element={<MediaForm />} />
          <Route path="media/editar/:id" element={<MediaForm />} />
          <Route path="faq" element={<FAQList />} />
          <Route path="faq/novo" element={<FAQForm />} />
          <Route path="faq/editar/:id" element={<FAQForm />} />
          <Route path="whatsapp" element={<WhatsAppList />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
