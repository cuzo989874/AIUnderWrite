import { Modal, Button } from "antd";
import { TranslationOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import type { Dependency } from "../types/project";
import { DependencyContent } from "./DependencyContent";
import { DependencySummary } from "./DependencySummary";

interface DependencyDetailModalProps {
  open: boolean;
  dependency: Dependency | null;
  projectId: string;
  onClose: () => void;
}

export const DependencyDetailModal = ({
  open,
  dependency,
  projectId,
  onClose,
}: DependencyDetailModalProps) => {
  const navigate = useNavigate();

  if (!dependency) return null;

  const handleTranslateClick = () => {
    onClose();
    navigate(`/projects/${projectId}/dependencies/${dependency.id}/translate`);
  };

  return (
    <Modal
      title={
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span>{dependency.name}</span>
          <span
            style={{
              fontSize: "12px",
              color: "#999",
              padding: "2px 8px",
              backgroundColor:
                dependency.type === "file" ? "#e6f7ff" : "#f6ffed",
              borderRadius: "4px",
            }}
          >
            {dependency.type === "file" ? "檔案" : "純文字"}
          </span>
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
          <Button onClick={onClose}>關閉</Button>
          <Button
            type="primary"
            icon={<TranslationOutlined />}
            onClick={handleTranslateClick}
          >
            翻譯
          </Button>
        </div>
      }
      width={800}
      styles={{ body: { maxHeight: "70vh", overflow: "auto" } }}
    >
      <div style={{ marginBottom: "24px" }}>
        <p style={{ color: "#666", fontSize: "12px", margin: 0 }}>
          Created: {new Date(dependency.createdAt).toLocaleString()}
        </p>
      </div>

      <DependencySummary dependency={dependency} />
      <DependencyContent dependency={dependency} />
    </Modal>
  );
};

