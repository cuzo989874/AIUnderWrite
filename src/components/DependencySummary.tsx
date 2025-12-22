import { useState } from "react";
import { Spin, Button } from "antd";
import { FileSearchOutlined, UpOutlined, DownOutlined } from "@ant-design/icons";
import ReactMarkdown from "react-markdown";
import type { Dependency } from "../types/project";

// Markdown 組件樣式配置
const markdownComponents = {
  h1: ({ node, ...props }: any) => (
    <h1
      style={{
        fontSize: "24px",
        fontWeight: "bold",
        marginTop: "20px",
        marginBottom: "12px",
        color: "#1a1a1a",
      }}
      {...props}
    />
  ),
  h2: ({ node, ...props }: any) => (
    <h2
      style={{
        fontSize: "20px",
        fontWeight: "bold",
        marginTop: "18px",
        marginBottom: "10px",
        color: "#1a1a1a",
      }}
      {...props}
    />
  ),
  h3: ({ node, ...props }: any) => (
    <h3
      style={{
        fontSize: "18px",
        fontWeight: "600",
        marginTop: "16px",
        marginBottom: "8px",
        color: "#1a1a1a",
      }}
      {...props}
    />
  ),
  p: ({ node, ...props }: any) => (
    <p style={{ marginBottom: "12px", lineHeight: "1.8" }} {...props} />
  ),
  ul: ({ node, ...props }: any) => (
    <ul
      style={{
        marginBottom: "12px",
        paddingLeft: "20px",
        lineHeight: "1.8",
      }}
      {...props}
    />
  ),
  ol: ({ node, ...props }: any) => (
    <ol
      style={{
        marginBottom: "12px",
        paddingLeft: "20px",
        lineHeight: "1.8",
      }}
      {...props}
    />
  ),
  li: ({ node, ...props }: any) => (
    <li style={{ marginBottom: "6px" }} {...props} />
  ),
  blockquote: ({ node, ...props }: any) => (
    <blockquote
      style={{
        borderLeft: "4px solid #1890ff",
        padding: "10px 14px",
        margin: "12px 0",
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
          fontSize: "13px",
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
          padding: "10px",
          borderRadius: "4px",
          fontSize: "13px",
          fontFamily: 'Monaco, Consolas, "Courier New", monospace',
          overflow: "auto",
          marginBottom: "12px",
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
        margin: "20px 0",
      }}
      {...props}
    />
  ),
  table: ({ node, ...props }: any) => (
    <table
      style={{
        width: "100%",
        borderCollapse: "collapse",
        marginBottom: "12px",
        border: "1px solid #e0e0e0",
      }}
      {...props}
    />
  ),
  th: ({ node, ...props }: any) => (
    <th
      style={{
        padding: "10px",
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
        padding: "10px",
        border: "1px solid #e0e0e0",
      }}
      {...props}
    />
  ),
};

interface DependencySummaryProps {
  dependency: Dependency;
}

export const DependencySummary = ({ dependency }: DependencySummaryProps) => {
  const [isExpanded, setIsExpanded] = useState(true);

  if (!dependency.summary && !dependency.isGeneratingSummary) {
    return null;
  }

  return (
    <div
      style={{
        marginTop: "12px",
        padding: "16px",
        backgroundColor: "#fff",
        borderRadius: "8px",
        border: "1px solid #e0e0e0",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: isExpanded ? "12px" : 0,
          cursor: "pointer",
        }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <FileSearchOutlined style={{ color: "#0284c7" }} />
          <h5 style={{ margin: 0, color: "#0284c7" }}>AI 大綱</h5>
          {dependency.isGeneratingSummary && <Spin size="small" />}
        </div>
        <Button
          type="text"
          size="small"
          icon={isExpanded ? <UpOutlined /> : <DownOutlined />}
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
        />
      </div>
      {isExpanded && dependency.summary && (
        <div
          style={{
            color: "#333",
            fontSize: "14px",
            lineHeight: "1.8",
            whiteSpace: "pre-wrap",
          }}
        >
          <ReactMarkdown components={markdownComponents}>
            {dependency.summary}
          </ReactMarkdown>
        </div>
      )}
    </div>
  );
};

