import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Select, Spin, message } from "antd";
import { ArrowLeftIcon, Square, Minus } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { Dependency, Project } from "../types/project";
import { translateContent, LANGUAGE_OPTIONS, getBrowserLanguage } from "../utils/aiUtils";
import Breadcrumb from "../components/Breadcrumb";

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
  const [leftWidth, setLeftWidth] = useState<number>(50); // 百分比
  const [isDragging, setIsDragging] = useState(false);
  const [isLeftMinimized, setIsLeftMinimized] = useState(false);
  const [isRightMinimized, setIsRightMinimized] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const MIN_WIDTH_PX = 360;
  const MINIMIZE_THRESHOLD = 60; // 小于60px时最小化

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

  // 拖拽处理
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const containerWidth = containerRect.width;
      const mouseX = e.clientX - containerRect.left;

      // 计算百分比
      const newLeftPercent = (mouseX / containerWidth) * 100;
      const minPercent = (MIN_WIDTH_PX / containerWidth) * 100;
      const maxPercent = 100 - minPercent;

      // 如果宽度小于阈值，则最小化左侧
      if (mouseX < MINIMIZE_THRESHOLD) {
        setIsLeftMinimized(true);
        setIsRightMinimized(false);
        setLeftWidth(0);
      } 
      // 如果宽度接近右侧边缘，则最小化右侧
      else if (mouseX > containerWidth - MINIMIZE_THRESHOLD) {
        setIsLeftMinimized(false);
        setIsRightMinimized(true);
        setLeftWidth(100);
      } 
      // 正常范围，确保最小宽度
      else {
        const clampedPercent = Math.max(minPercent, Math.min(maxPercent, newLeftPercent));
        setLeftWidth(clampedPercent);
        setIsLeftMinimized(false);
        setIsRightMinimized(false);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isDragging]);

  const handleLeftTitleClick = () => {
    if (isLeftMinimized) {
      setIsLeftMinimized(false);
      setIsRightMinimized(false);
      setLeftWidth(50); // 恢复默认50%
    }
  };

  const handleRightTitleClick = () => {
    if (isRightMinimized) {
      setIsLeftMinimized(false);
      setIsRightMinimized(false);
      setLeftWidth(50); // 恢复默认50%
    }
  };

  // 左侧区块：缩到最小（最小化左侧）
  const handleMinimizeLeft = () => {
    setIsLeftMinimized(true);
    setIsRightMinimized(false);
    setLeftWidth(0);
  };

  // 左侧区块：放到最大（最大化左侧，最小化右侧）
  const handleMaximizeLeft = () => {
    setIsLeftMinimized(false);
    setIsRightMinimized(true);
    setLeftWidth(100);
  };

  // 右侧区块：缩到最小（最小化右侧）
  const handleMinimizeRight = () => {
    setIsLeftMinimized(false);
    setIsRightMinimized(true);
    setLeftWidth(100);
  };

  // 右侧区块：放到最大（最大化右侧，最小化左侧）
  const handleMaximizeRight = () => {
    setIsLeftMinimized(true);
    setIsRightMinimized(false);
    setLeftWidth(0);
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
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <Button
              icon={<ArrowLeftIcon size={16} />}
              onClick={() => navigate(`/projects/${projectId}`)}
            >
              返回
            </Button>
            <Breadcrumb
              items={[
                {
                  title: project.name,
                  path: `/projects/${projectId}`,
                },
                {
                  title: `Translate ${dependency.name}`,
                },
              ]}
            />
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
      </div>

      {/* 左右對照內容 */}
      <div
        ref={containerRef}
        style={{
          flex: 1,
          display: "flex",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* 左側：原文 */}
        {isLeftMinimized ? (
          <div
            onClick={handleLeftTitleClick}
            style={{
              width: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#fafafa",
              borderRight: "1px solid #e0e0e0",
              cursor: "pointer",
              writingMode: "vertical-lr",
            }}
          >
            <h3
              style={{
                margin: 0,
                color: "#666",
                fontSize: "14px",
                fontWeight: "500",
                transform: "rotate(180deg)",
              }}
            >
              原文
            </h3>
          </div>
        ) : (
          <div
            style={{
              width: `${leftWidth}%`,
              minWidth: leftWidth > 0 ? `${MIN_WIDTH_PX}px` : "0px",
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#fafafa",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "16px",
                borderBottom: "1px solid #e0e0e0",
                backgroundColor: "#fff",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <h3 style={{ margin: 0, color: "#666" }}>原文</h3>
              <div style={{ display: "flex", gap: "8px" }}>
                <Button
                  type="text"
                  size="small"
                  icon={<Minus size={14} />}
                  onClick={handleMinimizeLeft}
                  title="缩到最小"
                />
                <Button
                  type="text"
                  size="small"
                  icon={<Square size={14} />}
                  onClick={handleMaximizeLeft}
                  title="放到最大"
                />
              </div>
            </div>
            <div
              style={{
                flex: 1,
                padding: "24px",
                overflow: "auto",
                lineHeight: "1.8",
                fontSize: "15px",
                color: "#333",
                minHeight: 0,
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
        )}

        {/* 可拖拽的分隔線 */}
        {!isLeftMinimized && !isRightMinimized && (
          <div
            onMouseDown={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            style={{
              width: "4px",
              backgroundColor: isDragging ? "#1890ff" : "#e0e0e0",
              cursor: "col-resize",
              flexShrink: 0,
              position: "relative",
              zIndex: 10,
              transition: isDragging ? "none" : "background-color 0.2s",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: "-2px",
                top: 0,
                bottom: 0,
                width: "8px",
                cursor: "col-resize",
              }}
            />
          </div>
        )}

        {/* 右側：譯文 */}
        {isRightMinimized ? (
          <div
            onClick={handleRightTitleClick}
            style={{
              width: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#fff",
              cursor: "pointer",
              writingMode: "vertical-lr",
            }}
          >
            <h3
              style={{
                margin: 0,
                color: "#0284c7",
                fontSize: "14px",
                fontWeight: "500",
                transform: "rotate(180deg)",
              }}
            >
              譯文 ({LANGUAGE_OPTIONS.find((l) => l.value === targetLanguage)?.label || targetLanguage})
            </h3>
          </div>
        ) : (
          <div
            style={{
              flex: 1,
              minWidth: isRightMinimized ? "0px" : `${MIN_WIDTH_PX}px`,
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#fff",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "16px",
                borderBottom: "1px solid #e0e0e0",
                backgroundColor: "#f0f9ff",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <h3 style={{ margin: 0, color: "#0284c7" }}>
                譯文 ({LANGUAGE_OPTIONS.find((l) => l.value === targetLanguage)?.label || targetLanguage})
              </h3>
              <div style={{ display: "flex", gap: "8px" }}>
                <Button
                  type="text"
                  size="small"
                  icon={<Minus size={14} />}
                  onClick={handleMinimizeRight}
                  title="缩到最小"
                />
                <Button
                  type="text"
                  size="small"
                  icon={<Square size={14} />}
                  onClick={handleMaximizeRight}
                  title="放到最大"
                />
              </div>
            </div>
            <div
              style={{
                flex: 1,
                padding: "24px",
                overflow: "auto",
                lineHeight: "1.8",
                fontSize: "15px",
                color: "#333",
                minHeight: 0,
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
        )}
      </div>
    </div>
  );
}

export default TranslationPage;

