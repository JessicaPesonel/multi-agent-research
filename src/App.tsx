import { useEffect, useRef, useState } from "react";
import { orchestrate, type Topic, type RunResult } from "./lib/agents";

const QUESTIONS: { topic: Topic; q: string }[] = [
  { topic: "growth", q: "分析云启科技近三年的营收增长" },
  { topic: "profit", q: "评估这家公司的盈利能力" },
  { topic: "risk", q: "总结它的主要风险" },
];

const ROLES = ["Supervisor", "Collector", "Analyst", "Writer"] as const;

export default function App() {
  const [topic, setTopic] = useState<Topic>("growth");
  const [res, setRes] = useState<RunResult | null>(null);
  const [shown, setShown] = useState(0);
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const run = (t: Topic) => {
    setTopic(t);
    const r = orchestrate(t);
    setRes(r);
    setShown(0);
    setRunning(true);
    if (timer.current) clearInterval(timer.current);
    let i = 0;
    timer.current = setInterval(() => {
      i += 1;
      setShown(i);
      if (i >= r.trace.length) { if (timer.current) clearInterval(timer.current); setRunning(false); }
    }, 700);
  };
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const activeRole = res && shown > 0 ? res.trace[Math.min(shown, res.trace.length) - 1].role : null;
  const done = res && shown >= res.trace.length;

  return (
    <div className="app">
      <header className="top">
        <div className="brand">AgentLab</div>
        <h1>多智能体研究编排</h1>
        <p className="sub">规划者 → 采集者 → 分析师 → 撰写者，对本地知识库做真实检索与计算，全过程可见。确定性引擎（可接入 LLM，见 README）。</p>
      </header>

      <main>
        <div className="qs">
          {QUESTIONS.map((x) => (
            <button key={x.topic} className={"q " + (topic === x.topic ? "on" : "")} onClick={() => run(x.topic)}>{x.q}</button>
          ))}
        </div>

        <div className="pipeline">
          {ROLES.map((r, i) => (
            <div key={r} className="pwrap">
              <div className={"pnode " + (activeRole === r ? "active " : "") + (res && res.trace.findIndex((s) => s.role === r) < shown && res.trace.some((s) => s.role === r) ? "done" : "")}>
                <div className="pn">{String(i + 1).padStart(2, "0")}</div>
                <div className="pr">{r}</div>
              </div>
              {i < ROLES.length - 1 && <div className="parrow">→</div>}
            </div>
          ))}
        </div>

        <div className="trace">
          {!res && <span className="muted">选一个研究问题，观察四个 Agent 协作执行。</span>}
          {res && res.trace.slice(0, shown).map((s, i) => (
            <div key={i} className="tstep">
              <span className="trole">[{s.role}]</span>
              <span className="taction">{s.action}</span>
              <div className="tout">{s.output}</div>
            </div>
          ))}
          {running && <div className="cursor">▍</div>}
        </div>

        {done && (
          <div className="report">
            <div className="rhead">研究报告</div>
            {res!.report.map((sec) => (
              <div key={sec.head} className="rsec">
                <div className="rsh">{sec.head}</div>
                <p>{sec.body}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="foot">
        <span>AgentLab · 确定性多角色编排，对本地知识库真实计算（如 CAGR、风险排序）· 演示用途</span>
        <a href="https://github.com/JessicaPesonel/multi-agent-research" target="_blank" rel="noreferrer">GitHub · 源码与编排逻辑 ↗</a>
      </footer>
    </div>
  );
}
