import { Input, Button } from "antd";
import { Send, AtSign } from "lucide-react";
import { useState, useRef, useMemo } from "react";
import type { Dependency } from "../types/project";
import { DependencyMentionPopup } from "./DependencyMentionPopup";
import { MentionChip } from "./MentionChip";

const { TextArea } = Input;

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  dependencies?: Dependency[];
  onInsertMention?: (dependency: Dependency) => void;
}

export const ChatInput = ({
  value,
  onChange,
  onSend,
  isLoading = false,
  disabled = false,
  dependencies = [],
  onInsertMention,
}: ChatInputProps) => {
  const [showMentionPopup, setShowMentionPopup] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionPosition, setMentionPosition] = useState(0);
  const [isButtonTriggered, setIsButtonTriggered] = useState(false);
  const textAreaRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    
    // 檢查是否輸入 @
    const cursorPos = e.target.selectionStart || newValue.length;
    
    // 從光標位置向前查找最近的 @
    let lastAtIndex = -1;
    for (let i = cursorPos - 1; i >= 0; i--) {
      if (newValue[i] === '@') {
        lastAtIndex = i;
        break;
      }
      // 如果遇到空格或換行，停止查找
      if (newValue[i] === ' ' || newValue[i] === '\n') {
        break;
      }
    }
    
    if (lastAtIndex !== -1 && cursorPos > lastAtIndex) {
      // 檢查 @ 後面是否有空格或其他字符
      const afterAt = newValue.substring(lastAtIndex + 1, cursorPos);
      // 檢查是否已經是一個完整的引用（包含已存在的依賴項名稱）
      const isCompleteMention = dependencies.some(
        dep => afterAt === dep.name || afterAt.startsWith(dep.name + ' ')
      );
      
      if (!afterAt.includes(" ") && !afterAt.includes("\n") && !isCompleteMention) {
        setShowMentionPopup(true);
        setMentionQuery(afterAt);
        setMentionPosition(lastAtIndex);
        setIsButtonTriggered(false);
      } else {
        setShowMentionPopup(false);
        setIsButtonTriggered(false);
      }
    } else {
      setShowMentionPopup(false);
      setIsButtonTriggered(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      if (showMentionPopup) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      if (!disabled && value.trim()) {
        onSend();
      }
    }
    
    // 按 Escape 關閉 popup
    if (e.key === "Escape" && showMentionPopup) {
      setShowMentionPopup(false);
      setMentionQuery("");
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    // 按上下鍵選擇 popup 中的項目（可選功能）
    if (showMentionPopup && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      // 這裡可以實現鍵盤導航，暫時先不實現
    }
  };

  const handleMentionButtonClick = () => {
    // 獲取當前光標位置
    const textArea = textAreaRef.current?.resizableTextArea?.textArea;
    const cursorPos = textArea?.selectionStart || value.length;
    
    // 在光標位置插入 @
    const beforeCursor = value.substring(0, cursorPos);
    const afterCursor = value.substring(cursorPos);
    const newValue = beforeCursor + "@" + afterCursor;
    onChange(newValue);
    
    // 設置光標位置到 @ 之後
    setTimeout(() => {
      if (textArea) {
        const newCursorPos = cursorPos + 1;
        textArea.setSelectionRange(newCursorPos, newCursorPos);
        textArea.focus();
        
        // 設置狀態並顯示 popup
        setMentionPosition(cursorPos);
        setMentionQuery("");
        setIsButtonTriggered(true);
        setShowMentionPopup(true);
      }
    }, 0);
  };

  const handleMentionSelect = (dependency: Dependency) => {
    if (onInsertMention) {
      onInsertMention(dependency);
    } else {
      // 默認行為：插入 @{{DependencyName}}
      if (isButtonTriggered) {
        // 如果是按鈕觸發的，需要替換 @
        const beforeMention = value.substring(0, mentionPosition);
        const afterMention = value.substring(mentionPosition + 1 + mentionQuery.length);
        const mentionText = `@${dependency.name} `;
        const newValue = beforeMention + mentionText + afterMention;
        onChange(newValue);
        
        // 設置光標位置到插入文本之後
        setTimeout(() => {
          if (textAreaRef.current?.resizableTextArea?.textArea) {
            const textArea = textAreaRef.current.resizableTextArea.textArea;
            const newCursorPos = mentionPosition + mentionText.length;
            textArea.setSelectionRange(newCursorPos, newCursorPos);
            textArea.focus();
          }
        }, 0);
      } else {
        // 如果是輸入觸發的，正常處理
        const beforeMention = value.substring(0, mentionPosition);
        const afterMention = value.substring(mentionPosition + 1 + mentionQuery.length);
        const mentionText = `@${dependency.name} `;
        const newValue = beforeMention + mentionText + afterMention;
        onChange(newValue);
        
        // 設置光標位置到插入文本之後
        setTimeout(() => {
          if (textAreaRef.current?.resizableTextArea?.textArea) {
            const textArea = textAreaRef.current.resizableTextArea.textArea;
            const newCursorPos = mentionPosition + mentionText.length;
            textArea.setSelectionRange(newCursorPos, newCursorPos);
            textArea.focus();
          }
        }, 0);
      }
    }
    setShowMentionPopup(false);
    setMentionQuery("");
    setMentionPosition(0);
    setIsButtonTriggered(false);
  };

  const filteredDependencies = useMemo(() => {
    if (!mentionQuery.trim()) {
      // 如果沒有查詢文本，顯示所有依賴項
      return dependencies;
    }
    return dependencies.filter((dep) =>
      dep.name.toLowerCase().includes(mentionQuery.toLowerCase())
    );
  }, [dependencies, mentionQuery]);

  // 提取已引用的依赖项
  const mentionedDependencies = useMemo(() => {
    const mentioned: Dependency[] = [];
    const mentionRegex = /@([^\s@]+)/g;
    let match;
    
    while ((match = mentionRegex.exec(value)) !== null) {
      const dependencyName = match[1];
      const dependency = dependencies.find((dep) => dep.name === dependencyName);
      if (dependency && !mentioned.find((d) => d.id === dependency.id)) {
        mentioned.push(dependency);
      }
    }
    
    return mentioned;
  }, [value, dependencies]);

  const handleRemoveMention = (dependency: Dependency) => {
    // 移除文本中的 @{{DependencyName}}，并清理多余空格
    const mentionText = `@${dependency.name}`;
    const escapedMention = mentionText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let newValue = value.replace(new RegExp(escapedMention, 'g'), '');
    // 清理多余的空格
    newValue = newValue.replace(/\s+/g, ' ').trim();
    onChange(newValue);
  };

  return (
    <div
      style={{
        padding: "16px",
        borderTop: "1px solid #e0e0e0",
        backgroundColor: "#fff",
        position: "relative",
      }}
      ref={containerRef}
    >
      {/* 显示已引用的依赖项 chip */}
      {mentionedDependencies.length > 0 && (
        <div
          style={{
            marginBottom: "8px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "4px",
            padding: "8px",
            backgroundColor: "#f5f5f5",
            borderRadius: "4px",
          }}
        >
          {mentionedDependencies.map((dependency) => (
            <MentionChip
              key={dependency.id}
              dependency={dependency}
              onRemove={() => handleRemoveMention(dependency)}
            />
          ))}
        </div>
      )}
      
      <div style={{ display: "flex", gap: "8px", position: "relative", alignItems: "flex-end" }}>
        <Button
          type="default"
          icon={<AtSign size={16} />}
          onClick={handleMentionButtonClick}
          disabled={isLoading || disabled}
          style={{ flexShrink: 0 }}
          title="引用依賴項"
        />
        <div style={{ flex: 1, position: "relative" }}>
          <TextArea
            ref={textAreaRef}
            value={value}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            onKeyDown={handleKeyDown}
            placeholder="輸入訊息... (輸入 @ 來引用依賴項)"
            autoSize={{ minRows: 1, maxRows: 4 }}
            style={{ flex: 1 }}
            disabled={isLoading || disabled}
          />
          {showMentionPopup && filteredDependencies.length > 0 && (
            <DependencyMentionPopup
              dependencies={filteredDependencies}
              onSelect={handleMentionSelect}
            />
          )}
        </div>
        <Button
          type="primary"
          icon={<Send size={16} />}
          onClick={onSend}
          loading={isLoading}
          disabled={!value.trim() || disabled}
          style={{ flexShrink: 0 }}
        >
          發送
        </Button>
      </div>
    </div>
  );
};

