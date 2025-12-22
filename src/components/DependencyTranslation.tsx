import { Button } from "antd";
import { TranslationOutlined } from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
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
  const location = useLocation();

  const handleTranslateClick = () => {
    // 如果当前在 chat 页面，不使用 replace，以便返回时可以回到 chat 页面
    const isFromChat = location.pathname.includes('/chat');
    navigate(`/projects/${projectId}/dependencies/${dependency.id}/translate`, { 
      replace: !isFromChat 
    });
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

