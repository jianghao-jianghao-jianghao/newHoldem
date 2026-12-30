# Hand Review, Solving, and Simulation

## Export Hand History for AI Review

Open **Session Review** on desktop. **Export Session JSON** in the top-right downloads all currently reviewable hands, while **Export Hand JSON** inside a hand's detail view downloads only that hand. Each room retains the latest 50 hands, scoped to completed hands you participated in that remain in the review list. The button displays the number of hands to be exported.

Downloads happen locally in the browser. The JSON replaces nicknames and account IDs with seat indices, keeps your hole cards and publicly revealed opponent cards, and sets unrevealed opponent hole cards to `null`. Keep in mind that the file contains your hole cards and net results before sharing.

- Schema version is `schemaVersion: 1`. Both single-hand and multi-hand exports use a `hands` array with chip amounts (divide by `bigBlind` to convert to BB).
- `heroSeat` and `buttonSeat` identify you and the dealer. `players` records positions, starting/ending stacks, and net change; `board` separates flop, turn, and river. Cards use notation like `As`, `Th`, `Qd`, `7c` (spades, hearts, diamonds, clubs).
- `actions` records blinds, checks, bets, raises, calls, folds, and refunds in order. `amountAdded` is the chips contributed in that action (negative for refunds), and `streetTotal` is the player's cumulative street bet. All-ins are flagged separately via `allIn`; an all-in call is still recorded as `call`.
- Before each decision, `toCall` is the actual amount required to call, `contestablePot` excludes opponent bets exceeding the caller's stack cap, and `effectiveStack` is the effective stack against the deepest remaining opponent (including chips already put in on the current street). `canRaise` marks whether betting or raising is still legal. Legacy records containing only `potTimeline` may omit checks and folds.

You can pass the exported file to an AI with the following prompt:

> Analyze each of my decisions street by street by hand number. Use only the community cards visible at the time, my hole cards, and prior actions. Hide later runouts, opponent showdowns, and final outcomes first; explain likely opponent ranges, position, effective stack, pot odds, and blockers before comparing legal options. Finish with the top three decisions worth re-examining and note which conclusions depend on opponent range assumptions.

Default preflop ranges and postflop frequencies are training estimates. Heads-up, the turn enumerates 45,540 opponent-hand and river combinations and the river enumerates 990 opponent hands, weighted by the assumed opponent range on that street. Flops and multiway pots use fixed-seed sampling that is invariant to hole-card ordering. Reviews are anchored to the decision point with fold EV = 0. Heads-up when calling goes straight to showdown, call EV equals pot share times the contestable pot after calling minus the call cost; except in certified splits and similar cases, share depends on range assumptions. If any legal action's EV is unknown, EV loss is shown as unpriced. Node-Lock models frequency shifts only, with heuristic gain estimates. When comparing against an external solver, verify player count, positions, stack depth, rake, and bet tree.

With exactly two opponents left postflop and a preflop 3-bet or 4-bet in their public action history, bots and reviews independently sample each opponent’s hole cards from their weighted range. They redraw both hands on overlap and sample future board cards uniformly from the remaining deck. Each estimate uses 2,500 valid samples. If the retry limit is reached before the sample is complete, the entire estimate falls back to uniform sampling with range weights. Multiway decisions stay local. Reviews also record the opener’s position, starting effective stacks against each opponent, and check-calls or check-raises on each street. These new fields do not yet affect strategy weights.

## Local Postflop Solving & Action EV (Flop / Turn / River)

Bots and desktop hand review share the same local solver. In heads-up spots where raising is still legal, at most one bet has occurred on the current street, and the pot is not a certified split, the engine alternates strategy updates for both players using delayed linear averaging following the [CFR+ paper](https://arxiv.org/pdf/1407.5042). Multiway pots, facing re-raises, and out-of-position flop donk spots fall back to local heuristics; facing a first bet after checking can enter local CFR+.

| Street | First-Bet Candidates | Iterations | Scope |
| --- | --- | --- | --- |
| Flop | ~33%, 67% pot | 128, 256, or 384 | 12 hand-strength buckets, allowing raise and re-raise. Estimates showdown payoffs across 49 turn/river runout samples. |
| Turn | ~33%, 75%, 125% pot | 64 or 128 | 6 hand-strength buckets, up to one raise. Enumerates all legal rivers, sharing continuation policies across 8 board classes. |
| River | ~33%, 75%, 125% pot | 192 to 3,072 | 12 or 24 hand-strength buckets, up to one raise, full enumeration of opponent combos. |

- **Ranges & Blockers**: Both players' ranges update with position, stack depth, board, actions, and investments without ever reading opponent hole cards. The solver first builds public strategies, then removes conflicting combos for Hero's actual cards (counting ties) to compute incremental EV from the decision point. Sizes are capped by effective stack, deduplicated, and rake-free.
- **Flop Sampling**: The remaining 49 cards are shuffled with a board-determined seed and paired cyclically with adjacent cards so every card appears twice. Hands are bucketed by average showdown rank across these boards without expanding turn/river betting trees. Post-call equity realization is estimated from position, remaining stack, and showdown equity (no discount once all-in); raw showdown equity is reported separately without this adjustment.
- **Turn Enumeration**: From public information there are 48 possible rivers; removing Hero's 2 cards leaves 46, and removing an opponent combo leaves 44 rivers per combo (45,540 legal outcomes total), all included in EV pricing. Rivers are grouped by flush completion, board pairing, and rank, splitting each turn bucket into two river sub-buckets. Continuation bets after a turn check and on the river are simplified to ~75% pot.
- **Iterations & Convergence**: Solving stops when combined best-response exploitability falls below threshold or hits the iteration cap. River-only solves switch to 24 buckets at `>= 24 BB` pots, with a 768-iteration normal cap and 3,072-iteration cap when `pot >= 24 BB` or `toCall > pot / 2`. Exploitability measures convergence inside the abstract tree only, excluding sampling, range-prior, and post-solve frequency adjustments.
- **Frequencies & Grading**: Concrete hands prune actions more than 2.5% of pot below best EV and apply light flop refinements (favoring smaller bets when nearly tied, and retaining check-calls / strong draw check-raises deep-stacked when both continuations are +EV). The highest-frequency action may differ from the highest-EV action. Desktop review grades the actual chip amount; off-tree sizings display as unpriced and are excluded from accuracy. Remaining matrix cells show reference frequencies.
- For heads-up preflop all-in calls with action history, review uses 8,192 stratified draws against the assumed shoving range to compare call EV vs fold EV.

## Reproducible Match Simulation

After installing dependencies, run `npm run test:simulation`. By default it simulates 1,000 hands each across Heads-Up 100BB, 6-Max 100BB, and 6-Max 12BB tables with stacks reset every hand, using independent fixed PRNG streams for deals and actions with zero database or network calls. Pass `-- 100` for 100 hands per table or `-- 34000` for 102,000 total hands; hole-card order invariance checks sample up to 1,000 spots.

The script verifies chip conservation, legal actions, and hand-review records, tracks BB defense vs small opens, flop donk bets, and check-raise opportunities, and checks that swapping hole-card order produces identical equity and frequencies. Use these metrics to track regressions across versions rather than estimating win rates against humans.

For cross-version heads-up benchmarks, bundle a trusted baseline `botAi.ts` **before** making edits, then run seat-swapped paired matches (`npm run test:compare` or `scripts/compare-bots.ts`). Each paired deal averages both seats at 100BB with fixed deck/action seeds and reports bb/100 plus an approximate 95% confidence interval. Because the script dynamically imports the supplied module, only pass your own trusted builds:

```bash
npx esbuild server/botAi.ts --bundle --platform=node --format=esm --outfile=before-cfr.mjs
node --import tsx scripts/compare-bots.ts ./before-cfr.mjs 50000 120000
node --import tsx scripts/compare-bots.ts ./before-cfr.mjs 50000 170000
```

### Optional AI Advice

Disabled by default. For DeepSeek, configure `DEEPSEEK_API_KEY`, `AI_BOT_ENHANCEMENT=true`, and `DEEPSEEK_BOT_MODEL=deepseek-flash` on the server and restart. For other providers, set `BOT_AI_PROVIDER`, `BOT_AI_MODEL`, and `BOT_AI_API_KEY`. Plain HTTP without a key is allowed only for loopback addresses; remote endpoints require HTTPS and an API key. `BOT_AI_BASE_URL` specifies the URL prefix before `/chat/completions`, and overriding the endpoint requires explicitly supplying the corresponding API key.

Supported provider presets: `deepseek`, `openai`, [`gemini`](https://ai.google.dev/gemini-api/docs/openai), [`claude`](https://platform.claude.com/docs/en/api/openai-sdk), [`ollama`](https://docs.ollama.com/api/openai-compatibility), [`lmstudio`](https://lmstudio.ai/docs/developer/openai-compat), [`qwen`](https://www.alibabacloud.com/help/en/model-studio/compatibility-of-openai-with-dashscope), and `custom` (the last two require `BOT_AI_BASE_URL`). Models must support the Chat Completions parameters used and return JSON. Keys stay server-side only, and no model weights are bundled.

`BOT_STRATEGY_MODE` controls adaptation authority: `balanced` (default) caps per-category range weight adjustments at `±16%`, `practice` at `±23%`, `exploit` at `±30%`, and `gto` disables both opponent-profile adjustments and model advice. Low opponent sample sizes automatically shrink profile influence.

- **Data & Costs**: In heads-up postflop pots `>= 8 BB` where raising is still legal and the outcome is not a certified split/lock, the server may send the bot's own hole cards, board cards, anonymized action line, stacks, local strategy/tree options, and aggregate opponent stats—never account IDs, nicknames, chat, or opponent hole cards. Practice tables also refresh opponent range reads asynchronously after 12 observed hands (every ~12 new hands, 30-minute TTL) using aggregate stats only. Both calls may incur provider charges.
- **Decision Guardrails**: Models may suggest range-weight tilts, an action, and a relative pot fraction. The local engine re-solves using the exact same RNG roll and ignores any EVs or raw chip amounts returned by the model. When a local CFR+ solution exists, a changed action must retain positive frequency after adjustment and stay within 1% of pot of the best EV under both the original and adjusted ranges. Without a CFR+ tree, the local re-solve must confirm the action. Illegal, invalid, timed-out, or rejected suggestions fall back to the local action.
- **Latency & Deployment**: Postflop solves run on up to 2 background worker threads (max queue 16). Local solving completes first so solved spots pass candidate sizes, action EVs, frequencies, and scope to the model. Model requests default to a 3.3s timeout (trimmed by remaining budget to leave time for re-solving), and the entire turn—queueing, think animation, network, and re-solve—shares a 4.45s ceiling (ending earlier near the table turn deadline), preferring any completed local result or a legal emergency action. Keep `decision-worker.mjs` alongside `dist/server.mjs` in production builds. `/api/metrics` exposes timeout, fallback, re-solve, and `> 5s` counters.

The two synthetic smoke tests below run independently of the table toggle and **call your configured model (which may incur costs)**—the first sends 12 spot requests plus 2 profile requests, and the second samples 12 spots where at least two local actions have `>= 10%` frequency. Regular unit tests and large-scale simulations never call online models:

```bash
node --import tsx scripts/compare-advisor.ts --live 12 3300 --profiles
node --import tsx scripts/compare-advisor.ts --live 12 3300 --mixed
```
