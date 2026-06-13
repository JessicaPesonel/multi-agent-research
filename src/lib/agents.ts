import { kb, type Fact } from "../data/kb";

export type Topic = "growth" | "profit" | "risk";

export interface Step {
  role: "Supervisor" | "Collector" | "Analyst" | "Writer";
  action: string;
  output: string;
}

export interface ReportSection {
  head: string;
  body: string;
}

export interface RunResult {
  trace: Step[];
  report: ReportSection[];
  used: Fact[];
}

const retrieve = (tags: string[]) => kb.filter((f) => tags.some((t) => f.tags.includes(t)));

/** Compound annual growth rate from a value series. */
export function cagr(series: number[]): number {
  if (series.length < 2 || series[0] <= 0) return 0;
  return Math.pow(series[series.length - 1] / series[0], 1 / (series.length - 1)) - 1;
}

const PLANS: Record<Topic, { label: string; tags: string[]; subtasks: string[] }> = {
  growth: { label: "增长分析", tags: ["growth", "revenue"], subtasks: ["检索营收序列", "计算复合增长率 (CAGR)", "检索增长驱动"] },
  profit: { label: "盈利能力评估", tags: ["profit"], subtasks: ["检索利润率指标", "评估盈利质量与研发权衡"] },
  risk: { label: "风险总结", tags: ["risk"], subtasks: ["检索风险项", "按严重度排序"] },
};

/**
 * Deterministic multi-agent orchestration. Each role is a pure function that
 * actually operates on the knowledge base (retrieve / compute / synthesize) and
 * appends to a visible execution trace. Roles could be backed by an LLM via an
 * API key (see README) — the control flow stays the same.
 */
export function orchestrate(topic: Topic): RunResult {
  const plan = PLANS[topic];
  const trace: Step[] = [];

  // 1. Supervisor — decompose
  trace.push({ role: "Supervisor", action: "拆解任务", output: `「${plan.label}」→ ${plan.subtasks.length} 个子任务：${plan.subtasks.join("；")}` });

  // 2. Collector — retrieve
  const used = retrieve(plan.tags);
  trace.push({ role: "Collector", action: "检索知识库", output: `命中 ${used.length} 条事实：${used.map((f) => f.label).join("、")}` });

  // 3. Analyst — compute
  const report: ReportSection[] = [];
  if (topic === "growth") {
    const rev = used.find((f) => f.series)?.series ?? [];
    const g = cagr(rev);
    trace.push({ role: "Analyst", action: "计算 CAGR", output: `营收 ${rev.join(" → ")}（亿），三年 CAGR = ${(g * 100).toFixed(1)}%` });
    report.push({ head: "结论", body: `近三年营业收入复合增长率约 ${(g * 100).toFixed(1)}%，增长强劲。` });
    report.push({ head: "数据", body: `营业收入：${rev.map((v, i) => `${2021 + i} 年 ${v} 亿`).join("，")}。` });
    const drv = used.find((f) => f.id === "drivers");
    if (drv) report.push({ head: "增长驱动", body: drv.text });
  } else if (topic === "profit") {
    const gm = used.find((f) => f.id === "gm")?.value ?? 0;
    const nm = used.find((f) => f.id === "nm")?.value ?? 0;
    const rnd = used.find((f) => f.id === "rnd")?.value ?? 0;
    trace.push({ role: "Analyst", action: "评估利润率", output: `毛利率 ${gm}%、净利率 ${nm}%、研发占比 ${rnd}%` });
    report.push({ head: "结论", body: `毛利率 ${gm}%、净利率 ${nm}%，盈利质量稳健；研发投入占营收 ${rnd}%，短期压低净利但利好长期。` });
    report.push({ head: "盈利结构", body: `毛利率与净利率之间的差额主要来自研发与销售费用投入。` });
  } else {
    const ranked = [...used].sort((a, b) => (b.severity ?? 0) - (a.severity ?? 0));
    trace.push({ role: "Analyst", action: "风险排序", output: ranked.map((f) => `${f.label}(sev ${f.severity})`).join(" > ") });
    report.push({ head: "结论", body: `共识别 ${ranked.length} 项主要风险，按严重度排序：${ranked.map((f) => f.label).join(" > ")}。` });
    report.push({ head: "风险明细", body: ranked.map((f) => `· ${f.label}：${f.text}`).join("\n") });
  }

  // 4. Writer — synthesize
  trace.push({ role: "Writer", action: "撰写报告", output: `合成 ${report.length} 段研究结论。` });

  return { trace, report, used };
}
