# AgentLab — 多智能体研究编排 / multi-agent research orchestrator

A **deterministic multi-agent orchestrator**. Pick a research question and watch four
roles — **Supervisor → Collector → Analyst → Writer** — execute against a local
knowledge base, with a live execution trace, then a synthesized report. Each role is a
pure function that *actually* retrieves and computes (e.g. CAGR, risk ranking).

> **Live:** https://multi-agent-research.vercel.app
> **Stack:** Vite + React + TypeScript, zero runtime deps, no backend.

---

## Orchestration (`src/lib/agents.ts`)

```
question → Supervisor(decompose) → Collector(retrieve KB) → Analyst(compute) → Writer(synthesize) → report
                                         (tag match)            (CAGR / rank)       (sections)
```

- **Supervisor** maps the question to a plan (tags + subtasks).
- **Collector** retrieves matching facts from the knowledge base (`src/data/kb.ts`).
- **Analyst** runs *real* computation per topic — compound annual growth rate from the
  revenue series, margin assessment, or severity-ranked risks.
- **Writer** assembles the report sections from the collected + computed evidence.

Every step appends to a visible **trace**, so the orchestration is transparent rather
than a black box. The control flow is the contribution; **each role could be backed by
an LLM** (swap the pure function for a prompted call, keyed via `ANTHROPIC_API_KEY`) —
that's on the roadmap and doesn't change the pipeline.

## Run locally

```bash
npm install
npm run dev
npm run build
```

## Roadmap

- [ ] LLM-backed roles (opt-in via API key) with the same trace contract.
- [ ] Tool/MCP registry so the Collector can call external sources.
- [ ] Branching plans + a critic role that can send work back.

## License

MIT © Longyu Xu
