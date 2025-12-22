import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { message, Spin } from "antd";
import type { Project, Chat, ChatMessage, Dependency } from "../types/project";
import { generateAISummary, generateMockAIResponse } from "../utils/aiUtils";
import { ChatHeader } from "../components/ChatHeader";
import { MessageList } from "../components/MessageList";
import { ChatInput } from "../components/ChatInput";
import { DependencyDrawer } from "../components/DependencyDrawer";
import { DependencyDetailModal } from "../components/DependencyDetailModal";

function ChatPage() {
  const { projectId, chatId } = useParams<{ projectId: string; chatId: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDependencyDrawerOpen, setIsDependencyDrawerOpen] = useState(false);
  const [selectedDependency, setSelectedDependency] = useState<Dependency | null>(null);
  const [isDependencyDetailOpen, setIsDependencyDetailOpen] = useState(false);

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
      
      // 如果有 chatId，載入對應的對話
      if (chatId) {
        const foundChat = foundProject.chats?.find((c: Chat) => c.id === chatId);
        if (foundChat) {
          setChat(foundChat);
        } else {
          message.error("對話不存在");
          navigate(`/projects/${projectId}`);
        }
      } else {
        // 創建新對話並立即保存
        const newChat: Chat = {
          id: `chat-${Date.now()}`,
          title: "新對話",
          messages: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        // 先保存到 localStorage
        const projectIndex = projects.findIndex((p: Project) => p.id === projectId);
        if (projectIndex !== -1) {
          if (!projects[projectIndex].chats) {
            projects[projectIndex].chats = [];
          }
          projects[projectIndex].chats!.push(newChat);
          localStorage.setItem("projects", JSON.stringify(projects));
          setProject(projects[projectIndex]);
        }
        
        setChat(newChat);
        // 導航到帶 chatId 的 URL
        navigate(`/projects/${projectId}/chat/${newChat.id}`, { replace: true });
      }
    } else {
      message.error("專案不存在");
      navigate("/projects");
    }
  }, [projectId, chatId, navigate]);


  const saveChat = (updatedChat: Chat) => {
    if (!project) return;

    const projects = JSON.parse(localStorage.getItem("projects") || "[]");
    const projectIndex = projects.findIndex((p: Project) => p.id === projectId);
    if (projectIndex !== -1) {
      if (!projects[projectIndex].chats) {
        projects[projectIndex].chats = [];
      }
      
      const chatIndex = projects[projectIndex].chats!.findIndex(
        (c: Chat) => c.id === updatedChat.id
      );
      
      if (chatIndex !== -1) {
        projects[projectIndex].chats![chatIndex] = updatedChat;
      } else {
        projects[projectIndex].chats!.push(updatedChat);
      }
      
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
    setIsDependencyDrawerOpen(false);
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
        height: "calc(100dvh - 64px)",
        overflow: "hidden",
      }}
    >
      <ChatHeader
        project={project}
        chat={chat}
        projectId={projectId!}
        onBack={() => navigate(`/projects/${projectId}`)}
        onOpenDependencies={() => setIsDependencyDrawerOpen(true)}
      />

      {/* 消息列表 */}
      <div
        style={{
          flex: 1,
          overflow: "auto",
          padding: "24px",
          backgroundColor: "#f5f5f5",
        }}
      >
        <MessageList
          messages={chat.messages}
          isLoading={isLoading}
          dependencies={project.dependencies || []}
          onMentionClick={(dependency) => {
            setSelectedDependency(dependency);
            setIsDependencyDetailOpen(true);
          }}
        />
      </div>

      {/* 輸入框 */}
      <ChatInput
        value={inputValue}
        onChange={setInputValue}
        onSend={handleSendMessage}
        isLoading={isLoading}
        dependencies={project.dependencies || []}
        onInsertMention={handleInsertMention}
      />

      {/* Dependencies Drawer */}
      {project && (
        <DependencyDrawer
          open={isDependencyDrawerOpen}
          onClose={() => setIsDependencyDrawerOpen(false)}
          project={project}
          projectId={projectId!}
          onUpdate={(updatedProject) => {
            setProject(updatedProject);
          }}
          onLink={handleLinkDependency}
        />
      )}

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
    </div>
  );
}

export default ChatPage;

