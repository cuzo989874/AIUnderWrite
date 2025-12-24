import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { message, Spin } from "antd";
import type { Project, Chat, ChatMessage, Dependency, Artifact } from "../types/project";
import { generateAISummary, generateMockAIResponse } from "../utils/aiUtils";
import { ProjectHeader } from "../components/ProjectHeader";
import {
  DependencySidebar,
  DependencySidebarWrapper,
  dependencySidebarConfig,
} from "../components/DependencySidebar";
import {
  ArtifactsSidebarContent,
} from "../components/ArtifactsSidebarContent";
import {
  ChatSidebar,
  ChatSidebarWrapper,
  chatSidebarConfig,
} from "../components/ChatSidebar";
import {
  mockCreditReport,
  mockArtifacts,
  artifactsSidebarConfig,
} from "../components/ArtifactsSidebar";
import { DependencyDetailModal } from "../components/DependencyDetailModal";
import { DependencyEditModal } from "../components/DependencyEditModal";
import { ArtifactEditModal } from "../components/ArtifactEditModal";
import { Sidebar } from "../components/Sidebar";
import type { SidebarId } from "../components/Sidebar";
import { Workspace } from "../components/Workspace";

function ProjectPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [openSidebars, setOpenSidebars] = useState<Set<SidebarId>>(new Set(["dependencies", "chat", "artifacts"]));
  const [selectedDependency, setSelectedDependency] = useState<Dependency | null>(null);
  const [isDependencyDetailOpen, setIsDependencyDetailOpen] = useState(false);
  const [isDependencyEditOpen, setIsDependencyEditOpen] = useState(false);
  const [selectedArtifact, setSelectedArtifact] = useState<Artifact | null>(null);
  const [isArtifactEditOpen, setIsArtifactEditOpen] = useState(false);
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [workspaceItems, setWorkspaceItems] = useState<
    Array<{ type: "dependency"; data: Dependency } | { type: "artifact"; data: Artifact }>
  >([]);
  const [focusWorkspaceItemId, setFocusWorkspaceItemId] = useState<string | undefined>(undefined);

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
        
        // 載入 artifacts，如果沒有則使用 mock 數據
        if (foundProject.artifacts && foundProject.artifacts.length > 0) {
          // 檢查哪些 mock artifacts 已經存在
          const existingMockIds = new Set(
            foundProject.artifacts.map((a: Artifact) => a.id)
          );
          const missingMocks = mockArtifacts.filter(
            (mock) => !existingMockIds.has(mock.id)
          );
          // 將缺少的 mock artifacts 添加到開頭
          if (missingMocks.length > 0) {
            setArtifacts([...missingMocks, ...foundProject.artifacts]);
          } else {
            setArtifacts(foundProject.artifacts);
          }
        } else {
          // 如果沒有 artifacts，使用所有 mock 數據
          setArtifacts([...mockArtifacts]);
        }
        
        // 如果項目已有 chat，載入它；否則創建新 chat
        if (foundProject.chat) {
          setChat(foundProject.chat);
        } else {
        // 創建新對話並立即保存
        const newChat: Chat = {
          id: `chat-${Date.now()}`,
          title: "新對話",
          messages: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        // 保存到 localStorage
        const projectIndex = projects.findIndex((p: Project) => p.id === projectId);
        if (projectIndex !== -1) {
          projects[projectIndex].chat = newChat;
          localStorage.setItem("projects", JSON.stringify(projects));
          setProject(projects[projectIndex]);
        }
        
        setChat(newChat);
      }
    } else {
      message.error("專案不存在");
      navigate("/");
    }
  }, [projectId, navigate]);


  const saveChat = (updatedChat: Chat) => {
    if (!project) return;

    const projects = JSON.parse(localStorage.getItem("projects") || "[]");
    const projectIndex = projects.findIndex((p: Project) => p.id === projectId);
    if (projectIndex !== -1) {
      projects[projectIndex].chat = updatedChat;
      localStorage.setItem("projects", JSON.stringify(projects));
      setProject(projects[projectIndex]);
      setChat(updatedChat);
    }
  };

  const generateChatTitle = async (messages: ChatMessage[]) => {
    // 使用前幾條消息生成標題
    const conversationText = messages
      .slice(0, 3)
      .map((m) => `${m.role === "user" ? "用戶" : "AI"}: ${m.content}`)
      .join("\n");
    
    try {
      const summary = await generateAISummary(conversationText);
      // 從摘要中提取簡短標題（前50個字符）
      const title = summary.substring(0, 50).replace(/\n/g, " ").trim();
      return title || "新對話";
    } catch (error) {
      console.error("生成標題失敗:", error);
      return "新對話";
    }
  };


  const handleInsertMention = (dependency: Dependency) => {
    // 獲取當前光標位置（如果可能）
    const textArea = document.activeElement as HTMLTextAreaElement;
    const cursorPos = textArea?.selectionStart || inputValue.length;
    
    // 從光標位置向前查找最近的 @
    let lastAtIndex = -1;
    for (let i = cursorPos - 1; i >= 0; i--) {
      if (inputValue[i] === '@') {
        lastAtIndex = i;
        break;
      }
      // 如果遇到空格或換行，停止查找
      if (inputValue[i] === ' ' || inputValue[i] === '\n') {
        break;
      }
    }
    
    if (lastAtIndex !== -1) {
      // 找到 @ 後面的文本（直到光標位置），並移除它
      const beforeMention = inputValue.substring(0, lastAtIndex);
      const afterMention = inputValue.substring(cursorPos);
      const mentionText = `@${dependency.name} `;
      const newValue = beforeMention + mentionText + afterMention;
      setInputValue(newValue);
      
      // 設置光標位置到插入文本之後
      setTimeout(() => {
        if (textArea) {
          const newCursorPos = lastAtIndex + mentionText.length;
          textArea.setSelectionRange(newCursorPos, newCursorPos);
          textArea.focus();
        }
      }, 0);
    } else {
      // 如果沒有找到 @，直接在末尾添加
      const mentionText = `@${dependency.name} `;
      setInputValue(inputValue + mentionText);
    }
  };

  const handleLinkDependency = (dependency: Dependency) => {
    const mentionText = `@${dependency.name}`;
    if (inputValue.trim()) {
      setInputValue(inputValue + " " + mentionText);
    } else {
      setInputValue(mentionText);
    }
  };

  const handleInsertArtifactMention = (artifact: Artifact) => {
    // 獲取當前光標位置（如果可能）
    const textArea = document.activeElement as HTMLTextAreaElement;
    const cursorPos = textArea?.selectionStart || inputValue.length;
    
    // 從光標位置向前查找最近的 @
    let lastAtIndex = -1;
    for (let i = cursorPos - 1; i >= 0; i--) {
      if (inputValue[i] === '@') {
        lastAtIndex = i;
        break;
      }
      // 如果遇到空格或換行，停止查找
      if (inputValue[i] === ' ' || inputValue[i] === '\n') {
        break;
      }
    }
    
    if (lastAtIndex !== -1) {
      // 找到 @ 後面的文本（直到光標位置），並移除它
      const beforeMention = inputValue.substring(0, lastAtIndex);
      const afterMention = inputValue.substring(cursorPos);
      const mentionText = `@${artifact.name} `;
      const newValue = beforeMention + mentionText + afterMention;
      setInputValue(newValue);
      
      // 設置光標位置到插入文本之後
      setTimeout(() => {
        if (textArea) {
          const newCursorPos = lastAtIndex + mentionText.length;
          textArea.setSelectionRange(newCursorPos, newCursorPos);
          textArea.focus();
        }
      }, 0);
    } else {
      // 如果沒有找到 @，直接在末尾添加
      const mentionText = `@${artifact.name} `;
      setInputValue(inputValue + mentionText);
    }
  };

  const handleLinkArtifact = (artifact: Artifact) => {
    const mentionText = `@${artifact.name}`;
    if (inputValue.trim()) {
      setInputValue(inputValue + " " + mentionText);
    } else {
      setInputValue(mentionText);
    }
  };

  const handleOpenDependencyInWorkspace = (dependency: Dependency) => {
    // 检查是否已经打开
    const existingIndex = workspaceItems.findIndex(
      (item) => item.type === "dependency" && item.data.id === dependency.id
    );
    if (existingIndex === -1) {
      // 新项目，添加到 workspace
      setWorkspaceItems((prev) => [...prev, { type: "dependency", data: dependency }]);
      // 新添加的项目会自动 focus（通过 Workspace 的 useEffect）
      setFocusWorkspaceItemId(undefined);
    } else {
      // 已存在的项目，直接 focus 到该项目
      // 先清除，然后设置，确保每次点击都能触发
      setFocusWorkspaceItemId(undefined);
      setTimeout(() => {
        setFocusWorkspaceItemId(dependency.id);
        // focus 完成后清除，以便下次点击同一 item 时能再次触发
        setTimeout(() => {
          setFocusWorkspaceItemId(undefined);
        }, 100);
      }, 0);
    }
  };

  const handleOpenArtifactInWorkspace = (artifact: Artifact) => {
    // 检查是否已经打开
    const existingIndex = workspaceItems.findIndex(
      (item) => item.type === "artifact" && item.data.id === artifact.id
    );
    if (existingIndex === -1) {
      // 新项目，添加到 workspace
      setWorkspaceItems((prev) => [...prev, { type: "artifact", data: artifact }]);
      // 新添加的项目会自动 focus（通过 Workspace 的 useEffect）
      setFocusWorkspaceItemId(undefined);
    } else {
      // 已存在的项目，直接 focus 到该项目
      // 先清除，然后设置，确保每次点击都能触发
      setFocusWorkspaceItemId(undefined);
      setTimeout(() => {
        setFocusWorkspaceItemId(artifact.id);
        // focus 完成后清除，以便下次点击同一 item 时能再次触发
        setTimeout(() => {
          setFocusWorkspaceItemId(undefined);
        }, 100);
      }, 0);
    }
  };

  const handleCloseWorkspaceItem = (itemId: string) => {
    setWorkspaceItems((prev) => prev.filter((item) => item.data.id !== itemId));
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !chat || isLoading) return;

    const userInput = inputValue.trim();
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: userInput,
      createdAt: new Date().toISOString(),
    };

    const updatedMessages = [...chat.messages, userMessage];
    const updatedChat: Chat = {
      ...chat,
      messages: updatedMessages,
      updatedAt: new Date().toISOString(),
    };

    setChat(updatedChat);
    setInputValue("");
    setIsLoading(true);

    // 模擬 AI 回應（未來會調用實際的 AI API）
    setTimeout(() => {
      const aiResponse = generateMockAIResponse(userInput);
      const aiMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: aiResponse,
        createdAt: new Date().toISOString(),
      };

      const finalMessages = [...updatedMessages, aiMessage];
      const finalChat: Chat = {
        ...updatedChat,
        messages: finalMessages,
        updatedAt: new Date().toISOString(),
      };

      // 如果消息數量達到2條（用戶+AI各一條），生成標題
      if (finalMessages.length === 2) {
        generateChatTitle(finalMessages).then((title) => {
          finalChat.title = title;
          saveChat(finalChat);
        });
      } else {
        saveChat(finalChat);
      }

      setIsLoading(false);
    }, 1500);
  };

  // 计算左侧 sidebar 总宽度
  const sidebarOffset = useMemo(() => {
    let offset = 48; // Icon bar width
    if (openSidebars.has("dependencies")) {
      offset += dependencySidebarConfig.width;
    }
    // 未来可以添加其他 sidebar 的宽度计算
    return offset;
  }, [openSidebars]);

  // 计算右侧 sidebar 总宽度
  const rightSidebarOffset = useMemo(() => {
    let offset = 0;
    if (openSidebars.has("chat")) {
      offset += chatSidebarConfig.width;
    }
    // 未来可以添加其他右侧 sidebar 的宽度计算
    return offset;
  }, [openSidebars]);

  // 保存 artifacts 到 project
  const saveArtifacts = (updatedArtifacts: Artifact[]) => {
    if (!project) return;

    // 確保所有 mock artifacts 都存在
    const existingIds = new Set(updatedArtifacts.map((a: Artifact) => a.id));
    const missingMocks = mockArtifacts.filter(
      (mock) => !existingIds.has(mock.id)
    );
    const artifactsToSave = [...missingMocks, ...updatedArtifacts];
    
    // 確保 mock artifacts 在列表前面（按 mockArtifacts 的順序）
    const mockIds = new Set(mockArtifacts.map((m) => m.id));
    const sortedArtifacts = artifactsToSave.sort((a: Artifact, b: Artifact) => {
      const aIsMock = mockIds.has(a.id);
      const bIsMock = mockIds.has(b.id);
      
      if (aIsMock && !bIsMock) return -1;
      if (!aIsMock && bIsMock) return 1;
      if (aIsMock && bIsMock) {
        // 如果都是 mock，保持 mockArtifacts 的順序
        const aIndex = mockArtifacts.findIndex((m) => m.id === a.id);
        const bIndex = mockArtifacts.findIndex((m) => m.id === b.id);
        return aIndex - bIndex;
      }
      // 都不是 mock，按更新時間排序
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

    const projects = JSON.parse(localStorage.getItem("projects") || "[]");
    const projectIndex = projects.findIndex((p: Project) => p.id === projectId);
    if (projectIndex !== -1) {
      projects[projectIndex].artifacts = sortedArtifacts;
      localStorage.setItem("projects", JSON.stringify(projects));
      setProject(projects[projectIndex]);
      setArtifacts(sortedArtifacts);
    }
  };

  // 删除 artifact
  const handleDeleteArtifact = (artifactId: string) => {
    // 不允许删除 mockCreditReport
    if (artifactId === mockCreditReport.id) {
      message.warning("無法刪除預設的Credit Memo");
      return;
    }

    const updatedArtifacts = artifacts.filter((a) => a.id !== artifactId);
    saveArtifacts(updatedArtifacts);
    message.success("已刪除 Artifact");
  };

  // 编辑 artifact
  const handleEditArtifact = (artifact: Artifact) => {
    setSelectedArtifact(artifact);
    setIsArtifactEditOpen(true);
  };

  // 保存编辑后的 artifact
  const handleSaveArtifact = (updatedArtifact: Artifact) => {
    const updatedArtifacts = artifacts.map((a) =>
      a.id === updatedArtifact.id ? updatedArtifact : a
    );
    saveArtifacts(updatedArtifacts);
  };

  // 编辑 dependency
  const handleEditDependency = (dependency: Dependency) => {
    setSelectedDependency(dependency);
    setIsDependencyEditOpen(true);
  };

  // 保存编辑后的 dependency
  const handleSaveDependency = (updatedDependency: Dependency) => {
    if (!project) return;

    const updatedDependencies = (project.dependencies || []).map((d) =>
      d.id === updatedDependency.id ? updatedDependency : d
    );

    const projects = JSON.parse(localStorage.getItem("projects") || "[]");
    const projectIndex = projects.findIndex((p: Project) => p.id === projectId);
    if (projectIndex !== -1) {
      projects[projectIndex].dependencies = updatedDependencies;
      localStorage.setItem("projects", JSON.stringify(projects));
      setProject({ ...project, dependencies: updatedDependencies });
    }
  };

  // 当 artifacts 变化时自动保存（仅在 project 加载后）
  useEffect(() => {
    if (project && projectId) {
      // 只在 artifacts 与 project.artifacts 不同时保存，避免循环
      const currentArtifacts = project.artifacts || [];
      if (JSON.stringify(artifacts) !== JSON.stringify(currentArtifacts)) {
        saveArtifacts(artifacts);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [artifacts, project?.id]); // 只在 artifacts 或 project.id 变化时保存

  // Sidebar items 配置（左侧 sidebar）
  const sidebarItems = useMemo(() => {
    if (!project) return [];
    
    return [
      {
        ...dependencySidebarConfig,
        content: ({ offset, width, zIndex }: { offset: number; width: number; zIndex: number }) => (
          <DependencySidebarWrapper offset={offset} width={width} zIndex={zIndex}>
            <DependencySidebar
              project={project}
              projectId={projectId!}
              onUpdate={(updatedProject) => {
                setProject(updatedProject);
              }}
              onLink={handleLinkDependency}
              onClick={handleOpenDependencyInWorkspace}
              onEdit={handleEditDependency}
              onToggle={(id) => {
                setOpenSidebars((prev) => {
                  const next = new Set(prev);
                  if (next.has(id)) {
                    next.delete(id);
                  } else {
                    next.add(id);
                  }
                  return next;
                });
              }}
            />
          </DependencySidebarWrapper>
        ),
      },
      {
        ...artifactsSidebarConfig,
        content: () => null, // 内容在 ProjectPage 中单独渲染
      },
      {
        ...chatSidebarConfig,
        content: () => null, // 内容在 ProjectPage 中单独渲染
      },
      // 未来可以添加更多 sidebar items
    ];
  }, [project, projectId]);


  if (!project || !chat) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100dvh",
        overflow: "hidden",
      }}
    >
      <ProjectHeader
        project={project}
        chat={chat}
        projectId={projectId!}
        onBack={() => navigate("/projects")}
      />

      <div
        style={{
          position: "relative",
          display: "flex",
          flex: 1,
          overflow: "hidden",
        }}
      >
        {/* Sidebar - 包含左侧和右侧的 sidebar icons */}
        {project && sidebarItems.length > 0 && (
          <Sidebar
            items={sidebarItems}
            openSidebars={openSidebars}
            onToggle={(id) => {
              setOpenSidebars((prev) => {
                const next = new Set(prev);
                if (next.has(id)) {
                  next.delete(id);
                } else {
                  next.add(id);
                }
                return next;
              });
            }}
          />
        )}

        {/* Right Sidebar Contents - chat 从右侧弹出 */}
        {project && chat && openSidebars.has("chat") && (
          <ChatSidebarWrapper
            offset={48}
            width={chatSidebarConfig.width}
            zIndex={99}
          >
            <ChatSidebar
              project={project}
              chat={chat}
              inputValue={inputValue}
              isLoading={isLoading}
              dependencies={project.dependencies || []}
              artifacts={artifacts}
              onInputChange={setInputValue}
              onSend={handleSendMessage}
              onInsertMention={handleInsertMention}
              onInsertArtifactMention={handleInsertArtifactMention}
              onMentionClick={(dependency) => {
                setSelectedDependency(dependency);
                setIsDependencyDetailOpen(true);
              }}
              onArtifactMentionClick={(artifact) => {
                // 可以在这里添加 artifact 点击处理，比如打开详情或跳转
                console.log("Artifact mentioned:", artifact);
              }}
              onToggle={(id) => {
                setOpenSidebars((prev) => {
                  const next = new Set(prev);
                  if (next.has(id)) {
                    next.delete(id);
                  } else {
                    next.add(id);
                  }
                  return next;
                });
              }}
            />
          </ChatSidebarWrapper>
        )}

        {/* Main Content - Workspace + Artifacts */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            marginLeft: `${sidebarOffset}px`,
            marginRight: `${rightSidebarOffset}px`,
            transition: "margin-left 0.3s ease, margin-right 0.3s ease",
            overflow: "hidden",
          }}
        >
          {/* Workspace - 上方 */}
          {workspaceItems.length > 0 && (
            <div
              style={{
                height: openSidebars.has("artifacts") ? "50%" : "100%",
                minHeight: "300px",
                borderBottom: openSidebars.has("artifacts") ? "1px solid #e0e0e0" : "none",
                overflow: "hidden",
              }}
            >
              <Workspace
                items={workspaceItems}
                onClose={handleCloseWorkspaceItem}
                dependencies={project.dependencies || []}
                artifacts={artifacts}
                onOpenDependency={handleOpenDependencyInWorkspace}
                onOpenArtifact={handleOpenArtifactInWorkspace}
                focusItemId={focusWorkspaceItemId}
              />
            </div>
          )}

          {/* Artifacts - 下方 */}
          {openSidebars.has("artifacts") && (
            <div
              style={{
                flex: workspaceItems.length > 0 ? 1 : 1,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              <ArtifactsSidebarContent
                artifacts={artifacts}
                showCloseButton={true}
                onClose={() => {
                  setOpenSidebars((prev) => {
                    const next = new Set(prev);
                    next.delete("artifacts");
                    return next;
                  });
                }}
                onLink={handleLinkArtifact}
                onDelete={handleDeleteArtifact}
                onClick={handleOpenArtifactInWorkspace}
                onEdit={handleEditArtifact}
              />
            </div>
          )}
        </div>
      </div>

      {/* Dependency Detail Modal */}
      <DependencyDetailModal
        open={isDependencyDetailOpen}
        dependency={selectedDependency}
        projectId={projectId!}
        onClose={() => {
          setIsDependencyDetailOpen(false);
          setSelectedDependency(null);
        }}
      />

      {/* Dependency Edit Modal */}
      <DependencyEditModal
        open={isDependencyEditOpen}
        dependency={selectedDependency}
        onClose={() => {
          setIsDependencyEditOpen(false);
          setSelectedDependency(null);
        }}
        onSave={handleSaveDependency}
      />

      {/* Artifact Edit Modal */}
      <ArtifactEditModal
        open={isArtifactEditOpen}
        artifact={selectedArtifact}
        onClose={() => {
          setIsArtifactEditOpen(false);
          setSelectedArtifact(null);
        }}
        onSave={handleSaveArtifact}
      />
    </div>
  );
}

export default ProjectPage;

