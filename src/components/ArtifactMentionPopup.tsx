import { List } from "antd";
import {
  FileTextOutlined,
  CodeOutlined,
  ExperimentOutlined,
} from "@ant-design/icons";
import type { Artifact } from "../types/project";

interface ArtifactMentionPopupProps {
  artifacts: Artifact[];
  onSelect: (artifact: Artifact) => void;
  style?: React.CSSProperties;
}

export const ArtifactMentionPopup = ({
  artifacts,
  onSelect,
  style,
}: ArtifactMentionPopupProps) => {
  if (artifacts.length === 0) {
    return null;
  }

  const getTypeIcon = (type: Artifact["type"]) => {
    switch (type) {
      case "file":
        return <FileTextOutlined style={{ color: "#1890ff" }} />;
      case "code":
        return <CodeOutlined style={{ color: "#722ed1" }} />;
      case "text":
        return <ExperimentOutlined style={{ color: "#52c41a" }} />;
      default:
        return <FileTextOutlined style={{ color: "#1890ff" }} />;
    }
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: "100%",
        left: 0,
        right: 0,
        marginBottom: "8px",
        backgroundColor: "#fff",
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        maxHeight: "200px",
        overflow: "auto",
        zIndex: 1000,
        ...style,
      }}
    >
      <List
        size="small"
        dataSource={[...artifacts]
          .filter((a) => a.status === "completed")
          .sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() -
              new Date(a.updatedAt).getTime()
          )}
        renderItem={(artifact) => (
          <List.Item
            style={{
              cursor: "pointer",
              padding: "8px 16px",
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              onSelect(artifact);
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#f5f5f5";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                width: "100%",
              }}
            >
              {getTypeIcon(artifact.type)}
              <span>{artifact.name}</span>
            </div>
          </List.Item>
        )}
      />
    </div>
  );
};

