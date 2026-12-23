// Cloudflare Pages _worker.js (Advanced Mode)
// /api/time 校时；/api/letter 匿名跨年信箱（KV: LETTERS_KV）；其余请求原样交给静态资产。
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'content-type'
};
function jsonResp(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store, max-age=0' }, CORS)
  });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/time') {
      return new Response(JSON.stringify({ now: Date.now() }), {
        headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store, max-age=0' }, CORS)
      });
    }
    if (url.pathname === '/api/cheer') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
      const kv = env && env.LETTERS_KV;
      if (!kv) return jsonResp({ ok: false, error: 'kv_unavailable' }, 503);
      if (request.method === 'POST') {
        let body;
        try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, error: 'bad_json' }, 400); }
        const text = String(body && body.text || '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, 36);
        if (!text) return jsonResp({ ok: false, error: 'empty' }, 400);
        const name = String(body && body.name || '').replace(/\s+/g, ' ').trim().slice(0, 12) || '同路人';
        const code = String(body && body.code || '100000').replace(/[^0-9]/g, '').slice(0, 6) || '100000';
        const roomRaw = String(body && body.room || '').trim().toUpperCase();
        const room = /^[A-Z0-9]{2,12}$/.test(roomRaw) ? roomRaw : '';
        const colorRaw = String(body && body.color || '');
        const color = /^#[0-9a-fA-F]{6}$/.test(colorRaw) ? colorRaw : '#ffd166';
        // 基础反垃圾/内容审核：拦截外链、赌博诈骗、黄毒与违法引流
        const lower = text.toLowerCase();
        if (lower.indexOf('http://') >= 0 || lower.indexOf('https://') >= 0 || lower.indexOf('www.') >= 0 || lower.indexOf('.com') >= 0 || lower.indexOf('.cn') >= 0) {
          return jsonResp({ ok: false, error: 'link_not_allowed' }, 400);
        }
        const BAD_WORDS = ['赌博','博彩','六合彩','时时彩','赌场','老虎机','代开发票','刷单兼职','冰毒','海洛因','摇头丸','枪支买卖','假币','迷奸','裸聊','色情服务'];
        for (let wi = 0; wi < BAD_WORDS.length; wi++) {
          if (text.indexOf(BAD_WORDS[wi]) >= 0) return jsonResp({ ok: false, error: 'content_blocked' }, 400);
        }
        // 按 IP 的 10 秒窗口限流（最多 5 条）
        const ip = request.headers.get('cf-connecting-ip') || 'anon';
        const rlKey = 'rl:cheer:' + ip + ':' + Math.floor(Date.now() / 10000);
        try {
          const cnt = Number(await kv.get(rlKey) || '0') || 0;
          if (cnt >= 5) return jsonResp({ ok: false, error: 'rate_limited' }, 429);
          await kv.put(rlKey, String(cnt + 1), { expirationTtl: 60 });
        } catch (e) {}
        const ts = Date.now();
        const prefix = room ? ('cheer:room:' + room + ':') : 'cheer:pub:';
        const key = prefix + String(ts).padStart(14, '0') + '-' + Math.random().toString(36).slice(2, 8);
        await kv.put(key, JSON.stringify({ text, name, code, color, ts }), { expirationTtl: 86400 * 7 });
        return jsonResp({ ok: true, ts, room });
      }
      if (request.method === 'GET') {
        const since = Number(url.searchParams.get('since') || 0) || 0;
        const roomRaw = String(url.searchParams.get('room') || '').trim().toUpperCase();
        const room = /^[A-Z0-9]{2,12}$/.test(roomRaw) ? roomRaw : '';
        const prefix = room ? ('cheer:room:' + room + ':') : 'cheer:pub:';
        const items = [];
        // 倒序取最新 key，解决超过 120 条后新祝福被冻结的问题
        const list = await kv.list({ prefix: prefix, limit: 120, reverse: true });
        for (const k of list.keys) {
          const tail = k.name.slice(prefix.length);
          const kts = Number(tail.slice(0, 14)) || 0;
          if (since && kts < since) continue;
          const raw = await kv.get(k.name);
          if (raw) { try { items.push(JSON.parse(raw)); } catch (e) {} }
        }
        // 兼容 v45 旧的 cheer:<ts> 公共祝福（只出现在大厅，不进房间）
        if (!room) {
          try {
            const oldList = await kv.list({ prefix: 'cheer:', limit: 300 });
            for (const k of oldList.keys) {
              const tail = k.name.slice(6);
              if (!/^\d{14}-/.test(tail)) continue;
              const kts = Number(tail.slice(0, 14)) || 0;
              if (since && kts < since) continue;
              const raw = await kv.get(k.name);
              if (raw) { try { items.push(JSON.parse(raw)); } catch (e) {} }
            }
          } catch (e) {}
        }
        items.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
        return jsonResp({ items: items.slice(-100), serverNow: Date.now() });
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
        const text = String(body && body.text || '').replace(/\s+/g, ' ').trim().slice(0, 140);
        if (!text) return jsonResp({ ok: false, error: 'empty' }, 400);
        const alias = String(body && body.alias || '').replace(/\s+/g, ' ').trim().slice(0, 12) || '匿名朋友';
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
