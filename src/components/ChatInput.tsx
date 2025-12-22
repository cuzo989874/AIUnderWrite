import { Input, Button } from "antd";
import { Send } from "lucide-react";

const { TextArea } = Input;

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export const ChatInput = ({
  value,
  onChange,
  onSend,
  isLoading = false,
  disabled = false,
}: ChatInputProps) => {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && value.trim()) {
        onSend();
      }
    }
  };

  return (
    <div
      style={{
        padding: "16px",
        borderTop: "1px solid #e0e0e0",
        backgroundColor: "#fff",
      }}
    >
      <div style={{ display: "flex", gap: "8px" }}>
        <TextArea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="輸入訊息..."
          autoSize={{ minRows: 1, maxRows: 4 }}
          style={{ flex: 1 }}
          disabled={isLoading || disabled}
        />
        <Button
          type="primary"
          icon={<Send size={16} />}
          onClick={onSend}
          loading={isLoading}
          disabled={!value.trim() || disabled}
        >
          發送
        </Button>
      </div>
    </div>
  );
};

