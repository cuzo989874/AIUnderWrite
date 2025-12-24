import type { UploadFile } from "antd";

export type DependencyStatus = "pending" | "processing" | "completed" | "needingSupplementaryDocuments" | "archived";
export type FeatureTag = "摘要" | "翻譯" | "納入報告" | "風險";

export interface Dependency {
  id: string;
  type: "file" | "text";
  name: string;
  content?: string; // 純文字內容（markdown）
  file?: UploadFile; // 檔案物件
  createdAt: string;
  summary?: string; // AI 總結的摘要
  translatedContent?: string; // 翻譯後的內容
  targetLanguage?: string; // 目標語系
  isGeneratingSummary?: boolean; // 是否正在生成摘要
  isTranslating?: boolean; // 是否正在翻譯
  status?: DependencyStatus; // 處理狀態
  featureTags?: FeatureTag[]; // 功能標籤
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface Chat {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export type ReferenceItem = {
  type: "dependency" | "artifact";
  id: string;
};

export interface Artifact {
  id: string;
  name: string;
  type: "file" | "text" | "code";
  content?: string;
  status: "processing" | "completed" | "error";
  progress?: number; // 0-100
  createdAt: string;
  updatedAt: string;
  error?: string;
  tags?: string[]; // 標籤列表
  references?: ReferenceItem[]; // 參考文件列表，包含 type 和 id
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  dependencies: Dependency[];
  chat?: Chat; // Single chat per project
  artifacts?: Artifact[]; // AI 正在處理的文件
}

