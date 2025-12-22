import { Tag } from "antd";
import type { Dependency } from "../types/project";

interface MentionChipProps {
  dependency: Dependency;
  onRemove?: () => void;
  readOnly?: boolean;
}

export const MentionChip = ({
  dependency,
  onRemove,
  readOnly = false,
}: MentionChipProps) => {
  return (
    <Tag
      closable={!readOnly && !!onRemove}
      onClose={(e) => {
        e.preventDefault();
        if (onRemove) {
          onRemove();
        }
      }}
      style={{
        margin: "4px 4px 4px 0",
        padding: "4px 8px",
        backgroundColor: "#e6f7ff",
        borderColor: "#91d5ff",
        color: "#1890ff",
        borderRadius: "4px",
        fontSize: "13px",
        display: "inline-flex",
        alignItems: "center",
      }}
    >
      @{dependency.name}
    </Tag>
  );
};

