import { useState, useEffect } from "react";
import { Modal, Button, Input, Tag, Space, message } from "antd";
import { PlusOutlined, CloseOutlined } from "@ant-design/icons";
import type { Artifact } from "../types/project";

interface ArtifactEditModalProps {
  open: boolean;
  artifact: Artifact | null;
  onClose: () => void;
  onSave: (artifact: Artifact) => void;
}

// 默认标签选项
const DEFAULT_TAGS = ["摘要", "翻譯", "授信報告"];

export const ArtifactEditModal = ({
  open,
  artifact,
  onClose,
  onSave,
}: ArtifactEditModalProps) => {
  const [name, setName] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  useEffect(() => {
    if (artifact) {
      setName(artifact.name);
      setTags(artifact.tags || []);
      setTagInput("");
    }
  }, [artifact]);

  if (!artifact) return null;

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
      setTagInput("");
    } else if (tags.includes(trimmedTag)) {
      message.warning("此標籤已存在");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleAddDefaultTag = (defaultTag: string) => {
    if (!tags.includes(defaultTag)) {
      setTags([...tags, defaultTag]);
    } else {
      message.warning("此標籤已存在");
    }
  };

  // 获取未添加的默认标签
  const availableDefaultTags = DEFAULT_TAGS.filter((tag) => !tags.includes(tag));

  const handleSave = () => {
    if (!name.trim()) {
      message.error("請輸入標題");
      return;
    }

    const updatedArtifact: Artifact = {
      ...artifact,
      name: name.trim(),
      tags: tags,
      updatedAt: new Date().toISOString(),
    };

    onSave(updatedArtifact);
    message.success("已更新 Artifact");
    onClose();
  };

  return (
    <Modal
      title="編輯 Artifact"
      open={open}
      onCancel={onClose}
      footer={
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
          <Button onClick={onClose}>取消</Button>
          <Button type="primary" onClick={handleSave}>
            儲存
          </Button>
        </div>
      }
      width={600}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* Title Input */}
        <div>
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontWeight: 500,
              fontSize: "14px",
            }}
          >
            標題
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="輸入 Artifact 標題"
            onPressEnter={handleSave}
          />
        </div>

        {/* Tags Input */}
        <div>
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontWeight: 500,
              fontSize: "14px",
            }}
          >
            標籤
          </label>
          
          {/* 默认标签快速选择 */}
          {availableDefaultTags.length > 0 && (
            <div style={{ marginBottom: "12px" }}>
              <div
                style={{
                  fontSize: "12px",
                  color: "#666",
                  marginBottom: "6px",
                }}
              >
                快速添加：
              </div>
              <Space wrap>
                {availableDefaultTags.map((defaultTag) => (
                  <Button
                    key={defaultTag}
                    size="small"
                    onClick={() => handleAddDefaultTag(defaultTag)}
                    style={{
                      fontSize: "12px",
                      padding: "2px 8px",
                    }}
                  >
                    + {defaultTag}
                  </Button>
                ))}
              </Space>
            </div>
          )}

          <Space.Compact style={{ width: "100%", marginBottom: "12px" }}>
            <Input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="輸入標籤並按 Enter 添加"
              onPressEnter={(e) => {
                e.preventDefault();
                handleAddTag();
              }}
            />
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddTag}
            >
              添加
            </Button>
          </Space.Compact>

          {/* Tags Display */}
          {tags.length > 0 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                padding: "12px",
                backgroundColor: "#f5f5f5",
                borderRadius: "4px",
                minHeight: "40px",
              }}
            >
              {tags.map((tag) => (
                <Tag
                  key={tag}
                  closable
                  onClose={() => handleRemoveTag(tag)}
                  style={{
                    fontSize: "13px",
                    padding: "4px 8px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  {tag}
                </Tag>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

