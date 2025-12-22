import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Folder, Home, ChevronRight, ChevronDown, FileText } from "lucide-react";
import { Divider } from "antd";

import { Header, Layout, Menu, MenuProps } from "@lobehub/ui";
import type { Project } from "../types/project";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());

  useEffect(() => {
    // 從 localStorage 載入專案列表
    const loadProjects = () => {
      const savedProjects = JSON.parse(localStorage.getItem('projects') || '[]');
      setProjects(savedProjects);
    };

    loadProjects();

    // 監聽 localStorage 變化（當其他頁面更新項目時）
    const handleStorageChange = () => {
      loadProjects();
    };

    window.addEventListener('storage', handleStorageChange);
    
    // 定期檢查 localStorage（因為同頁面的 localStorage 變化不會觸發 storage 事件）
    const interval = setInterval(loadProjects, 1000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  // 當路徑包含項目 ID 時，自動展開該項目並折叠其他項目
  useEffect(() => {
    const projectIdMatch = location.pathname.match(/\/projects\/([^/]+)/);
    if (projectIdMatch) {
      const projectId = projectIdMatch[1];
      // 只展開當前項目，折叠其他項目
      setExpandedProjects(new Set([projectId]));
    }
  }, [location.pathname]);

  const menuItems: MenuProps["items"] = [
    {
      key: "/",
      icon: Home,
      label: "首頁",
    },
  ];

  const handleMenuClick: MenuProps["onClick"] = (e) => {
    navigate(e.key);
  };

  const handleProjectClick = (e: React.MouseEvent, projectId: string) => {
    e.stopPropagation();
    // 如果當前項目已展開，則折叠它；否則展開它並折叠其他項目
    setExpandedProjects((prev) => {
      if (prev.has(projectId)) {
        // 如果已展開，則折叠
        return new Set();
      } else {
        // 如果未展開，則展開當前項目並折叠其他項目
        return new Set([projectId]);
      }
    });
    // 導航到項目的 chat 頁面
    navigate(`/projects/${projectId}/chat`);
  };

  const handleDependencyClick = (e: React.MouseEvent, projectId: string, dependencyId: string) => {
    e.stopPropagation();
    // 導航到 dependency 的翻譯頁面（使用 replace 避免歷史記錄堆疊）
    navigate(`/projects/${projectId}/dependencies/${dependencyId}/translate`, { replace: true });
  };

  const isProjectExpanded = (projectId: string) => {
    return expandedProjects.has(projectId);
  };

  return (
    <Layout.Sidebar>
      <Menu
        mode="inline"
        selectedKeys={location.pathname === "/" ? ["/"] : []}
        items={menuItems}
        onClick={handleMenuClick}
      />
      <Divider style={{ margin: "8px 0" }} />
      <div style={{ padding: "0 16px" }}>
        {projects.length === 0 ? (
          <div style={{ color: "#999", fontSize: "12px", padding: "8px 0", textAlign: "center" }}>
            尚無專案
          </div>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {projects.map((project) => {
              const isExpanded = isProjectExpanded(project.id);
              const isActive = location.pathname.startsWith(`/projects/${project.id}`);
              const dependencies = project.dependencies || [];

              return (
                <li key={project.id} style={{ marginBottom: "4px" }}>
                  <div
                    onClick={(e) => handleProjectClick(e, project.id)}
                    style={{
                      padding: "8px 12px",
                      cursor: "pointer",
                      borderRadius: "4px",
                      backgroundColor: isActive ? "#e6f7ff" : "transparent",
                      color: isActive ? "#1890ff" : "inherit",
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = "#f5f5f5";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ flexShrink: 0 }}>
                        {isExpanded ? (
                          <ChevronDown size={14} />
                        ) : (
                          <ChevronRight size={14} />
                        )}
                      </div>
                      <div style={{ flexShrink: 0 }}>
                        <Folder size={16} />
                      </div>
                      <span style={{ fontSize: "14px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                        {project.name}
                      </span>
                    </div>
                  </div>
                  {isExpanded && dependencies.length > 0 && (
                    <ul style={{ listStyle: "none", padding: 0, margin: "4px 0 0 24px" }}>
                      {[...dependencies]
                        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                        .map((dependency) => (
                        <li
                          key={dependency.id}
                          onClick={(e) => handleDependencyClick(e, project.id, dependency.id)}
                          style={{
                            padding: "6px 12px",
                            cursor: "pointer",
                            borderRadius: "4px",
                            fontSize: "13px",
                            color: "#666",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#f5f5f5";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "transparent";
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <div style={{ flexShrink: 0 }}>
                              <FileText size={14} />
                            </div>
                            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                              {dependency.name}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Layout.Sidebar>
  );
}

function MainLayout() {
  const navigate = useNavigate();

  const handleLogoClick = () => {
    navigate("/");
  };

  return (
    <div style={{ overflow: "auto" }}>
      <Layout
        header={
          <Header
            logo={
              <h1
                onClick={handleLogoClick}
                style={{
                  whiteSpace: "nowrap",
                  textAlign: "center",
                  fontSize: "24px",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                AI Underwrite
              </h1>
            }
          />
        }
        sidebar={<Sidebar />}
      >
        <Outlet />
      </Layout>
    </div>
  );
}

export default MainLayout;
