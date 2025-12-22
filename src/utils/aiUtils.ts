// 支援的語言選項
export const LANGUAGE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "zh-TW", label: "繁體中文" },
  { value: "zh-CN", label: "简体中文" },
  { value: "ja", label: "日本語" },
  { value: "ko", label: "한국어" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
];

// 獲取瀏覽器默認語系
export const getBrowserLanguage = (): string => {
  const browserLang = navigator.language || (navigator as any).userLanguage || "en";
  
  // 嘗試匹配支援的語系
  const exactMatch = LANGUAGE_OPTIONS.find(
    (lang) => lang.value === browserLang
  );
  if (exactMatch) return browserLang;

  // 嘗試匹配語言代碼（例如 zh-TW 匹配 zh）
  const langCode = browserLang.split("-")[0];
  const langMatch = LANGUAGE_OPTIONS.find(
    (lang) => lang.value.startsWith(langCode)
  );
  if (langMatch) return langMatch.value;

  // 默認返回英文
  return "en";
};

// 模擬 AI 總結功能
export const generateAISummary = async (content: string): Promise<string> => {
  // 模擬 API 調用延遲
  await new Promise((resolve) => setTimeout(resolve, 2000));
  
  // 這裡未來會調用實際的 AI API
  // 目前返回模擬的摘要
  const preview = content.substring(0, 200);
  return `這是 AI 生成的摘要：\n\n${preview}${content.length > 200 ? "..." : ""}\n\n[此摘要由 AI 自動生成，未來會整合實際的 AI 總結功能]`;
};

// 模擬翻譯功能
export const translateContent = async (
  content: string,
  targetLanguage: string
): Promise<string> => {
  // 模擬 API 調用延遲
  await new Promise((resolve) => setTimeout(resolve, 1500));
  
  // 這裡未來會調用實際的翻譯 API
  // 目前返回模擬的翻譯
  const languageName =
    LANGUAGE_OPTIONS.find((lang) => lang.value === targetLanguage)?.label ||
    targetLanguage;
  return `[翻譯為 ${languageName}]\n\n${content}\n\n[此翻譯由 AI 自動生成，未來會整合實際的翻譯 API]`;
};

