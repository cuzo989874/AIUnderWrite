import { Button, Progress, Spin } from "antd";
import {
  CloseOutlined,
  FileTextOutlined,
  CodeOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import type { Artifact } from "../types/project";

interface ArtifactsSidebarContentProps {
  artifacts: Artifact[];
  onClose: () => void;
}

export const ArtifactsSidebarContent = ({
  artifacts,
  onClose,
}: ArtifactsSidebarContentProps) => {
  const getStatusIcon = (status: Artifact["status"]) => {
    switch (status) {
      case "processing":
        return <Spin size="small" />;
      case "completed":
        return <CheckCircleOutlined style={{ color: "#52c41a" }} />;
      case "error":
        return <ExclamationCircleOutlined style={{ color: "#ff4d4f" }} />;
      default:
        return null;
    }
  };

  const getTypeIcon = (type: Artifact["type"]) => {
    switch (type) {
      case "file":
        return <FileTextOutlined />;
      case "code":
        return <CodeOutlined />;
      case "text":
        return <FileTextOutlined />;
      default:
        return <FileTextOutlined />;
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "16px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600 }}>
          Artifacts ({artifacts.length})
        </h3>
        <Button
          type="text"
          icon={<CloseOutlined />}
          onClick={onClose}
          style={{
            width: "32px",
            height: "32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          title="Close"
        />
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          overflow: "auto",
          padding: "16px",
        }}
      >
        {artifacts.length === 0 ? (
          <p
            style={{
              color: "#999",
              textAlign: "center",
              padding: "40px 0",
            }}
          >
            目前沒有正在處理的 Artifacts
          </p>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {[...artifacts]
              .sort(
                (a, b) =>
                  new Date(b.updatedAt).getTime() -
                  new Date(a.updatedAt).getTime()
              )
              .map((artifact) => (
                <div
                  key={artifact.id}
                  style={{
                    border: "1px solid #e0e0e0",
                    borderRadius: "8px",
                    padding: "16px",
                    backgroundColor: "#fafafa",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "8px",
                    }}
                  >
                    {getTypeIcon(artifact.type)}
                    <span
                      style={{
                        flex: 1,
                        fontWeight: 500,
                        fontSize: "14px",
                      }}
                    >
                      {artifact.name}
                    </span>
                    {getStatusIcon(artifact.status)}
                  </div>

                  {artifact.status === "processing" && artifact.progress !== undefined && (
                    <Progress
                      percent={artifact.progress}
                      size="small"
                      style={{ marginTop: "8px" }}
                    />
                  )}

                  {artifact.status === "error" && artifact.error && (
                    <div
                      style={{
                        marginTop: "8px",
                        padding: "8px",
                        backgroundColor: "#fff2f0",
                        border: "1px solid #ffccc7",
                        borderRadius: "4px",
                        color: "#ff4d4f",
                        fontSize: "12px",
                      }}
                    >
                      {artifact.error}
                    </div>
                  )}

                  {artifact.status === "completed" && artifact.content && (
                    <div
                      style={{
                        marginTop: "8px",
                        padding: "8px",
                        backgroundColor: "white",
                        border: "1px solid #e0e0e0",
                        borderRadius: "4px",
                        fontSize: "12px",
                        maxHeight: "200px",
                        overflow: "auto",
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                      }}
                    >
                      {artifact.content.substring(0, 500)}
                      {artifact.content.length > 500 && "..."}
                    </div>
                  )}

                  <div
                    style={{
                      marginTop: "8px",
                      fontSize: "11px",
                      color: "#999",
                    }}
                  >
                    {new Date(artifact.updatedAt).toLocaleString("zh-TW")}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

