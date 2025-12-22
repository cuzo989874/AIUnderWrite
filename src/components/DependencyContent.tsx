import ReactMarkdown from "react-markdown";
import { FileTextOutlined } from "@ant-design/icons";
import type { Dependency } from "../types/project";

interface DependencyContentProps {
  dependency: Dependency;
}

// Markdown 組件樣式配置
const markdownComponents = {
  h1: ({ node, ...props }: any) => (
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
  h2: ({ node, ...props }: any) => (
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
  h3: ({ node, ...props }: any) => (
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
  p: ({ node, ...props }: any) => (
    <p style={{ marginBottom: "16px", lineHeight: "1.8" }} {...props} />
  ),
  ul: ({ node, ...props }: any) => (
    <ul
      style={{
        marginBottom: "16px",
        paddingLeft: "24px",
        lineHeight: "1.8",
      }}
      {...props}
    />
  ),
  ol: ({ node, ...props }: any) => (
    <ol
      style={{
        marginBottom: "16px",
        paddingLeft: "24px",
        lineHeight: "1.8",
      }}
      {...props}
    />
  ),
  li: ({ node, ...props }: any) => (
    <li style={{ marginBottom: "8px" }} {...props} />
  ),
  blockquote: ({ node, ...props }: any) => (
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
          fontFamily: 'Monaco, Consolas, "Courier New", monospace',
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
          fontFamily: 'Monaco, Consolas, "Courier New", monospace',
          overflow: "auto",
          marginBottom: "16px",
        }}
        {...props}
      />
    ),
  a: ({ node, ...props }: any) => (
    <a
      style={{ color: "#1890ff", textDecoration: "none" }}
      {...props}
    />
  ),
  strong: ({ node, ...props }: any) => (
    <strong
      style={{ fontWeight: "600", color: "#1a1a1a" }}
      {...props}
    />
  ),
  em: ({ node, ...props }: any) => (
    <em style={{ fontStyle: "italic", color: "#555" }} {...props} />
  ),
  hr: ({ node, ...props }: any) => (
    <hr
      style={{
        border: "none",
        borderTop: "1px solid #e0e0e0",
        margin: "24px 0",
      }}
      {...props}
    />
  ),
  table: ({ node, ...props }: any) => (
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
  th: ({ node, ...props }: any) => (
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
  td: ({ node, ...props }: any) => (
    <td
      style={{
        padding: "12px",
        border: "1px solid #e0e0e0",
      }}
      {...props}
    />
  ),
};

export const DependencyContent = ({ dependency }: DependencyContentProps) => {
  if (dependency.type === "text" && dependency.content) {
    return (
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
        <ReactMarkdown components={markdownComponents}>
          {dependency.content}
        </ReactMarkdown>
      </div>
    );
  }

  if (dependency.type === "file" && dependency.file) {
    return (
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
    );
  }

  return null;
};

