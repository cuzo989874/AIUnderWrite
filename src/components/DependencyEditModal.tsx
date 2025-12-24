import { useState, useEffect } from "react";
import { Modal, Button, Space, message, Tag } from "antd";
import type { Dependency, DependencyStatus, FeatureTag } from "../types/project";

interface DependencyEditModalProps {
  open: boolean;
  dependency: Dependency | null;
  onClose: () => void;
  onSave: (dependency: Dependency) => void;
}

// 狀態選項
const STATUS_OPTIONS: { value: DependencyStatus; label: string }[] = [
  { value: "pending", label: "待處理" },
  { value: "processing", label: "處理中" },
  { value: "completed", label: "已完成" },
  { value: "needingSupplementaryDocuments", label: "需要補充文件" },
  { value: "archived", label: "已歸檔" },
];

// 功能標籤選項
const FEATURE_TAG_OPTIONS: FeatureTag[] = ["摘要", "翻譯", "納入報告", "風險"];

// 狀態中文映射
export const STATUS_LABELS: Record<DependencyStatus, string> = {
  pending: "待處理",
  processing: "處理中",
  completed: "已完成",
  needingSupplementaryDocuments: "需要補充文件",
  archived: "已歸檔",
};

export const DependencyEditModal = ({
  open,
  dependency,
  onClose,
  onSave,
}: DependencyEditModalProps) => {
  const [status, setStatus] = useState<DependencyStatus | undefined>(undefined);
  const [featureTags, setFeatureTags] = useState<FeatureTag[]>([]);

  useEffect(() => {
    if (dependency) {
      setStatus(dependency.status);
      setFeatureTags(dependency.featureTags || []);
    }
  }, [dependency]);

  if (!dependency) return null;

  const handleSave = () => {
    const updatedDependency: Dependency = {
      ...dependency,
      status,
      featureTags,
    };

    onSave(updatedDependency);
    message.success("已更新 Dependency");
    onClose();
  };

  const handleStatusClick = (clickedStatus: DependencyStatus) => {
    // 如果点击的是已选中的状态，则取消选择（设为 undefined）
    if (status === clickedStatus) {
      setStatus(undefined);
    } else {
      setStatus(clickedStatus);
    }
  };

  const getStatusColor = (statusValue: DependencyStatus) => {
    switch (statusValue) {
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
    }
  };

  const handleRemoveTag = (tagToRemove: FeatureTag) => {
    setFeatureTags(featureTags.filter((tag) => tag !== tagToRemove));
  };

  const handleAddTag = (tag: FeatureTag) => {
    if (!featureTags.includes(tag)) {
      setFeatureTags([...featureTags, tag]);
    } else {
      message.warning("此標籤已存在");
    }
  };

  // 獲取未添加的功能標籤
  const availableTags = FEATURE_TAG_OPTIONS.filter(
    (tag) => !featureTags.includes(tag)
  );

  return (
    <Modal
      title="編輯 Dependency"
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
        {/* Status Chips */}
        <div>
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontWeight: 500,
              fontSize: "14px",
            }}
          >
            處理狀態
          </label>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
            }}
          >
            {STATUS_OPTIONS.map((option) => {
              const isSelected = status === option.value;
              return (
                <Tag
                  key={option.value}
                  onClick={() => handleStatusClick(option.value)}
                  style={{
                    cursor: "pointer",
                    fontSize: "13px",
                    padding: "4px 12px",
                    border: isSelected
                      ? `2px solid ${getStatusColor(option.value)}`
                      : "1px solid #d9d9d9",
                    backgroundColor: isSelected
                      ? getStatusColor(option.value)
                      : "#fff",
                    color: isSelected ? "#fff" : "#666",
                    transition: "all 0.2s",
                  }}
                >
                  {option.label}
                </Tag>
              );
            })}
          </div>
          {!status && (
            <div
              style={{
                fontSize: "12px",
                color: "#999",
                marginTop: "8px",
              }}
            >
              點擊選擇狀態（可選）
            </div>
          )}
        </div>

        {/* Feature Tags */}
        <div>
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontWeight: 500,
              fontSize: "14px",
            }}
          >
            功能標籤
          </label>

          {/* 快速添加標籤 */}
          {availableTags.length > 0 && (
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
                {availableTags.map((tag) => (
                  <Button
                    key={tag}
                    size="small"
                    onClick={() => handleAddTag(tag)}
                    style={{
                      fontSize: "12px",
                      padding: "2px 8px",
                    }}
                  >
                    + {tag}
                  </Button>
                ))}
              </Space>
            </div>
          )}

          {/* 已選標籤顯示 */}
          {featureTags.length > 0 && (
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
              {featureTags.map((tag) => (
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

          {featureTags.length === 0 && (
            <div
              style={{
                padding: "12px",
                backgroundColor: "#f5f5f5",
                borderRadius: "4px",
                color: "#999",
                fontSize: "13px",
                textAlign: "center",
              }}
            >
              尚未添加功能標籤
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

