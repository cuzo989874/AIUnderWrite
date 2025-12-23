import { Input, Button } from "antd";
import { Send, AtSign } from "lucide-react";
import { useState, useRef, useMemo } from "react";
import type { Dependency, Artifact } from "../types/project";
import { ChatMentionPopup } from "./ChatMentionPopup";
import { MentionChip } from "./MentionChip";
import { ArtifactMentionChip } from "./ArtifactMentionChip";

const { TextArea } = Input;

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  dependencies?: Dependency[];
  artifacts?: Artifact[];
  onInsertMention?: (dependency: Dependency) => void;
  onInsertArtifactMention?: (artifact: Artifact) => void;
}

export const ChatInput = ({
  value,
  onChange,
  onSend,
  isLoading = false,
  disabled = false,
  dependencies = [],
  artifacts = [],
  onInsertMention,
  onInsertArtifactMention,
}: ChatInputProps) => {
  const [showMentionPopup, setShowMentionPopup] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionPosition, setMentionPosition] = useState(0);
  const [isButtonTriggered, setIsButtonTriggered] = useState(false);
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(-1);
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
      // 檢查是否已經是一個完整的引用（包含已存在的依賴項或 artifact 名稱）
      const isCompleteDependencyMention = dependencies.some(
        dep => afterAt === dep.name || afterAt.startsWith(dep.name + ' ')
      );
      const isCompleteArtifactMention = artifacts.some(
        art => afterAt === art.name || afterAt.startsWith(art.name + ' ')
      );
      const isCompleteMention = isCompleteDependencyMention || isCompleteArtifactMention;
      
      if (!afterAt.includes(" ") && !afterAt.includes("\n") && !isCompleteMention) {
        setShowMentionPopup(true);
        setMentionQuery(afterAt);
        setMentionPosition(lastAtIndex);
        setIsButtonTriggered(false);
        // Will be set to 0 after filtered items are calculated
        setSelectedMentionIndex(0);
      } else {
        setShowMentionPopup(false);
        setIsButtonTriggered(false);
        setSelectedMentionIndex(-1);
      }
    } else {
      setShowMentionPopup(false);
      setIsButtonTriggered(false);
      setSelectedMentionIndex(-1);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      if (showMentionPopup && selectedMentionIndex >= 0) {
        e.preventDefault();
        // Select the currently highlighted item
        const allItems = [
          ...filteredDependencies.map((dep) => ({ type: "dependency" as const, data: dep })),
          ...filteredArtifacts
            .filter((a) => a.status === "completed")
            .map((art) => ({ type: "artifact" as const, data: art })),
        ];
        const selectedItem = allItems[selectedMentionIndex];
        if (selectedItem) {
          if (selectedItem.type === "dependency") {
            handleMentionSelect(selectedItem.data);
          } else {
            handleArtifactMentionSelect(selectedItem.data);
          }
        }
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
      setSelectedMentionIndex(-1);
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    // 按上下鍵選擇 popup 中的項目
    if (showMentionPopup && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      const allItems = [
        ...filteredDependencies.map((dep) => ({ type: "dependency" as const, data: dep })),
        ...filteredArtifacts
          .filter((a) => a.status === "completed")
          .map((art) => ({ type: "artifact" as const, data: art })),
      ];
      
      if (allItems.length === 0) return;
      
      let newIndex = selectedMentionIndex;
      if (e.key === "ArrowDown") {
        if (selectedMentionIndex < 0) {
          newIndex = 0;
        } else {
          newIndex = selectedMentionIndex < allItems.length - 1 
            ? selectedMentionIndex + 1 
            : 0;
        }
      } else if (e.key === "ArrowUp") {
        if (selectedMentionIndex < 0) {
          newIndex = allItems.length - 1;
        } else {
          newIndex = selectedMentionIndex > 0 
            ? selectedMentionIndex - 1 
            : allItems.length - 1;
        }
      }
      
      setSelectedMentionIndex(newIndex);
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
        // Will be set to 0 after filtered items are calculated
        setSelectedMentionIndex(0);
      }
    }, 0);
  };

  const insertMention = (name: string) => {
    if (isButtonTriggered) {
      // 如果是按鈕觸發的，需要替換 @
      const beforeMention = value.substring(0, mentionPosition);
      const afterMention = value.substring(mentionPosition + 1 + mentionQuery.length);
      const mentionText = `@${name} `;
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
      const mentionText = `@${name} `;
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
    // Note: Popup closing is handled in handleMentionSelect/handleArtifactMentionSelect
  };

  const handleMentionSelect = (dependency: Dependency) => {
    if (onInsertMention) {
      onInsertMention(dependency);
    } else {
      insertMention(dependency.name);
    }
    // Close popup after selection
    setShowMentionPopup(false);
    setMentionQuery("");
    setMentionPosition(0);
    setIsButtonTriggered(false);
    setSelectedMentionIndex(-1);
  };

  const handleArtifactMentionSelect = (artifact: Artifact) => {
    if (onInsertArtifactMention) {
      onInsertArtifactMention(artifact);
    } else {
      insertMention(artifact.name);
    }
    // Close popup after selection
    setShowMentionPopup(false);
    setMentionQuery("");
    setMentionPosition(0);
    setIsButtonTriggered(false);
    setSelectedMentionIndex(-1);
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

  const filteredArtifacts = useMemo(() => {
    if (!mentionQuery.trim()) {
      // 如果沒有查詢文本，顯示所有已完成的 artifacts
      return artifacts.filter((a) => a.status === "completed");
    }
    return artifacts.filter(
      (art) =>
        art.status === "completed" &&
        art.name.toLowerCase().includes(mentionQuery.toLowerCase())
    );
  }, [artifacts, mentionQuery]);

  // 提取已引用的依赖项和 artifacts
  const mentionedDependencies = useMemo(() => {
    const mentioned: Dependency[] = [];
    const mentionRegex = /@([^\s@]+)/g;
    let match;
    
    while ((match = mentionRegex.exec(value)) !== null) {
      const mentionName = match[1];
      const dependency = dependencies.find((dep) => dep.name === mentionName);
      if (dependency && !mentioned.find((d) => d.id === dependency.id)) {
        mentioned.push(dependency);
      }
    }
    
    return mentioned;
  }, [value, dependencies]);

  const mentionedArtifacts = useMemo(() => {
    const mentioned: Artifact[] = [];
    const mentionRegex = /@([^\s@]+)/g;
    let match;
    
    while ((match = mentionRegex.exec(value)) !== null) {
      const mentionName = match[1];
      const artifact = artifacts.find((art) => art.name === mentionName);
      if (artifact && !mentioned.find((a) => a.id === artifact.id)) {
        mentioned.push(artifact);
      }
    }
    
    return mentioned;
  }, [value, artifacts]);

  const handleRemoveDependencyMention = (dependency: Dependency) => {
    // 移除文本中的 @{{DependencyName}}，并清理多余空格
    const mentionText = `@${dependency.name}`;
    const escapedMention = mentionText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let newValue = value.replace(new RegExp(escapedMention, 'g'), '');
    // 清理多余的空格
    newValue = newValue.replace(/\s+/g, ' ').trim();
    onChange(newValue);
  };

  const handleRemoveArtifactMention = (artifact: Artifact) => {
    // 移除文本中的 @{{ArtifactName}}，并清理多余空格
    const mentionText = `@${artifact.name}`;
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
      {/* 显示已引用的依赖项和 artifacts chip */}
      {(mentionedDependencies.length > 0 || mentionedArtifacts.length > 0) && (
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
              onRemove={() => handleRemoveDependencyMention(dependency)}
            />
          ))}
          {mentionedArtifacts.map((artifact) => (
            <ArtifactMentionChip
              key={artifact.id}
              artifact={artifact}
              onRemove={() => handleRemoveArtifactMention(artifact)}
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
          title="引用依賴項或 Artifacts"
        />
        <div style={{ flex: 1, position: "relative" }}>
          <TextArea
            ref={textAreaRef}
            value={value}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            onKeyDown={handleKeyDown}
            placeholder="輸入訊息... (輸入 @ 來引用依賴項或 Artifacts)"
            autoSize={{ minRows: 1, maxRows: 4 }}
            style={{ flex: 1 }}
            disabled={isLoading || disabled}
          />
          {showMentionPopup && (filteredDependencies.length > 0 || filteredArtifacts.length > 0) && (
            <ChatMentionPopup
              dependencies={filteredDependencies}
              artifacts={filteredArtifacts}
              onSelectDependency={handleMentionSelect}
              onSelectArtifact={handleArtifactMentionSelect}
              selectedIndex={selectedMentionIndex}
              onClose={() => {
                setShowMentionPopup(false);
                setMentionQuery("");
                setSelectedMentionIndex(-1);
              }}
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

