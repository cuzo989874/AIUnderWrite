import { useState, useMemo } from "react";
import { Button, Input } from "antd";
import { CloseOutlined, SearchOutlined } from "@ant-design/icons";
import type { Artifact } from "../types/project";
import { ArtifactCard } from "./ArtifactCard";

interface ArtifactsSidebarContentProps {
  artifacts: Artifact[];
  onClose?: () => void;
  onLink?: (artifact: Artifact) => void;
  onDelete?: (artifactId: string) => void;
  onClick?: (artifact: Artifact) => void;
  onEdit?: (artifact: Artifact) => void;
  showCloseButton?: boolean;
}

export const ArtifactsSidebarContent = ({
  artifacts,
  onClose,
  onLink,
  onDelete,
  onClick,
  onEdit,
  showCloseButton = true,
}: ArtifactsSidebarContentProps) => {
  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // 获取所有唯一的 tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    artifacts.forEach((artifact) => {
      if (artifact.tags) {
        artifact.tags.forEach((tag) => tagSet.add(tag));
      }
    });
    return Array.from(tagSet).sort();
  }, [artifacts]);

  // 过滤 artifacts
  const filteredArtifacts = useMemo(() => {
    return artifacts.filter((artifact) => {
      // 关键字过滤
      if (searchKeyword) {
        const keyword = searchKeyword.toLowerCase();
        const matchesKeyword =
          artifact.name.toLowerCase().includes(keyword) ||
          artifact.content?.toLowerCase().includes(keyword) ||
          artifact.tags?.some((tag) => tag.toLowerCase().includes(keyword));
        if (!matchesKeyword) return false;
      }

      // Tag 过滤
      if (selectedTags.length > 0) {
        const hasSelectedTag =
          artifact.tags &&
          selectedTags.some((selectedTag) =>
            artifact.tags!.includes(selectedTag)
          );
        if (!hasSelectedTag) return false;
      }

      return true;
    });
  }, [artifacts, searchKeyword, selectedTags]);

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
          padding: "12px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "14px", fontWeight: 600 }}>
            Artifacts ({filteredArtifacts.length}/{artifacts.length})
          </h3>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: "8px",
            }}
          >
            {/* Tag Filter Buttons */}
            <div style={{ display: "flex", gap: "4px" }}>
              {allTags.map((tag) => (
                <Button
                  key={tag}
                  size="small"
                  type={selectedTags.includes(tag) ? "primary" : "default"}
                  style={{
                    fontSize: "12px",
                    padding: "0 8px",
                    borderRadius: "12px",
                    height: "22px",
                    lineHeight: "20px"
                  }}
                  onClick={() => {
                    if (selectedTags.includes(tag)) {
                      setSelectedTags(selectedTags.filter((t) => t !== tag));
                    } else {
                      setSelectedTags([...selectedTags, tag]);
                    }
                  }}
                >
                  {tag}
                </Button>
              )).reverse()}
            </div>
            <Input
              placeholder="搜尋..."
              prefix={<SearchOutlined style={{ fontSize: "12px" }} />}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              allowClear
              size="small"
              style={{ flex: 1, fontSize: "12px", maxWidth: 200 }}
            />
            {showCloseButton && onClose && (
              <Button
                type="text"
                icon={<CloseOutlined />}
                onClick={onClose}
                style={{
                  width: "28px",
                  height: "28px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 0,
                }}
                title="Close"
              />
            )}
          </div>
        </div>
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
        ) : filteredArtifacts.length === 0 ? (
          <p
            style={{
              color: "#999",
              textAlign: "center",
              padding: "40px 0",
            }}
          >
            沒有符合條件的 Artifacts
          </p>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {[...filteredArtifacts]
              .sort(
                (a, b) =>
                  new Date(b.updatedAt).getTime() -
                  new Date(a.updatedAt).getTime()
              )
              .map((artifact) => (
                <ArtifactCard
                  key={artifact.id}
                  artifact={artifact}
                  onLink={onLink}
                  onDelete={onDelete}
                  onClick={onClick}
                  onEdit={onEdit}
                />
              ))}
          </div>
        )}
      </div>
    </div>
  );
};
