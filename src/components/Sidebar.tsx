import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, Layout } from '@lobehub/ui';
import { Home, Folder, MessageSquare } from 'lucide-react';
import type { MenuProps } from '@lobehub/ui';
import type { Project, Chat } from '../types/project';

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [recentChats, setRecentChats] = useState<Array<{ chat: Chat; projectId: string; projectName: string }>>([]);

  useEffect(() => {
    // 從 localStorage 載入所有專案並獲取最近三筆對話
    const projects: Project[] = JSON.parse(localStorage.getItem('projects') || '[]');
    const allChats: Array<{ chat: Chat; projectId: string; projectName: string }> = [];

    projects.forEach((project) => {
      if (project.chats && project.chats.length > 0) {
        project.chats.forEach((chat) => {
          allChats.push({
            chat,
            projectId: project.id,
            projectName: project.name,
          });
        });
      }
    });

    // 按更新時間排序，取最近三筆
    const sortedChats = allChats.sort(
      (a, b) => new Date(b.chat.updatedAt).getTime() - new Date(a.chat.updatedAt).getTime()
    );
    setRecentChats(sortedChats.slice(0, 3));
  }, [location.pathname]); // 當路徑變化時重新載入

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

  const handleChatClick = (projectId: string, chatId: string) => {
    navigate(`/projects/${projectId}/chat/${chatId}`);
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
      
      {/* 最近對話 */}
      {recentChats.length > 0 && (
        <div
          style={{
            borderTop: '1px solid var(--border)',
            padding: '16px',
            marginTop: '8px',
          }}
        >
          <div
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '12px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            最近對話
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {recentChats.map(({ chat, projectId, projectName }) => (
              <div
                key={chat.id}
                onClick={() => handleChatClick(projectId, chat.id)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  backgroundColor: location.pathname.includes(`/chat/${chat.id}`)
                    ? 'var(--bg-hover)'
                    : 'transparent',
                  transition: 'background-color 0.2s',
                  border: '1px solid transparent',
                }}
                onMouseEnter={(e) => {
                  if (!location.pathname.includes(`/chat/${chat.id}`)) {
                    e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!location.pathname.includes(`/chat/${chat.id}`)) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '4px',
                  }}
                >
                  <MessageSquare size={14} style={{ color: 'var(--text-secondary)' }} />
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 500,
                      color: 'var(--text)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      flex: 1,
                    }}
                  >
                    {chat.title}
                  </div>
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: 'var(--text-tertiary)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    marginLeft: '22px',
                  }}
                >
                  {projectName}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Layout.Sidebar>
  );
}

export default Sidebar;

