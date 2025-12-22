import { Routes, Route } from 'react-router-dom';
import Layout from './layouts/Layout';
import HomePage from './pages/HomePage';
import ProjectManagement from './pages/ProjectManagement';
import ProjectPage from './pages/ProjectPage';
import TranslationPage from './pages/TranslationPage';
import ChatPage from './pages/ChatPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<ProjectManagement />} />
        <Route path="projects" element={<ProjectManagement />} />
        <Route path="projects/:projectId" element={<ProjectPage />} />
        <Route
          path="projects/:projectId/dependencies/:dependencyId/translate"
          element={<TranslationPage />}
        />
        <Route
          path="projects/:projectId/chat/:chatId?"
          element={<ChatPage />}
        />
      </Route>
    </Routes>
  );
}

export default App;

