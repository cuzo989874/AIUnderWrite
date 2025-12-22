import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@lobehub/ui";
import { Upload, message, Modal, Dropdown } from "antd";
import {
  UploadOutlined,
  FileTextOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { ArrowLeftIcon, TrashIcon } from "lucide-react";
import type { UploadFile, UploadProps, MenuProps } from "antd";
import "@toast-ui/editor/dist/toastui-editor.css";
import { Editor } from "@toast-ui/react-editor";
import ReactMarkdown from "react-markdown";

interface Dependency {
  id: string;
  type: "file" | "text";
  name: string;
  content?: string; // 純文字內容（markdown）
  file?: UploadFile; // 檔案物件
  createdAt: string;
}

interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  dependencies: Dependency[];
}

function ProjectPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [dependencies, setDependencies] = useState<Dependency[]>([]);
  const [isTextModalOpen, setIsTextModalOpen] = useState(false);
  const [uploadFileList, setUploadFileList] = useState<UploadFile[]>([]);
  const uploadRef = useRef<any>(null);
  const editorRef = useRef<Editor>(null);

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
  }, [projectId, navigate]);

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

  const handleTextModalOk = () => {
    const markdown = editorRef.current?.getInstance().getMarkdown() || "";
    if (!markdown.trim()) {
      message.warning("請輸入內容");
      return;
    }

    const newDependency: Dependency = {
      id: `dep-${Date.now()}`,
      type: "text",
      name: `Text Dependency ${dependencies.length + 1}`,
      content: markdown,
      createdAt: new Date().toISOString(),
    };

    const updatedDependencies = [...dependencies, newDependency];
    setDependencies(updatedDependencies);
    saveProject(updatedDependencies);
    setIsTextModalOpen(false);
    // 清空編輯器
    editorRef.current?.getInstance().reset();
    message.success("純文字 Dependency 已建立");
  };

  const handleTextModalCancel = () => {
    setIsTextModalOpen(false);
    // 清空編輯器
    editorRef.current?.getInstance().reset();
  };

  const handleFileUpload: UploadProps["onChange"] = (info) => {
    const { fileList } = info;
    setUploadFileList(fileList);

    // 當檔案上傳成功時，新增到 dependencies
    setDependencies((prevDependencies) => {
      const newDependencies = [...prevDependencies];
      let hasNewFile = false;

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
          };
          newDependencies.push(newDependency);
          hasNewFile = true;
          message.success(`${file.name} 已新增為 Dependency`);
        }
      });

      if (hasNewFile) {
        saveProject(newDependencies);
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
          gap: "16px",
        }}
      >
        <Button
          icon={<ArrowLeftIcon size={16} />}
          onClick={() => navigate("/projects")}
        >
          返回
        </Button>
        <h2 style={{ margin: 0 }}>{project.name}</h2>
      </div>

      {/* 大的 Add 按钮 */}
      <div
        style={{
          marginBottom: "16px",
        }}
      >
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

      {/* 隱藏的檔案上傳元件 */}
      <div style={{ display: "none" }}>
        <Upload
          customRequest={customRequest}
          onChange={handleFileUpload}
          fileList={uploadFileList}
          multiple
          showUploadList={false}
        >
          {/* 使用 antd Button 因為需要 ref 支援，且是 Upload 元件的特殊用法 */}
          <button ref={uploadRef} style={{ display: "none" }}>
            上傳
          </button>
        </Upload>
      </div>

      {/* Dependency 列表 */}
      <div>
        <h3 style={{ marginBottom: "16px" }}>
          Dependencies ({dependencies.length})
        </h3>
        {dependencies.length === 0 ? (
          <p style={{ color: "#999", textAlign: "center", padding: "40px 0" }}>
            還沒有 Dependency，點擊上方的 Add 按鈕新增
          </p>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {dependencies.map((dependency) => (
              <div
                key={dependency.id}
                style={{
                  border: "1px solid #e0e0e0",
                  borderRadius: "8px",
                  padding: "16px",
                  backgroundColor: "#fafafa",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "12px",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "8px",
                      }}
                    >
                      {dependency.type === "file" ? (
                        <FileTextOutlined style={{ color: "#1890ff" }} />
                      ) : (
                        <FileTextOutlined style={{ color: "#52c41a" }} />
                      )}
                      <h4 style={{ margin: 0 }}>{dependency.name}</h4>
                      <span
                        style={{
                          fontSize: "12px",
                          color: "#999",
                          padding: "2px 8px",
                          backgroundColor:
                            dependency.type === "file" ? "#e6f7ff" : "#f6ffed",
                          borderRadius: "4px",
                        }}
                      >
                        {dependency.type === "file" ? "檔案" : "純文字"}
                      </span>
                    </div>
                    <p style={{ color: "#666", fontSize: "12px", margin: 0 }}>
                      Created: {new Date(dependency.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <Button
                    type="text"
                    danger
                    size="small"
                    onClick={() => handleDeleteDependency(dependency.id)}
                  >
                    <TrashIcon size={16} />
                  </Button>
                </div>

                {dependency.type === "text" && dependency.content && (
                  <div
                    style={{
                      marginTop: "12px",
                      padding: "20px",
                      backgroundColor: "#fff",
                      borderRadius: "8px",
                      border: "1px solid #e0e0e0",
                      lineHeight: "1.8",
                      fontSize: "15px",
                      color: "#333",
                    }}
                  >
                    <ReactMarkdown
                      components={{
                        h1: ({ node, ...props }) => (
                          <h1
                            style={{
                              fontSize: "28px",
                              fontWeight: "bold",
                              marginTop: "24px",
                              marginBottom: "16px",
                              color: "#1a1a1a",
                            }}
                            {...props}
                          />
                        ),
                        h2: ({ node, ...props }) => (
                          <h2
                            style={{
                              fontSize: "24px",
                              fontWeight: "bold",
                              marginTop: "20px",
                              marginBottom: "14px",
                              color: "#1a1a1a",
                            }}
                            {...props}
                          />
                        ),
                        h3: ({ node, ...props }) => (
                          <h3
                            style={{
                              fontSize: "20px",
                              fontWeight: "600",
                              marginTop: "18px",
                              marginBottom: "12px",
                              color: "#1a1a1a",
                            }}
                            {...props}
                          />
                        ),
                        p: ({ node, ...props }) => (
                          <p
                            style={{ marginBottom: "16px", lineHeight: "1.8" }}
                            {...props}
                          />
                        ),
                        ul: ({ node, ...props }) => (
                          <ul
                            style={{
                              marginBottom: "16px",
                              paddingLeft: "24px",
                              lineHeight: "1.8",
                            }}
                            {...props}
                          />
                        ),
                        ol: ({ node, ...props }) => (
                          <ol
                            style={{
                              marginBottom: "16px",
                              paddingLeft: "24px",
                              lineHeight: "1.8",
                            }}
                            {...props}
                          />
                        ),
                        li: ({ node, ...props }) => (
                          <li style={{ marginBottom: "8px" }} {...props} />
                        ),
                        blockquote: ({ node, ...props }) => (
                          <blockquote
                            style={{
                              borderLeft: "4px solid #1890ff",
                              padding: "12px 16px",
                              margin: "16px 0",
                              color: "#666",
                              fontStyle: "italic",
                              backgroundColor: "#f5f5f5",
                              borderRadius: "4px",
                            }}
                            {...props}
                          />
                        ),
                        code: ({ node, inline, ...props }: any) =>
                          inline ? (
                            <code
                              style={{
                                backgroundColor: "#f5f5f5",
                                padding: "2px 6px",
                                borderRadius: "3px",
                                fontSize: "14px",
                                fontFamily:
                                  'Monaco, Consolas, "Courier New", monospace',
                                color: "#e83e8c",
                              }}
                              {...props}
                            />
                          ) : (
                            <code
                              style={{
                                display: "block",
                                backgroundColor: "#f5f5f5",
                                padding: "12px",
                                borderRadius: "4px",
                                fontSize: "14px",
                                fontFamily:
                                  'Monaco, Consolas, "Courier New", monospace',
                                overflow: "auto",
                                marginBottom: "16px",
                              }}
                              {...props}
                            />
                          ),
                        a: ({ node, ...props }) => (
                          <a
                            style={{ color: "#1890ff", textDecoration: "none" }}
                            {...props}
                          />
                        ),
                        strong: ({ node, ...props }) => (
                          <strong
                            style={{ fontWeight: "600", color: "#1a1a1a" }}
                            {...props}
                          />
                        ),
                        em: ({ node, ...props }) => (
                          <em
                            style={{ fontStyle: "italic", color: "#555" }}
                            {...props}
                          />
                        ),
                        hr: ({ node, ...props }) => (
                          <hr
                            style={{
                              border: "none",
                              borderTop: "1px solid #e0e0e0",
                              margin: "24px 0",
                            }}
                            {...props}
                          />
                        ),
                        table: ({ node, ...props }) => (
                          <table
                            style={{
                              width: "100%",
                              borderCollapse: "collapse",
                              marginBottom: "16px",
                              border: "1px solid #e0e0e0",
                            }}
                            {...props}
                          />
                        ),
                        th: ({ node, ...props }) => (
                          <th
                            style={{
                              padding: "12px",
                              backgroundColor: "#f5f5f5",
                              border: "1px solid #e0e0e0",
                              textAlign: "left",
                              fontWeight: "600",
                            }}
                            {...props}
                          />
                        ),
                        td: ({ node, ...props }) => (
                          <td
                            style={{
                              padding: "12px",
                              border: "1px solid #e0e0e0",
                            }}
                            {...props}
                          />
                        ),
                      }}
                    >
                      {dependency.content}
                    </ReactMarkdown>
                  </div>
                )}

                {dependency.type === "file" && dependency.file && (
                  <div
                    style={{
                      marginTop: "12px",
                      padding: "12px",
                      backgroundColor: "#fff",
                      borderRadius: "4px",
                      border: "1px solid #e0e0e0",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <FileTextOutlined />
                      <span>{dependency.file.name}</span>
                      {dependency.file.size && (
                        <span style={{ color: "#999", fontSize: "12px" }}>
                          ({(dependency.file.size / 1024).toFixed(2)} KB)
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 純文字 Modal */}
      <Modal
        title="建立純文字 Dependency"
        open={isTextModalOpen}
        onOk={handleTextModalOk}
        onCancel={handleTextModalCancel}
        width={900}
        okText="建立"
        cancelText="取消"
        styles={{ body: { padding: "24px" } }}
      >
        <div style={{ marginTop: "16px" }}>
          <Editor
            ref={editorRef}
            initialValue=""
            height="400px"
            initialEditType="wysiwyg"
            useCommandShortcut={true}
            hideModeSwitch={false}
            toolbarItems={[
              ["heading", "bold", "italic", "strike"],
              ["hr", "quote"],
              ["ul", "ol", "task", "indent", "outdent"],
              ["table", "image", "link"],
              ["code", "codeblock"],
            ]}
          />
        </div>
      </Modal>
    </div>
  );
}

export default ProjectPage;
