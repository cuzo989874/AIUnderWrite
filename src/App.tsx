import { Routes, Route } from 'react-router-dom';
import Layout from './layouts/Layout';
import ProjectManagement from './pages/ProjectManagement';
import TranslationPage from './pages/TranslationPage';
import ProjectPage from './pages/ProjectPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<ProjectManagement />} />
        <Route path="projects" element={<ProjectManagement />} />
        <Route
          path="projects/:projectId"
          element={<ProjectPage />}
        />
        <Route
          path="projects/:projectId/dependencies/:dependencyId/translate"
          element={<TranslationPage />}
        />
      </Route>
    </Routes>
  );
}

export default App;

