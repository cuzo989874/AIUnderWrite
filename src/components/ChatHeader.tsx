import { Button } from "antd";
import { ArrowLeftIcon } from "lucide-react";
import { FileTextOutlined } from "@ant-design/icons";
import type { Project, Chat } from "../types/project";
import Breadcrumb from "./Breadcrumb";

interface ChatHeaderProps {
  project: Project;
  chat: Chat;
  projectId: string;
  onBack: () => void;
  onOpenDependencies?: () => void;
}

export const ChatHeader = ({
  project,
  chat,
  projectId,
  onBack,
  onOpenDependencies,
}: ChatHeaderProps) => {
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
        {onOpenDependencies && (
          <Button
            type="default"
            icon={<FileTextOutlined />}
            onClick={onOpenDependencies}
          >
            Dependencies
          </Button>
        )}
      </div>
    </div>
  );
};

