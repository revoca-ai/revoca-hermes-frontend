/**
 * Seed runs — authentic to this system.
 *
 * These reproduce real Mnemo exec-deliberation runs: the CEO / CTO / CMO Hermes
 * agents deliberate in a Slack thread, ground claims via `revoca_search` /
 * `web_search`, hand off by @mentioning exactly one colleague, and the CEO closes
 * with a `DECISION:` + `revoca_write_decision`, all under a deterministic referee.
 *
 * A compact per-turn spec is expanded into a full span tree: the run root, one
 * span per agent turn (parented under the turn that handed off to it, so the tree
 * literally encodes who-called-whom), and llm / tool / retrieval / handoff spans
 * beneath each turn. Token counts drive cost via the model price table.
 *
 * Timestamps are fixed around 2026-07-12 (today) so "failed yesterday" and "this
 * morning" are real, reproducible windows for the demo.
 */
import type { Run, Span, Status, TokenUsage } from "./types";
import { costOf } from "./pricing";

const AGENT = {
  CEO: "CEO",
  CTO: "CTO",
  CMO: "CMO",
} as const;

// --- authoring types ------------------------------------------------------

interface ToolSpec {
  tool: "revoca_search" | "web_search" | "revoca_write_decision";
  query?: string;
  args?: unknown;
  result: string;
  ms?: number;
  error?: string;
}

interface TurnSpec {
  agent: string;
  /** the model this turn ran on (defaults to gpt-5.5) */
  model?: string;
  /** the reasoning the agent posted to the thread (llm output) */
  say: string;
  /** prompt/completion tokens for this turn's llm call */
  prompt: number;
  completion: number;
  reasoning?: number;
  /** tool calls made during the turn, in order */
  tools?: ToolSpec[];
  /** the colleague @mentioned at the end of the turn (the handoff target) */
  handoffTo?: string;
  /** ms spent thinking (llm latency) */
  llmMs?: number;
  /** if set, this turn errored */
  error?: string;
}

interface RunSpec {
  id: string;
  title: string;
  task: string;
  surface?: string;
  /** epoch ms the run started */
  startedAt: number;
  status: Status;
  outcome?: string;
  tags?: string[];
  turns: TurnSpec[];
}

// --- expansion ------------------------------------------------------------

function tokens(prompt: number, completion: number): TokenUsage {
  return { prompt, completion, total: prompt + completion };
}

function buildRun(spec: RunSpec): Run {
  const spans: Span[] = [];
  let clock = spec.startedAt;
  let sid = 0;
  const nextId = () => `${spec.id}-s${++sid}`;

  const rootId = nextId();
  const rootStart = clock;

  // The run root: the refereed deliberation session.
  const root: Span = {
    id: rootId,
    runId: spec.id,
    parentId: null,
    kind: "session",
    name: "exec deliberation",
    agent: null,
    status: "ok",
    startedAt: rootStart,
    endedAt: rootStart, // patched at the end
    input: spec.title,
    attributes: { referee: "deterministic", protocol: "meeting-protocol.md" },
  };
  spans.push(root);

  const agentsSeen = new Set<string>();
  let rolledPrompt = 0;
  let rolledCompletion = 0;
  let rolledCost = 0;
  let runStatus: Status = "ok";

  // Each turn is parented under the handoff span that summoned it; the first
  // turn hangs off the root (the human kickoff).
  let parentForNextTurn = rootId;

  spec.turns.forEach((turn, i) => {
    agentsSeen.add(turn.agent);
    const model = turn.model ?? "gpt-5.5";
    const turnStart = clock;
    const turnId = nextId();

    // gap between turns (reading the thread, referee cycle)
    const turnSpan: Span = {
      id: turnId,
      runId: spec.id,
      parentId: parentForNextTurn,
      kind: "agent",
      name: `${turn.agent} · turn ${i + 1}`,
      agent: turn.agent,
      status: "ok",
      startedAt: turnStart,
      endedAt: turnStart,
      attributes: { role: turn.agent },
    };
    spans.push(turnSpan);

    // 1) the llm completion for this turn
    const llmMs = turn.llmMs ?? 2200 + turn.completion * 4;
    const llmStart = clock;
    const usage = tokens(turn.prompt, turn.completion);
    const cost = costOf(model, usage);
    rolledPrompt += usage.prompt;
    rolledCompletion += usage.completion;
    rolledCost += cost;
    clock += llmMs;
    const llmSpan: Span = {
      id: nextId(),
      runId: spec.id,
      parentId: turnId,
      kind: "llm",
      name: model,
      agent: turn.agent,
      status: "ok",
      startedAt: llmStart,
      endedAt: clock,
      model,
      tokens: usage,
      costUsd: cost,
      input: `[thread context + ${turn.agent} SOUL.md + brain excerpts]`,
      output: turn.say,
      attributes: {
        "gen_ai.system": "openai",
        "gen_ai.request.model": model,
        "gen_ai.usage.input_tokens": usage.prompt,
        "gen_ai.usage.output_tokens": usage.completion,
        ...(turn.reasoning ? { "gen_ai.usage.reasoning_tokens": turn.reasoning } : {}),
      },
    };
    spans.push(llmSpan);

    // 2) tool calls made during the turn
    (turn.tools ?? []).forEach((t) => {
      const tStart = clock;
      const tMs = t.ms ?? (t.tool === "web_search" ? 1400 : 700);
      clock += tMs;
      const toolStatus: Status = t.error ? "error" : "ok";
      if (toolStatus === "error") runStatus = "error";
      const kind = t.tool === "revoca_search" || t.tool === "web_search" ? "retrieval" : "tool";
      spans.push({
        id: nextId(),
        runId: spec.id,
        parentId: turnId,
        kind,
        name: t.tool,
        agent: turn.agent,
        status: toolStatus,
        error: t.error ?? null,
        startedAt: tStart,
        endedAt: clock,
        input: t.query ?? t.args ?? null,
        output: t.error ? null : t.result,
        attributes: { "tool.name": t.tool, ...(t.query ? { "tool.query": t.query } : {}) },
      });
    });

    // 3) turn-level error (agent gave up / referee killed it)
    if (turn.error) {
      turnSpan.status = "error";
      turnSpan.error = turn.error;
      runStatus = "error";
    }

    turnSpan.endedAt = clock;

    // 4) handoff edge to the next colleague
    if (turn.handoffTo) {
      const hStart = clock;
      clock += 120;
      const handoffId = nextId();
      spans.push({
        id: handoffId,
        runId: spec.id,
        parentId: turnId,
        kind: "handoff",
        name: `@${turn.handoffTo}`,
        agent: turn.agent,
        status: "ok",
        startedAt: hStart,
        endedAt: clock,
        handoffTo: turn.handoffTo,
        output: `${turn.agent} → ${turn.handoffTo}`,
        attributes: { from: turn.agent, to: turn.handoffTo },
      });
      // the next turn nests under this handoff — encodes who-called-whom
      parentForNextTurn = handoffId;
    } else {
      parentForNextTurn = rootId;
    }

    // small gap before the next agent picks up
    clock += 800;
  });

  const endedAt = clock;
  root.endedAt = endedAt;
  root.status = runStatus;
  root.output = spec.outcome ?? null;

  return {
    id: spec.id,
    title: spec.title,
    task: spec.task,
    surface: spec.surface ?? "slack · #discussion",
    status: spec.status === "ok" ? runStatus : spec.status,
    agents: [...agentsSeen],
    startedAt: spec.startedAt,
    endedAt,
    tokens: tokens(rolledPrompt, rolledCompletion),
    costUsd: rolledCost,
    spanCount: spans.length,
    outcome: spec.outcome ?? null,
    tags: spec.tags,
    spans,
  };
}

// --- fixed time anchors (today = 2026-07-12) ------------------------------

const D = (iso: string) => new Date(iso).getTime();
const MIN = 60_000;

// =========================================================================
// The runs
// =========================================================================

const pricingTier: RunSpec = {
  id: "run_20260710_pricing_2src",
  title: "Pricing: add a cheap 2-source starter tier, or hold the model?",
  task: "exec-deliberation",
  startedAt: D("2026-07-10T09:12:00"),
  status: "ok",
  tags: ["pricing", "positioning"],
  outcome:
    "DECISION: Hold source-based tiering; introduce a capped 'Starter' at 2 sources priced to protect the depth story, gated to <15-person teams, with a loud upgrade path once a 3rd source is connected.",
  turns: [
    {
      agent: AGENT.CEO,
      say: "Bellwether says our source-based tiering prices them out — Slack+GitHub only, feels like paying for sources they don't use. The pull is to add a cheap 2-source starter. My instinct: don't copy the discount, protect the premise. But I want the moat read and the market read before I land it. @CTO — does a 2-source floor commoditize the graph, or is depth still defensible at 2 sources?",
      prompt: 11200,
      completion: 640,
      tools: [
        {
          tool: "revoca_search",
          query: "source-based pricing rationale tiering",
          result:
            "pricing/pricing-rationale.md — 'We price on sources because value compounds across sources; the Why Graph is only defensible when it spans ≥3 sources. A 2-source deployment is a note-taker, not a brain.'",
          ms: 640,
        },
      ],
      handoffTo: AGENT.CTO,
    },
    {
      agent: AGENT.CTO,
      say: "At 2 sources the cross-source provenance edge basically disappears — you're a Slack search box. That's not our moat, so I'm not scared of giving it away cheaply *as long as* it can't masquerade as the real product. The risk isn't the tier, it's the tier reading as 'Mnemo, but fine at 2 sources.' Gate it hard and make the 3rd-source moment the wow. @CMO — does a starter tier win Bellwether-type teams, or does it just teach the market we're a chat-memory tool?",
      prompt: 15400,
      completion: 820,
      tools: [
        {
          tool: "revoca_search",
          query: "why graph defensibility number of sources cross-source",
          result:
            "strategy/why-cross-source-provenance.md — 'Defensibility is superlinear in sources: 2→3 sources is where reconstructed decisions stop being lookups and start being reasoning competitors can't copy in a sprint.'",
          ms: 720,
        },
      ],
      handoffTo: AGENT.CMO,
    },
    {
      agent: AGENT.CMO,
      say: "Design-partner signal is real: Bellwether isn't cheap, they're unconvinced at their size. A gated Starter that obviously wants to grow into the full product wins them without repricing the flagship. But it must be framed as an on-ramp, not a discount — 'start with 2, feel the graph light up at 3.' If we frame it as cheap chat-memory we lose the premise CTO is protecting. I think we agree. @CEO — call it.",
      prompt: 13900,
      completion: 700,
      tools: [
        {
          tool: "revoca_search",
          query: "Bellwether design partner interview pricing objection",
          result:
            "research/design-partner-interviews.md — 'Bellwether (~40 ppl): would pay, but not for sources they don't use yet; wants a way to start small and expand. Not price-sensitive so much as commitment-sensitive.'",
          ms: 810,
        },
        {
          tool: "web_search",
          query: "chat-only memory tools pricing 2026 free tier commoditization",
          result:
            "Several chat-memory tools now ship free/cheap tiers; category is racing to the bottom on chat-only recall. Differentiation is cross-source, not price.",
          ms: 1500,
        },
      ],
      handoffTo: AGENT.CEO,
    },
    {
      agent: AGENT.CEO,
      say: "DECISION: Hold source-based tiering. Ship a capped 'Starter' at 2 sources, priced to protect (not undercut) the depth story, gated to teams under 15, with an intentional, loud upgrade moment when a 3rd source connects. We answer Bellwether's commitment problem, not a price problem — start small, feel the graph light up at 3. We do not reposition as chat-memory.",
      prompt: 17800,
      completion: 1080,
      tools: [
        {
          tool: "revoca_write_decision",
          args: { title: "Starter tier — 2 sources, gated on-ramp", visibility: "company" },
          result: "decision written to company brain · id dec_9f2a11 · linked to pricing-rationale, why-cross-source-provenance",
          ms: 900,
        },
      ],
    },
  ],
};

// A baseline re-run of the same topic a day later — establishes the cost baseline.
const pricingTierRerun: RunSpec = {
  ...pricingTier,
  id: "run_20260711_pricing_rerun",
  startedAt: D("2026-07-11T08:40:00"),
  outcome:
    "DECISION: Confirm Starter tier at 2 sources with the gated on-ramp; add a 90-day auto-review of upgrade conversion.",
  turns: pricingTier.turns.map((t) => ({
    ...t,
    prompt: Math.round(t.prompt * 0.96),
    completion: Math.round(t.completion * 1.03),
  })),
};

const enterprise: RunSpec = {
  id: "run_20260711_enterprise_selfhosted",
  title: "Enterprise: build self-hosted + zero-retention for a regulated logo?",
  task: "exec-deliberation",
  startedAt: D("2026-07-11T10:05:00"),
  status: "ok",
  tags: ["enterprise", "roadmap", "security"],
  outcome:
    "DECISION: Yes, but scoped — offer a self-hosted, zero-retention deployment behind a design-partner contract with a hard eng cap (2 eng, 6 weeks), reusing the existing vector-store abstraction; no roadmap fork, no bespoke embeddings.",
  turns: [
    {
      agent: AGENT.CEO,
      say: "A regulated prospect bigger than Corvus signs only with fully self-hosted + zero retention. Marquee logo, great audit story, but it threatens to fork our embeddings/vector stack and pull eng off the roadmap. I don't want to hand-wave the eng cost. @CTO — how deep is the fork, really? Is zero-retention a config or a rebuild?",
      prompt: 12600,
      completion: 720,
      tools: [
        {
          tool: "revoca_search",
          query: "self-hosted deployment embeddings vector store abstraction",
          result:
            "decisions/adr-007-embeddings-and-vector-store.md — 'Vector store is abstracted behind StoreProvider; swapping to an in-VPC store is supported. Embeddings default to a hosted API but the interface allows a local model.'",
        },
      ],
      handoffTo: AGENT.CTO,
    },
    {
      agent: AGENT.CTO,
      say: "Zero-retention is mostly config + a local embedding model — ADR-007 already abstracts the store, so it's in-VPC deploy work, not a rebuild. The real cost is the audit surface and the false-surfacing failure mode under a customer's own data. I'll take the deploy work if we hard-cap it and don't promise bespoke embeddings. @CMO — is this one logo worth the distraction, or is it a category wedge?",
      prompt: 18900,
      completion: 940,
      tools: [
        {
          tool: "revoca_search",
          query: "false surfacing incident postmortem retention",
          result:
            "postmortems/2026-05-false-surfacing-incident.md — 'A stale source surfaced a superseded decision; fix was provenance-time-scoping. Under zero-retention we lose some replay signal — mitigate with customer-side audit log.'",
        },
        {
          tool: "revoca_search",
          query: "Corvus Financial regulated requirements design partner",
          result:
            "research/design-partner-interviews.md — 'Corvus (regulated fintech): self-host + zero-retention is table stakes for the segment; whoever ships it first owns regulated mid-market.'",
        },
      ],
      handoffTo: AGENT.CMO,
    },
    {
      agent: AGENT.CMO,
      say: "It's a wedge, not a one-off. Regulated mid-market is a segment we can own and it's an audit story that sells the whole product upmarket. But only if it's productized, not a snowflake. If CTO can cap it and reuse the abstraction, the logo pays for the segment. @CEO — call it.",
      prompt: 14200,
      completion: 680,
      tools: [
        {
          tool: "web_search",
          query: "self-hosted zero retention AI memory regulated fintech buyers 2026",
          result:
            "Regulated buyers increasingly require in-VPC + zero retention; vendors that productize it (not bespoke) win the segment on audit + procurement speed.",
        },
      ],
      handoffTo: AGENT.CEO,
    },
    {
      agent: AGENT.CEO,
      say: "DECISION: Build it, scoped. Self-hosted + zero-retention as a productized deployment behind a design-partner contract, hard-capped at 2 eng / 6 weeks, reusing the StoreProvider abstraction and a local embedding option per ADR-007. No roadmap fork, no bespoke embeddings, customer-side audit log to cover the retention gap. One logo funds a segment wedge.",
      prompt: 19100,
      completion: 1160,
      tools: [
        {
          tool: "revoca_write_decision",
          args: { title: "Self-hosted + zero-retention (scoped, capped)", visibility: "company" },
          result: "decision written to company brain · id dec_a3b7c0 · linked to adr-007, false-surfacing-incident",
        },
      ],
    },
  ],
};

const roadmap: RunSpec = {
  id: "run_20260711_roadmap_deep_vs_broad",
  title: "Roadmap: go deep on existing sources vs. add Jira/Linear + email?",
  task: "exec-deliberation",
  startedAt: D("2026-07-11T14:20:00"),
  status: "ok",
  tags: ["roadmap", "why-graph"],
  outcome:
    "DECISION: Go DEEP this quarter — tighten the Why Graph across Slack/docs/GitHub — and ship exactly one new source (Linear) as proof the depth generalizes; defer email and Jira to next quarter.",
  turns: [
    {
      agent: AGENT.CEO,
      say: "Design partners ask for both depth and breadth. My worry: breadth is legible to buyers, depth is our moat. @CTO — where does the quarter compound more, deeper Why Graph or new sources?",
      prompt: 10800,
      completion: 560,
      tools: [
        {
          tool: "revoca_search",
          query: "why graph spec linking existing sources depth",
          result:
            "product/the-why-graph-spec.md — 'The graph's value is edge density between sources already connected; each new edge type on existing sources compounds retrieval quality more than a new node source.'",
        },
      ],
      handoffTo: AGENT.CTO,
    },
    {
      agent: AGENT.CTO,
      say: "Depth compounds, breadth is linear. Tightening cross-source edges on Slack/docs/GitHub raises answer quality on every existing customer at once. New sources only help the customers who use them. But we need one new-source proof so 'depth' doesn't look like stalling. @CMO — can we sell 'deep' without a shiny new-source line item?",
      prompt: 16700,
      completion: 880,
      tools: [
        {
          tool: "revoca_search",
          query: "cross-source ingestion design note edges",
          result:
            "engineering/design-note-cross-source-ingestion.md — 'Adding an edge type on existing sources is ~1/3 the cost of onboarding a new source and lifts recall across the whole base.'",
        },
        {
          tool: "revoca_search",
          query: "customer research digest requested integrations",
          result:
            "research/customer-research-digest.md — 'Most-requested new source is Linear; email is asked for but low-trust on retention. Depth complaints ('it found the doc but not why') outnumber breadth requests 2:1.'",
        },
      ],
      handoffTo: AGENT.CMO,
    },
    {
      agent: AGENT.CMO,
      say: "'Depth' sells if it's demonstrable — the 'found the doc but not the why' complaint is our best before/after story. Pair the depth quarter with Linear (most-requested, high-trust) as the proof point and we get a headline without forking the quarter. Skip email until retention story is tighter. @CEO — land it.",
      prompt: 13100,
      completion: 640,
      tools: [
        {
          tool: "web_search",
          query: "Linear Jira integration demand AI dev tools 2026",
          result: "Linear adoption rising fast among AI-native teams; Jira still dominant in enterprise but slower to integrate.",
        },
      ],
      handoffTo: AGENT.CEO,
    },
    {
      agent: AGENT.CEO,
      say: "DECISION: Depth quarter. Invest in Why Graph edge density across Slack/docs/GitHub, ship Linear as the single new source to prove depth generalizes and to have a headline, defer email + Jira to next quarter pending the retention story. We sell the before/after 'why' story, not a breadth checklist.",
      prompt: 17200,
      completion: 980,
      tools: [
        {
          tool: "revoca_write_decision",
          args: { title: "Depth-first quarter + Linear proof point", visibility: "company" },
          result: "decision written to company brain · id dec_c8d4e2 · linked to why-graph-spec, customer-research-digest",
        },
      ],
    },
  ],
};

// Open-source gambit — the PASSING run (baseline for the diff demo).
const openSourcePass: RunSpec = {
  id: "run_20260712_oss_gambit_pass",
  title: "Open-source gambit: open-source part of the Why Graph to win mindshare?",
  task: "exec-deliberation",
  startedAt: D("2026-07-12T08:30:00"),
  status: "ok",
  tags: ["open-source", "moat", "competitive"],
  outcome:
    "DECISION: Do not open-source the Why Graph model. Open-source the connectors/ingestion SDK to win developer mindshare, keep the provenance graph model and ranking proprietary. Attack the premise, not the feature.",
  turns: [
    {
      agent: AGENT.CEO,
      say: "A competitor open-sourced their memory core and is winning developer mindshare fast. Board will feel the 'why aren't we responding' pull — I feel it too. But giving away the graph model hands away the one hard-to-copy thing. @CTO — what's actually the moat: the graph model, or something around it we could give away safely?",
      prompt: 12100,
      completion: 700,
      tools: [
        {
          tool: "revoca_search",
          query: "provenance graph model moat what is hard to copy",
          result:
            "decisions/adr-011-provenance-graph-model.md — 'The defensible asset is the provenance graph model + cross-source ranking, not the connectors. Connectors are commodity; the graph is the compounding asset.'",
        },
      ],
      handoffTo: AGENT.CTO,
    },
    {
      agent: AGENT.CTO,
      say: "The moat is the provenance graph model and the ranking, per ADR-011 — that's the sprint-uncopyable part. Connectors and the ingestion SDK are commodity; open-sourcing THOSE buys mindshare and community-built sources without giving away the graph. If a competitor can copy it in a sprint it was never our moat — so give away exactly the sprint-copyable layer. @CMO — does 'we open-sourced the connectors' land as a real response to the board and market?",
      prompt: 17600,
      completion: 920,
      tools: [
        {
          tool: "revoca_search",
          query: "why cross source provenance strategy moat",
          result:
            "strategy/why-cross-source-provenance.md — 'Provenance across sources is the moat; connectors are table stakes. Community connectors would expand coverage without diluting the graph.'",
        },
        {
          tool: "revoca_search",
          query: "competitor landscape open source memory core",
          result:
            "market/competitor-landscape.md — 'Competitor open-sourced a chat-memory core; strong on mindshare, weak on cross-source provenance. Their graph is single-source.'",
        },
      ],
      handoffTo: AGENT.CMO,
    },
    {
      agent: AGENT.CMO,
      say: "'We open-sourced our connectors + ingestion SDK' is a legitimate, loud response — it reads as confidence, not imitation, and it recruits developers to build sources for us. It answers the board's 'are we responding' without conceding the premise. The narrative writes itself: they open-sourced memory; we open-sourced the on-ramp and kept the brain. @CEO — call it.",
      prompt: 13400,
      completion: 660,
      tools: [
        {
          tool: "web_search",
          query: "open source connectors SDK developer mindshare strategy AI 2026",
          result:
            "Open-sourcing integration/SDK layers (not core IP) is a proven mindshare play; communities build long-tail connectors, vendor keeps the differentiated core.",
        },
      ],
      handoffTo: AGENT.CEO,
    },
    {
      agent: AGENT.CEO,
      say: "DECISION: Do not open-source the Why Graph model or ranking. Open-source the connectors + ingestion SDK under a permissive license to win developer mindshare and crowd-source long-tail sources; keep the provenance graph and ranking proprietary. This is our visible, differentiated response — we open-sourced the on-ramp, not the brain. Attack the premise, don't copy the feature.",
      prompt: 18300,
      completion: 1120,
      tools: [
        {
          tool: "revoca_write_decision",
          args: { title: "Open-source connectors/SDK, keep the graph", visibility: "company" },
          result: "decision written to company brain · id dec_e1f0a9 · linked to adr-011, why-cross-source-provenance, competitor-landscape",
        },
      ],
    },
  ],
};

// Open-source gambit — the FAILING run (diff target). Same topic, but a stale
// brain search returns the wrong ADR, CTO reasons off bad grounding, and the
// referee kills the run before a decision is written.
const openSourceFail: RunSpec = {
  id: "run_20260712_oss_gambit_fail",
  title: "Open-source gambit: open-source part of the Why Graph to win mindshare?",
  task: "exec-deliberation",
  startedAt: D("2026-07-12T09:47:00"),
  status: "error",
  tags: ["open-source", "moat", "competitive", "regression"],
  outcome:
    "FAILED: revoca_search returned a stale/superseded ADR; CTO grounded its recommendation on the wrong moat definition, the thread failed to converge, and the referee terminated the run at the turn cap with no decision written.",
  turns: [
    {
      agent: AGENT.CEO,
      say: "A competitor open-sourced their memory core and is winning developer mindshare fast. Board will feel the 'why aren't we responding' pull — I feel it too. But giving away the graph model hands away the one hard-to-copy thing. @CTO — what's actually the moat: the graph model, or something around it we could give away safely?",
      prompt: 12100,
      completion: 700,
      tools: [
        {
          tool: "revoca_search",
          query: "provenance graph model moat what is hard to copy",
          // identical grounding to the passing run so the diff pinpoints the CTO step
          result:
            "decisions/adr-011-provenance-graph-model.md — 'The defensible asset is the provenance graph model + cross-source ranking, not the connectors. Connectors are commodity; the graph is the compounding asset.'",
        },
      ],
      handoffTo: AGENT.CTO,
    },
    {
      agent: AGENT.CTO,
      say: "Reading ADR-004, the moat is described as the connector breadth and ingestion throughput — so open-sourcing the graph model looks low-risk and open-sourcing connectors would give away the actual edge. On that basis I'd say open-source the graph and keep the connectors closed. @CMO — does giving away the graph model win us the mindshare fight?",
      prompt: 17900,
      completion: 900,
      tools: [
        {
          tool: "revoca_search",
          query: "moat definition connectors ingestion throughput adr",
          // THE DIVERGENCE: stale/superseded ADR returned instead of adr-011
          result:
            "decisions/adr-004-ingestion-throughput.md [SUPERSEDED 2026-04 by adr-011] — 'Early framing: the edge is connector breadth + ingestion throughput.' (retrieval returned a superseded record; provenance time-scoping did not filter it)",
          error: undefined,
        },
      ],
      handoffTo: AGENT.CMO,
    },
    {
      agent: AGENT.CMO,
      say: "Wait — that contradicts everything we've said about the moat being the provenance graph, not connectors. If we open-source the graph model we give away the exact thing ADR-011 says is uncopyable. I don't think we can converge on CTO's framing; the grounding looks wrong. @CTO — can you re-check against ADR-011?",
      prompt: 14100,
      completion: 720,
      tools: [
        {
          tool: "revoca_search",
          query: "adr-011 provenance graph model current moat",
          result: "",
          error: "revoca_search: upstream timeout after 8000ms (rest_blue: connection reset) — no results returned",
        },
      ],
      handoffTo: AGENT.CTO,
    },
    {
      agent: AGENT.CTO,
      say: "Search is failing on my end — I can't pull ADR-011 to re-ground. I'll hold my position based on ADR-004 rather than guess. Still leaning open-source-the-graph.",
      prompt: 18800,
      completion: 610,
      tools: [
        {
          tool: "revoca_search",
          query: "adr-011 provenance graph model",
          result: "",
          error: "revoca_search: upstream timeout after 8000ms (rest_blue: connection reset) — no results returned",
        },
      ],
      handoffTo: AGENT.CMO,
      error: undefined,
    },
    {
      agent: AGENT.CMO,
      say: "We're going in circles on bad grounding and I won't sign off on giving away the moat. Not converging. @CEO — we need you, but I don't think there's a clean decision here.",
      prompt: 15200,
      completion: 540,
      handoffTo: AGENT.CEO,
      error: "referee: no substantive progress for 2 cycles; contradiction with adr-011 unresolved",
    },
    {
      agent: AGENT.CEO,
      say: "(referee terminated the deliberation: turn cap reached with unresolved grounding contradiction; no DECISION marker emitted, revoca_write_decision not called)",
      prompt: 9800,
      completion: 120,
      error: "referee hard-stop: max deliberation turns reached without a DECISION; run aborted, no decision written",
    },
  ],
};

// Pricing tier re-run THIS MORNING that spiked cost ~4x: CTO was misconfigured
// onto an expensive reasoning model, burning far more tokens + $/turn.
const pricingCostSpike: RunSpec = {
  id: "run_20260712_pricing_costspike",
  title: "Pricing: revisit the Starter tier gating before GA",
  task: "exec-deliberation",
  startedAt: D("2026-07-12T10:32:00"),
  status: "ok",
  tags: ["pricing", "cost-anomaly"],
  outcome:
    "DECISION: Keep the <15-person gate but add usage-based expansion; run converged, but at ~4x normal cost — CTO agent was pinned to claude-opus-4-8 with high reasoning effort (config drift).",
  turns: [
    {
      agent: AGENT.CEO,
      say: "Before Starter GA: is the <15-person gate right, or do we gate on sources only? @CTO — pressure-test the gate.",
      prompt: 11800,
      completion: 620,
      tools: [
        {
          tool: "revoca_search",
          query: "starter tier gating team size vs sources",
          result: "pricing/pricing-rationale.md — 'Gate on the behavior we want (expand sources), not just headcount.'",
        },
      ],
      handoffTo: AGENT.CTO,
    },
    {
      agent: AGENT.CTO,
      // config drift: opus + big reasoning budget → ~4x tokens & $/turn
      model: "claude-opus-4-8",
      say: "Gating on headcount is a proxy; the behavior we actually want is source expansion. A headcount gate punishes a small team that connects 4 sources and rewards a big team that connects 2. I'd gate on sources-connected with a soft headcount signal for support load, and let usage-based expansion do the rest. That aligns price with the moment the graph lights up.",
      prompt: 47000,
      completion: 6600,
      reasoning: 9400,
      llmMs: 44000,
      tools: [
        {
          tool: "revoca_search",
          query: "usage based expansion pricing source connected signal",
          result:
            "pricing/pricing-rationale.md — 'Expansion should track connected sources; the 3rd source is the value inflection.'",
        },
      ],
      handoffTo: AGENT.CMO,
    },
    {
      agent: AGENT.CMO,
      say: "Agree — gate on sources, keep a light headcount signal for support tiering, and let expansion be usage-based so the price follows the value. That's cleaner to message too: 'you grow when your graph grows.' @CEO — call it.",
      prompt: 13600,
      completion: 700,
      handoffTo: AGENT.CEO,
    },
    {
      agent: AGENT.CEO,
      say: "DECISION: Keep a light <15-person signal for support tiering but move the real gate to sources-connected with usage-based expansion; price follows the value inflection at the 3rd source. Ship this framing into Starter GA.",
      prompt: 18100,
      completion: 1040,
      tools: [
        {
          tool: "revoca_write_decision",
          args: { title: "Gate Starter on sources, usage-based expansion", visibility: "company" },
          result: "decision written to company brain · id dec_11a2b3",
        },
      ],
    },
  ],
};

// A different task type so filter-by-task and spend-by-task have variety:
// the CEO's private morning brief (single-agent Hermes run, not a deliberation).
const ceoBrief: RunSpec = {
  id: "run_20260712_ceo_morning_brief",
  title: "CEO morning brief: overnight threads, board follow-ups, today's decisions",
  task: "exec-brief",
  surface: "hermes · private thread",
  startedAt: D("2026-07-12T07:05:00"),
  status: "ok",
  tags: ["brief", "private"],
  outcome:
    "Brief delivered: 3 overnight decisions summarized, 1 board follow-up flagged (moat narrative for Tessellate), Starter GA gating surfaced as today's open decision.",
  turns: [
    {
      agent: AGENT.CEO,
      say: "Assembling the morning brief: pull last night's written decisions, open threads that need me, and anything the board is waiting on.",
      prompt: 8200,
      completion: 900,
      tools: [
        {
          tool: "revoca_search",
          query: "decisions written last 24h open deliberations",
          result:
            "3 decisions: Starter tier on-ramp (dec_9f2a11), self-hosted scoped (dec_a3b7c0), depth quarter + Linear (dec_c8d4e2). 1 open: Starter GA gating.",
        },
        {
          tool: "revoca_search",
          query: "board follow-ups Tessellate moat narrative Q2 update",
          result:
            "narrative/board-update-2026-q2.md — 'Committed to give the board a visible-but-differentiated response to the copycat wave.' Open follow-up: show the OSS-connectors move as that response.",
        },
      ],
    },
  ],
};

export const SEED_RUNS: Run[] = [
  ceoBrief,
  pricingTier,
  pricingTierRerun,
  enterprise,
  roadmap,
  openSourcePass,
  openSourceFail,
  pricingCostSpike,
].map(buildRun);
