import { useRef } from "react";
import { Upload, type UploadProps, type UploadFile } from "antd";
import type { Dependency } from "../types/project";
import { DependencySidebarHeader } from "./DependencySidebarHeader";
import { DependencyFilters } from "./DependencyFilters";
import { DependencyList } from "./DependencyList";
import { useDependencyFilters } from "../hooks/useDependencyFilters";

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

  const {
    searchText,
    setSearchText,
    selectedStatus,
    setSelectedStatus,
    selectedFeatureTags,
    setSelectedFeatureTags,
    filteredDependencies,
    clearFilters,
    hasActiveFilters,
  } = useDependencyFilters(dependencies);

  const handleFileUploadClick = () => {
    uploadRef.current?.click();
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <DependencySidebarHeader
        totalCount={dependencies.length}
        filteredCount={filteredDependencies.length}
        onAddText={onAddText}
        onFileUploadClick={handleFileUploadClick}
        onClose={onClose}
      />

      <DependencyFilters
        searchText={searchText}
        onSearchTextChange={setSearchText}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedFeatureTags={selectedFeatureTags}
        onFeatureTagsChange={setSelectedFeatureTags}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
      />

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

        <DependencyList
          dependencies={dependencies}
          filteredDependencies={filteredDependencies}
          onDelete={onDelete}
          onLink={onLink}
          onClick={onClick}
          onEdit={onEdit}
        />
      </div>
    </div>
  );
};
