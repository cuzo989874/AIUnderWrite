import { Button } from "antd";
import { ArrowLeftIcon } from "lucide-react";
import type { Project, Chat } from "../types/project";
import Breadcrumb from "./Breadcrumb";

interface ProjectHeaderProps {
  project: Project;
  chat: Chat;
  projectId: string;
  onBack: () => void;
}

export const ProjectHeader = ({
  project,
  chat,
  projectId,
  onBack,
}: ProjectHeaderProps) => {
  const breadcrumbItems = [
    { title: "Project Management", path: "/projects" },
    { title: project.name, path: `/projects/${projectId}` },
    { title: chat.title },
  ];

  return (
    <div
      style={{
        padding: "16px",
        borderBottom: "1px solid #e0e0e0",
        backgroundColor: "#fff",
      }}
    >
      <Breadcrumb items={breadcrumbItems} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Button icon={<ArrowLeftIcon size={16} />} onClick={onBack}>
            返回
          </Button>
          <h2 style={{ margin: 0 }}>{chat.title}</h2>
        </div>
      </div>
    </div>
  );
};

