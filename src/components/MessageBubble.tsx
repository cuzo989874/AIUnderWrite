import ReactMarkdown from "react-markdown";
import type { ChatMessage } from "../types/project";
import { chatMarkdownComponents } from "../utils/markdownComponents";

interface MessageBubbleProps {
  message: ChatMessage;
}

export const MessageBubble = ({ message }: MessageBubbleProps) => {
  const isUser = message.role === "user";

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
      }}
    >
      <div
        style={{
          maxWidth: "70%",
          padding: "12px 16px",
          borderRadius: "12px",
          backgroundColor: isUser ? "#1890ff" : "#fff",
          color: isUser ? "#fff" : "#333",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <div style={{ marginBottom: "-8px" }}>
          {message.role === "assistant" ? (
            <ReactMarkdown components={chatMarkdownComponents}>
              {message.content}
            </ReactMarkdown>
          ) : (
            <div style={{ whiteSpace: "pre-wrap", lineHeight: "1.6" }}>
              {message.content}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

