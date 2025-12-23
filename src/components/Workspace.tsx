import { useState, useEffect, useRef } from "react";
import { Tabs } from "antd";
import { FileTextOutlined, CodeOutlined } from "@ant-design/icons";
import type { Dependency, Artifact } from "../types/project";
import { DependencyContent } from "./DependencyContent";
import { DependencySummary } from "./DependencySummary";
import ReactMarkdown from "react-markdown";
import { chatMarkdownComponents } from "../utils/markdownComponents";

type WorkspaceItem = 
  | { type: "dependency"; data: Dependency }
  | { type: "artifact"; data: Artifact };

interface WorkspaceProps {
  items: WorkspaceItem[];
  onClose: (itemId: string) => void;
}

export const Workspace = ({ items, onClose }: WorkspaceProps) => {
  const [activeKey, setActiveKey] = useState<string>(
    items.length > 0 ? items[0].data.id : ""
  );
  const prevItemsLengthRef = useRef<number>(items.length);
  // 存储每个 tab 的滚动位置
  const scrollPositionsRef = useRef<Map<string, number>>(new Map());
  // 存储每个 tab 的滚动容器 ref
  const scrollContainerRefsRef = useRef<Map<string, HTMLDivElement | null>>(new Map());

  // 当 items 变化时，如果有新项目，自动切换到最新的项目
  useEffect(() => {
    if (items.length > 0) {
      // 检查当前 activeKey 是否还在 items 中
      const currentItemExists = items.some((item) => item.data.id === activeKey);
      
      if (!currentItemExists) {
        // 如果当前激活的项目不存在了（被删除了），切换到最后一个项目
        const lastItem = items[items.length - 1];
        setActiveKey(lastItem.data.id);
      } else if (items.length > prevItemsLengthRef.current) {
        // 如果有新项目被添加（items 长度增加了），切换到最后一个（最新添加的）
        const lastItem = items[items.length - 1];
        setActiveKey(lastItem.data.id);
      }
      
      // 更新之前的长度
      prevItemsLengthRef.current = items.length;
    } else {
      setActiveKey("");
      prevItemsLengthRef.current = 0;
    }
  }, [items, activeKey]);

  // 当 activeKey 变化时，恢复对应 tab 的滚动位置
  useEffect(() => {
    if (activeKey) {
      const savedScrollPosition = scrollPositionsRef.current.get(activeKey);
      
      if (savedScrollPosition !== undefined) {
        // 使用 requestAnimationFrame 和 setTimeout 确保 DOM 已经渲染完成
        requestAnimationFrame(() => {
          setTimeout(() => {
            const scrollContainer = scrollContainerRefsRef.current.get(activeKey);
            if (scrollContainer) {
              scrollContainer.scrollTop = savedScrollPosition;
            }
          }, 0);
        });
      }
    }
  }, [activeKey]);

  if (items.length === 0) {
    return null;
  }

  const handleTabEdit = (
    targetKey: string | React.MouseEvent | React.KeyboardEvent,
    action: "add" | "remove"
  ) => {
    if (action === "remove") {
      const key = typeof targetKey === "string" ? targetKey : "";
      if (!key) return;
      
      onClose(key);
      // 如果关闭的是当前激活的 tab，切换到其他 tab
      if (key === activeKey) {
        const currentIndex = items.findIndex((item) => item.data.id === key);
        if (currentIndex > 0) {
          setActiveKey(items[currentIndex - 1].data.id);
        } else if (items.length > 1) {
          setActiveKey(items[1].data.id);
        }
      }
    }
  };

  const renderTabContent = (item: WorkspaceItem) => {
    if (item.type === "dependency") {
      const dependency = item.data;
      return (
        <div
          style={{
            minHeight: "100%",
            padding: "16px",
          }}
        >
          <div style={{ marginBottom: "16px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "12px",
              }}
            >
              {dependency.type === "file" ? (
                <FileTextOutlined style={{ color: "#1890ff" }} />
              ) : (
                <FileTextOutlined style={{ color: "#52c41a" }} />
              )}
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600 }}>
                {dependency.name}
              </h3>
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
            <p style={{ color: "#666", fontSize: "12px", margin: 0 }}>
              Created: {new Date(dependency.createdAt).toLocaleString()}
            </p>
          </div>

          <DependencySummary dependency={dependency} />
          <DependencyContent dependency={dependency} />
        </div>
      );
    } else {
      const artifact = item.data;
      return (
        <div
          style={{
            minHeight: "100%",
            padding: "16px",
          }}
        >
          <div style={{ marginBottom: "16px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "12px",
              }}
            >
              {artifact.type === "code" ? (
                <CodeOutlined style={{ color: "#1890ff" }} />
              ) : (
                <FileTextOutlined style={{ color: "#52c41a" }} />
              )}
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600 }}>
                {artifact.name}
              </h3>
              <span
                style={{
                  fontSize: "12px",
                  color: "#999",
                  padding: "2px 8px",
                  backgroundColor: "#f0f0f0",
                  borderRadius: "4px",
                }}
              >
                {artifact.type === "code" ? "程式碼" : artifact.type === "file" ? "檔案" : "文字"}
              </span>
            </div>
            <p style={{ color: "#666", fontSize: "12px", margin: 0 }}>
              Updated: {new Date(artifact.updatedAt).toLocaleString()}
            </p>
          </div>

          {artifact.status === "error" && artifact.error && (
            <div
              style={{
                marginBottom: "16px",
                padding: "12px",
                backgroundColor: "#fff2f0",
                border: "1px solid #ffccc7",
                borderRadius: "4px",
                color: "#ff4d4f",
                fontSize: "14px",
              }}
            >
              {artifact.error}
            </div>
          )}

          {artifact.status === "completed" && artifact.content && (
            <div
              style={{
                padding: "20px",
                backgroundColor: "#fff",
                borderRadius: "8px",
                border: "1px solid #e0e0e0",
                lineHeight: "1.8",
                fontSize: "15px",
                color: "#333",
              }}
            >
              {artifact.type === "code" ? (
                <pre
                  style={{
                    margin: 0,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    fontFamily: 'Monaco, Consolas, "Courier New", monospace',
                  }}
                >
                  {artifact.content}
                </pre>
              ) : (
                <ReactMarkdown components={chatMarkdownComponents}>
                  {artifact.content}
                </ReactMarkdown>
              )}
            </div>
          )}

          {artifact.status === "processing" && (
            <div
              style={{
                padding: "40px",
                textAlign: "center",
                color: "#999",
              }}
            >
              正在處理中...
            </div>
          )}
        </div>
      );
    }
  };

  return (
    <div
      className="workspace-container"
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        backgroundColor: "#fff",
        borderBottom: "1px solid #e0e0e0",
      }}
    >
      <Tabs
        type="editable-card"
        activeKey={activeKey}
        onChange={setActiveKey}
        onEdit={handleTabEdit}
        hideAdd
        destroyInactiveTabPane={true}
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          height: "100%",
        }}
        styles={{
          content: {
            height: "100%",
            overflow: "hidden",
          },
        }}
        items={items.map((item) => ({
          key: item.data.id,
          label: (
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              {item.type === "dependency" ? (
                item.data.type === "file" ? (
                  <FileTextOutlined style={{ fontSize: "12px" }} />
                ) : (
                  <FileTextOutlined style={{ fontSize: "12px", color: "#52c41a" }} />
                )
              ) : item.data.type === "code" ? (
                <CodeOutlined style={{ fontSize: "12px" }} />
              ) : (
                <FileTextOutlined style={{ fontSize: "12px" }} />
              )}
              <span>{item.data.name}</span>
            </span>
          ),
          children: (
            <div
              ref={(el) => {
                scrollContainerRefsRef.current.set(item.data.id, el);
              }}
              onScroll={(e) => {
                const target = e.currentTarget;
                scrollPositionsRef.current.set(item.data.id, target.scrollTop);
              }}
              style={{
                height: "100%",
                overflow: "auto",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {renderTabContent(item)}
            </div>
          ),
          closable: true,
          forceRender: false,
        }))}
      />
    </div>
  );
};

