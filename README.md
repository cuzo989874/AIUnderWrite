# AIUnderwrite

核保人員 AI 輔助工具 - Proof of Concept (POC)

## 專案簡介

AIUnderwrite 是一個專為核保人員設計的 AI 輔助工具，旨在提升核保流程的效率與準確性。透過 AI 技術，協助核保人員快速理解文件內容、進行翻譯，並在對話中引用相關文件進行智能問答。

## 核心功能

### 對話系統

- **多檔案上傳對話**：支援在單一對話視窗中上傳多個檔案，或進行純文字對話
- **檔案智能處理**：每個上傳的檔案會自動生成：
  - **翻譯**：自動翻譯檔案內容
  - **大綱 (Summary)**：自動生成檔案內容摘要

### Project 管理

#### Dependency 管理

- **新增 Dependency**：使用者可以新增多個 Dependency（可能是檔案或其他資源）
- **刪除 Dependency**：使用者可以刪除不需要的 Dependency
- **檔案限制**：部分檔案類型可能不支援直接編輯，需要重新上傳以更新內容

#### Dependency 處理流程

1. **上傳後自動處理**：Dependency 上傳後會立即自動生成大綱
2. **翻譯功能**：使用者可選擇對 Dependency 執行「取得翻譯」操作

#### AI 對答系統

- **專案對話**：使用者可以隨時針對 Project 進行 AI 對答
- **@Dependency 引用**：在對話中可以 @Dependency 來引用特定依賴項目
- **智能分類**：AI 會依據 Dependency 的大綱進行內容分類與關聯分析

## 技術架構

### 前端技術棧

- **React 19** - 現代化 UI 框架
- **TypeScript** - 類型安全的 JavaScript
- **Vite** - 快速的前端建置工具
- **React Router v7** - 客戶端路由（CSR 模式）
- **Ant Design 6** - 企業級 UI 組件庫
- **@lobehub/ui** - 額外的 UI 組件
- **react-markdown** - Markdown 渲染支援

### 包管理器

- **bun** - 本專案使用 bun 作為包管理器（不支援 npm）
  - bun 提供更快的安裝速度和更好的 TypeScript 支援
  - 專案使用 `bun.lock` 鎖定依賴版本

### 專案結構

```
src/
├── components/          # React 組件
│   ├── ArtifactsSidebar.tsx      # 產物側邊欄
│   ├── ChatInput.tsx             # 聊天輸入組件
│   ├── ChatSidebar.tsx           # 聊天側邊欄
│   ├── DependencySidebar.tsx     # 依賴項側邊欄
│   ├── DependencyList.tsx        # 依賴項列表
│   ├── Workspace.tsx             # 工作區主組件
│   └── ...
├── pages/               # 頁面組件
│   ├── HomePage.tsx              # 首頁
│   ├── ProjectManagement.tsx     # 專案管理頁面
│   ├── ProjectPage.tsx           # 專案詳情頁面
│   └── TranslationPage.tsx       # 翻譯頁面
├── hooks/               # 自定義 Hooks
│   ├── useDependencyFilters.ts   # 依賴項過濾邏輯
│   └── useDependencyManagement.ts # 依賴項管理邏輯
├── layouts/             # 佈局組件
│   └── Layout.tsx                # 主佈局
├── types/               # TypeScript 類型定義
│   └── project.ts                 # 專案相關類型
└── utils/               # 工具函數
    ├── aiUtils.ts                 # AI 相關工具函數
    └── markdownComponents.tsx     # Markdown 組件配置
```

## 安裝與使用

### 前置需求

- **Node.js** >= 18.0.0
- **bun** >= 1.0.0（本專案僅支援 bun，不支援 npm）

### 安裝步驟

1. **安裝 bun**（如果尚未安裝）
   ```bash
   curl -fsSL https://bun.sh/install | bash
   ```
   或參考 [bun 官方安裝指南](https://bun.sh/docs/installation)

2. **克隆專案**（如果尚未克隆）
   ```bash
   git clone <repository-url>
   cd AIUnderwrite
   ```

3. **安裝依賴**
   ```bash
   bun install
   ```

4. **啟動開發伺服器**
   ```bash
   bun run dev
   ```
   
   開發伺服器會在 `http://localhost:3000` 啟動，並自動開啟瀏覽器。

> **注意**：本專案僅支援 bun，不支援 npm。使用 npm 安裝可能會導致依賴解析錯誤或相容性問題。

### 建置生產版本

```bash
bun run build
```

建置完成後，產物會輸出到 `dist/` 目錄。

### 預覽生產版本

```bash
bun run preview
```

或者使用 serve 工具：

```bash
bun run start
```

這會在 `http://localhost:3000` 啟動一個靜態檔案伺服器來預覽生產版本。


## 開發說明

### 開發模式

專案使用 Vite 作為開發伺服器，支援：
- **熱模組替換 (HMR)** - 修改程式碼後自動更新瀏覽器
- **快速啟動** - 極速的開發伺服器啟動時間
- **TypeScript 支援** - 完整的 TypeScript 類型檢查

### 路由配置

專案使用 React Router v7 進行客戶端路由（CSR），主要路由包括：

- `/` - 專案管理首頁
- `/projects` - 專案列表
- `/projects/:projectId` - 專案詳情頁面
- `/projects/:projectId/dependencies/:dependencyId/translate` - 翻譯頁面

### 環境變數

目前專案尚未配置環境變數，未來可能需要配置：
- AI API 端點
- API 金鑰
- 其他服務配置

### 程式碼規範

- 使用 TypeScript 嚴格模式
- 組件使用函數式組件 + Hooks
- 遵循 React 最佳實踐
- 使用 ESLint 進行程式碼檢查（如已配置）

## 功能特性詳述

### 1. 專案管理

- **建立專案**：建立新的核保專案
- **專案列表**：查看所有專案
- **專案詳情**：查看專案的依賴項、對話記錄和產物

### 2. Dependency（依賴項）管理

- **新增依賴項**：支援上傳檔案或輸入文字內容
- **自動摘要生成**：上傳後自動生成 AI 摘要
- **翻譯功能**：支援多種語言翻譯（繁體中文、簡體中文、英文、日文、韓文等）
- **狀態管理**：追蹤依賴項的處理狀態（pending、processing、completed 等）
- **功能標籤**：支援標記摘要、翻譯、納入報告、風險等標籤
- **過濾與搜尋**：快速找到需要的依賴項

### 3. Artifact（產物）管理

- **AI 產物追蹤**：追蹤 AI 正在處理的文件
- **進度顯示**：顯示處理進度（0-100%）
- **狀態管理**：processing、completed、error 等狀態
- **標籤系統**：為產物添加標籤
- **參考文件**：產物可以引用 Dependency 或其他 Artifact

### 4. AI 對話系統

- **專案對話**：每個專案有獨立的對話視窗
- **@ 提及功能**：在對話中使用 @Dependency 引用特定依賴項
- **智能問答**：AI 根據專案內容回答問題
- **Markdown 支援**：對話內容支援 Markdown 格式

### 5. 翻譯功能

- **多語言支援**：支援 8 種語言（英文、繁體中文、簡體中文、日文、韓文、西班牙文、法文、德文）
- **自動語言偵測**：根據瀏覽器設定自動選擇預設語言
- **翻譯頁面**：獨立的翻譯檢視頁面

## 開發狀態

本專案目前處於 **POC（Proof of Concept）** 階段，功能持續開發中。

### 已知限制

- AI 功能目前為模擬實現，尚未整合實際的 AI API
- 資料儲存為本地狀態，重新整理頁面後會重置
- 部分功能仍在開發中

### 未來規劃

- [ ] 整合實際的 AI API（摘要生成、翻譯、問答）
- [ ] 實作後端 API 和資料庫
- [ ] 實作使用者認證與授權
- [ ] 實作資料持久化
- [ ] 優化 UI/UX
- [ ] 增加更多檔案格式支援
- [ ] 實作匯出功能

## 常見問題

### Q: 為什麼 AI 功能沒有實際作用？

A: 目前專案處於 POC 階段，AI 功能（摘要生成、翻譯、問答）為模擬實現。實際的 AI API 整合仍在開發中。

### Q: 資料為什麼在重新整理後消失了？

A: 目前專案使用本地狀態管理，尚未實作後端 API 和資料庫。資料僅存在於瀏覽器記憶體中，重新整理頁面會重置。

### Q: 支援哪些檔案格式？

A: 目前主要支援文字檔案和 Markdown 格式。PDF、Word、Excel 等格式的完整支援仍在開發中。

### Q: 如何部署到生產環境？

A: 執行 `bun run build` 建置專案，然後將 `dist/` 目錄部署到靜態檔案伺服器（如 Nginx、Apache 等）。

### Q: 專案使用什麼包管理器？

A: 本專案**僅支援 bun**，不支援 npm。請確保已安裝 bun（`curl -fsSL https://bun.sh/install | bash`）。

## 故障排除

### 開發伺服器無法啟動

1. 確認 Node.js 版本 >= 18.0.0
   ```bash
   node --version
   ```

2. 確認已安裝 bun
   ```bash
   bun --version
   ```
   如果未安裝，請執行：
   ```bash
   curl -fsSL https://bun.sh/install | bash
   ```

3. 刪除 `node_modules` 和鎖定檔案，重新安裝
   ```bash
   rm -rf node_modules bun.lockb
   bun install
   ```

4. 檢查端口 3000 是否被佔用

### TypeScript 類型錯誤

1. 確認 TypeScript 版本符合要求
2. 執行類型檢查：
   ```bash
   npx tsc --noEmit
   ```

### 建置失敗

1. 確認所有依賴都已正確安裝
2. 檢查 `vite.config.ts` 配置是否正確
3. 查看建置日誌中的具體錯誤訊息

## 相關資源

- [React 官方文件](https://react.dev/)
- [TypeScript 官方文件](https://www.typescriptlang.org/)
- [Vite 官方文件](https://vitejs.dev/)
- [Ant Design 官方文件](https://ant.design/)
- [React Router 官方文件](https://reactrouter.com/)

## 貢獻

歡迎貢獻！請查看 [CONTRIBUTING.md](./CONTRIBUTING.md) 了解詳細的貢獻指南。

## 授權

（待補充）
