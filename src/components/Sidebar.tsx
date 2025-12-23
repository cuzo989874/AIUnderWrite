import { useState, ReactNode } from "react";
import { Button } from "antd";

export type SidebarId = "dependencies" | "artifacts" | "chat" | string;

interface SidebarItem {
  id: SidebarId;
  icon: ReactNode;
  title: string;
  content: ReactNode | ((props: { offset: number; width: number; zIndex: number }) => ReactNode);
  width?: number;
}

interface SidebarProps {
  items: SidebarItem[];
  defaultOpen?: SidebarId[];
  openSidebars?: Set<SidebarId>;
  onToggle?: (id: SidebarId) => void;
  rightSidebarItems?: SidebarItem[];
}

export const Sidebar = ({
  items,
  defaultOpen = [],
  openSidebars: controlledOpenSidebars,
  onToggle: controlledOnToggle,
  rightSidebarItems = [],
}: SidebarProps) => {
  const [internalOpenSidebars, setInternalOpenSidebars] = useState<Set<SidebarId>>(
    new Set(defaultOpen)
  );

  // 使用受控或非受控模式
  const openSidebars = controlledOpenSidebars ?? internalOpenSidebars;
  const isControlled = controlledOpenSidebars !== undefined;

  const toggleSidebar = (id: SidebarId) => {
    if (isControlled) {
      controlledOnToggle?.(id);
    } else {
      setInternalOpenSidebars((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
        }
        return next;
      });
    }
  };

  // 计算已打开的 sidebar 总宽度
  const getSidebarOffset = (index: number): number => {
    let offset = 48; // Icon bar width
    for (let i = 0; i < index; i++) {
      if (openSidebars.has(items[i].id)) {
        offset += items[i].width || 400;
      }
    }
    return offset;
  };

  return (
    <>
      {/* Icon Bar - 常驻显示 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          inset: "0 auto",
          width: "48px",
          backgroundColor: "white",
          borderRight: "1px solid rgb(224, 224, 224)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: "16px",
          zIndex: 100,
        }}
      >
        {items.map((item) => (
          <Button
            key={item.id}
            type={openSidebars.has(item.id) ? "primary" : "text"}
            icon={item.icon}
            onClick={() => toggleSidebar(item.id)}
            style={{
              width: "40px",
              height: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "8px",
            }}
            title={item.title}
          />
        ))}
      </div>

      {/* Sidebar Contents - 根据打开状态显示 */}
      {items.map((item, index) => {
        if (!openSidebars.has(item.id)) return null;

        const offset = getSidebarOffset(index);
        const width = item.width || 400;
        const zIndex = 100 - index;

        // 如果 content 是函数，传递位置信息；否则直接渲染
        const content =
          typeof item.content === "function"
            ? item.content({ offset, width, zIndex })
            : item.content;

        return (
          <div key={item.id}>
            {content}
          </div>
        );
      })}

      {/* Right Icon Bar - 右侧图标栏 */}
      <div
        style={{
          position: "absolute",
          right: 0,
          inset: "0 auto",
          width: "48px",
          backgroundColor: "white",
          borderLeft: "1px solid rgb(224, 224, 224)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: "16px",
          zIndex: 100,
        }}
      >
        {/* Right Sidebar Items */}
        {rightSidebarItems.map((item) => (
          <Button
            key={item.id}
            type={openSidebars.has(item.id) ? "primary" : "text"}
            icon={item.icon}
            onClick={() => toggleSidebar(item.id)}
            style={{
              width: "40px",
              height: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "8px",
            }}
            title={item.title}
          />
        ))}
      </div>
    </>
  );
};
