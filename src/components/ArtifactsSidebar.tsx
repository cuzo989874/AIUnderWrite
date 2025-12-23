import type { ReactNode } from "react";
import type { Artifact, Project } from "../types/project";
import { ArtifactsSidebarContent } from "./ArtifactsSidebarContent";
import { ExperimentOutlined } from "@ant-design/icons";
import type { SidebarId } from "./Sidebar";

interface ArtifactsSidebarProps {
  project: Project;
  artifacts: Artifact[];
  onToggle?: (id: SidebarId) => void;
}

export const ArtifactsSidebar = ({
  project,
  artifacts,
  onToggle,
}: ArtifactsSidebarProps) => {
  const handleClose = () => {
    onToggle?.("artifacts");
  };

  return (
    <ArtifactsSidebarContent
      artifacts={artifacts}
      onClose={handleClose}
    />
  );
};

// 包装组件，应用样式（从右侧弹出）
export const ArtifactsSidebarWrapper = ({
  offset,
  width,
  zIndex,
  children,
}: {
  offset: number;
  width: number;
  zIndex: number;
  children: ReactNode;
}) => {
  return (
    <div
      style={{
        position: "absolute",
        right: `${offset}px`,
        inset: "0 0 0 auto",
        width: `${width}px`,
        backgroundColor: "white",
        borderLeft: "1px solid rgb(224, 224, 224)",
        display: "flex",
        flexDirection: "column",
        zIndex: zIndex,
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
};

// 导出用于 Sidebar 的配置
export const artifactsSidebarConfig = {
  id: "artifacts" as SidebarId,
  icon: <ExperimentOutlined />,
  title: "Artifacts",
  width: 400,
};

