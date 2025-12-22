import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@lobehub/ui";
import { Upload, message, Dropdown, Card } from "antd";
import {
  UploadOutlined,
  FileTextOutlined,
  PlusOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import { ArrowLeftIcon } from "lucide-react";
import type { UploadFile, UploadProps, MenuProps } from "antd";
import type { Dependency, Project, Chat } from "../types/project";
import { generateAISummary } from "../utils/aiUtils";
import { DependencyCard } from "../components/DependencyCard";
import { AddDependencyModal } from "../components/AddDependencyModal";

function ProjectPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [project, setProject] = useState<Project | null>(null);
  const [dependencies, setDependencies] = useState<Dependency[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [isTextModalOpen, setIsTextModalOpen] = useState(false);
  const [uploadFileList, setUploadFileList] = useState<UploadFile[]>([]);
  const uploadRef = useRef<any>(null);

  useEffect(() => {
    if (!projectId) {
      navigate("/projects");
      return;
    }

    // 從 localStorage 載入專案資料
    const projects = JSON.parse(localStorage.getItem("projects") || "[]");
    const foundProject = projects.find((p: Project) => p.id === projectId);

    if (foundProject) {
      setProject(foundProject);
      setDependencies(foundProject.dependencies || []);
      setChats(foundProject.chats || []);
    } else {
      // 如果專案不存在，建立新專案
      const newProject: Project = {
        id: projectId,
        name: `Project ${projectId}`,
        description: "",
        createdAt: new Date().toISOString(),
        dependencies: [],
      };
      setProject(newProject);
      // 儲存到 localStorage
      projects.push(newProject);
      localStorage.setItem("projects", JSON.stringify(projects));
    }
  }, [projectId, navigate, location.pathname]);

  const saveProject = (updatedDependencies: Dependency[]) => {
    if (!project) return;

    const projects = JSON.parse(localStorage.getItem("projects") || "[]");
    const projectIndex = projects.findIndex((p: Project) => p.id === projectId);
    if (projectIndex !== -1) {
      projects[projectIndex].dependencies = updatedDependencies;
      localStorage.setItem("projects", JSON.stringify(projects));
      setProject(projects[projectIndex]);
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

    // 當檔案上傳成功時，新增到 dependencies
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
        
        // 為每個新檔案自動調用 AI 總結
        // 注意：實際情況下需要先讀取檔案內容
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

  // 自訂上傳處理（目前只是模擬，實際應該呼叫後端 API）
  const customRequest: UploadProps["customRequest"] = async (options) => {
    const { onSuccess, onError, file } = options;

    try {
      // 這裡應該呼叫實際的上傳 API
      // 目前只是模擬成功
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

  const handleNewChat = () => {
    navigate(`/projects/${projectId}/chat`);
  };

  const handleChatClick = (chatId: string) => {
    navigate(`/projects/${projectId}/chat/${chatId}`);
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
        // 觸發檔案上傳
        uploadRef.current?.click();
      },
    },
  ];

  if (!project) {
    return <div>載入中...</div>;
  }

  return (
    <div
      style={{
        padding: "16px", 
        height: "calc(100dvh - 64px)",
        overflow: "auto",
      }}
    >
      <div
        style={{
          marginBottom: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Button
            icon={<ArrowLeftIcon size={16} />}
            onClick={() => navigate("/projects")}
          >
            返回
          </Button>
          <h2 style={{ margin: 0 }}>{project.name}</h2>
        </div>
        <Button
          type="primary"
          icon={<MessageOutlined />}
          onClick={handleNewChat}
        >
          與AI對話
        </Button>
      </div>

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

      {/* 對話列表 */}
      {chats.length > 0 && (
        <div style={{ marginBottom: "32px" }}>
          <h3 style={{ margin: 0, marginBottom: "16px" }}>
            對話記錄 ({chats.length})
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
              gap: "16px",
            }}
          >
            {chats
              .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
              .map((chat) => (
                <Card
                  key={chat.id}
                  hoverable
                  onClick={() => handleChatClick(chat.id)}
                  style={{ cursor: "pointer" }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "8px",
                    }}
                  >
                    <MessageOutlined style={{ color: "#1890ff" }} />
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: 600 }}>
                      {chat.title}
                    </h4>
                  </div>
                  <p
                    style={{
                      margin: 0,
                      color: "#999",
                      fontSize: "12px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {chat.messages.length > 0
                      ? chat.messages[chat.messages.length - 1].content.substring(0, 50)
                      : "空對話"}
                  </p>
                  <p
                    style={{
                      margin: "8px 0 0 0",
                      color: "#ccc",
                      fontSize: "11px",
                    }}
                  >
                    {new Date(chat.updatedAt).toLocaleString("zh-TW")}
                  </p>
                </Card>
              ))}
          </div>
        </div>
      )}

      {/* Dependency 列表 */}
      <div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "16px",
          }}
        >
          <h3 style={{ margin: 0 }}>
            Dependencies ({dependencies.length})
          </h3>
          <Dropdown
            menu={{ items: menuItems }}
            trigger={["click"]}
            placement="bottom"
          >
            <Button type="primary">
              <PlusOutlined size={18} />
              Add Dependency
            </Button>
          </Dropdown>
        </div>
        {dependencies.length === 0 ? (
          <p style={{ color: "#999", textAlign: "center", padding: "40px 0" }}>
            還沒有 Dependency，點擊右側的 Add Dependency 按鈕新增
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
                  projectId={projectId!}
                  onDelete={handleDeleteDependency}
                />
              ))}
          </div>
        )}
      </div>

      {/* 純文字 Modal */}
      <AddDependencyModal
        open={isTextModalOpen}
        onOk={handleTextModalOk}
        onCancel={handleTextModalCancel}
      />
    </div>
  );
}

export default ProjectPage;
