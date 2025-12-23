import ReactMarkdown from "react-markdown";
import type { ChatMessage, Dependency, Artifact } from "../types/project";
import { chatMarkdownComponents } from "../utils/markdownComponents";

interface MessageBubbleProps {
  message: ChatMessage;
  dependencies?: Dependency[];
  artifacts?: Artifact[];
  onMentionClick?: (dependency: Dependency) => void;
  onArtifactMentionClick?: (artifact: Artifact) => void;
}

// 渲染消息内容，将 @{{Name}} 转换为链接
const renderMessageContent = (
  content: string,
  isUser: boolean,
  dependencies: Dependency[] = [],
  artifacts: Artifact[] = [],
  onMentionClick?: (dependency: Dependency) => void,
  onArtifactMentionClick?: (artifact: Artifact) => void
) => {
  // 匹配 @{{Name}} 格式
  const mentionRegex = /@([^\s@]+)/g;
  const parts: (string | React.ReactElement)[] = [];
  let lastIndex = 0;
  let match;

  while ((match = mentionRegex.exec(content)) !== null) {
    // 添加 @ 之前的文本
    if (match.index > lastIndex) {
      parts.push(content.substring(lastIndex, match.index));
    }
    
    // 查找是 dependency 还是 artifact
    const mentionName = match[1];
    const dependency = dependencies.find((dep) => dep.name === mentionName);
    const artifact = artifacts.find((art) => art.name === mentionName);
    
    const isDependency = !!dependency;
    const isArtifact = !!artifact;
    const isClickable = (isDependency && onMentionClick) || (isArtifact && onArtifactMentionClick);
    
    parts.push(
      <span
        key={match.index}
        style={{
          color: isUser 
            ? "#fff" 
            : isArtifact 
              ? "#52c41a" 
              : "#1890ff",
          fontWeight: 500,
          textDecoration: "underline",
          cursor: isClickable ? "pointer" : "default",
          backgroundColor: isClickable 
            ? (isUser 
                ? "rgba(255,255,255,0.2)" 
                : isArtifact
                  ? "rgba(82,196,26,0.1)"
                  : "rgba(24,144,255,0.1)") 
            : "transparent",
          padding: isClickable ? "2px 4px" : "0",
          borderRadius: isClickable ? "4px" : "0",
        }}
        onClick={() => {
          if (dependency && onMentionClick) {
            onMentionClick(dependency);
          } else if (artifact && onArtifactMentionClick) {
            onArtifactMentionClick(artifact);
          }
        }}
      >
        @{mentionName}
      </span>
    );
    
    lastIndex = mentionRegex.lastIndex;
  }
  
  // 添加剩余的文本
  if (lastIndex < content.length) {
    parts.push(content.substring(lastIndex));
  }
  
  return parts.length > 0 ? parts : content;
};

export const MessageBubble = ({
  message,
  dependencies = [],
  artifacts = [],
  onMentionClick,
  onArtifactMentionClick,
}: MessageBubbleProps) => {
  const isUser = message.role === "user";
  
  // 格式化时间戳
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const days = Math.floor(diff / 86400000);
    
    // 如果是今天，显示时间
    if (date.toDateString() === now.toDateString()) {
      if (minutes < 1) {
        return "剛剛";
      } else if (minutes < 60) {
        return `${minutes} 分鐘前`;
      } else {
        return date.toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" });
      }
    }
    
    // 如果是昨天
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
      return `昨天 ${date.toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })}`;
    }
    
    // 如果是一周内
    if (days < 7) {
      return `${days} 天前`;
    }
    
    // 否则显示完整日期和时间
    return date.toLocaleString("zh-TW", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: isUser ? "flex-end" : "flex-start",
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
              {renderMessageContent(
                message.content, 
                isUser, 
                dependencies, 
                artifacts,
                onMentionClick,
                onArtifactMentionClick
              )}
            </div>
          )}
        </div>
      </div>
      <div
        style={{
          fontSize: "11px",
          color: "#999",
          marginTop: "4px",
          padding: "0 4px",
        }}
      >
        {formatTimestamp(message.createdAt)}
      </div>
    </div>
  );
};

