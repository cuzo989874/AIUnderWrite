import { useEffect, useRef } from "react";
import { Spin } from "antd";
import type { ChatMessage, Dependency } from "../types/project";
import { MessageBubble } from "./MessageBubble";

interface MessageListProps {
  messages: ChatMessage[];
  isLoading?: boolean;
  dependencies?: Dependency[];
  onMentionClick?: (dependency: Dependency) => void;
}

export const MessageList = ({
  messages,
  isLoading = false,
  dependencies = [],
  onMentionClick,
}: MessageListProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 自動滾動到底部
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
          color: "#999",
        }}
      >
        開始與 AI 對話吧！
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {messages.map((message) => (
        <MessageBubble
          key={message.id}
          message={message}
          dependencies={dependencies}
          onMentionClick={onMentionClick}
        />
      ))}
      {isLoading && (
        <div
          style={{
            display: "flex",
            justifyContent: "flex-start",
          }}
        >
          <div
            style={{
              padding: "12px 16px",
              borderRadius: "12px",
              backgroundColor: "#fff",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          >
            <Spin size="small" />
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};

