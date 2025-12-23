import { Button } from "@lobehub/ui";
import {
  FileTextOutlined,
  TranslationOutlined,
  LinkOutlined,
} from "@ant-design/icons";
import { TrashIcon } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import type { Dependency } from "../types/project";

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
  const location = useLocation();

  const handleTranslateClick = () => {
    // 如果当前在 chat 页面，不使用 replace，以便返回时可以回到 chat 页面
    const isFromChat = location.pathname.includes("/chat");
    navigate(`/projects/${projectId}/dependencies/${dependency.id}/translate`, {
      replace: !isFromChat,
    });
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
        padding: "8px 16px",
        backgroundColor: "#fafafa",
      }}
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
              alignItems: "center",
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
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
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
          <p style={{ color: "#666", fontSize: "12px", margin: 0 }}>
            Created: {new Date(dependency.createdAt).toLocaleString()}
          </p>
        </div>
        <div
          style={{
            display: "flex",
            gap: "8px",
            alignItems: "center",
            flexShrink: 0,
            marginTop: 8,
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

      {/* <DependencySummary dependency={dependency} /> */}
    </div>
  );
};
