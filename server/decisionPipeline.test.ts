import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import test from 'node:test';
import { addPlayerToTable, applyPlayerAction, createDeck, createTableState, startNewHand } from '../src/shared/pokerEngine';
import { evaluateBestHand } from '../src/shared/handEvaluator';
import { buildSpotAnalysisRequestPayload, buildGtoSpotWorkbench } from '../src/shared/gtoWorkbench';
import { modelConfig, requestBotJson } from './botModel';
import { cachedRead, checkedTilt, combineReads, forgetRead, refreshRead } from './botReads';
import { SessionOpponentProfiler } from './opponentProfiler';
import { chooseBotActionWithAiEnhancement, legalAction } from './botAiAdvisor';
import { localTask, runLocal } from './localDecision';
import { runWorker } from './decisionPool';
import { generateHandReview } from './handReview';
import { solveGtoSpotServer, validateSpotRequest } from './gtoSolver';
import { evaluateGtoSpot } from './gtoCoach';
import { encodeCardInt, evaluateCardsFast } from './gtoRanges';

function makeFlop() {
  const t = createTableState('secret-room', 10, 20, 2000);
  for (const id of ['left','right']) addPlayerToTable(t, {id, name:'private-name-'+id, isBot:true, chips:2000});
  assert.ok(startNewHand(t, () => 0.4, 1000).ok);
  assert.ok(applyPlayerAction(t,'left',{type:'raise', amount:80}).ok);
  assert.ok(applyPlayerAction(t,'right',{type:'call'}).ok);
  assert.ok(applyPlayerAction(t,'right',{type:'check'}).ok);
  return t;
}

function makeTurn() {
  const t = makeFlop();
  assert.ok(applyPlayerAction(t,'left',{type:'check'}).ok);
  return t;
}

function makeThreeWayTurn(utgChips = 1400) {
  const table = createTableState('three-way', 10, 20, 2000);
  [2000, 2000, 2000, utgChips, 2400, 2000].forEach((chips, i) =>
    addPlayerToTable(table, { id: 'seat-' + i, name: '苏砚', isBot: true, chips }));
  assert.ok(startNewHand(table, () => 0.4, 1000).ok);
  const act = (...moves: (number | 'check' | 'call' | 'fold')[]) => {
    for (const move of moves) {
      const result = applyPlayerAction(table, table.currentTurnPlayerId!,
        typeof move === 'number' ? { type: 'raise', amount: move } : { type: move });
      assert.ok(result.ok, `Unable to play ${move} on ${table.phase}`);
    }
  };
  act(50, 180, 'fold', 'call', 'fold', 'fold', 'call');
  act('check', 190, 'call', 'call', 'check');
  assert.equal(table.phase, 'turn');
  assert.equal(table.currentTurnPlayerId, 'seat-4');
  return { table, act };
}

test('three-way 3-bet stays local and shares one equity and mix with the replay, API and coach', async t => {
  const { table, act } = makeThreeWayTurn();
  const botId = table.currentTurnPlayerId!;
  const job = localTask(table, botId, .1);
  const local = runLocal(job);
  assert.ok(local.strategy && !local.strategy.cfr);
  assert.deepEqual(await runWorker(job, performance.now() + 4300), local);
  const calls = t.mock.method(globalThis, 'fetch', async () => { throw new Error('unexpected model request'); });
  const ai = await chooseBotActionWithAiEnhancement({
    state: table, botId, worker: true, enableLlm: true, deepseekApiKey: 'unit', mode: 'balanced', rng: () => .1,
  });
  assert.equal(calls.mock.callCount(), 0);
  assert.deepEqual(ai.action, local.action);

  // The button folds later. Its range must still be present at the first turn decision.
  act(200, 'fold', 480, 'call', 'check', 'check');
  const report = generateHandReview({ record: table.handHistory[0], heroId: botId })!;
  const decision = report.streets.find(s => s.street === 'turn')!.heroDecisions[0];
  const ev = decision.evidence;
  assert.equal(ev.activeOpponents, 2);
  assert.equal(ev.heroLine?.opener, 'UTG');
  assert.equal(ev.heroLine?.depthBB, 100);
  assert.deepEqual(ev.opponentLines?.map(l => [l.position, l.vsHeroDepthBB]).sort(),
    [['BTN', 100], ['UTG', 70]]);
  assert.deepEqual(local.strategy.heroLine, ev.heroLine);
  assert.deepEqual(local.strategy.opponentLines, ev.opponentLines);
  assert.equal(ev.showdownEquity, local.strategy.equity);
  assert.deepEqual(ev.postflopMix, local.strategy.mix);
  const req = buildSpotAnalysisRequestPayload(report, decision);
  const parsed = validateSpotRequest(req);
  assert.ok(parsed.ok);
  assert.equal(parsed.req.opponentLines!.find(l => l.position === 'UTG')!.vsHeroDepthBB, 70);
  const binary = t.mock.method(fs, 'access', async () => { throw new Error('unexpected heads-up solver probe'); });
  const server = await solveGtoSpotServer(req, { texasSolverBin: 'heads-up-only' });
  assert.equal(binary.mock.callCount(), 0);
  assert.ok(server.ok);
  const workbench = buildGtoSpotWorkbench({ report, decision });
  assert.equal(workbench.solverMeta.iterations, 2500);
  assert.equal(server.data.solverMeta.iterations, workbench.solverMeta.iterations);
  assert.deepEqual(server.data.actionOptions.map(a => [a.id, a.gtoFreqPct]),
    workbench.actionOptions.map(a => [a.id, a.gtoFreqPct]));
  const coach = evaluateGtoSpot({ ...ev, holeCards: req.heroHoleCards, communityCards: req.communityCards,
    effectiveStack: req.effectiveStackChips, bigBlind: req.bigBlind });
  assert.ok(coach.ok);
  assert.equal(coach.equity, Number(local.strategy.equity.toFixed(4)));
});

test('review and coach infer live opponents from public lines and reject contradictory counts', () => {
  const { table, act } = makeThreeWayTurn();
  act('check', 'check', 'check', 'check', 'check');
  const report = generateHandReview({ record: table.handHistory[0], heroId: 'seat-4' })!;
  const decision = report.streets.find(s => s.street === 'turn')!.heroDecisions[0];
  const req = buildSpotAnalysisRequestPayload(report, decision);
  const parsed = validateSpotRequest({ ...req, activeOpponents: undefined });
  assert.ok(parsed.ok);
  assert.equal(parsed.req.activeOpponents, 2);
  assert.equal(validateSpotRequest({ ...req, activeOpponents: 1 }).ok, false);
  const coach = { holeCards: req.heroHoleCards, communityCards: req.communityCards, opponentLines: req.opponentLines };
  assert.deepEqual(evaluateGtoSpot(coach), evaluateGtoSpot({ ...coach, opponents: 2 }));
  assert.equal(evaluateGtoSpot({ ...coach, opponents: 1 }).ok, false);
  assert.equal(evaluateGtoSpot({ ...coach, activeOpponents: 2, opponents: 1 }).ok, false);
});

test('calling all-in below the nominal blind does not make a short stack the opener', () => {
  const table = createTableState('short-bb', 10, 20, 2000);
  [2000, 2000, 5, 15].forEach((chips, i) =>
    addPlayerToTable(table, { id: 'p' + i, name: '苏砚', isBot: true, chips }));
  assert.ok(startNewHand(table, () => .4, 1000).ok);
  assert.ok(applyPlayerAction(table, 'p3', { type: 'call' }).ok);
  assert.ok(applyPlayerAction(table, 'p0', { type: 'raise', amount: 60 }).ok);
  assert.ok(applyPlayerAction(table, 'p1', { type: 'fold' }).ok);
  const record = table.handHistory[0];
  const opener = generateHandReview({ record, heroId: 'p0' })!.streets[0].heroDecisions[0].evidence;
  assert.equal(opener.facingRaises, 0);
  assert.equal(opener.heroLine?.opener, undefined);
  const smallBlind = generateHandReview({ record, heroId: 'p1' })!.streets[0].heroDecisions[0].evidence;
  assert.equal(smallBlind.heroLine?.opener, 'BTN');
});

test('public check responses follow the actor and street, including when three players become two', () => {
  const { table, act } = makeThreeWayTurn();
  const heroId = table.currentTurnPlayerId!;
  act(200, 'fold', 480, 'call', 'check', 'check');
  const report = generateHandReview({ record: table.handHistory[0], heroId })!;
  const [before, facingRaise] = report.streets.find(s => s.street === 'turn')!.heroDecisions;
  const opener = before.evidence.opponentLines!.find(l => l.position === 'UTG')!;
  assert.deepEqual(opener.afterCheck, { flop: 'call' });
  assert.equal(before.evidence.opponentLines!.find(l => l.position === 'BTN')!.afterCheck, undefined);
  assert.equal(facingRaise.evidence.activeOpponents, 1);
  assert.equal(facingRaise.evidence.heroLine?.depthBB, 70);
  assert.deepEqual(facingRaise.evidence.opponentLines![0].afterCheck, { flop: 'call', turn: 'raise' });
  const req = buildSpotAnalysisRequestPayload(report, facingRaise);
  const parsed = validateSpotRequest({ ...req, opponentLines: [{ ...req.opponentLines![0],
    afterCheck: { flop: 'call', turn: 'raise', river: 'call', other: 'invalid' } }] });
  assert.ok(parsed.ok);
  assert.deepEqual(parsed.req.opponentLines![0].afterCheck, { flop: 'call', turn: 'raise' });
});

test('the preflop coach carries the original opener and depth without retuning the blueprint', () => {
  const { table, act } = makeThreeWayTurn();
  act('check', 'check', 'check', 'check', 'check');
  const report = generateHandReview({ record: table.handHistory[0], heroId: 'seat-0' })!;
  const decision = report.streets.find(s => s.street === 'preflop')!.heroDecisions[0];
  const req = buildSpotAnalysisRequestPayload(report, decision);
  const input = { holeCards: req.heroHoleCards, bigBlind: req.bigBlind, effectiveStack: req.effectiveStackChips,
    activeOpponents: req.activeOpponents, facingRaises: req.facingRaises, toCall: req.toCallChips, pot: req.potBeforeChips };
  const coach = evaluateGtoSpot({ ...input, heroLine: req.heroLine });
  const original = evaluateGtoSpot(input);
  assert.ok(coach.ok && original.ok);
  assert.equal(coach.openerPosition, 'UTG');
  assert.equal(coach.effectiveStackBB, 100);
  assert.deepEqual(coach.preflopMix, original.preflopMix);
});

test('a short all-in call and a check-raise followed by a call keep different public histories', () => {
  const short = makeThreeWayTurn(470);
  short.act(200, 'call', 'call', 'check', 'check');
  const deep = makeThreeWayTurn();
  deep.act(180, 'fold', 440, 760, 'call', 'check', 'check');
  for (const { table } of [short, deep]) {
    const record = table.handHistory[0];
    const report = generateHandReview({ record, heroId: 'seat-4' })!;
    const ev = report.streets.find(s => s.street === 'river')!.heroDecisions[0].evidence;
    const utg = ev.opponentLines!.find(l => l.position === 'UTG')!;
    assert.equal(utg.turn, 'call');
    assert.equal(ev.heroLine?.afterCheck, undefined);
    if (table === short.table) {
      assert.ok(record.actions.some(a => a.street === 'turn' && a.actionType === 'allin' && a.amountAdded === 100));
      assert.equal(utg.afterCheck?.turn, 'call');
    } else {
      assert.equal(utg.afterCheck?.turn, 'raise');
    }
  }
});

test('5 to 7 card evaluator matches independent best-of-five scoring', () => {
  let n = 871;
  const rng = () => ((n = (Math.imul(n,1664525)+1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 1600; i++) {
    const cards = createDeck(rng).slice(0,5+i%3);
    const rank = evaluateCardsFast(cards.map(encodeCardInt), cards.length);
    let score = rank >>> 20;
    for (let shift = 16; shift >= 0; shift -= 4) score = 15 * score + ((rank >>> shift) & 15);
    assert.equal(score, evaluateBestHand(cards).score);
  }
});

test('worker redacts private state and returns identical turn solution, with no late jobs after cancellation', async () => {
  const table = makeTurn();
  const job = localTask(table, 'right', .42);
  assert.equal(job.state.deck.length, 0);
  assert.equal(job.state.players[0].holeCards.length, 0);
  assert.equal(table.players[0].holeCards.length, 2);
  assert.deepEqual(await runWorker(job, performance.now()+4300), runLocal(job));
  assert.equal(await runWorker(job, 0), undefined);
  const abort = new AbortController();
  const wait = runWorker(job,performance.now()+3000,abort.signal);
  abort.abort();
  assert.equal(await wait, undefined);
  assert.deepEqual(await runWorker(job,performance.now()+4300), runLocal(job));
});

test('turn actual amount, sampled continuation and EV match both sides of the review API', async () => {
  const t = makeTurn();
  const local = runLocal(localTask(t,'right',.3)).strategy!;
  assert.ok(local.cfr?.runouts);
  for (let i=0;i<4;i++) assert.ok(applyPlayerAction(t,t.currentTurnPlayerId!,{type:'check'}).ok);
  const report = generateHandReview({record:t.handHistory[0], heroId:'right'})!;
  const decision = report.streets.find(s=>s.street==='turn')!.heroDecisions[0];
  const req = buildSpotAnalysisRequestPayload(report,decision);
  const server = await solveGtoSpotServer(req);
  assert.ok(server.ok);
  assert.equal(server.data.solverMeta.runouts,48);
  assert.equal(server.data.evBasis,'cfr');
  assert.deepEqual(decision.evidence.cfr,local.cfr);
  assert.equal(server.data.heroActionEvBB,buildGtoSpotWorkbench({report,decision}).heroActionEvBB);
  const outside = await solveGtoSpotServer({...req,heroActualAction:'raise',heroBetChips:83});
  assert.ok(outside.ok);
  assert.equal(outside.data.evLossBB,null);
  assert.equal(outside.data.actionOptions.find(a=>a.isHeroAction)?.id,'off-tree');
});

test('provider selection keeps keys private and rejects non-local plain HTTP and unknown providers', async t => {
  let endpoints: string[] = [];
  t.mock.method(globalThis,'fetch',async (url: string, init: RequestInit) => {
    endpoints.push(url);
    assert.equal(init.redirect,'error');
    assert.ok(!init.body!.toString().includes('fake-provider-token'));
    return Response.json({choices:[{message:{content: '{"action":"check"}'}}]});
  });
  for (const provider of ['deepseek','gemini','claude','openai','ollama','lmstudio','qwen','custom']) {
    const local = provider === 'ollama' || provider === 'lmstudio';
    const config = modelConfig({}, {BOT_AI_PROVIDER:provider,BOT_AI_MODEL:'unit',
      BOT_AI_BASE_URL:['qwen','custom'].includes(provider)?'https://test.invalid/v1':undefined,
      BOT_AI_API_KEY:local?undefined:'fake-provider-token',DEEPSEEK_API_KEY:'legacy-key'});
    assert.ok(config);
    if (local) assert.equal(config.key,'');
    const res = await requestBotJson(config,'test',{},1000);
    assert.ok(res.ok && res.value.action==='check');
  }
  assert.equal(endpoints.length,8);
  assert.ok(endpoints.every(u=>u.endsWith('/chat/completions')));
  assert.equal(modelConfig({}, {BOT_AI_PROVIDER:'missing'}),undefined);
  assert.equal(modelConfig({}, {BOT_AI_PROVIDER:'custom',BOT_AI_MODEL:'x',BOT_AI_API_KEY:'x',BOT_AI_BASE_URL:'http://test.invalid'}),undefined);
  assert.equal(modelConfig({}, {DEEPSEEK_API_KEY:'legacy',BOT_AI_BASE_URL:'https://test.invalid'}),undefined);
});

test('profile is scoped to the session, deduplicated, shrunk for low evidence and invalidated', async t => {
  const config = modelConfig({deepseekApiKey:'unit'}, {})!;
  const profiler = new SessionOpponentProfiler();
  const state = makeTurn();
  const calls = t.mock.method(globalThis,'fetch',async (_url:string, init:RequestInit) => {
    assert.ok(!String(init.body).includes('private-name'));
    assert.ok(!String(init.body).includes('secret-room'));
    return Response.json({choices:[{message:{content:'{"rangeAdjustments":{"strong":1.5,"air":0.5}}'}}]});
  });
  await refreshRead(profiler,'left',config);
  assert.equal(calls.mock.callCount(),0);
  for(let i=1;i<=12;i++){state.handNumber=i;profiler.observeHandEnd(state);}
  await Promise.all([refreshRead(profiler,'left',config),refreshRead(profiler,'left',config)]);
  assert.equal(calls.mock.callCount(),1);
  const range = cachedRead(profiler,'left',12);
  assert.equal(range?.strong,1.5);
  assert.equal(cachedRead(new SessionOpponentProfiler(),'left',12),undefined);
  assert.equal(combineReads('gto',undefined,range,range),undefined);
  assert.equal(combineReads('balanced',profiler.getOpponentRead('left'),range),undefined);
  assert.ok(combineReads('balanced',undefined,range,range)!.strong! <= 1.16);
  assert.equal(checkedTilt({strong:20}),undefined);
  assert.equal(checkedTilt({air:'bad'}),undefined);
  forgetRead(profiler,'left');
  assert.equal(cachedRead(profiler,'left',12),undefined);
});

test('AI can adjust conditional EV but cannot set it or replace a timeout action', async t => {
  const state = makeTurn();
  const input = {state, botId:'right', enableLlm:true, deepseekApiKey:'unit', rng:()=>.26, mode:'balanced' as const};
  const base = runLocal(localTask(state,'right',.26));
  let hang=false;
  const mocked = t.mock.method(globalThis, 'fetch', async (_url:string, init:RequestInit) => {
    const body = String(init.body);
    assert.ok(!body.includes('private-name') && !body.includes('secret-room'));
    assert.ok(body.includes('publicLine'));
    if (hang) return new Promise<Response>(()=>{});
    const a = {action:base.action.type,betPotFrac:.75,rangeAdjustments:{strong:1.5,air:.5},evChips:1e20};
    return Response.json({choices:[{message:{content:JSON.stringify(a)}}]});
  });
  const result = await chooseBotActionWithAiEnhancement(input);
  assert.equal(result.rangeUpdated,true);
  assert.ok(Math.abs(result.adjustedMaxEvBB!) <= 120);
  assert.ok(legalAction(state,'right',result.action));
  await chooseBotActionWithAiEnhancement({...input,mode:'gto'});
  assert.equal(mocked.mock.callCount(),1);
  hang=true;
  const start=performance.now();
  const timed=await chooseBotActionWithAiEnhancement({...input,timeoutMs:60});
  assert.equal(timed.adviceStatus,'timeout');
  assert.deepEqual(timed.action,base.action);
  assert.ok(performance.now()-start < 5000);
});

test('mixed turn allows a better AI size and guards the reverse change on the same board', async t => {
  // Synthetic deal 25 from compare-advisor. Qd2s on Jh Th Ad 4h.
  const state = createTableState('synthetic', 10, 20, 2000);
  for (const id of ['sb', 'bb']) addPlayerToTable(state, { id, name: id, chips: 2000, isBot: true });
  let seed = 821209589;
  const deal = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  assert.ok(startNewHand(state, deal, 1000).ok);
  const act = (type: 'raise' | 'call' | 'check', amount?: number) =>
    assert.ok(applyPlayerAction(state, state.currentTurnPlayerId!, { type, amount }).ok);
  act('raise', 80);
  act('call');
  act('check');
  act('raise', 80);
  act('call');
  act('check');

  let betPotFrac = .75;
  t.mock.method(globalThis, 'fetch', async () => {
    const content = JSON.stringify({ action: 'raise', betPotFrac, rangeAdjustments: { air: 1.2, strong: .9 } });
    return Response.json({ choices: [{ message: { content } }] });
  });
  const input = { state, botId: 'sb', enableLlm: true, deepseekApiKey: 'unit', mode: 'balanced' as const };
  const local = (roll: number) => runLocal(localTask(state, 'sb', roll)).action;
  assert.deepEqual(local(.3), { type: 'raise', amount: 106 });
  const better = await chooseBotActionWithAiEnhancement({ ...input, rng: () => .3 });
  assert.equal(better.adviceStatus, 'accepted');
  assert.ok(better.rangeUpdated && better.localEvDeltaBB! > 0);
  assert.deepEqual(better.action, { type: 'raise', amount: 240 });

  betPotFrac = 1.25;
  assert.deepEqual(local(.6), better.action);
  const worse = await chooseBotActionWithAiEnhancement({ ...input, rng: () => .6 });
  assert.equal(worse.adviceStatus, 'guarded');
  assert.deepEqual(worse.action, better.action);
});

test('flop AI sees the priced legal tree, worker and replay agree, late advice cannot change the move', async t => {
  const table = makeFlop();
  const job = localTask(table, 'left', .5);
  const baseline = runLocal(job);
  const solved = baseline.strategy!.cfr!;
  assert.equal(solved.runouts, 49);
  assert.deepEqual(await runWorker(job, performance.now()+4300), baseline);
  const payloads: {
    tree: { horizon: string; runouts: number };
    options: { frequency: number; evBB: number }[];
  }[] = [];
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    const payload = JSON.parse(JSON.parse(String(init.body)).messages[1].content);
    payloads.push(payload);
    const content = JSON.stringify({ action:'raise', betPotFrac:.67, rangeAdjustments:{ air:.85, pair:1.15 } });
    return Response.json({choices:[{message:{content}}]});
  });
  const input = { state:table, botId:'left', enableLlm:true, worker:true, deepseekApiKey:'unit', rng:()=>.5,
    mode:'balanced' as const };
  const result = await chooseBotActionWithAiEnhancement(input);
  assert.ok(result.rangeUpdated && legalAction(table,'left',result.action));
  const [payload] = payloads;
  assert.equal(payload.tree.horizon,'sampled showdown');
  assert.equal(payload.tree.runouts,49);
  assert.equal(payload.options.length, solved.actions.length);
  for (const [i,a] of solved.actions.entries()) {
    assert.equal(payload.options[i].frequency,a.frequency);
    assert.ok(Math.abs(payload.options[i].evBB-a.evChips/table.bigBlind)<.006);
  }
  assert.ok(!JSON.stringify(payload).includes('private-name'));
  const timed = await chooseBotActionWithAiEnhancement({...input, timeoutMs:0});
  assert.equal(timed.adviceStatus,'timeout');
  assert.deepEqual(timed.action,baseline.action);
  assert.equal(payloads.length,1);
  for (let i=0; i<5; i++) assert.ok(applyPlayerAction(table,table.currentTurnPlayerId!,{type:'check'}).ok);
  const report = generateHandReview({record:table.handHistory[0],heroId:'left'})!;
  const decision = report.streets.find(s=>s.street==='flop')!.heroDecisions[0];
  assert.deepEqual(decision.evidence.cfr,solved);
  const req = buildSpotAnalysisRequestPayload(report,decision);
  const server = await solveGtoSpotServer(req);
  assert.ok(server.ok);
  assert.equal(server.data.solverMeta.engineLabel,'翻牌局部 CFR+');
  assert.equal(server.data.solverMeta.runouts,49);
  assert.equal(server.data.heroActionEvBB,buildGtoSpotWorkbench({report,decision}).heroActionEvBB);
});
