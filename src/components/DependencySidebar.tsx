import { Button, Dropdown, message, Upload } from "antd";
import {
  UploadOutlined,
  FileTextOutlined,
  PlusOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import type { UploadFile, UploadProps, MenuProps } from "antd";
import type { Dependency, Project } from "../types/project";
import { generateAISummary } from "../utils/aiUtils";
import { DependencyCard } from "./DependencyCard";
import { AddDependencyModal } from "./AddDependencyModal";
import { useState, useRef, useEffect } from "react";

interface DependencySidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  project: Project;
  projectId: string;
  onUpdate: (updatedProject: Project) => void;
  onLink?: (dependency: Dependency) => void;
}

export const DependencySidebar = ({
  isOpen,
  onToggle,
  project,
  projectId,
  onUpdate,
  onLink,
}: DependencySidebarProps) => {
  const [dependencies, setDependencies] = useState<Dependency[]>(
    project.dependencies || []
  );
  const [isTextModalOpen, setIsTextModalOpen] = useState(false);
  const [uploadFileList, setUploadFileList] = useState<UploadFile[]>([]);
  const uploadRef = useRef<any>(null);

  // 當 project 更新時，同步 dependencies
  useEffect(() => {
    setDependencies(project.dependencies || []);
  }, [project.dependencies]);

  const saveProject = (updatedDependencies: Dependency[]) => {
    const projects = JSON.parse(localStorage.getItem("projects") || "[]");
    const projectIndex = projects.findIndex((p: Project) => p.id === projectId);
    if (projectIndex !== -1) {
      projects[projectIndex].dependencies = updatedDependencies;
      localStorage.setItem("projects", JSON.stringify(projects));
      const updatedProject = projects[projectIndex];
      setDependencies(updatedDependencies);
      onUpdate(updatedProject);
    }
  };

  const handleAddText = () => {
    setIsTextModalOpen(true);
  };

  const handleTextModalOk = (markdown: string) => {
    const newDependency: Dependency = {
      id: `dep-${Date.now()}`,
      type: "text",
      name: `Text Dependency ${dependencies.length + 1}`,
      content: markdown,
      createdAt: new Date().toISOString(),
      isGeneratingSummary: true,
    };

    const updatedDependencies = [...dependencies, newDependency];
    setDependencies(updatedDependencies);
    saveProject(updatedDependencies);
    setIsTextModalOpen(false);
    message.success("純文字 Dependency 已建立，正在生成摘要...");

    // 自動調用 AI 總結
    generateAISummary(markdown)
      .then((summary) => {
        setDependencies((prevDeps) => {
          const updated = prevDeps.map((dep) =>
            dep.id === newDependency.id
              ? { ...dep, summary, isGeneratingSummary: false }
              : dep
          );
          saveProject(updated);
          return updated;
        });
        message.success("摘要已生成");
      })
      .catch((error) => {
        console.error("生成摘要失敗:", error);
        setDependencies((prevDeps) => {
          const updated = prevDeps.map((dep) =>
            dep.id === newDependency.id
              ? { ...dep, isGeneratingSummary: false }
              : dep
          );
          saveProject(updated);
          return updated;
        });
        message.error("生成摘要失敗");
      });
  };

  const handleTextModalCancel = () => {
    setIsTextModalOpen(false);
  };

  const handleFileUpload: UploadProps["onChange"] = (info) => {
    const { fileList } = info;
    setUploadFileList(fileList);

    setDependencies((prevDependencies) => {
      const newDependencies = [...prevDependencies];
      let hasNewFile = false;
      const newDependencyIds: string[] = [];

      fileList.forEach((file) => {
        if (
          file.status === "done" &&
          !newDependencies.find((d) => d.id === file.uid)
        ) {
          const newDependency: Dependency = {
            id: file.uid,
            type: "file",
            name: file.name || "Unknown File",
            file: file,
            createdAt: new Date().toISOString(),
            isGeneratingSummary: true,
          };
          newDependencies.push(newDependency);
          newDependencyIds.push(file.uid);
          hasNewFile = true;
          message.success(`${file.name} 已新增為 Dependency，正在生成摘要...`);
        }
      });

      if (hasNewFile) {
        saveProject(newDependencies);

        newDependencyIds.forEach((depId) => {
          const fileContent = `檔案：${fileList.find((f) => f.uid === depId)?.name || "Unknown"}`;
          generateAISummary(fileContent)
            .then((summary) => {
              setDependencies((prevDeps) => {
                const updated = prevDeps.map((dep) =>
                  dep.id === depId
                    ? { ...dep, summary, isGeneratingSummary: false }
                    : dep
                );
                saveProject(updated);
                return updated;
              });
            })
            .catch((error) => {
              console.error("生成摘要失敗:", error);
              setDependencies((prevDeps) => {
                const updated = prevDeps.map((dep) =>
                  dep.id === depId
                    ? { ...dep, isGeneratingSummary: false }
                    : dep
                );
                saveProject(updated);
                return updated;
              });
            });
        });
      }

      return newDependencies;
    });

    if (info.file.status === "error") {
      message.error(`${info.file.name} 檔案上傳失敗`);
    }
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

  const handleDeleteDependency = (dependencyId: string) => {
    const updatedDependencies = dependencies.filter(
      (d) => d.id !== dependencyId
    );
    setDependencies(updatedDependencies);
    saveProject(updatedDependencies);
    message.success("Dependency 已刪除");
  };

  const menuItems: MenuProps["items"] = [
    {
      key: "text",
      label: "純文字",
      icon: <FileTextOutlined />,
      onClick: handleAddText,
    },
    {
      key: "file",
      label: "上傳檔案",
      icon: <UploadOutlined />,
      onClick: () => {
        uploadRef.current?.click();
      },
    },
  ];

  return (
    <>
      {/* Icon Button - 當 sidebar 收折時顯示 */}
      {!isOpen && (
        <div
          style={{
            position: "absolute",
            left: 0,
            inset: "0 auto",
            width: "48px",
            backgroundColor: "white",
            borderRight: "1px solid rgb(224, 224, 224)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingTop: "16px",
            zIndex: 100,
          }}
        >
          <Button
            type="text"
            icon={<FileTextOutlined />}
            onClick={onToggle}
            style={{
              width: "40px",
              height: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            title="Dependencies"
          />
        </div>
      )}

      {/* Sidebar - 當展開時顯示 */}
      {isOpen && (
        <div
          style={{
            position: "absolute",
            left: 0,
            inset: "0 auto",
            width: "400px",
            backgroundColor: "white",
            borderRight: "1px solid rgb(224, 224, 224)",
            display: "flex",
            flexDirection: "column",
            zIndex: 100,
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "16px",
              borderBottom: "1px solid var(--border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
            }}
          >
            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600 }}>
              Dependencies ({dependencies.length})
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Dropdown
                menu={{ items: menuItems }}
                trigger={["click"]}
                placement="bottomRight"
              >
                <Button type="primary" size="small" icon={<PlusOutlined />}>
                  Add
                </Button>
              </Dropdown>
              <Button
                type="text"
                icon={<CloseOutlined />}
                onClick={onToggle}
                style={{
                  width: "32px",
                  height: "32px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                title="Close"
              />
            </div>
          </div>

          {/* Content */}
          <div
            style={{
              flex: 1,
              overflow: "auto",
              padding: "16px",
            }}
          >
            {/* 隱藏的檔案上傳元件 */}
            <div style={{ display: "none" }}>
              <Upload
                customRequest={customRequest}
                onChange={handleFileUpload}
                fileList={uploadFileList}
                multiple
                showUploadList={false}
              >
                <button ref={uploadRef} style={{ display: "none" }}>
                  上傳
                </button>
              </Upload>
            </div>

            {dependencies.length === 0 ? (
              <p
                style={{
                  color: "#999",
                  textAlign: "center",
                  padding: "40px 0",
                }}
              >
                還沒有 Dependency，點擊右上角的 Add 按鈕新增
              </p>
            ) : (
              <div
                style={{ display: "flex", flexDirection: "column", gap: "16px" }}
              >
                {[...dependencies]
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((dependency) => (
                    <DependencyCard
                      key={dependency.id}
                      dependency={dependency}
                      projectId={projectId}
                      onDelete={handleDeleteDependency}
                      onLink={onLink}
                    />
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      <AddDependencyModal
        open={isTextModalOpen}
        onOk={handleTextModalOk}
        onCancel={handleTextModalCancel}
      />
    </>
  );
};

