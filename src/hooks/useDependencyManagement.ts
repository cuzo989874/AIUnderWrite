import { useState, useEffect } from "react";
import { message } from "antd";
import type { UploadProps } from "antd";
import type { Dependency, Project } from "../types/project";
import { generateAISummary } from "../utils/aiUtils";

interface UseDependencyManagementProps {
  project: Project;
  projectId: string;
  onUpdate: (updatedProject: Project) => void;
}

export const useDependencyManagement = ({
  project,
  projectId,
  onUpdate,
}: UseDependencyManagementProps) => {
  const [dependencies, setDependencies] = useState<Dependency[]>(
    project.dependencies || []
  );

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

  const addTextDependency = (markdown: string) => {
    const newDependency: Dependency = {
      id: `dep-${Date.now()}`,
      type: "text",
      name: `Text Dependency ${dependencies.length + 1}`,
      content: markdown,
      createdAt: new Date().toISOString(),
      isGeneratingSummary: true,
      featureTags: [],
    };

    const updatedDependencies = [...dependencies, newDependency];
    setDependencies(updatedDependencies);
    saveProject(updatedDependencies);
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

  const handleFileUpload: UploadProps["onChange"] = (info) => {
    const { fileList } = info;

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
            featureTags: [],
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

  const deleteDependency = (dependencyId: string) => {
    const updatedDependencies = dependencies.filter(
      (d) => d.id !== dependencyId
    );
    setDependencies(updatedDependencies);
    saveProject(updatedDependencies);
    message.success("Dependency 已刪除");
  };

  const updateDependency = (updatedDependency: Dependency) => {
    const updatedDependencies = dependencies.map((d) =>
      d.id === updatedDependency.id ? updatedDependency : d
    );
    setDependencies(updatedDependencies);
    saveProject(updatedDependencies);
  };

  return {
    dependencies,
    addTextDependency,
    handleFileUpload,
    deleteDependency,
    updateDependency,
  };
};

