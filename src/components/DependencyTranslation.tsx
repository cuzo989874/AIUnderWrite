import { Button } from "antd";
import { TranslationOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import type { Dependency } from "../types/project";

interface DependencyTranslationProps {
  dependency: Dependency;
  projectId: string;
}

export const DependencyTranslation = ({
  dependency,
  projectId,
}: DependencyTranslationProps) => {
  const navigate = useNavigate();

  const handleTranslateClick = () => {
    navigate(`/projects/${projectId}/dependencies/${dependency.id}/translate`);
  };

  return (
    <div
      style={{
        marginTop: "12px",
        padding: "16px",
        backgroundColor: "#fff",
        borderRadius: "8px",
        border: "1px solid #e0e0e0",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <TranslationOutlined style={{ color: "#1890ff" }} />
        <span style={{ fontWeight: "500" }}>翻譯</span>
        <Button
          type="primary"
          icon={<TranslationOutlined />}
          onClick={handleTranslateClick}
        >
          前往翻譯頁面
        </Button>
        {dependency.targetLanguage && (
          <span style={{ color: "#999", fontSize: "12px" }}>
            已翻譯為: {dependency.targetLanguage}
          </span>
        )}
      </div>
    </div>
  );
};

