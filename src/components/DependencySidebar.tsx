import { useState, type ReactNode } from "react";
import type { UploadFile, UploadProps } from "antd";
import type { Dependency, Project } from "../types/project";
import { useDependencyManagement } from "../hooks/useDependencyManagement";
import { DependencySidebarContent } from "./DependencySidebarContent";
import { AddDependencyModal } from "./AddDependencyModal";
import { CloudUploadOutlined } from "@ant-design/icons";
import type { SidebarId } from "./Sidebar";

interface DependencySidebarProps {
  project: Project;
  projectId: string;
  onUpdate: (updatedProject: Project) => void;
  onLink?: (dependency: Dependency) => void;
  onClick?: (dependency: Dependency) => void;
  onEdit?: (dependency: Dependency) => void;
  onToggle?: (id: SidebarId) => void;
}

export const DependencySidebar = ({
  project,
  projectId,
  onUpdate,
  onLink,
  onClick,
  onEdit,
  onToggle,
}: DependencySidebarProps) => {
  const [isTextModalOpen, setIsTextModalOpen] = useState(false);
  const [uploadFileList, setUploadFileList] = useState<UploadFile[]>([]);

  const {
    dependencies,
    addTextDependency,
    handleFileUpload: handleFileUploadBase,
    deleteDependency,
  } = useDependencyManagement({
    project,
    projectId,
    onUpdate,
  });

  const handleAddText = () => {
    setIsTextModalOpen(true);
  };

  const handleTextModalOk = (markdown: string) => {
    addTextDependency(markdown);
    setIsTextModalOpen(false);
  };

  const handleTextModalCancel = () => {
    setIsTextModalOpen(false);
  };

  const handleFileUpload: UploadProps["onChange"] = (info) => {
    setUploadFileList(info.fileList);
    handleFileUploadBase(info);
  };

  const customRequest: UploadProps["customRequest"] = async (options) => {
    const { onSuccess, onError, file } = options;

    try {
      setTimeout(() => {
        onSuccess?.({
          url: URL.createObjectURL(file as File),
          name: (file as File).name,
        });
      }, 1000);
    } catch (error) {
      onError?.(error as Error);
    }
  };

  const handleClose = () => {
    onToggle?.("dependencies");
  };

  return (
    <>
      <DependencySidebarContent
        dependencies={dependencies}
        onClose={handleClose}
        onAddText={handleAddText}
        onFileUpload={handleFileUpload}
        onDelete={deleteDependency}
        onLink={onLink}
        onClick={onClick}
        onEdit={onEdit}
        customRequest={customRequest}
        uploadFileList={uploadFileList}
      />

      <AddDependencyModal
        open={isTextModalOpen}
        onOk={handleTextModalOk}
        onCancel={handleTextModalCancel}
      />
    </>
  );
};

// 包装组件，应用样式
export const DependencySidebarWrapper = ({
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
        left: `${offset}px`,
        inset: "0 auto 0 48px",
        width: `${width}px`,
        backgroundColor: "white",
        borderRight: "1px solid rgb(224, 224, 224)",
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
export const dependencySidebarConfig = {
  id: "dependencies" as SidebarId,
  icon: <CloudUploadOutlined />,
  title: "Dependencies",
  width: 400,
};
