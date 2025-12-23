import { useEffect, useRef } from "react";
import { List, Divider } from "antd";
import {
  FileTextOutlined,
  CodeOutlined,
  ExperimentOutlined,
} from "@ant-design/icons";
import type { Dependency, Artifact } from "../types/project";

type MentionItem = 
  | { type: "dependency"; data: Dependency }
  | { type: "artifact"; data: Artifact };

interface ChatMentionPopupProps {
  dependencies: Dependency[];
  artifacts: Artifact[];
  onSelectDependency: (dependency: Dependency) => void;
  onSelectArtifact: (artifact: Artifact) => void;
  onClose?: () => void;
  selectedIndex?: number;
  style?: React.CSSProperties;
}

export const ChatMentionPopup = ({
  dependencies,
  artifacts,
  onSelectDependency,
  onSelectArtifact,
  onClose,
  selectedIndex = -1,
  style,
}: ChatMentionPopupProps) => {
  const popupRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Handle outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node) &&
        onClose
      ) {
        onClose();
      }
    };

    // Add event listener on mount
    document.addEventListener("mousedown", handleClickOutside);

    // Cleanup on unmount
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  // Scroll to selected item when selectedIndex changes
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const listItems = listRef.current.querySelectorAll('[data-item-index]');
      const selectedItem = listItems[selectedIndex] as HTMLElement;
      if (selectedItem) {
        selectedItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [selectedIndex]);
  // Combine and sort items by type and date
  const items: MentionItem[] = [
    ...dependencies.map((dep) => ({ type: "dependency" as const, data: dep })),
    ...artifacts
      .filter((a) => a.status === "completed")
      .map((art) => ({ type: "artifact" as const, data: art })),
  ].sort((a, b) => {
    // Sort by type first (dependencies first), then by date
    if (a.type !== b.type) {
      return a.type === "dependency" ? -1 : 1;
    }
    const aDate = a.type === "dependency" 
      ? new Date(a.data.createdAt).getTime()
      : new Date(a.data.updatedAt).getTime();
    const bDate = b.type === "dependency"
      ? new Date(b.data.createdAt).getTime()
      : new Date(b.data.updatedAt).getTime();
    return bDate - aDate;
  });

  if (items.length === 0) {
    return null;
  }

  const getTypeIcon = (item: MentionItem) => {
    if (item.type === "dependency") {
      return (
        <FileTextOutlined
          style={{
            color: item.data.type === "file" ? "#1890ff" : "#52c41a",
          }}
        />
      );
    } else {
      switch (item.data.type) {
        case "file":
          return <FileTextOutlined style={{ color: "#1890ff" }} />;
        case "code":
          return <CodeOutlined style={{ color: "#722ed1" }} />;
        case "text":
          return <ExperimentOutlined style={{ color: "#52c41a" }} />;
        default:
          return <FileTextOutlined style={{ color: "#1890ff" }} />;
      }
    }
  };

  const handleSelect = (item: MentionItem) => {
    if (item.type === "dependency") {
      onSelectDependency(item.data);
    } else {
      onSelectArtifact(item.data);
    }
  };

  const getTypeLabel = (type: "dependency" | "artifact") => {
    return type === "dependency" ? "Dependencies" : "Artifacts";
  };

  return (
    <div
      ref={popupRef}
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
      <div ref={listRef}>
        <List
          size="small"
          dataSource={items}
          renderItem={(item, index) => {
            const showDivider =
              index > 0 &&
              items[index - 1].type !== item.type;
            const showHeader =
              index === 0 ||
              (index > 0 && items[index - 1].type !== item.type);
            const isSelected = selectedIndex === index;

            return (
              <>
                {showDivider && <Divider style={{ margin: "4px 0" }} />}
                {showHeader && (
                  <div
                    style={{
                      padding: "4px 16px",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "#666",
                      backgroundColor: "#f5f5f5",
                    }}
                  >
                    {getTypeLabel(item.type)}
                  </div>
                )}
                <List.Item
                  data-item-index={index}
                  style={{
                    cursor: "pointer",
                    padding: "8px 16px",
                    backgroundColor: isSelected ? "#e6f7ff" : "transparent",
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(item);
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = "#f5f5f5";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }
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
                  {getTypeIcon(item)}
                  <span>{item.data.name}</span>
                </div>
                </List.Item>
              </>
            );
          }}
        />
      </div>
    </div>
  );
};

