import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Select, Spin, message } from "antd";
import { ArrowLeftIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { Dependency, Project } from "../types/project";
import { translateContent, LANGUAGE_OPTIONS, getBrowserLanguage } from "../utils/aiUtils";
import { DependencyContent } from "../components/DependencyContent";

// Markdown 組件樣式配置（與 DependencyContent 相同）
const markdownComponents = {
  h1: ({ node, ...props }: any) => (
    <h1
      style={{
        fontSize: "28px",
        fontWeight: "bold",
        marginTop: "24px",
        marginBottom: "16px",
        color: "#1a1a1a",
      }}
      {...props}
    />
  ),
  h2: ({ node, ...props }: any) => (
    <h2
      style={{
        fontSize: "24px",
        fontWeight: "bold",
        marginTop: "20px",
        marginBottom: "14px",
        color: "#1a1a1a",
      }}
      {...props}
    />
  ),
  h3: ({ node, ...props }: any) => (
    <h3
      style={{
        fontSize: "20px",
        fontWeight: "600",
        marginTop: "18px",
        marginBottom: "12px",
        color: "#1a1a1a",
      }}
      {...props}
    />
  ),
  p: ({ node, ...props }: any) => (
    <p style={{ marginBottom: "16px", lineHeight: "1.8" }} {...props} />
  ),
  ul: ({ node, ...props }: any) => (
    <ul
      style={{
        marginBottom: "16px",
        paddingLeft: "24px",
        lineHeight: "1.8",
      }}
      {...props}
    />
  ),
  ol: ({ node, ...props }: any) => (
    <ol
      style={{
        marginBottom: "16px",
        paddingLeft: "24px",
        lineHeight: "1.8",
      }}
      {...props}
    />
  ),
  li: ({ node, ...props }: any) => (
    <li style={{ marginBottom: "8px" }} {...props} />
  ),
  blockquote: ({ node, ...props }: any) => (
    <blockquote
      style={{
        borderLeft: "4px solid #1890ff",
        padding: "12px 16px",
        margin: "16px 0",
        color: "#666",
        fontStyle: "italic",
        backgroundColor: "#f5f5f5",
        borderRadius: "4px",
      }}
      {...props}
    />
  ),
  code: ({ node, inline, ...props }: any) =>
    inline ? (
      <code
        style={{
          backgroundColor: "#f5f5f5",
          padding: "2px 6px",
          borderRadius: "3px",
          fontSize: "14px",
          fontFamily: 'Monaco, Consolas, "Courier New", monospace',
          color: "#e83e8c",
        }}
        {...props}
      />
    ) : (
      <code
        style={{
          display: "block",
          backgroundColor: "#f5f5f5",
          padding: "12px",
          borderRadius: "4px",
          fontSize: "14px",
          fontFamily: 'Monaco, Consolas, "Courier New", monospace',
          overflow: "auto",
          marginBottom: "16px",
        }}
        {...props}
      />
    ),
  a: ({ node, ...props }: any) => (
    <a
      style={{ color: "#1890ff", textDecoration: "none" }}
      {...props}
    />
  ),
  strong: ({ node, ...props }: any) => (
    <strong
      style={{ fontWeight: "600", color: "#1a1a1a" }}
      {...props}
    />
  ),
  em: ({ node, ...props }: any) => (
    <em style={{ fontStyle: "italic", color: "#555" }} {...props} />
  ),
  hr: ({ node, ...props }: any) => (
    <hr
      style={{
        border: "none",
        borderTop: "1px solid #e0e0e0",
        margin: "24px 0",
      }}
      {...props}
    />
  ),
  table: ({ node, ...props }: any) => (
    <table
      style={{
        width: "100%",
        borderCollapse: "collapse",
        marginBottom: "16px",
        border: "1px solid #e0e0e0",
      }}
      {...props}
    />
  ),
  th: ({ node, ...props }: any) => (
    <th
      style={{
        padding: "12px",
        backgroundColor: "#f5f5f5",
        border: "1px solid #e0e0e0",
        textAlign: "left",
        fontWeight: "600",
      }}
      {...props}
    />
  ),
  td: ({ node, ...props }: any) => (
    <td
      style={{
        padding: "12px",
        border: "1px solid #e0e0e0",
      }}
      {...props}
    />
  ),
};

function TranslationPage() {
  const { projectId, dependencyId } = useParams<{
    projectId: string;
    dependencyId: string;
  }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [project, setProject] = useState<Project | null>(null);
  const [dependency, setDependency] = useState<Dependency | null>(null);
  const [targetLanguage, setTargetLanguage] = useState<string>(
    searchParams.get("lang") || getBrowserLanguage()
  );
  const [translatedContent, setTranslatedContent] = useState<string>("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const handleTranslate = async (lang: string) => {
    if (!dependency) return;

    const contentToTranslate =
      dependency.type === "text" ? dependency.content || "" : dependency.name;

    if (!contentToTranslate) {
      message.warning("沒有可翻譯的內容");
      return;
    }

    setIsTranslating(true);

    try {
      const translated = await translateContent(contentToTranslate, lang);
      setTranslatedContent(translated);

      // 保存翻譯到 dependency
      const projects = JSON.parse(localStorage.getItem("projects") || "[]");
      const projectIndex = projects.findIndex((p: Project) => p.id === projectId);
      if (projectIndex !== -1) {
        const depIndex = projects[projectIndex].dependencies.findIndex(
          (d: Dependency) => d.id === dependencyId
        );
        if (depIndex !== -1) {
          projects[projectIndex].dependencies[depIndex] = {
            ...projects[projectIndex].dependencies[depIndex],
            translatedContent: translated,
            targetLanguage: lang,
          };
          localStorage.setItem("projects", JSON.stringify(projects));
        }
      }
    } catch (error) {
      console.error("翻譯失敗:", error);
      message.error("翻譯失敗");
    } finally {
      setIsTranslating(false);
    }
  };

  useEffect(() => {
    if (!projectId || !dependencyId) {
      navigate(`/projects/${projectId}`);
      return;
    }

    // 從 localStorage 載入專案資料
    const projects = JSON.parse(localStorage.getItem("projects") || "[]");
    const foundProject = projects.find((p: Project) => p.id === projectId);

    if (foundProject) {
      setProject(foundProject);
      const foundDependency = foundProject.dependencies.find(
        (d: Dependency) => d.id === dependencyId
      );

      if (foundDependency) {
        setDependency(foundDependency);
        // 如果有已保存的翻譯且語系匹配，載入它
        if (
          foundDependency.translatedContent &&
          foundDependency.targetLanguage === targetLanguage
        ) {
          setTranslatedContent(foundDependency.translatedContent);
        } else {
          // 自動翻譯
          handleTranslate(targetLanguage);
        }
        setIsInitialized(true);
      } else {
        message.error("找不到 Dependency");
        navigate(`/projects/${projectId}`);
      }
    } else {
      message.error("找不到專案");
      navigate("/projects");
    }
  }, [projectId, dependencyId, navigate]);

  useEffect(() => {
    // 當語系改變時（且已經初始化），更新 URL 參數並重新翻譯
    if (isInitialized && dependency && targetLanguage) {
      setSearchParams({ lang: targetLanguage });
      handleTranslate(targetLanguage);
    }
  }, [targetLanguage, isInitialized]);

  const handleLanguageChange = (lang: string) => {
    setTargetLanguage(lang);
  };

  if (!project || !dependency) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "calc(100dvh - 64px)",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  const originalContent =
    dependency.type === "text" ? dependency.content || "" : dependency.name;

  return (
    <div
      style={{
        height: "calc(100dvh - 64px)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "16px",
          borderBottom: "1px solid #e0e0e0",
          backgroundColor: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Button
            icon={<ArrowLeftIcon size={16} />}
            onClick={() => navigate(`/projects/${projectId}`)}
          >
            返回
          </Button>
          <h2 style={{ margin: 0 }}>{dependency.name}</h2>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontWeight: "500" }}>翻譯語系：</span>
          <Select
            style={{ width: 150 }}
            value={targetLanguage}
            onChange={handleLanguageChange}
            options={LANGUAGE_OPTIONS}
            loading={isTranslating}
          />
          {isTranslating && <Spin size="small" style={{ marginLeft: "8px" }} />}
        </div>
      </div>

      {/* 左右對照內容 */}
      <div
        style={{
          flex: 1,
          display: "flex",
          overflow: "hidden",
        }}
      >
        {/* 左側：原文 */}
        <div
          style={{
            flex: 1,
            borderRight: "1px solid #e0e0e0",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#fafafa",
          }}
        >
          <div
            style={{
              padding: "16px",
              borderBottom: "1px solid #e0e0e0",
              backgroundColor: "#fff",
            }}
          >
            <h3 style={{ margin: 0, color: "#666" }}>原文</h3>
          </div>
          <div
            style={{
              flex: 1,
              padding: "24px",
              overflow: "auto",
              lineHeight: "1.8",
              fontSize: "15px",
              color: "#333",
            }}
          >
            {dependency.type === "text" ? (
              <ReactMarkdown components={markdownComponents}>
                {originalContent}
              </ReactMarkdown>
            ) : (
              <div>
                <p style={{ marginBottom: "16px" }}>{originalContent}</p>
              </div>
            )}
          </div>
        </div>

        {/* 右側：譯文 */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#fff",
          }}
        >
          <div
            style={{
              padding: "16px",
              borderBottom: "1px solid #e0e0e0",
              backgroundColor: "#f0f9ff",
            }}
          >
            <h3 style={{ margin: 0, color: "#0284c7" }}>
              譯文 ({LANGUAGE_OPTIONS.find((l) => l.value === targetLanguage)?.label || targetLanguage})
            </h3>
          </div>
          <div
            style={{
              flex: 1,
              padding: "24px",
              overflow: "auto",
              lineHeight: "1.8",
              fontSize: "15px",
              color: "#333",
            }}
          >
            {isTranslating ? (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "100%",
                }}
              >
                <Spin size="large" />
              </div>
            ) : translatedContent ? (
              <ReactMarkdown components={markdownComponents}>
                {translatedContent}
              </ReactMarkdown>
            ) : (
              <div style={{ color: "#999", textAlign: "center", padding: "40px 0" }}>
                選擇語系後將自動翻譯
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TranslationPage;

