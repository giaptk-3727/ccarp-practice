# Question authoring spec — CCAR-P v1.1 practice bank (exam from 07/12/2026)

You write practice questions for the **Claude Certified Architect – Professional (CCAR-P)** exam,
**Exam Guide v1.1, effective December 7, 2026**. Output: JSON files (UTF-8, a JSON array of question
objects) at the paths given in your task.

## Exam form (official Exam Guide v1.1)
- 70 items (60 scored + 10 unscored), 120 minutes, pass = scaled 720/1000.
- **Every item is a scenario-based multiple-choice item that states how many responses to select.**
  There are NO matrix, drag-and-drop or dropdown items any more.
- Professional level: the stem gives several requirements at once, usually including ONE binding
  constraint (data residency, SLA, cost ceiling, an irreversible action, a compliance obligation…).
  The correct answer names the constraint that decides the design and accepts the trade-off it imposes.
- Exam scenarios present **artifacts produced by others** and expect reasoning from them: architecture
  descriptions, config files (settings.json, MCP config, tool lists), logs and traces, eval results,
  dashboards/telemetry numbers, ADR drafts, SLA drafts, handoff packages, code snippets.
  At least **40%** of your questions must embed such an artifact (see "Artifacts" below).
- Stems are longer than a one-liner: typically 70–160 words of English (plus artifact).

### Official sample style (paraphrased — do not reuse)
1. Residency obligation + wish for newest features + wish for hosted agent loop → residency is binding:
   use the cloud marketplace surface and accept feature lag + owning the runtime/session state.
   Distractors: ZDR (governs retention, not location), mirroring data, "all three satisfied, no trade-off".
2. Duplicate payments after client-side retries of timed-out side-effecting calls → idempotency key.
   Distractors: longer timeout/fewer retries (only lowers frequency), batch processing, prompt instruction.
3. Approval gate before every tool call causes hours of delay → gate only the irreversible step
   (billing charge), deterministic constraint on the email, audit log for reversible updates.
   Distractors: remove all gates, gate only the plan, self-reported confidence threshold.

### Answer-choosing heuristics the bank must exercise
- Find the hard constraint first; it eliminates options before any other criterion.
- The right answer usually carries a trade-off; "everything satisfied, nothing lost" is suspicious.
- Fix the mechanism, don't just reduce frequency (timeouts, retry counts, thresholds).
- Code beats instructions: allow-lists, deny rules, hooks, schemas, idempotency keys beat prompt
  wording or model self-reported confidence when something must hold every time.
- Gate before irreversible actions; audit logs only suffice for reversible changes.
- Don't overdo it: approving every call, blocking all content, removing all tools are wrong too.
- Measure what the stem names (cost → cost, groundedness → groundedness), not the easiest metric.
- "Before …" questions: define requirements/metrics/boundaries first; dashboards, runbooks, training later.
- Humans keep accountability for high-impact decisions and merges; AI analyses and proposes.

## Question types and mix
- `single` — exactly 4 options, exactly 1 correct. About **75%** of your questions.
- `multi` — exactly 5 options, 2 (sometimes 3) correct. About **25%**. The English stem MUST end with
  "(Choose TWO.)" or "(Choose THREE.)" and the Vietnamese stem with "(Chọn HAI.)" / "(Chọn BA.)".

## JSON schema (every question)
```json
{
  "id": "D3.5-007",                // objective code + "-" + 3-digit sequence, unique
  "domain": 3,                     // 1..7
  "objective": "D3.5",             // exam-guide objective code (list below)
  "type": "single",                // single | multi
  "topic": "Contextual retrieval fallback",   // short English topic tag (2-6 words)
  "difficulty": 2,                 // 1 easy, 2 medium, 3 hard — aim ~20% / 50% / 30%
  "q_en": "English stem … (may contain one ``` fenced artifact block)",
  "q_vi": "Bản dịch tiếng Việt của phần lời dẫn (KHÔNG chép lại artifact; ghi '(xem artifact phía trên)' nếu cần)",
  "options": [{"en": "…", "vi": "…"}, …],
  "answer": [1],                   // 0-based indices
  "keywords": ["idempotency key"], // 1-3 SHORT English phrases appearing verbatim (case-insensitive) in the correct option text; highlighted red
  "explain": {
    "answer_vi": "Đáp án: B — <tóm tắt 1 câu>",
    "why_correct_vi": "Vì sao đúng (2-4 câu, bám vào ràng buộc trong tình huống)",
    "why_wrong_vi": "Từng lựa chọn sai vì sao sai (A: …; C: …; D: …)",
    "concept_vi": "Khái niệm cốt lõi cần nhớ (1-3 câu)",
    "tip_vi": "Mẹo làm bài / bẫy thường gặp (1-2 câu)"
  }
}
```

## Artifacts
Put the artifact inside `q_en` as a fenced block on its own lines, e.g.
```
"q_en": "A support agent's nightly run produced the trace below. …\n```\n[02:14:07] tool_call refund.create order=8812 amount=49.00\n[02:14:37] client timeout after 30s — retrying (attempt 2)\n[02:14:38] tool_call refund.create order=8812 amount=49.00\n```\nWhich change …?"
```
Keep artifacts short (3–15 lines), realistic, plain ASCII, no secrets. Artifact kinds to rotate:
trace/log lines, JSON/YAML config, settings.json permissions, MCP server list, tool list, telemetry
table (metric | value), eval result table, ADR excerpt, SLA clause, handoff checklist, code diff.

## Facts and naming
- Ground every product fact in the lesson notes you were given or in the Exam Guide. Never invent
  API names, limits, prices or numbers presented as official. If unsure, test the principle instead.
- Use the exam's vocabulary: deployment surfaces "Anthropic API (Claude API)", "Amazon Bedrock",
  "Google Vertex AI", "Microsoft Foundry"; runtimes "Messages API loop", "self-hosted Agent SDK",
  "headless Claude Code", "Claude Managed Agents"; Claude Code permission modes `default`,
  `acceptEdits`, `plan`, `auto`, `dontAsk`, `bypassPermissions`; context lifecycle "context editing",
  "memory tool", "compaction"; reasoning "effort", "adaptive/native thinking".
- Prefer model-tier language (largest/most capable tier, mid tier, smallest/fastest tier) over exact
  model version names unless the scenario truly needs one.
- Avoid deprecated practices as correct answers (e.g. tuning temperature for stability, assistant
  prefill, budget_tokens). They may appear as distractors.

## Originality (important)
- The lesson notes are study material from a third-party course. Do NOT copy their sentences,
  running examples, diagrams or checkpoint/quiz questions. Write NEW scenarios in NEW industries
  (healthcare, retail, logistics, public sector, insurance, edtech, gaming, energy, legal, HR, media…)
  that test the same concepts. Never reuse the Exam Guide's sample questions.
- Within your objective, every question must test a different point or a different angle
  (diagnose from artifact / choose between designs / find the first failure / sequence / pick the
  missing control). No two questions with the same scenario + same answer idea.

## Quality rules
- Distractors are plausible and each fails for a specific, nameable reason (stated in why_wrong_vi).
- Options similar in length and tone; the correct one must not be the longest by habit.
- Spread the correct letter evenly across A/B/C/D (single) — track it while writing.
- Vietnamese natural and accurate; keep terms Vietnamese engineers keep in English (prompt caching,
  RAG, chunking, MCP, guardrail, SLA, eval, trace, retry, idempotency, subagent, orchestrator…).
- Explanations entirely in Vietnamese, specific to the scenario.
- Valid JSON only (no comments, no trailing commas). Escape newlines inside strings as \n.

## Exam objectives v1.1 (use these codes)
- D1.1 Task delegation between Claude and humans (reversibility, stakes, accountability)
- D1.2 End-to-end architecture evaluation (input/processing/output/feedback; first component to fail under load or trust condition)
- D1.3 Architectural pattern selection (workflow, agentic, augmented LLM, Skills-based; delegation boundary)
- D1.4 Orchestrator and subagent decomposition (observability, error recovery, boundaries, control flow, synthesis)
- D1.5 Value-based architectural decisions (measurable outcome under cost/SLA ceiling; value pillars)
- D1.6 Deployment surface and agent runtime selection (residency, compliance, model availability, ops ownership)
- D2.1 Model tier selection (binding latency/cost/quality constraints; why each rejected tier fails)
- D2.2 System prompt diagnosis and revision (underspecification; constrain scope/format/behavior without over-constraining)
- D2.3 Prompting technique selection (zero-shot, few-shot, prompted reasoning vs native thinking, structured output)
- D2.4 Context composition and token economics (token budget, call volume, caching behavior)
- D2.5 Cache breakpoints and reusable packaging (stable before dynamic; modular/Skill packaging)
- D2.6 Reasoning effort and context lifecycle (effort; context editing, memory tool, compaction for long-running agents)
- D3.1 Least-privilege tool configuration (remove, scope down, replace with context-efficient access)
- D3.2 Authentication and authorization posture (credential exposure, privilege escalation, mitigations)
- D3.3 Relieving the binding performance constraint (retrieval depth, model tier, caching, call pattern)
- D3.4 Instrumentation and monitoring gaps (undetected failure at scale; monitoring that would surface it)
- D3.5 Retrieval architecture selection (pre-built RAG, agentic search, full-corpus context; contextual retrieval + fallback)
- D3.6 Connection mechanism selection (MCP vs direct API/CLI vs agent-to-agent handoff; latency, security, statefulness)
- D3.7 Progressive discovery vs monolithic context loading
- D3.8 Production reliability controls (rate limits, retry/backoff, idempotency, fallback routing; no duplicate effects)
- D4.1 Evaluation coverage gaps (missing metric dimension or grading target after a production failure)
- D4.2 Deriving evaluations from business processes (valid eval for the decision; success criterion; methodology mix)
- D4.3 LLM-as-judge design and bias (position, verbosity, self-preference, judge drift)
- D4.4 Experimental design for configuration comparison (sample/cost budget, trials per case vs run-to-run variance)
- D4.5 Root-cause isolation from logs and traces (prompt, retrieval, hallucination, tool/subagent error, model mismatch)
- D4.6 Cost and latency optimization (telemetry, cache hit rates; keep the quality floor)
- D4.7 Model version migration (deprecation timeline, regression results; pin, re-tune, re-baseline, defer)
- D5.1 Guardrail placement (close the misuse path without degrading the legitimate use case)
- D5.2 Prompt injection surface and controls (retrieved docs, tool results, MCP responses, third-party Skills)
- D5.3 Risk assessment and ranking (attack surface, failure modes, token/quota exhaustion, supply chain)
- D5.4 Human-in-the-loop checkpoints (irreversible/high-stakes actions; gates that don't stall low-risk paths)
- D5.5 Architectural controls for compliance obligations (residency/surface, retention & ZDR, PII redaction, audit logging, tenant isolation)
- D5.6 Bias source identification and mitigation (data bias vs prompt-framing vs evaluation-design bias)
- D6.1 Unsupportable commitments in requirements and SLAs
- D6.2 Architecture decision records (trade-off and residual risk explicit; no overstated certainty)
- D6.3 Operational handoff completeness (missing assumption, dependency or runbook element)
- D7.1 Packaging and distributing Claude Code workflows (plugin contents, marketplace, managed settings; central vs team controls)
- D7.2 Agent SDK and Claude Code configuration (permission modes, hooks, subagents, headless/CI)
- D7.3 Accountability for AI-generated code (human ownership in review)

## Knowledge note (one per objective you own)
Also write `data/knowledge/<objective-code-with-dash>.json` (e.g. `data/knowledge/D3-5.json`), in Vietnamese,
your own words (no copied sentences):
```json
{
  "objective": "D3.5",
  "title_vi": "Chọn kiến trúc truy xuất",
  "summary_vi": "2-3 câu: mục tiêu này hỏi gì, ra đề kiểu gì",
  "key_points_vi": ["4-7 ý chính, mỗi ý 1-2 câu"],
  "choose_table": [{"situation_vi": "Khi đề cho …", "choose_vi": "Chọn …"}],   // 4-8 dòng
  "traps_vi": ["3-5 bẫy hay gặp: đáp án nghe hợp lý nhưng sai vì …"],
  "examples": [                                                                 // 2-3 ví dụ minh hoạ
    {
      "title_vi": "Tên ngắn của ví dụ",
      "scenario_vi": "Tình huống 2-5 câu (ngành khác với các câu hỏi của bạn); có thể kèm artifact ngắn trong khối ```",
      "analysis_vi": "Phân tích từng bước: ràng buộc cứng là gì → chọn gì → vì sao loại các hướng khác (3-6 câu)"
    }
  ]
}
```

## Validate before finishing
Run for every file you wrote:
`python3 -I /home/tobi/devs/ccarp-practice/build.py --check <file>` and fix every reported problem.
