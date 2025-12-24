import { Button } from "@lobehub/ui";
import {
  FileTextOutlined,
  LinkOutlined,
  EditOutlined,
} from "@ant-design/icons";
import { TrashIcon } from "lucide-react";
import { Tag } from "antd";
import type { Dependency } from "../types/project";
import { STATUS_LABELS } from "./DependencyEditModal";

interface DependencyCardProps {
  dependency: Dependency;
  onDelete: (dependencyId: string) => void;
  onLink?: (dependency: Dependency) => void;
  onClick?: (dependency: Dependency) => void;
  onEdit?: (dependency: Dependency) => void;
}

export const DependencyCard = ({
  dependency,
  onDelete,
  onLink,
  onClick,
  onEdit,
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

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onEdit) {
      onEdit(dependency);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "pending":
        return "#faad14";
      case "processing":
        return "#1890ff";
      case "completed":
        return "#52c41a";
      case "needingSupplementaryDocuments":
        return "#ff4d4f";
      case "archived":
        return "#d9d9d9";
      default:
        return "#d9d9d9";
    }
  };

  return (
    <div
      style={{
        border: "1px solid #e0e0e0",
        borderRadius: "6px",
        padding: "6px 12px",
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
          gap: "4px",
        }}
      >
        <div style={{ flex: 1, maxWidth: "100%", minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "6px",
              marginBottom: "4px",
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

        {/* Status and Feature Tags */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          {/* Status */}
          {dependency.status && (
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ fontSize: "11px", color: "#666" }}>狀態：</span>
              <Tag
                color={getStatusColor(dependency.status)}
                style={{
                  margin: 0,
                  fontSize: "11px",
                  padding: "1px 6px",
                }}
              >
                {STATUS_LABELS[dependency.status]}
              </Tag>
            </div>
          )}

          {/* Feature Tags */}
          {dependency.featureTags && dependency.featureTags.length > 0 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontSize: "11px", color: "#666" }}>標籤：</span>
              {dependency.featureTags.map((tag) => (
                <Tag
                  key={tag}
                  style={{
                    margin: 0,
                    fontSize: "11px",
                    padding: "1px 6px",
                  }}
                >
                  {tag}
                </Tag>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            gap: "4px",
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
          {onEdit && (
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={handleEditClick}
            >
              Edit
            </Button>
          )}
          <Button type="text" danger size="small" onClick={handleDeleteClick}>
            <TrashIcon size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
};
