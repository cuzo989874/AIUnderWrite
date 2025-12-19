import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, Layout } from '@lobehub/ui';
import { Home, Folder } from 'lucide-react';
import type { MenuProps } from '@lobehub/ui';

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems: MenuProps['items'] = [
    {
      key: '/',
      icon: Home,
      label: '首頁',
    },
    {
      key: '/projects',
      icon: Folder,
      label: 'Project Management',
    },
  ];

  const handleMenuClick: MenuProps['onClick'] = (e) => {
    navigate(e.key);
  };

  return (
    <Layout.Sidebar
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        width: 240,
      }}
    >
      <div
        style={{
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text)',
          fontSize: '18px',
          fontWeight: 'bold',
          borderBottom: '1px solid var(--border)',
        }}
      >
        AIUnderwrite
      </div>
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={handleMenuClick}
        style={{ borderRight: 0 }}
      />
    </Layout.Sidebar>
  );
}

export default Sidebar;

