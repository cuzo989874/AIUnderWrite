import { Button, Dropdown, Upload, Select, Tag } from "antd";
import {
  UploadOutlined,
  FileTextOutlined,
  PlusOutlined,
  CloseOutlined,
  FilterOutlined,
} from "@ant-design/icons";
import type { UploadFile, UploadProps, MenuProps } from "antd";
import type { Dependency, DependencyStatus, FeatureTag } from "../types/project";
import { DependencyCard } from "./DependencyCard";
import { useRef, useState, useMemo } from "react";

interface DependencySidebarContentProps {
  dependencies: Dependency[];
  onClose: () => void;
  onAddText: () => void;
  onFileUpload: UploadProps["onChange"];
  onDelete: (dependencyId: string) => void;
  onLink?: (dependency: Dependency) => void;
  onClick?: (dependency: Dependency) => void;
  onEdit?: (dependency: Dependency) => void;
  customRequest: UploadProps["customRequest"];
  uploadFileList: UploadFile[];
}

export const DependencySidebarContent = ({
  dependencies,
  onClose,
  onAddText,
  onFileUpload,
  onDelete,
  onLink,
  onClick,
  onEdit,
  customRequest,
  uploadFileList,
}: DependencySidebarContentProps) => {
  const uploadRef = useRef<any>(null);
  const [selectedStatus, setSelectedStatus] = useState<DependencyStatus | undefined>(undefined);
  const [selectedFeatureTags, setSelectedFeatureTags] = useState<FeatureTag[]>([]);

  // 狀態選項
  const statusOptions: { value: DependencyStatus; label: string }[] = [
    { value: "pending", label: "待處理" },
    { value: "processing", label: "處理中" },
    { value: "completed", label: "已完成" },
    { value: "needingSupplementaryDocuments", label: "需要補充文件" },
    { value: "archived", label: "已歸檔" },
  ];

  // 功能標籤選項
  const featureTagOptions: FeatureTag[] = ["摘要", "翻譯", "納入報告", "風險"];

  // 過濾後的 dependencies
  const filteredDependencies = useMemo(() => {
    return dependencies.filter((dep) => {
      // 狀態過濾
      if (selectedStatus !== undefined) {
        if (dep.status !== selectedStatus) {
          return false;
        }
      }

      // 功能標籤過濾
      if (selectedFeatureTags.length > 0) {
        if (!dep.featureTags || dep.featureTags.length === 0) {
          return false;
        }
        // 檢查是否包含所有選中的標籤
        const hasAllTags = selectedFeatureTags.every((tag) =>
          dep.featureTags?.includes(tag)
        );
        if (!hasAllTags) {
          return false;
        }
      }

      return true;
    });
  }, [dependencies, selectedStatus, selectedFeatureTags]);

  const handleStatusClick = (clickedStatus: DependencyStatus) => {
    // 如果点击的是已选中的状态，则取消选择（设为 undefined）
    if (selectedStatus === clickedStatus) {
      setSelectedStatus(undefined);
    } else {
      setSelectedStatus(clickedStatus);
    }
  };

  const handleFeatureTagChange = (tags: FeatureTag[]) => {
    setSelectedFeatureTags(tags);
  };

  const clearFilters = () => {
    setSelectedStatus(undefined);
    setSelectedFeatureTags([]);
  };

  const hasActiveFilters = selectedStatus !== undefined || selectedFeatureTags.length > 0;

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

  const menuItems: MenuProps["items"] = [
    {
      key: "text",
      label: "純文字",
      icon: <FileTextOutlined />,
      onClick: onAddText,
    },
    {
      key: "file",
      label: "上傳檔案",
      icon: <UploadOutlined />,
      onClick: () => {
        uploadRef.current?.click();
      },
    },
  ];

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
          padding: "12px 12px 8px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <h3 style={{ margin: 0, fontSize: "14px", fontWeight: 600 }}>
          Dependencies ({filteredDependencies.length}/{dependencies.length})
        </h3>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Dropdown
            menu={{ items: menuItems }}
            trigger={["click"]}
            placement="bottomRight"
          >
            <Button type="primary" size="small" icon={<PlusOutlined />}>
              新增
            </Button>
          </Dropdown>
          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={onClose}
            style={{
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            title="Close"
          />
        </div>
      </div>

      {/* Filters */}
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
          {/* Status Filter */}
          <div>
            <div
              style={{
                fontSize: "12px",
                color: "#666",
                marginBottom: "6px",
                display: "flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <FilterOutlined />
              <span>處理狀態</span>
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "6px",
              }}
            >
              {statusOptions.map((option) => {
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
              onChange={handleFeatureTagChange}
              style={{ width: "100%" }}
              size="small"
              options={featureTagOptions.map((tag) => ({ value: tag, label: tag }))}
            />
          </div>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <Button
              type="link"
              size="small"
              onClick={clearFilters}
              style={{ padding: 0, fontSize: "12px", height: "auto" }}
            >
              清除篩選
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          overflow: "auto",
          padding: "12px",
        }}
      >
        {/* 隱藏的檔案上傳元件 */}
        <div style={{ display: "none" }}>
          <Upload
            customRequest={customRequest}
            onChange={onFileUpload}
            fileList={uploadFileList}
            multiple
            showUploadList={false}
          >
            <button ref={uploadRef} style={{ display: "none" }}>
              上傳
            </button>
          </Upload>
        </div>

        {dependencies.length === 0 ? (
          <p
            style={{
              color: "#999",
              textAlign: "center",
              padding: "40px 0",
            }}
          >
            還沒有 Dependency，點擊右上角的 新增 按鈕新增
          </p>
        ) : filteredDependencies.length === 0 ? (
          <p
            style={{
              color: "#999",
              textAlign: "center",
              padding: "40px 0",
            }}
          >
            沒有符合篩選條件的 Dependency
          </p>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "8px" }}
          >
            {[...filteredDependencies]
              .sort(
                (a, b) =>
                  new Date(b.createdAt).getTime() -
                  new Date(a.createdAt).getTime()
              )
              .map((dependency) => (
                <DependencyCard
                  key={dependency.id}
                  dependency={dependency}
                  onDelete={onDelete}
                  onLink={onLink}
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

