import { Button } from "antd";
import { CloseOutlined } from "@ant-design/icons";
import type { Artifact } from "../types/project";
import { ArtifactCard } from "./ArtifactCard";

interface ArtifactsSidebarContentProps {
  artifacts: Artifact[];
  onClose?: () => void;
  onLink?: (artifact: Artifact) => void;
  onDelete?: (artifactId: string) => void;
  onClick?: (artifact: Artifact) => void;
  showCloseButton?: boolean;
}

export const ArtifactsSidebarContent = ({
  artifacts,
  onClose,
  onLink,
  onDelete,
  onClick,
  showCloseButton = true,
}: ArtifactsSidebarContentProps) => {

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "16px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600 }}>
          Artifacts ({artifacts.length})
        </h3>
        {showCloseButton && onClose && (
          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={onClose}
            style={{
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            title="Close"
          />
        )}
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          overflow: "auto",
          padding: "16px",
        }}
      >
        {artifacts.length === 0 ? (
          <p
            style={{
              color: "#999",
              textAlign: "center",
              padding: "40px 0",
            }}
          >
            目前沒有正在處理的 Artifacts
          </p>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {[...artifacts]
              .sort(
                (a, b) =>
                  new Date(b.updatedAt).getTime() -
                  new Date(a.updatedAt).getTime()
              )
              .map((artifact) => (
                <ArtifactCard
                  key={artifact.id}
                  artifact={artifact}
                  onLink={onLink}
                  onDelete={onDelete}
                  onClick={onClick}
                />
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

