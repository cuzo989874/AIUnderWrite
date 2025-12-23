import { Tag } from "antd";
import type { Artifact } from "../types/project";

interface ArtifactMentionChipProps {
  artifact: Artifact;
  onRemove?: () => void;
  readOnly?: boolean;
}

export const ArtifactMentionChip = ({
  artifact,
  onRemove,
  readOnly = false,
}: ArtifactMentionChipProps) => {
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
        backgroundColor: "#f6ffed",
        borderColor: "#b7eb8f",
        color: "#52c41a",
        borderRadius: "4px",
        fontSize: "13px",
        display: "inline-flex",
        alignItems: "center",
      }}
    >
      @{artifact.name}
    </Tag>
  );
};

