import { Button } from "@lobehub/ui";
import { FileTextOutlined, TranslationOutlined, LinkOutlined } from "@ant-design/icons";
import { TrashIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Dependency } from "../types/project";
import { DependencySummary } from "./DependencySummary";

interface DependencyCardProps {
  dependency: Dependency;
  projectId: string;
  onDelete: (dependencyId: string) => void;
  onLink?: (dependency: Dependency) => void;
}

export const DependencyCard = ({
  dependency,
  projectId,
  onDelete,
  onLink,
}: DependencyCardProps) => {
  const navigate = useNavigate();

  const handleTranslateClick = () => {
    navigate(`/projects/${projectId}/dependencies/${dependency.id}/translate`);
  };

  const handleLinkClick = () => {
    if (onLink) {
      onLink(dependency);
    }
  };

  return (
    <div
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
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "12px",
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "8px",
            }}
          >
            {dependency.type === "file" ? (
              <FileTextOutlined style={{ color: "#1890ff" }} />
            ) : (
              <FileTextOutlined style={{ color: "#52c41a" }} />
            )}
            <h4 style={{ margin: 0 }}>{dependency.name}</h4>
            <span
              style={{
                fontSize: "12px",
                color: "#999",
                padding: "2px 8px",
                backgroundColor:
                  dependency.type === "file" ? "#e6f7ff" : "#f6ffed",
                borderRadius: "4px",
              }}
            >
              {dependency.type === "file" ? "檔案" : "純文字"}
            </span>
          </div>
          <p style={{ color: "#666", fontSize: "12px", margin: 0 }}>
            Created: {new Date(dependency.createdAt).toLocaleString()}
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {onLink && (
            <Button
              type="text"
              size="small"
              icon={<LinkOutlined />}
              onClick={handleLinkClick}
            >
              Link
            </Button>
          )}
          <Button
            type="text"
            size="small"
            icon={<TranslationOutlined />}
            onClick={handleTranslateClick}
          >
            翻譯
          </Button>
          <Button
            type="text"
            danger
            size="small"
            onClick={() => onDelete(dependency.id)}
          >
            <TrashIcon size={16} />
          </Button>
        </div>
      </div>

      <DependencySummary dependency={dependency} />
    </div>
  );
};

