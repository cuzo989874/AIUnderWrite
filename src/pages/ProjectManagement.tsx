import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@lobehub/ui";

import { Divider } from "antd";

import { EyeIcon, PlusIcon, TrashIcon } from "lucide-react";
import type { Project } from "../types/project";

function ProjectItem({ 
  project, 
  onView, 
  onDelete 
}: { 
  project: Project;
  onView: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <li
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid #e0e0e0",
        padding: "8px 0",
      }}
    >
      <div>
        <Link to={`/projects/${project.id}`} style={{ textDecoration: "none", color: "inherit" }}>
          <h3>{project.name}</h3>
        </Link>
        <p style={{ color: "#666" }}>
          {project.description || "No description"}
        </p>
        <p style={{ color: "#999", fontSize: "12px" }}>
          Created: {new Date(project.createdAt).toLocaleDateString()}
        </p>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
      <Button
          type="primary"
          icon={<EyeIcon size={16} />}
          color="blue"
          size="small"
          onClick={() => onView(project.id)}
        >
          查看
        </Button>
        <Button
          type="primary"
          icon={<TrashIcon size={16} />}
          size="small"
          danger
          onClick={() => onDelete(project.id)}
        >
          Delete
        </Button>
      </div>
    </li>
  );
}

function ProjectManagement() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    // 從 localStorage 載入專案列表
    const savedProjects = JSON.parse(localStorage.getItem('projects') || '[]');
    setProjects(savedProjects);
  }, []);

  const handleCreateProject = () => {
    // 產生新的專案 ID
    const newProjectId = `project-${Date.now()}`;
    const now = new Date().toISOString();
    
    // 創建新的專案物件
    const newProject: Project = {
      id: newProjectId,
      name: `新專案 ${new Date().toLocaleDateString()}`,
      description: "",
      createdAt: now,
      dependencies: [],
    };
    
    // 從 localStorage 載入現有專案列表
    const savedProjects = JSON.parse(localStorage.getItem('projects') || '[]');
    
    // 添加新專案到列表
    const updatedProjects = [...savedProjects, newProject];
    
    // 保存到 localStorage
    localStorage.setItem('projects', JSON.stringify(updatedProjects));
    
    // 更新狀態
    setProjects(updatedProjects);
    
    // 導航到新專案頁面
    navigate(`/projects/${newProjectId}`);
  };

  const handleViewProject = (projectId: string) => {
    // 導航到專案頁面
    navigate(`/projects/${projectId}`);
  };

  const handleDeleteProject = (projectId: string) => {
    const updatedProjects = projects.filter((p) => p.id !== projectId);
    setProjects(updatedProjects);
    localStorage.setItem('projects', JSON.stringify(updatedProjects));
  };

  return (
    <div style={{ padding: "8px 24px" }}>
      <h1 style={{ marginBottom: 16 }}>AI Underwrite</h1>
      <p style={{ color: "#666", marginBottom: 16 }}>
        管理您的專案，建立新專案並上傳檔案進行分析
      </p>
      <Button 
        type="primary" 
        icon={<PlusIcon size={16} />}
        onClick={handleCreateProject}
      >
        新專案
      </Button>
      <Divider />
      {projects.length === 0 ? (
        <p style={{ color: "#999", textAlign: "center", padding: "40px 0" }}>
          尚未有專案，請點擊按鈕來建立您的第一個專案
        </p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {projects.map((project) => (
            <ProjectItem
              key={project.id}
              project={project}
              onView={handleViewProject}
              onDelete={handleDeleteProject}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

export default ProjectManagement;
