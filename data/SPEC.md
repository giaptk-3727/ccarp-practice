# Question authoring spec — CCAR-P practice bank

You write practice questions for the **Claude Certified Architect – Professional (CCAR-P)** exam.
Output: ONE JSON file (UTF-8, a JSON array of question objects) at the path given in your task.

## Exam style (from the official Exam Guide)
- Scenario-based, architect-level judgment: "A team…/A partner…/An application… Which change best…?"
- Distractors are plausible but each fails for a specific, nameable reason (e.g. detective control vs removing privilege; truncation loses needed context; bigger model is unrelated to authorization).
- Official sample: least-privilege → remove unneeded tools (not logging/confirmation/bigger model). Prompt caching → stable prefix first + enable caching. RAG wrong after doc refresh → investigate retrieval/indexing first.
- Do NOT copy the course's own quiz/checkpoint questions verbatim. Write NEW scenarios that test the same concepts. Ground every fact in the source notes / official docs; never invent product features, numbers or API names. If unsure of a fact, write the question around a principle instead.

## Question types and mix (per file)
About 55% `single`, 20% `multi`, 12% `matrix`, 13% `dropdown`.

## JSON schema (every question)
```json
{
  "id": "D3-007",                 // domain prefix + 3-digit number, unique
  "domain": 3,                     // 1..7
  "type": "single",                // single | multi | matrix | dropdown
  "topic": "RAG chunking",         // short English topic tag
  "source": "M1 S19",              // where the concept comes from (module+screen, or doc name)
  "difficulty": 2,                 // 1 easy, 2 medium, 3 hard
  "objective": "D3.5",             // which exam-guide objective it tests (see list below)
  "q_en": "English stem…",
  "q_vi": "Bản dịch tiếng Việt của đề…",
  "keywords": ["least privilege", "remove"],   // 1-4 SHORT English phrases that appear verbatim (case-insensitive) in the correct option text / correct statements; they get highlighted red
  "explain": {
    "answer_vi": "Đáp án: B — <tóm tắt 1 câu>",
    "why_correct_vi": "Vì sao đúng (2-4 câu)",
    "why_wrong_vi": "Vì sao các lựa chọn còn lại sai — nêu từng lựa chọn (A: …; C: …; D: …)",
    "concept_vi": "Khái niệm cốt lõi cần nhớ (1-3 câu)",
    "tip_vi": "Mẹo làm bài / bẫy thường gặp (1-2 câu)"
  }
}
```
Type-specific fields:

**single** — exactly 4 options, exactly 1 correct:
```json
"options": [{"en": "…", "vi": "…"}, …4],
"answer": [1]                      // 0-based indices
```
**multi** — 5 options, 2 or 3 correct. The stem MUST say how many: "(Choose TWO.)" / "(Chọn HAI.)":
```json
"options": [ …5 ], "answer": [0, 3]
```
**matrix** — Yes/No grid, 4 statements, mix of true and false:
```json
"statements": [{"en": "…", "vi": "…", "answer": true}, …4]
```
Stem example: "For each statement about the proposed design, select Yes if it is correct, otherwise No."

**dropdown** — match each item to one category from a shared list, 4 items, 3-4 choices (choices may be reused):
```json
"choices": [{"en": "Claude", "vi": "Claude"}, {"en": "Existing system", "vi": "Hệ thống hiện có"}, {"en": "Human", "vi": "Con người"}],
"items": [{"en": "…", "vi": "…", "answer": 0}, …4]
```

## Exam objectives (use these codes in "objective")
- D1.1 Translate business problems into Claude-based AI solutions
- D1.2 Design end-to-end architectures (input → processing → output → feedback loops)
- D1.3 Select architectural patterns (workflow, agentic, augmented LLM)
- D1.4 Design multi-agent systems and orchestration strategies
- D1.5 Apply decomposition techniques (Claude / existing systems / humans)
- D1.6 Align solutions to business value pillars (efficiency, transformation, productivity, cost, performance SLAs)
- D2.1 Select Claude models based on trade-offs
- D2.2 Design system prompts, templates, and guardrails
- D2.3 Prompt engineering techniques (zero-shot, few-shot, chain-of-thought)
- D2.4 Optimize context windows and manage token usage
- D2.5 Prompt reuse strategies (caching, modular prompts, Skills)
- D3.1 Tool/agent configuration and capability bloat
- D3.2 Authentication and authorization gaps
- D3.3 Accuracy-latency trade-offs
- D3.4 Observability and monitoring at scale
- D3.5 RAG pipeline: chunking and indexing
- D3.6 Retrieval strategy matched to data shape and query pattern
- D3.7 Integration mechanism selection (MCP, API/CLI, agent-to-agent)
- D3.8 Progressive discovery vs monolithic context
- D4.1 Evaluation metrics (accuracy, latency, cost, safety, security)
- D4.2 Evaluation datasets and test frameworks (mixed methodologies)
- D4.3 A/B testing and iterative improvement
- D4.4 Diagnose system issues (prompt failure, hallucination, model mismatch)
- D4.5 Optimize token usage, latency, cost-performance
- D4.6 Monitoring with logging and observability tools
- D5.1 Guardrails and safety controls
- D5.2 Risks, limitations, failure modes of LLM systems
- D5.3 Human-in-the-loop validation strategies
- D5.4 Regulatory compliance (GDPR, HIPAA, FedRAMP…)
- D5.5 Ethical AI (bias, fairness, transparency)
- D6.1 Structured discovery and requirement gathering
- D6.2 Communicate architectural decisions and trade-offs
- D6.3 Stakeholder feedback loops and expectation alignment (incl. SLAs)
- D6.4 Document architectures and implementation guidance
- D6.5 Lifecycle phases (discovery, design, handoff, monitoring, iteration)
- D7.1 Configure Claude tools/environments for teams (e.g. Claude Code)
- D7.2 Improve developer workflows with AI-assisted tooling
- D7.3 Debugging and operational issue resolution

## Source library (study notes kept locally, not in this repo)
- `M1 … M5 *.md` — the 5 Architect Professional prep modules (primary source; each ends with answer rationales)
- `sources\CCiA - Claude Code in Action.md`, `sources\MCP - Introduction to MCP.md`, `sources\Claude 101.md` — other course lesson text (if present)
- Public docs you may fetch: https://platform.claude.com/docs/en/ (API overview, models overview, prompt engineering, prompt caching, tool use, extended thinking, context windows, Agent Skills, batch, citations), https://code.claude.com/docs/en/overview (settings, hooks, skills, plugins, MCP, headless), https://modelcontextprotocol.io/ . Only state facts you verified.

## No duplicates
Before writing, read the existing questions of your domain (every `data\d<N>*.json` file) and do NOT test the same point with the same angle again. New questions must use new scenarios/industries and, where possible, a different objective angle (diagnose vs design vs choose-between vs sequence).

## Quality rules
- Spread the correct letter across A/B/C/D (don't always make B correct). Options similar in length.
- Vietnamese: natural, accurate; keep technical terms in English where Vietnamese engineers do (prompt caching, RAG, chunking, MCP, guardrail, SLA, eval…).
- Explanations entirely in Vietnamese, specific, reference the scenario.
- Cover the listed objectives evenly; no two questions testing the same point the same way.
- Valid JSON only (no comments, no trailing commas). Validate by running: `python -I -c "import json,sys; d=json.load(open(sys.argv[1],encoding='utf-8')); print(len(d))" <file>`.
