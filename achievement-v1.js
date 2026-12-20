'use strict';
(() => {
  const ID = /^[a-z0-9-]{1,64}$/;
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  const counts = ['problems','selfCorrect','hintCorrect','retryCorrect','incorrect','wrongAttempts',
    'hintsUsed','answersViewed','skipped','unfinished','bestCombo'];
  const bounds = {
    minProblems:['problems',true], minSelfRate:['selfRate',true], minFinalRate:['rate',true],
    minCombo:['bestCombo',true], maxHints:['hintsUsed',false], maxWrongAttempts:['wrongAttempts',false],
    maxSupportViews:['supportViews',false], maxReveals:['answersViewed',false], maxSkips:['skipped',false], maxTimeMs:['elapsedMs',false]
  };

  function assert(condition, message) { if (!condition) throw new TypeError(message); }
  function count(value) { return Number.isSafeInteger(value) && value >= 0; }
  function normalizeRule(rule) {
    assert(rule && typeof rule === 'object' && !Array.isArray(rule), 'Invalid achievement rule');
    assert(count(rule.minProblems) && rule.minProblems > 0, 'A positive minimum question count is required');
    const normalized = {};
    for (const [key,value] of Object.entries(rule)) {
      if (key === 'requiredStages') {
        assert(Array.isArray(value) && value.every(stage => ID.test(stage) && typeof stage === 'string'), 'Invalid required stages');
        normalized[key] = [...new Set(value)].sort();
      } else {
        assert(Object.hasOwn(bounds,key), 'Unknown achievement condition');
        assert(key.endsWith('Rate') ? Number.isFinite(value) && value >= 0 && value <= 1 : count(value), 'Invalid achievement threshold');
        normalized[key] = value;
      }
    }
    return normalized;
  }

  function eligibleTiers(config, scores, clearedStages = []) {
    if (!config.enabled) return [];
    const tiers = [];
    for (const tier of ['GOLD','SILVER']) {
      if (!config[tier]) continue;
      const rule = normalizeRule(config[tier]);
      if (Object.entries(rule).every(([key,value]) => {
        if (key === 'requiredStages') return value.every(stage => clearedStages.includes(stage));
        const [field,min] = bounds[key];
        const actual = scores[field];
        return Number.isFinite(actual) && (min ? actual >= value : actual <= value);
      })) tiers.push(tier);
    }
    return tiers;
  }

  function selectTier(config, scores, clearedStages) {
    return eligibleTiers(config,scores,clearedStages)[0] ?? null;
  }

  function canonical(value) {
    if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
    if (value !== null && typeof value === 'object') {
      return '{' + Object.keys(value).sort().map(key => JSON.stringify(key)+':'+canonical(value[key])).join(',') + '}';
    }
    return JSON.stringify(value);
  }

  async function digest(record, crypto) {
    const bytes = new TextEncoder().encode(canonical(record));
    const raw = await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(raw),byte=>byte.toString(16).padStart(2,'0')).join('');
  }

  function freeze(value) {
    if (value && typeof value === 'object') {
      Object.values(value).forEach(freeze);
      Object.freeze(value);
    }
    return value;
  }

  function formatTime(ms) {
    const seconds = (ms % 60000 / 1000).toFixed(3).padStart(6,'0');
    return {minutes:String(Math.floor(ms / 60000)).padStart(2,'0'),seconds};
  }

  function formatJst(epoch) {
    return new Date(epoch + 9 * 3600000).toISOString().replace('T',' ').replace('Z',' JST');
  }

  function validatePresentedStages(presented, selected) {
    assert(Array.isArray(presented) && presented.length > 0 && presented.length <= 64 &&
      presented.every(id=>typeof id==='string' && selected.includes(id)) &&
      new Set(presented).size===presented.length, 'Invalid presented stages');
    return [...presented];
  }

  function payload(record) {
    assert(record?.schemaVersion === 1 && record.tier && ['GOLD','SILVER'].includes(record.tier), 'Invalid record format');
    assert(UUID.test(record.id) && UUID.test(record.sessionId), 'Invalid record identity');
    for (const key of ['appId','mode','challengeId']) {
      assert(typeof record[key] === 'string' && ID.test(record[key]), 'Invalid record scope');
    }
    for (const key of ['appVersion','ruleVersion']) {
      assert(typeof record[key] === 'string' && /^[\w. -]{1,40}$/.test(record[key]), 'Invalid version');
    }
    assert(count(record.achievedAt) && record.achievedAt <= 253402200000000 && count(record.elapsedMs), 'Invalid times');
    assert(Array.isArray(record.stages) && record.stages.length <= 64 && record.stages.every(x=>typeof x==='string' && ID.test(x)), 'Invalid stage list');
    assert(Array.isArray(record.clearedStages) && record.clearedStages.length <= 64 &&
      record.clearedStages.every(x=>typeof x==='string' && ID.test(x)), 'Invalid cleared stages');
    const scores = {};
    for (const key of counts) {
      assert(count(record.scores?.[key]), 'Invalid scores');
      scores[key] = record.scores[key];
    }
    if (record.scores.supportViews !== undefined) {
      assert(count(record.scores.supportViews), 'Invalid study support count');
      scores.supportViews = record.scores.supportViews;
    }
    const total = scores.selfCorrect + scores.hintCorrect + scores.retryCorrect;
    assert(scores.problems > 0 && total + scores.answersViewed + scores.skipped <= scores.problems &&
      Math.max(scores.incorrect,scores.hintsUsed,scores.bestCombo) <= scores.problems &&
      scores.incorrect <= scores.wrongAttempts && scores.retryCorrect <= scores.incorrect, 'Inconsistent scores');
    scores.rate = total / scores.problems;
    scores.selfRate = scores.selfCorrect / scores.problems;
    const rule = normalizeRule(record.rule);
    assert(selectTier({enabled:true,[record.tier]:rule},{...scores,elapsedMs:record.elapsedMs},record.clearedStages) === record.tier,
      'Scores do not meet the stored condition');
    const {schemaVersion,id,sessionId,appId,appVersion,mode,challengeId,ruleVersion,tier,achievedAt,elapsedMs,stages,clearedStages}=record;
    return {schemaVersion,id,sessionId,appId,appVersion,mode,challengeId,ruleVersion,tier,achievedAt,elapsedMs,
      stages:[...stages],clearedStages:[...clearedStages],rule,scores,number:id.toUpperCase(),
      ...(record.presentedStages === undefined ? {} : {presentedStages: validatePresentedStages(record.presentedStages, stages)})};
  }

  function createRecordStore({storage, key, crypto = globalThis.crypto, now = Date.now, limit = 20}) {
    const pending = new Map();
    const generation = {value:0};
    function read() {
      try {
        const rows = JSON.parse(storage.getItem(key) || '[]');
        return Array.isArray(rows) ? rows.slice(0,limit) : [];
      } catch { return []; }
    }
    async function verify(record) {
      try {
        const data = payload(record);
        if (canonical({...data,code:record.code}) !== canonical(record)) return null;
        if (record.code !== (await digest(data,crypto)).slice(0,24).toUpperCase()) return null;
        return freeze({...data,code:record.code});
      } catch { return null; }
    }
    async function list() { return (await Promise.all(read().map(verify))).filter(Boolean); }
    function capture(context, config, scores, clearedStages = []) {
      const tier = selectTier(config,scores,clearedStages);
      if (!tier) return Promise.resolve(null);
      const scope = [context.appId,context.challengeId,context.sessionId,tier].join('/');
      if (pending.has(scope)) return pending.get(scope);
      const stamp = payload({...context,schemaVersion:1,id:crypto.randomUUID(),tier,achievedAt:now(),
        elapsedMs:Math.floor(scores.elapsedMs),ruleVersion:config.version,rule:config[tier],scores,clearedStages});
      const currentGeneration = generation.value;
      const task = (async () => {
        const saved = (await list()).find(r=>r.appId===stamp.appId && r.challengeId===stamp.challengeId &&
          r.sessionId===stamp.sessionId && r.tier===tier);
        if (currentGeneration !== generation.value) return null;
        if (saved) return saved;
        const code=(await digest(stamp,crypto)).slice(0,24).toUpperCase();
        if (currentGeneration !== generation.value) return null;
        const record=freeze({...stamp,code});
        // One key per app; a session is never resumed across windows or reloads.
        storage.setItem(key,JSON.stringify([record,...read()].slice(0,limit)));
        return record;
      })();
      pending.set(scope,task);
      void task.finally(()=>{if(pending.get(scope)===task)pending.delete(scope)}).catch(()=>{});
      return task;
    }
    function clear() {
      generation.value++;
      pending.clear();
      storage.removeItem(key);
    }
    return Object.freeze({capture,verify,list,clear});
  }

  const api = Object.freeze({createRecordStore,selectTier,formatTime,formatJst,
    recordCode:async record=>(await digest(record,globalThis.crypto)).slice(0,24).toUpperCase()});
  if (typeof module === 'object' && module.exports) module.exports=api;
  else globalThis.ManatyAchievementV1=api;
})();
