import { Routes, Route } from 'react-router-dom';
import Layout from './layouts/Layout';
import HomePage from './pages/HomePage';
import ProjectManagement from './pages/ProjectManagement';
import ProjectPage from './pages/ProjectPage';
import TranslationPage from './pages/TranslationPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="projects" element={<ProjectManagement />} />
        <Route path="projects/:projectId" element={<ProjectPage />} />
        <Route
          path="projects/:projectId/dependencies/:dependencyId/translate"
          element={<TranslationPage />}
        />
      </Route>
    </Routes>
  );
}

export default App;

