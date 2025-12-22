import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import Layout from './layouts/Layout';
import ProjectManagement from './pages/ProjectManagement';
import TranslationPage from './pages/TranslationPage';
import ChatPage from './pages/ChatPage';

function ProjectRedirect() {
  const { projectId } = useParams<{ projectId: string }>();
  return <Navigate to={`/projects/${projectId}/chat`} replace />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<ProjectManagement />} />
        <Route path="projects" element={<ProjectManagement />} />
        {/* Redirect /projects/:projectId to chat */}
        <Route path="projects/:projectId" element={<ProjectRedirect />} />
        <Route
          path="projects/:projectId/dependencies/:dependencyId/translate"
          element={<TranslationPage />}
        />
        <Route
          path="projects/:projectId/chat"
          element={<ChatPage />}
        />
      </Route>
    </Routes>
  );
}

export default App;

