import type { Dependency } from "../types/project";
import { DependencyCard } from "./DependencyCard";

interface DependencyListProps {
  dependencies: Dependency[];
  filteredDependencies: Dependency[];
  onDelete: (dependencyId: string) => void;
  onLink?: (dependency: Dependency) => void;
  onClick?: (dependency: Dependency) => void;
  onEdit?: (dependency: Dependency) => void;
}

export const DependencyList = ({
  dependencies,
  filteredDependencies,
  onDelete,
  onLink,
  onClick,
  onEdit,
}: DependencyListProps) => {
  if (dependencies.length === 0) {
    return (
      <p
        style={{
          color: "#999",
          textAlign: "center",
          padding: "40px 0",
        }}
      >
        還沒有 Dependency，點擊右上角的 新增 按鈕新增
      </p>
    );
  }

  if (filteredDependencies.length === 0) {
    return (
      <p
        style={{
          color: "#999",
          textAlign: "center",
          padding: "40px 0",
        }}
      >
        沒有符合篩選條件的 Dependency
      </p>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {[...filteredDependencies]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .map((dependency) => (
          <DependencyCard
            key={dependency.id}
            dependency={dependency}
            onDelete={onDelete}
            onLink={onLink}
            onClick={onClick}
            onEdit={onEdit}
          />
        ))}
    </div>
  );
};

