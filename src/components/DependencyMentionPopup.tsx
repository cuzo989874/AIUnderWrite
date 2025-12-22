import { List } from "antd";
import { FileTextOutlined } from "@ant-design/icons";
import type { Dependency } from "../types/project";

interface DependencyMentionPopupProps {
  dependencies: Dependency[];
  onSelect: (dependency: Dependency) => void;
  style?: React.CSSProperties;
}

export const DependencyMentionPopup = ({
  dependencies,
  onSelect,
  style,
}: DependencyMentionPopupProps) => {
  if (dependencies.length === 0) {
    return null;
  }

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
        dataSource={[...dependencies].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())}
        renderItem={(dependency) => (
          <List.Item
            style={{
              cursor: "pointer",
              padding: "8px 16px",
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              onSelect(dependency);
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
              <FileTextOutlined
                style={{
                  color: dependency.type === "file" ? "#1890ff" : "#52c41a",
                }}
              />
              <span>{dependency.name}</span>
            </div>
          </List.Item>
        )}
      />
    </div>
  );
};

