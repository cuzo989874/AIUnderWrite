import { useState, useMemo } from "react";
import type { Dependency, DependencyStatus, FeatureTag } from "../types/project";

export interface DependencyFilters {
  searchText: string;
  selectedStatus: DependencyStatus | undefined;
  selectedFeatureTags: FeatureTag[];
}

export const useDependencyFilters = (dependencies: Dependency[]) => {
  const [searchText, setSearchText] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<
    DependencyStatus | undefined
  >(undefined);
  const [selectedFeatureTags, setSelectedFeatureTags] = useState<FeatureTag[]>(
    []
  );

  const filteredDependencies = useMemo(() => {
    return dependencies.filter((dep) => {
      // 名稱搜索過濾
      if (searchText.trim()) {
        const searchLower = searchText.toLowerCase().trim();
        const nameLower = dep.name.toLowerCase();
        if (!nameLower.includes(searchLower)) {
          return false;
        }
      }

      // 狀態過濾
      if (selectedStatus !== undefined) {
        if (dep.status !== selectedStatus) {
          return false;
        }
      }

      // 功能標籤過濾
      if (selectedFeatureTags.length > 0) {
        if (!dep.featureTags || dep.featureTags.length === 0) {
          return false;
        }
        // 檢查是否包含所有選中的標籤
        const hasAllTags = selectedFeatureTags.every((tag) =>
          dep.featureTags?.includes(tag)
        );
        if (!hasAllTags) {
          return false;
        }
      }

      return true;
    });
  }, [dependencies, searchText, selectedStatus, selectedFeatureTags]);

  const clearFilters = () => {
    setSearchText("");
    setSelectedStatus(undefined);
    setSelectedFeatureTags([]);
  };

  const hasActiveFilters =
    searchText.trim() !== "" ||
    selectedStatus !== undefined ||
    selectedFeatureTags.length > 0;

  return {
    searchText,
    setSearchText,
    selectedStatus,
    setSelectedStatus,
    selectedFeatureTags,
    setSelectedFeatureTags,
    filteredDependencies,
    clearFilters,
    hasActiveFilters,
  };
};

