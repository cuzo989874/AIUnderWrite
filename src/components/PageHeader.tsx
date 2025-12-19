import { useLocation } from 'react-router-dom';
import { Header } from '@lobehub/ui';

const pageTitles: Record<string, string> = {
  '/': '首頁',
  '/projects': 'Project Management',
};

function PageHeader() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'AIUnderwrite';

  return (
    <Header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: 'var(--bg)',
        borderBottom: '1px solid var(--border)',
        padding: '8px 0px',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        marginLeft: 240,
      }}
    >
      <h1
        style={{
          fontSize: '20px',
          fontWeight: 600,
          margin: 0,
          color: 'var(--text)',
        }}
      >
        {title}
      </h1>
    </Header>
  );
}

export default PageHeader;

