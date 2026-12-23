// v47 D1_BACKEND_V47: Cloudflare Pages Functions — D1 cheers + multi-layer cache + rate limit + graceful degradation
// Anonymous letter box stays on KV LETTERS_KV. Static assets bypass Functions via _routes.json.
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'content-type',
  'content-type': 'application/json; charset=utf-8'
};
const BAD_WORDS = ['赌博', '博彩', '赌场', '下注', '棋牌', '彩票', '约炮', '裸聊', '援交', '嫖娼', '卖淫', '邪教', '法轮', '冰毒', '吸毒', '贩毒', '迷奸', '强奸', '杀人', '自杀群', '代开发票', '刷单兼职', '加微信', '加qq', '微信红包', '返利', '杀猪盘', '洗钱', '跑分', 'vpn破解', '翻墙软件'];
const COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const ROOM_RE = /^[A-Z0-9]{2,12}$/;
const CID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const LINK_RE = /https?:\/\/|www\.|\.com|\.cn|\.net|\.top|\.xyz|\.vip|\.cc|t\.cn|bit\.ly|tinyurl/i;
const INSERT_SQL = 'INSERT INTO cheers (scope, text, name, code, color, ts) VALUES (?, ?, ?, ?, ?, ?)';
const SELECT_SQL = 'SELECT text, name, code, color, ts FROM cheers WHERE scope = ? ORDER BY ts DESC LIMIT 60';
const CLEAN_SQL = 'DELETE FROM cheers WHERE id IN (SELECT id FROM cheers WHERE scope = ? AND ts < ? LIMIT 500)';
const CACHE_TTL_MS = 2500;
const EDGE_CACHE_SEC = 4;

// Per-isolate in-memory caches (free, zero DB/CPU overhead per hit)
const G_MEM = new Map();
const G_GOOD = new Map();
const G_INFLIGHT = new Map();
const G_RL = new Map();

function jsonResp(obj, status, extra) {
  const h = Object.assign({}, CORS, extra || {});
  return new Response(JSON.stringify(obj), { status: status || 200, headers: h });
}

function rlCheck(key, limit, windowMs, now) {
  if (G_RL.size > 60000) G_RL.clear();
  let b = G_RL.get(key);
  if (!b || now - b.t0 >= windowMs) { b = { t0: now, n: 0 }; G_RL.set(key, b); }
  b.n++;
  return b.n <= limit;
}

function withTimeout(promise, ms, tag) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(tag || 'timeout')), ms); })
  ]).finally(() => clearTimeout(timer));
}

function getScope(u) {
  const room = String(u.searchParams.get('room') || '').toUpperCase().trim();
  if (!room) return { scope: 'PUB', room: '' };
  if (!ROOM_RE.test(room)) return { scope: null, room: '' };
  return { scope: 'R:' + room, room: room };
}

function cacheReqKey(scope) {
  return new Request('https://kuanian-map2027.pages.dev/__v47_cheer_cache?scope=' + encodeURIComponent(scope));
}

async function fetchFromD1(env, scope) {
  const res = await withTimeout(
    env.DB_CHEERS.prepare(SELECT_SQL).bind(scope).all(),
    4000, 'd1_read_timeout'
  );
  const rows = (res && res.results) || [];
  rows.reverse();
  const items = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    items.push({ text: r.text, name: r.name, code: r.code, color: r.color, ts: r.ts });
  }
  return JSON.stringify({ items: items, serverNow: Date.now() });
}

async function readScope(req, env, ctx, scope) {
  const now = Date.now();
  const mem = G_MEM.get(scope);
  if (mem && mem.exp > now) return { body: mem.body, src: 'L1' };

  let ck = null, cache = null;
  try {
    cache = caches.default;
    ck = cacheReqKey(scope);
    const hit = await cache.match(ck);
    if (hit) {
      const body = await hit.text();
      G_MEM.set(scope, { body: body, exp: now + CACHE_TTL_MS });
      G_GOOD.set(scope, body);
      return { body: body, src: 'L2' };
    }
  } catch (e) { /* Cache API unavailable on this host — fall through to D1 */ }

  let p = G_INFLIGHT.get(scope);
  if (!p) {
    p = (async () => {
      const body = await fetchFromD1(env, scope);
      const t = Date.now();
      G_MEM.set(scope, { body: body, exp: t + CACHE_TTL_MS });
      if (G_GOOD.size > 300) G_GOOD.delete(G_GOOD.keys().next().value);
      G_GOOD.set(scope, body);
      if (cache && ck) {
        try {
          await cache.put(ck, new Response(body, {
            headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=' + EDGE_CACHE_SEC }
          }));
        } catch (e) {}
      }
      return body;
    })().finally(() => { G_INFLIGHT.delete(scope); });
    G_INFLIGHT.set(scope, p);
  }
  try {
    const body = await p;
    return { body: body, src: 'D1' };
  } catch (e) {
    if (G_GOOD.has(scope)) return { body: G_GOOD.get(scope), src: 'STALE' };
    return { body: JSON.stringify({ items: [], serverNow: Date.now(), degraded: true }), src: 'DEGRADED' };
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const now = Date.now();

    if (url.pathname === '/api/time') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
      return new Response(JSON.stringify({ now: now }), {
        headers: Object.assign({}, CORS, { 'cache-control': 'public, max-age=5, s-maxage=5' })
      });
    }

    if (url.pathname === '/api/ws') {
      if (request.headers.get('Upgrade') !== 'websocket') return new Response('expected websocket', { status: 426, headers: CORS });
      try {
        const hubUrl = 'https://kuanian-cheer-hub.jujubaoj646.workers.dev/ws' + url.search;
        return await fetch(new Request(hubUrl, request));
      } catch (e) {
        return jsonResp({ ok: false, error: 'ws_upstream' }, 502);
      }
    }

    if (url.pathname === '/api/cheer' || url.pathname === '/api/cheer.js') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
      if (!env.DB_CHEERS) return jsonResp({ items: [], serverNow: now, degraded: true }, 200, { 'cache-control': 'no-store', 'x-cheer-src': 'NO_DB' });

      if (request.method === 'GET') {
        const gs = getScope(url);
        if (!gs.scope) return jsonResp({ ok: false, error: 'bad_room' }, 400);
        const r = await readScope(request, env, ctx, gs.scope);
        const isJs = url.pathname.endsWith('.js');
        return new Response(r.body, {
          status: 200,
          headers: Object.assign({}, CORS, {
            'content-type': isJs ? 'application/javascript; charset=utf-8' : 'application/json; charset=utf-8',
            'cache-control': r.src === 'DEGRADED' ? 'no-store' : ('public, max-age=4, s-maxage=4'),
            'x-cheer-src': r.src
          })
        });
      }

      if (request.method === 'POST') {
        let body;
        try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, error: 'bad_json' }, 400); }
        const text = String((body && body.text) || '').replace(/\s+/g, ' ').trim().slice(0, 36);
        if (!text) return jsonResp({ ok: false, error: 'empty' }, 400);
        if (LINK_RE.test(text)) return jsonResp({ ok: false, error: 'link' }, 400);
        const lower = text.toLowerCase();
        for (let i = 0; i < BAD_WORDS.length; i++) if (lower.indexOf(BAD_WORDS[i]) !== -1) return jsonResp({ ok: false, error: 'word' }, 400);
        const roomRaw = String((body && body.room) || '').toUpperCase().trim();
        if (roomRaw && !ROOM_RE.test(roomRaw)) return jsonResp({ ok: false, error: 'bad_room' }, 400);
        const scope = roomRaw ? 'R:' + roomRaw : 'PUB';
        const name = String((body && body.name) || '同路人').replace(/\s+/g, ' ').trim().slice(0, 12) || '同路人';
        let code = String((body && body.code) || '100000').replace(/\D/g, '').slice(0, 6);
        if (!code) code = '100000';
        const color = COLOR_RE.test(body && body.color) ? body.color : '#ffd166';
        const cid = CID_RE.test((body && body.cid) || '') ? body.cid : '';

        const stressOff = env.STRESS_TEST === '1';
        if (!stressOff) {
          const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'unknown';
          if (!rlCheck('ip:' + ip, 60, 10000, now)) return jsonResp({ ok: false, error: 'rate_limited' }, 200, { 'cache-control': 'no-store' });
          if (cid && !rlCheck('cid:' + cid, 6, 10000, now)) return jsonResp({ ok: false, error: 'rate_limited' }, 200, { 'cache-control': 'no-store' });
        }

        let wrote = false, lastWriteErr = '';
        for (let attempt = 0; attempt < 3 && !wrote; attempt++) {
          if (attempt > 0) {
            await new Promise(r => setTimeout(r, 120 + Math.floor(Math.random() * 220) * attempt));
          }
          try {
            await withTimeout(
              env.DB_CHEERS.prepare(INSERT_SQL).bind(scope, text, name, code, color, now).run(),
              15000, 'd1_write_timeout'
            );
            wrote = true;
          } catch (e) {
            lastWriteErr = String((e && e.message) || e).toLowerCase();
            // Only retry explicit admission rejections (query never executed). Never retry timeouts to avoid duplicates.
            const admissionReject = lastWriteErr.indexOf('overloaded') !== -1 || lastWriteErr.indexOf('too many') !== -1 || lastWriteErr.indexOf('busy') !== -1;
            if (!admissionReject) break;
          }
        }
        if (!wrote) {
          return jsonResp({ ok: false, error: 'd1_busy' }, 200, { 'cache-control': 'no-store' });
        }

        G_MEM.delete(scope);
        // Real-time push fan-out via Durable Object hub (non-blocking for response; polling fallback remains intact)
        try {
          const notifyP = fetch('https://kuanian-cheer-hub.jujubaoj646.workers.dev/notify', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-hub-secret': 'k9f3c7a1e5b2d84690f4a6c8e1b3d5729f' },
            body: JSON.stringify({ scope: scope, item: { text: text, name: name, code: code, color: color, ts: now } })
          }).then(r => r.text()).catch(() => {});
          if (ctx && ctx.waitUntil) ctx.waitUntil(notifyP);
        } catch (e) {}
        try {
          const cache = caches.default;
          if (ctx && ctx.waitUntil) ctx.waitUntil(cache.delete(cacheReqKey(scope)).catch(() => {}));
        } catch (e) {}
        if (Math.random() < 0.01) {
          const cleanup = env.DB_CHEERS.prepare(CLEAN_SQL).bind(scope, now - 7 * 86400000).run().catch(() => {});
          if (ctx && ctx.waitUntil) ctx.waitUntil(cleanup);
        }
        return jsonResp({ ok: true, ts: now, room: roomRaw || undefined }, 200, { 'cache-control': 'no-store' });
      }
      return jsonResp({ ok: false, error: 'method' }, 405);
    }

  if (url.pathname === '/api/letter') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
      const kv = env && env.LETTERS_KV;
      if (!kv) return jsonResp({ ok: false, error: 'kv_unavailable' }, 503);
      const BOX_RE = /^[A-Za-z0-9_-]{4,24}$/;
      if (request.method === 'POST') {
        let body;
        try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, error: 'bad_json' }, 400); }
        const box = String(body && body.box || '');
        if (!BOX_RE.test(box)) return jsonResp({ ok: false, error: 'bad_box' }, 400);
        const text = String(body && body.text || '').replace(/\\s+/g, ' ').trim().slice(0, 140);
        if (!text) return jsonResp({ ok: false, error: 'empty' }, 400);
        const alias = String(body && body.alias || '').replace(/\\s+/g, ' ').trim().slice(0, 12) || '匿名朋友';
        const when = (body && body.when === 'spring') ? 'spring' : 'newyear';
        const unlockAt = when === 'spring' ? Date.parse('2027-02-06T00:00:00+08:00') : Date.parse('2027-01-01T00:00:00+08:00');
        const metaKey = 'box:' + box;
        const metaRaw = await kv.get(metaKey);
        let meta = null;
        try { meta = metaRaw ? JSON.parse(metaRaw) : null; } catch (e) {}
        if (!meta) {
          meta = { unlockAt, when, createdAt: Date.now() };
          await kv.put(metaKey, JSON.stringify(meta));
        }
        const list = await kv.list({ prefix: 'msg:' + box + ':', limit: 200 });
        if (list.keys.length >= 200) return jsonResp({ ok: false, error: 'full' }, 429);
        const key = 'msg:' + box + ':' + String(Date.now()).padStart(14, '0') + '-' + Math.random().toString(36).slice(2, 7);
        await kv.put(key, JSON.stringify({ text, alias, ts: Date.now() }));
        return jsonResp({ ok: true, count: list.keys.length + 1, unlockAt: meta.unlockAt, when: meta.when });
      }
      if (request.method === 'GET') {
        const box = String(url.searchParams.get('box') || '');
        if (!BOX_RE.test(box)) return jsonResp({ ok: false, error: 'bad_box' }, 400);
        const metaRaw = await kv.get('box:' + box);
        const list = await kv.list({ prefix: 'msg:' + box + ':', limit: 200 });
        if (!metaRaw) return jsonResp({ exists: false, count: list.keys.length });
        let meta;
        try { meta = JSON.parse(metaRaw); } catch (e) { meta = { unlockAt: Date.parse('2027-01-01T00:00:00+08:00'), when: 'newyear' }; }
        const now = Date.now();
        if (now < meta.unlockAt) {
          return jsonResp({ exists: true, unlocked: false, count: list.keys.length, unlockAt: meta.unlockAt, when: meta.when });
        }
        const msgs = [];
        for (const k of list.keys) {
          const raw = await kv.get(k.name);
          if (raw) { try { msgs.push(JSON.parse(raw)); } catch (e) {} }
        }
        msgs.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
        return jsonResp({ exists: true, unlocked: true, count: msgs.length, unlockAt: meta.unlockAt, when: meta.when, messages: msgs.slice(0, 200) });
      }
      return jsonResp({ ok: false, error: 'method' }, 405);
    }

  return env.ASSETS.fetch(request);
  }
};
