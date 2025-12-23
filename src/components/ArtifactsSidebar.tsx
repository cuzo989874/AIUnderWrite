import type { ReactNode } from "react";
import type { Artifact, Project } from "../types/project";
import { ArtifactsSidebarContent } from "./ArtifactsSidebarContent";
import { ExperimentOutlined } from "@ant-design/icons";
import type { SidebarId } from "./Sidebar";

interface ArtifactsSidebarProps {
  project: Project;
  artifacts: Artifact[];
  onToggle?: (id: SidebarId) => void;
  onLink?: (artifact: Artifact) => void;
  onDelete?: (artifactId: string) => void;
}

export const ArtifactsSidebar = ({
  artifacts,
  onToggle,
  onLink,
  onDelete,
}: ArtifactsSidebarProps) => {
  const handleClose = () => {
    onToggle?.("artifacts");
  };

  return (
    <ArtifactsSidebarContent
      artifacts={artifacts}
      onClose={handleClose}
      onLink={onLink}
      onDelete={onDelete}
    />
  );
};

// 包装组件，应用样式（从右侧弹出）
export const ArtifactsSidebarWrapper = ({
  offset,
  width,
  zIndex,
  children,
}: {
  offset: number;
  width: number;
  zIndex: number;
  children: ReactNode;
}) => {
  return (
    <div
      style={{
        position: "absolute",
        right: `${offset}px`,
        inset: "0 0 0 auto",
        width: `${width}px`,
        backgroundColor: "white",
        borderLeft: "1px solid rgb(224, 224, 224)",
        display: "flex",
        flexDirection: "column",
        zIndex: zIndex,
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
};

// 导出用于 Sidebar 的配置
export const artifactsSidebarConfig = {
  id: "artifacts" as SidebarId,
  icon: <ExperimentOutlined />,
  title: "Artifacts",
  width: 400,
};

// Mock 数据：XX公司授信报告
export const mockCreditReport: Artifact = {
  id: "artifact-credit-report-001",
  name: "XX公司授信報告",
  type: "text",
  status: "completed",
  tags: ["授信報告"],
  content: `# XX公司授信報告

## 目錄

1. [執行摘要](#執行摘要)
2. [公司概況](#公司概況)
3. [財務分析](#財務分析)
4. [行業分析](#行業分析)
5. [風險評估](#風險評估)
6. [授信建議](#授信建議)

---

## 執行摘要

本報告針對XX公司進行全面授信評估，該公司成立於2015年，主要從事電子製造業務。經過詳細的財務分析、行業對比及風險評估，本報告認為該公司整體經營狀況良好，財務結構穩健，具備一定的償債能力。

**關鍵發現：**
- 公司近三年營收呈現穩定增長趨勢，年均增長率約15%
- 資產負債率維持在合理範圍內（約45%）
- 流動比率和速動比率均高於行業平均水平
- 現金流狀況良好，經營活動現金流持續為正

**建議授信額度：** 新台幣5,000萬元
**建議授信期限：** 1年
**建議利率：** 基準利率加碼1.5%

---

## 公司概況

### 基本資訊

- **公司名稱：** XX股份有限公司
- **統一編號：** 12345678
- **成立日期：** 2015年3月15日
- **資本額：** 新台幣2億元
- **員工人數：** 約150人
- **主要業務：** 電子零組件製造、組裝及銷售
- **主要產品：** 印刷電路板（PCB）、電子模組、連接器等

### 組織架構

公司採用扁平化組織架構，設有總經理辦公室、業務部、生產部、研發部、財務部及人力資源部。管理層具備豐富的行業經驗，核心管理團隊平均從業經驗超過15年。

### 股權結構

公司股權結構相對集中，主要股東包括：
- 董事長：持股45%
- 總經理：持股25%
- 其他法人股東：持股30%

---

## 財務分析

### 營收分析

近三年營收表現如下：

| 年度 | 營收（新台幣千元） | 年增率 |
|------|-------------------|--------|
| 2021 | 850,000 | - |
| 2022 | 980,000 | 15.3% |
| 2023 | 1,120,000 | 14.3% |

公司營收持續成長，主要受益於：
1. 產品品質提升，獲得更多客戶認可
2. 成功拓展海外市場，出口業務增長
3. 新產品線投入市場，帶來額外收入

### 獲利能力分析

| 指標 | 2021 | 2022 | 2023 |
|------|------|------|------|
| 毛利率 | 28.5% | 30.2% | 31.8% |
| 營業利益率 | 12.3% | 13.5% | 14.2% |
| 淨利率 | 8.5% | 9.2% | 9.8% |

獲利能力逐年提升，顯示公司營運效率持續改善。毛利率的提升主要來自於：
- 生產規模擴大帶來的規模經濟效益
- 產品結構優化，高毛利產品占比提高
- 成本控制措施有效執行

### 財務結構分析

**資產負債表關鍵指標：**

| 項目 | 2021 | 2022 | 2023 |
|------|------|------|------|
| 總資產 | 1,200,000 | 1,350,000 | 1,520,000 |
| 總負債 | 540,000 | 600,000 | 680,000 |
| 股東權益 | 660,000 | 750,000 | 840,000 |
| 資產負債率 | 45.0% | 44.4% | 44.7% |

資產負債率維持在45%左右，屬於合理範圍。負債結構以短期負債為主，主要為應付帳款及短期借款。

### 償債能力分析

| 指標 | 2021 | 2022 | 2023 | 行業平均 |
|------|------|------|------|----------|
| 流動比率 | 1.85 | 1.92 | 2.05 | 1.65 |
| 速動比率 | 1.35 | 1.42 | 1.58 | 1.20 |
| 利息保障倍數 | 8.5 | 9.2 | 10.1 | 6.5 |

償債能力指標均優於行業平均水平，顯示公司具備良好的短期償債能力。

### 現金流分析

| 項目 | 2021 | 2022 | 2023 |
|------|------|------|------|
| 經營活動現金流 | 85,000 | 95,000 | 110,000 |
| 投資活動現金流 | -45,000 | -50,000 | -60,000 |
| 籌資活動現金流 | -20,000 | -25,000 | -30,000 |
| 期末現金餘額 | 120,000 | 140,000 | 160,000 |

經營活動現金流持續為正且逐年增長，顯示公司本業經營穩健。投資活動現金流為負主要用於設備更新及產能擴充。

---

## 行業分析

### 行業概況

電子製造業為台灣重要產業之一，在全球供應鏈中佔有重要地位。近年來，隨著5G、物聯網、電動車等新興應用快速發展，對電子零組件的需求持續增長。

### 市場趨勢

1. **技術升級：** 產品向高精度、小型化、高性能方向發展
2. **自動化程度提升：** 製造業持續導入自動化設備，提升生產效率
3. **綠色製造：** 環保要求日益嚴格，企業需投入更多資源於環保製程
4. **供應鏈重組：** 地緣政治因素影響，部分企業調整供應鏈布局

### 競爭優勢

XX公司在行業中具備以下競爭優勢：
- 技術研發能力強，擁有專利技術15項
- 產品品質穩定，通過ISO 9001、ISO 14001認證
- 客戶關係良好，主要客戶合作關係超過5年
- 生產效率高，自動化程度達70%

---

## 風險評估

### 主要風險因素

1. **市場風險：**
   - 全球經濟波動可能影響終端需求
   - 行業競爭激烈，價格壓力持續存在
   - 新技術替代風險

2. **營運風險：**
   - 原材料價格波動
   - 匯率變動影響出口業務
   - 關鍵技術人員流失風險

3. **財務風險：**
   - 應收帳款回收風險
   - 流動性管理風險
   - 利率變動風險

### 風險緩解措施

公司已採取以下風險緩解措施：
- 建立多元化客戶結構，降低單一客戶依賴
- 與主要供應商簽訂長期合約，穩定原材料供應
- 使用金融衍生工具進行匯率避險
- 建立完善的應收帳款管理制度

### 風險評級

綜合評估，公司整體風險等級為**中等偏低**，屬於可接受範圍。

---

## 授信建議

### 建議授信條件

- **授信額度：** 新台幣5,000萬元
- **授信期限：** 1年（可視情況展期）
- **授信用途：** 營運週轉金
- **擔保方式：** 應收帳款質押 + 公司保證
- **利率：** 基準利率加碼1.5%
- **還款方式：** 按月付息，到期還本

### 授信理由

1. 公司財務狀況穩健，償債能力良好
2. 營運現金流充足，具備還款能力
3. 行業前景看好，業務持續成長
4. 管理團隊經驗豐富，經營策略明確
5. 風險可控，已建立完善的風險管理機制

### 授信後管理建議

1. 定期追蹤公司財務報表，關注關鍵財務指標變化
2. 監控應收帳款品質，確保質押資產價值
3. 定期實地訪查，了解公司營運狀況
4. 關注行業動態及市場變化，及時調整授信政策

---

## 結論

XX公司整體經營狀況良好，財務結構穩健，具備良好的償債能力。建議核准新台幣5,000萬元授信額度，期限1年，用於營運週轉。同時建議加強授信後管理，定期追蹤公司營運及財務狀況，確保授信品質。

---

**報告日期：** 2024年1月15日  
**報告編號：** CR-2024-001  
**評估人員：** 授信評估部`,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// Mock 数据：摘要 Artifact
export const mockSummaryArtifact: Artifact = {
  id: "artifact-summary-001",
  name: "財務報表摘要",
  type: "text",
  status: "completed",
  tags: ["摘要"],
  content: `# 財務報表摘要

## 公司基本資訊
- **公司名稱：** XX股份有限公司
- **統一編號：** 12345678
- **成立日期：** 2015年3月15日
- **資本額：** 新台幣2億元

## 財務概況摘要

### 營收表現
近三年營收持續成長：
- 2021年：新台幣8.5億元
- 2022年：新台幣9.8億元（年增15.3%）
- 2023年：新台幣11.2億元（年增14.3%）

### 獲利能力
- **毛利率：** 2023年達31.8%，逐年提升
- **營業利益率：** 2023年為14.2%
- **淨利率：** 2023年為9.8%

### 財務結構
- **資產負債率：** 維持在45%左右，屬於合理範圍
- **流動比率：** 2023年為2.05，優於行業平均
- **速動比率：** 2023年為1.58，顯示良好的短期償債能力

### 現金流狀況
- 經營活動現金流持續為正且逐年增長
- 2023年經營活動現金流：新台幣1.1億元
- 期末現金餘額：新台幣1.6億元

## 關鍵指標
| 指標 | 2021 | 2022 | 2023 |
|------|------|------|------|
| 營收（千元） | 850,000 | 980,000 | 1,120,000 |
| 毛利率 | 28.5% | 30.2% | 31.8% |
| 淨利率 | 8.5% | 9.2% | 9.8% |
| 流動比率 | 1.85 | 1.92 | 2.05 |

## 結論
公司財務狀況穩健，營收持續成長，獲利能力逐年提升，具備良好的償債能力和現金流狀況。`,
  createdAt: new Date(Date.now() - 86400000).toISOString(), // 1天前
  updatedAt: new Date(Date.now() - 86400000).toISOString(),
};

// Mock 数据：翻譯 Artifact
export const mockTranslationArtifact: Artifact = {
  id: "artifact-translation-001",
  name: "英文財務報表翻譯",
  type: "text",
  status: "completed",
  tags: ["翻譯"],
  content: `# Financial Statement Translation

## Company Basic Information
- **Company Name:** XX Co., Ltd.
- **Tax ID:** 12345678
- **Established Date:** March 15, 2015
- **Capital:** NT$ 200 million

## Financial Overview

### Revenue Performance
Revenue has been growing steadily over the past three years:
- 2021: NT$ 850 million
- 2022: NT$ 980 million (YoY growth: 15.3%)
- 2023: NT$ 1.12 billion (YoY growth: 14.3%)

### Profitability
- **Gross Margin:** 31.8% in 2023, increasing year by year
- **Operating Profit Margin:** 14.2% in 2023
- **Net Profit Margin:** 9.8% in 2023

### Financial Structure
- **Debt-to-Asset Ratio:** Maintained around 45%, within reasonable range
- **Current Ratio:** 2.05 in 2023, better than industry average
- **Quick Ratio:** 1.58 in 2023, indicating good short-term solvency

### Cash Flow Status
- Operating cash flow has been positive and growing year by year
- Operating cash flow in 2023: NT$ 110 million
- Ending cash balance: NT$ 160 million

## Key Indicators
| Indicator | 2021 | 2022 | 2023 |
|-----------|------|------|------|
| Revenue (thousands) | 850,000 | 980,000 | 1,120,000 |
| Gross Margin | 28.5% | 30.2% | 31.8% |
| Net Profit Margin | 8.5% | 9.2% | 9.8% |
| Current Ratio | 1.85 | 1.92 | 2.05 |

## Conclusion
The company maintains a stable financial position with continuous revenue growth, improving profitability year by year, and demonstrates good solvency and cash flow conditions.`,
  createdAt: new Date(Date.now() - 172800000).toISOString(), // 2天前
  updatedAt: new Date(Date.now() - 172800000).toISOString(),
};

// 导出所有 mock artifacts
export const mockArtifacts: Artifact[] = [
  mockCreditReport,
  mockSummaryArtifact,
  mockTranslationArtifact,
];

