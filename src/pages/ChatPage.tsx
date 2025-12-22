import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { message, Spin } from "antd";
import type { Project, Chat, ChatMessage } from "../types/project";
import { generateAISummary, generateMockAIResponse } from "../utils/aiUtils";
import { ChatHeader } from "../components/ChatHeader";
import { MessageList } from "../components/MessageList";
import { ChatInput } from "../components/ChatInput";
import { DependencyDrawer } from "../components/DependencyDrawer";

function ChatPage() {
  const { projectId, chatId } = useParams<{ projectId: string; chatId: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDependencyDrawerOpen, setIsDependencyDrawerOpen] = useState(false);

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
        <MessageList messages={chat.messages} isLoading={isLoading} />
      </div>

      {/* 輸入框 */}
      <ChatInput
        value={inputValue}
        onChange={setInputValue}
        onSend={handleSendMessage}
        isLoading={isLoading}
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
        />
      )}
    </div>
  );
}

export default ChatPage;

