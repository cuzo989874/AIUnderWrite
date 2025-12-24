import { Button, Progress, Spin } from "antd";
import {
  FileTextOutlined,
  CodeOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  DownloadOutlined,
  LinkOutlined,
  EditOutlined,
} from "@ant-design/icons";
import { TrashIcon } from "lucide-react";
import type { Artifact } from "../types/project";

interface ArtifactCardProps {
  artifact: Artifact;
  onLink?: (artifact: Artifact) => void;
  onDelete?: (artifactId: string) => void;
  onClick?: (artifact: Artifact) => void;
  onEdit?: (artifact: Artifact) => void;
}

export const ArtifactCard = ({
  artifact,
  onLink,
  onDelete,
  onClick,
  onEdit,
}: ArtifactCardProps) => {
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

  const handleDownload = () => {
    if (!artifact.content) return;

    // 根据类型确定文件扩展名
    let extension = ".txt";
    let mimeType = "text/plain";

    if (artifact.type === "code") {
      extension = ".js";
      mimeType = "text/javascript";
    } else if (
      artifact.name.includes(".md") ||
      artifact.content.startsWith("#")
    ) {
      extension = ".md";
      mimeType = "text/markdown";
    }

    // 创建 Blob 并下载
    const blob = new Blob([artifact.content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${artifact.name}${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleLinkClick = () => {
    if (onLink) {
      onLink(artifact);
    }
  };

  const handleCardClick = () => {
    if (onClick) {
      onClick(artifact);
    }
  };

  return (
    <div
      style={{
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        padding: "16px",
        backgroundColor: "#fafafa",
        cursor: onClick ? "pointer" : "default",
      }}
      onClick={handleCardClick}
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

      {/* Tags Display */}
      {artifact.tags && artifact.tags.length > 0 && (
        <div
          style={{
            marginTop: "8px",
            display: "flex",
            flexWrap: "wrap",
            gap: "4px",
          }}
        >
          {artifact.tags.map((tag) => (
            <span
              key={tag}
              style={{
                fontSize: "11px",
                padding: "2px 6px",
                backgroundColor: "#e6f7ff",
                color: "#1890ff",
                borderRadius: "4px",
                border: "1px solid #91d5ff",
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div
        style={{
          marginTop: "8px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            fontSize: "11px",
            color: "#999",
          }}
        >
          {new Date(artifact.updatedAt).toLocaleString("zh-TW")}
        </div>
        <div
          style={{
            display: "flex",
            gap: "8px",
            alignItems: "center",
          }}
        >
          {onLink && (
            <Button
              type="text"
              size="small"
              icon={<LinkOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handleLinkClick();
              }}
            >
              Link
            </Button>
          )}
          {onEdit && (
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                onEdit(artifact);
              }}
              title="編輯"
            >
              Edit
            </Button>
          )}
          {artifact.status === "completed" && artifact.content && (
            <Button
              type="text"
              size="small"
              icon={<DownloadOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handleDownload();
              }}
            >
              下載
            </Button>
          )}
          {onDelete && (
            <Button
              type="text"
              danger
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(artifact.id);
              }}
            >
              <TrashIcon size={16} />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
