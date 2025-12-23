import { Button } from "@lobehub/ui";
import {
  FileTextOutlined,
  LinkOutlined,
} from "@ant-design/icons";
import { TrashIcon } from "lucide-react";
import type { Dependency } from "../types/project";

interface DependencyCardProps {
  dependency: Dependency;
  onDelete: (dependencyId: string) => void;
  onLink?: (dependency: Dependency) => void;
  onClick?: (dependency: Dependency) => void;
}

export const DependencyCard = ({
  dependency,
  onDelete,
  onLink,
  onClick,
}: DependencyCardProps) => {
  const handleLinkClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onLink) {
      onLink(dependency);
    }
  };

  const handleCardClick = () => {
    if (onClick) {
      onClick(dependency);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(dependency.id);
  };

  return (
    <div
      style={{
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        padding: "8px 16px",
        backgroundColor: "#fafafa",
        cursor: onClick ? "pointer" : "default",
      }}
      onClick={handleCardClick}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexDirection: "column",
          gap: "8px",
          marginBottom: "8px",
        }}
      >
        <div style={{ flex: 1, maxWidth: "100%", minWidth: 0, marginTop: 6 }}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "8px",
              marginBottom: "8px",
              minWidth: 0,
            }}
          >
            <div style={{ flexShrink: 0 }}>
              {dependency.type === "file" ? (
                <FileTextOutlined style={{ color: "#1890ff" }} />
              ) : (
                <FileTextOutlined style={{ color: "#52c41a" }} />
              )}
            </div>
            <h4
              style={{
                margin: 0,
                flex: 1,
                minWidth: 0,
                whiteSpace: "wrap",
              }}
            >
              {dependency.name}
            </h4>
            <span
              style={{
                fontSize: "12px",
                color: "#999",
                padding: "2px 8px",
                backgroundColor:
                  dependency.type === "file" ? "#e6f7ff" : "#f6ffed",
                borderRadius: "4px",
                flexShrink: 0,
              }}
            >
              {dependency.type === "file" ? "檔案" : "純文字"}
            </span>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            gap: "8px",
            alignItems: "center",
            flexShrink: 0,
            alignSelf: "flex-end",
          }}
        >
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
            danger
            size="small"
            onClick={handleDeleteClick}
          >
            <TrashIcon size={16} />
          </Button>
        </div>
      </div>

      {/* <DependencySummary dependency={dependency} /> */}
    </div>
  );
};
