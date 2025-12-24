import type { ReactNode } from "react";
import type { Project, Chat, ChatMessage, Dependency, Artifact } from "../types/project";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { MessageOutlined } from "@ant-design/icons";
import type { SidebarId } from "./Sidebar";

interface ChatSidebarProps {
  project: Project;
  chat: Chat;
  inputValue: string;
  isLoading: boolean;
  dependencies: Dependency[];
  artifacts: Artifact[];
  onInputChange: (value: string) => void;
  onSend: () => void;
  onInsertMention: (dependency: Dependency) => void;
  onInsertArtifactMention: (artifact: Artifact) => void;
  onMentionClick: (dependency: Dependency) => void;
  onArtifactMentionClick: (artifact: Artifact) => void;
  onToggle?: (id: SidebarId) => void;
}

export const ChatSidebar = ({
  chat,
  inputValue,
  isLoading,
  dependencies,
  artifacts,
  onInputChange,
  onSend,
  onInsertMention,
  onInsertArtifactMention,
  onMentionClick,
  onArtifactMentionClick,
  onToggle,
}: ChatSidebarProps) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflow: "auto",
          padding: "16px",
          backgroundColor: "#f5f5f5",
        }}
      >
        <MessageList
          messages={chat.messages}
          isLoading={isLoading}
          dependencies={dependencies}
          artifacts={artifacts}
          onMentionClick={onMentionClick}
          onArtifactMentionClick={onArtifactMentionClick}
        />
      </div>

      {/* Input */}
      <div style={{ flexShrink: 0, borderTop: "1px solid var(--border)" }}>
        <ChatInput
          value={inputValue}
          onChange={onInputChange}
          onSend={onSend}
          isLoading={isLoading}
          dependencies={dependencies}
          artifacts={artifacts}
          onInsertMention={onInsertMention}
          onInsertArtifactMention={onInsertArtifactMention}
        />
      </div>
    </div>
  );
};

// 包装组件，应用样式（从右侧弹出）
export const ChatSidebarWrapper = ({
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
export const chatSidebarConfig = {
  id: "chat" as SidebarId,
  icon: <MessageOutlined />,
  title: "Chat",
  width: 400,
};

