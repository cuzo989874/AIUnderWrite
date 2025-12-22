// Markdown 組件樣式配置（用於對話消息）
export const chatMarkdownComponents = {
  h1: ({ node, ...props }: any) => (
    <h1
      style={{
        fontSize: "20px",
        fontWeight: "bold",
        marginTop: "12px",
        marginBottom: "8px",
        color: "#1a1a1a",
      }}
      {...props}
    />
  ),
  h2: ({ node, ...props }: any) => (
    <h2
      style={{
        fontSize: "18px",
        fontWeight: "bold",
        marginTop: "10px",
        marginBottom: "6px",
        color: "#1a1a1a",
      }}
      {...props}
    />
  ),
  h3: ({ node, ...props }: any) => (
    <h3
      style={{
        fontSize: "16px",
        fontWeight: "600",
        marginTop: "8px",
        marginBottom: "6px",
        color: "#1a1a1a",
      }}
      {...props}
    />
  ),
  p: ({ node, ...props }: any) => (
    <p
      style={{
        margin: 0,
        marginBottom: "8px",
        lineHeight: "1.6",
      }}
      {...props}
    />
  ),
  ul: ({ node, ...props }: any) => (
    <ul
      style={{
        margin: "8px 0",
        paddingLeft: "20px",
        lineHeight: "1.6",
      }}
      {...props}
    />
  ),
  ol: ({ node, ...props }: any) => (
    <ol
      style={{
        margin: "8px 0",
        paddingLeft: "20px",
        lineHeight: "1.6",
      }}
      {...props}
    />
  ),
  li: ({ node, ...props }: any) => (
    <li style={{ marginBottom: "4px" }} {...props} />
  ),
  blockquote: ({ node, ...props }: any) => (
    <blockquote
      style={{
        borderLeft: "3px solid #1890ff",
        padding: "8px 12px",
        margin: "8px 0",
        color: "#666",
        fontStyle: "italic",
        backgroundColor: "rgba(24, 144, 255, 0.05)",
        borderRadius: "4px",
      }}
      {...props}
    />
  ),
  code: ({ node, inline, ...props }: any) =>
    inline ? (
      <code
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.1)",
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
          backgroundColor: "rgba(0, 0, 0, 0.05)",
          padding: "10px",
          borderRadius: "4px",
          fontSize: "13px",
          fontFamily: 'Monaco, Consolas, "Courier New", monospace',
          overflow: "auto",
          margin: "8px 0",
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
        borderTop: "1px solid rgba(0, 0, 0, 0.1)",
        margin: "12px 0",
      }}
      {...props}
    />
  ),
  table: ({ node, ...props }: any) => (
    <table
      style={{
        width: "100%",
        borderCollapse: "collapse",
        margin: "8px 0",
        border: "1px solid rgba(0, 0, 0, 0.1)",
      }}
      {...props}
    />
  ),
  th: ({ node, ...props }: any) => (
    <th
      style={{
        padding: "8px",
        backgroundColor: "rgba(0, 0, 0, 0.05)",
        border: "1px solid rgba(0, 0, 0, 0.1)",
        textAlign: "left",
        fontWeight: "600",
      }}
      {...props}
    />
  ),
  td: ({ node, ...props }: any) => (
    <td
      style={{
        padding: "8px",
        border: "1px solid rgba(0, 0, 0, 0.1)",
      }}
      {...props}
    />
  ),
};

