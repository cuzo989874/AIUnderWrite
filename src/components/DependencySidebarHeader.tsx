import { Button, Dropdown, type MenuProps } from "antd";
import {
  UploadOutlined,
  FileTextOutlined,
  PlusOutlined,
  CloseOutlined,
} from "@ant-design/icons";

interface DependencySidebarHeaderProps {
  totalCount: number;
  filteredCount: number;
  onAddText: () => void;
  onFileUploadClick: () => void;
  onClose: () => void;
}

export const DependencySidebarHeader = ({
  totalCount,
  filteredCount,
  onAddText,
  onFileUploadClick,
  onClose,
}: DependencySidebarHeaderProps) => {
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
      onClick: onFileUploadClick,
    },
  ];

  return (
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
        Dependencies ({filteredCount}/{totalCount})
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
  );
};

