import { Button, Dropdown, Upload } from "antd";
import {
  UploadOutlined,
  FileTextOutlined,
  PlusOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import type { UploadFile, UploadProps, MenuProps } from "antd";
import type { Dependency } from "../types/project";
import { DependencyCard } from "./DependencyCard";
import { useRef } from "react";

interface DependencySidebarContentProps {
  dependencies: Dependency[];
  onClose: () => void;
  onAddText: () => void;
  onFileUpload: UploadProps["onChange"];
  onDelete: (dependencyId: string) => void;
  onLink?: (dependency: Dependency) => void;
  onClick?: (dependency: Dependency) => void;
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
  customRequest,
  uploadFileList,
}: DependencySidebarContentProps) => {
  const uploadRef = useRef<any>(null);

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
          padding: "16px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600 }}>
          Dependencies ({dependencies.length})
        </h3>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Dropdown
            menu={{ items: menuItems }}
            trigger={["click"]}
            placement="bottomRight"
          >
            <Button type="primary" size="small" icon={<PlusOutlined />}>
              Add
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

      {/* Content */}
      <div
        style={{
          flex: 1,
          overflow: "auto",
          padding: "16px",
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
            還沒有 Dependency，點擊右上角的 Add 按鈕新增
          </p>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {[...dependencies]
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
                />
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

