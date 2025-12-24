import { Button, Select, Tag, Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import type { DependencyStatus, FeatureTag } from "../types/project";
import { STATUS_LABELS } from "./DependencyEditModal";

interface DependencyFiltersProps {
  searchText: string;
  onSearchTextChange: (text: string) => void;
  selectedStatus: DependencyStatus | undefined;
  onStatusChange: (status: DependencyStatus | undefined) => void;
  selectedFeatureTags: FeatureTag[];
  onFeatureTagsChange: (tags: FeatureTag[]) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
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

export const DependencyFilters = ({
  searchText,
  onSearchTextChange,
  selectedStatus,
  onStatusChange,
  selectedFeatureTags,
  onFeatureTagsChange,
  hasActiveFilters,
  onClearFilters,
}: DependencyFiltersProps) => {
  const handleStatusClick = (clickedStatus: DependencyStatus) => {
    // 如果点击的是已选中的状态，则取消选择（设为 undefined）
    if (selectedStatus === clickedStatus) {
      onStatusChange(undefined);
    } else {
      onStatusChange(clickedStatus);
    }
  };

  return (
    <div
      style={{
        padding: "12px",
        margin: "0 8px",
        borderBottom: "1px solid var(--border)",
        backgroundColor: "#fafafa",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        {/* Title Search Filter */}
        <div>
          <Input
            placeholder="搜尋檔案名稱..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => onSearchTextChange(e.target.value)}
            allowClear
            size="small"
          />
        </div>

        {/* Status Filter */}
        <div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px",
            }}
          >
            {STATUS_OPTIONS.map((option) => {
              const isSelected = selectedStatus === option.value;
              return (
                <Tag
                  key={option.value}
                  onClick={() => handleStatusClick(option.value)}
                  style={{
                    cursor: "pointer",
                    fontSize: "12px",
                    padding: "2px 10px",
                    border: isSelected
                      ? `2px solid ${getStatusColor(option.value)}`
                      : "1px solid #d9d9d9",
                    backgroundColor: isSelected
                      ? getStatusColor(option.value)
                      : "#fff",
                    color: isSelected ? "#fff" : "#666",
                    transition: "all 0.2s",
                    margin: 0,
                  }}
                >
                  {option.label}
                </Tag>
              );
            })}
          </div>
        </div>

        {/* Feature Tags Filter */}
        <div>
          <div
            style={{
              fontSize: "12px",
              color: "#666",
              marginBottom: "6px",
            }}
          >
            功能標籤
          </div>
          <Select
            mode="multiple"
            placeholder="選擇標籤"
            value={selectedFeatureTags}
            onChange={onFeatureTagsChange}
            style={{ width: "100%" }}
            size="small"
            options={FEATURE_TAG_OPTIONS.map((tag) => ({
              value: tag,
              label: tag,
            }))}
          />
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <Button
            type="link"
            size="small"
            onClick={onClearFilters}
            style={{ padding: 0, fontSize: "12px", height: "auto" }}
          >
            清除篩選
          </Button>
        )}
      </div>
    </div>
  );
};

