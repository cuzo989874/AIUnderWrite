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

// Mock AI 回應生成函數
export const generateMockAIResponse = (userMessage: string): string => {
  const lowerMessage = userMessage.toLowerCase();
  
  // 根據用戶消息生成不同的回應
  if (lowerMessage.includes("你好") || lowerMessage.includes("hello") || lowerMessage.includes("hi")) {
    return "您好！很高興為您服務。我可以幫助您處理專案相關的問題，包括分析依賴項、生成摘要、翻譯內容等。請告訴我您需要什麼協助？";
  }
  
  if (lowerMessage.includes("幫助") || lowerMessage.includes("help") || lowerMessage.includes("功能")) {
    return "我可以協助您：\n\n1. **分析專案依賴項** - 幫助您理解專案的依賴關係\n2. **生成摘要** - 為您的文件或內容生成 AI 摘要\n3. **翻譯內容** - 將內容翻譯成不同語言\n4. **回答問題** - 關於專案管理的各種問題\n\n請告訴我您想了解哪個功能？";
  }
  
  if (lowerMessage.includes("專案") || lowerMessage.includes("project")) {
    return "關於專案管理，我可以幫助您：\n\n- 分析專案結構和依賴關係\n- 生成專案文檔摘要\n- 翻譯專案相關內容\n- 回答專案相關問題\n\n您想了解專案的哪個方面？";
  }
  
  if (lowerMessage.includes("依賴") || lowerMessage.includes("dependency")) {
    return "依賴項管理是專案的重要部分。我可以幫助您：\n\n- 分析依賴項的內容和關係\n- 生成依賴項的摘要說明\n- 翻譯依賴項相關文檔\n\n您有特定的依賴項需要分析嗎？";
  }
  
  if (lowerMessage.includes("翻譯") || lowerMessage.includes("translate")) {
    return "翻譯功能可以幫助您將內容轉換為不同語言。目前支援的語言包括：\n\n- 繁體中文\n- 簡體中文\n- English\n- 日本語\n- 한국어\n- 以及其他多種語言\n\n您想要翻譯什麼內容？";
  }
  
  if (lowerMessage.includes("謝謝") || lowerMessage.includes("thank")) {
    return "不客氣！如果還有其他問題，隨時可以問我。我很樂意為您提供協助！";
  }
  
  // 默認回應
  return `我理解您提到「${userMessage}」。\n\n這是一個很好的問題。讓我為您提供一些相關資訊：\n\n- 我可以幫助分析專案內容\n- 生成摘要和翻譯\n- 回答專案相關問題\n\n如果您有更具體的需求，請告訴我更多細節，我會盡力協助您。`;
};

