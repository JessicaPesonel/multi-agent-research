export interface Fact {
  id: string;
  tags: string[];
  label: string;
  text: string;
  series?: number[];
  value?: number;
  severity?: number; // 1–5, for risks
}

/** Local knowledge base about a synthetic company 云启科技. */
export const kb: Fact[] = [
  { id: "rev", tags: ["growth", "revenue"], label: "营业收入", text: "2021 / 2022 / 2023 年营业收入 84.6 / 114.6 / 128.4 亿元。", series: [84.6, 114.6, 128.4] },
  { id: "drivers", tags: ["growth"], label: "增长驱动", text: "增长主要由企业级 AI 应用需求扩张与智能算力中心建设驱动。" },
  { id: "gm", tags: ["profit", "margin"], label: "毛利率", text: "毛利率约 39%，处于行业中上水平。", value: 39 },
  { id: "nm", tags: ["profit", "margin"], label: "净利率", text: "净利率约 11%，盈利质量稳健。", value: 11 },
  { id: "rnd", tags: ["profit", "growth"], label: "研发投入", text: "研发投入占营收 12.5%，支撑长期竞争力但短期压低净利率。", value: 12.5 },
  { id: "r-cust", tags: ["risk"], label: "客户集中度", text: "前五大客户占营收 48%，客户集中度偏高。", severity: 4 },
  { id: "r-fx", tags: ["risk"], label: "汇率风险", text: "海外收入占比 22%、以美元结算，存在汇率波动风险。", severity: 3 },
  { id: "r-reg", tags: ["risk"], label: "监管风险", text: "所处行业面临监管政策变化的不确定性。", severity: 3 },
  { id: "r-talent", tags: ["risk"], label: "人才风险", text: "核心技术人员流失可能影响研发进度。", severity: 2 },
];
