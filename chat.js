/* 喜遇 · 春节夜话 chat.js v31 */
/* ChatGames —— 6 款双人小游戏纯状态机 + 渲染（零 emoji） */
window.ChatGames = (function () {
  'use strict';

  var WYR_QS = [
    ['如果今晚一起看烟花，你想站在哪里？', '热闹的人群里', '安静的高处'],
    ['刚有点好感的人找你聊天，你更希望 TA 说？', '「突然好想找你说话」', '发一首 TA 正在听的歌'],
    ['过年被亲戚催婚，你一般怎么接？', '微笑糊弄过去', '认真解释或反击'],
    ['心动和合适，如果只能先选一个？', '先心动再说', '先看合不合适'],
    ['深夜睡不着时，你更想？', '找人聊聊天', '一个人听歌发呆'],
    ['初次聊天，你更吃对方哪一点？', '说话很有趣', '细节里透着温柔'],
    ['约会你更喜欢？', '提前做好攻略', '走到哪算哪'],
    ['聊天突然冷场三十秒，你会觉得？', '有点暧昧的安静', '有点尴尬想找话'],
    ['你更能接受哪种相处方式？', '有事随时分享', '攒着见面慢慢说'],
    ['你站甜豆腐脑还是咸豆腐脑？', '甜豆腐脑', '咸豆腐脑'],
    ['火锅你站哪一派？', '辣锅过瘾', '清汤鲜甜'],
    ['哪种细节最让你加分？', '记得我说过的小事', '人群里下意识照顾我']
  ];

  var TRUTH_QS = [
    '你上一次真正心动，是在什么场景下？',
    '你手机相册里最舍不得删的一张照片是什么？',
    '你最怕别人看穿你哪一点？',
    '你暧昧期最吃对方哪一招？',
    '如果今晚只能跟一个人说晚安，你想对谁说？',
    '你身上最迷人的特质是什么？（认真说）',
    '今年过年有没有一句你想说但没说出口的话？',
    '你更想要轰轰烈烈的恋爱，还是稳稳的陪伴？',
    '你暧昧期最心动的一个瞬间是什么？',
    '如果对方现在就在你身边，你最想一起做什么？'
  ];

  var DARE_QS = [
    '用一句话夸我，但不能出现「美」「帅」「好」三个字。',
    '给我起一个只有今晚能用的专属外号。',
    '用「今晚」开头，说一句让人有点心跳的话。',
    '用霸道总裁的语气跟我说一句晚安。',
    '发一句你最近单曲循环的歌词（不许查手机）。',
    '用一句话描述你现在看我的感觉，像一部电影的台词。',
    '说一件你今天遇到的最有趣的小事讲给我听。',
    '用三个叠词形容一下你现在的心情。'
  ];

  var WORD_BANK = [
    { w: '烟花', opts: ['夜空', '浪漫', '春节', '心动', '绚烂', '许愿'] },
    { w: '过年', opts: ['团圆', '红包', '饺子', '回家', '放假', '春晚'] },
    { w: '暧昧', opts: ['拉扯', '心动', '试探', '晚安', '默契', '脸红'] },
    { w: '奶茶', opts: ['全糖', '珍珠', '快乐', '上瘾', '续命', '热量'] },
    { w: '深夜', opts: ['失眠', '想你', '安静', '夜宵', '手机', '月亮'] },
    { w: '海边', opts: ['夏天', '自由', '日落', '沙滩', '海风', '蓝色'] },
    { w: '猫', opts: ['软乎乎', '高冷', '治愈', '毛茸茸', '撒娇', '小鱼'] },
    { w: '冬天', opts: ['围巾', '火锅', '初雪', '拥抱', '暖气', '热茶'] }
  ];

  var GAMES = [
    { key: 'ttt', name: '井字棋', sub: '三子连线分胜负' },
    { key: 'rps', name: '石头剪刀布', sub: '看谁的直觉最准' },
    { key: 'dice', name: '掷骰子', sub: '比大小拼手气' },
    { key: 'wyr', name: '默契二选一', sub: '测测你们多合拍' },
    { key: 'truth', name: '真心话', sub: '今晚说点真心话' },
    { key: 'word', name: '心有灵犀', sub: '猜 TA 心里的词' }
  ];

  var ICONS = {
    ttt: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>',
    rps: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M8.5 10h.01M15.5 10h.01M9 15c2-1.5 4-1.5 6 0"/></svg>',
    dice: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/></svg>',
    wyr: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/></svg>',
    truth: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5h16v11H9l-5 4V5z"/><path d="M12 8v3M12 13h.01"/></svg>',
    word: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 6h16M4 12h10M4 18h6"/></svg>'
  };

  GAMES.forEach(function (g) { g.iconSvg = ICONS[g.key]; });

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function other(s) { return s === 0 ? 1 : 0; }
  function randInt(n) { return Math.floor(Math.random() * n); }

  function init(key) {
    if (key === 'ttt') return { kind: 'ttt', board: [0,0,0,0,0,0,0,0,0], turn: 0, winner: null };
    if (key === 'rps') return { kind: 'rps', p: [null, null], score: [0, 0], last: '', round: 1 };
    if (key === 'dice') return { kind: 'dice', r: [null, null], score: [0, 0], last: '' };
    if (key === 'wyr') return { kind: 'wyr', qIdx: randInt(WYR_QS.length), q: clone(WYR_QS), opt: [null, null], done: false, score: 0 };
    if (key === 'truth') return { kind: 'truth', turn: 0, phase: 'pick', label: '真心话', text: '', round: 1 };
    if (key === 'word') return { kind: 'word', wIdx: randInt(WORD_BANK.length), bank: clone(WORD_BANK), p: [null, null], done: false, score: 0 };
    return { kind: key };
  }

  function tttWinner(b) {
    var L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (var i = 0; i < L.length; i++) {
      var a = L[i][0], c = L[i][1], d = L[i][2];
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a] - 1;
    }
    return b.indexOf(0) < 0 ? 'draw' : null;
  }

  function rpsRes(a, b) {
    if (a === b) return -1;
    if ((a === 'rock' && b === 'scissors') || (a === 'scissors' && b === 'paper') || (a === 'paper' && b === 'rock')) return 0;
    return 1;
  }

  function applyAction(prev, act, seat) {
    if (!prev || !act) return prev;
    var s = clone(prev), k = s.kind;
    seat = seat === 1 ? 1 : 0;

    if (k === 'ttt') {
      if (act.t === 'restart') return init('ttt');
      if (s.winner !== null || s.turn !== seat) return s;
      var i = Number(act.i);
      if (!(i >= 0 && i < 9) || s.board[i]) return s;
      s.board[i] = seat + 1;
      var w = tttWinner(s.board);
      if (w !== null) s.winner = w; else s.turn = other(seat);
      return s;
    }

    if (k === 'rps') {
      if (act.t === 'next') {
        if (s.p[0] === null || s.p[1] === null) return s;
        s.p = [null, null]; s.last = ''; s.round = (s.round || 1) + 1;
        return s;
      }
      if (s.p[seat] !== null) return s;
      var v = act.v;
      if (['rock', 'scissors', 'paper'].indexOf(v) < 0) return s;
      s.p[seat] = v;
      if (s.p[0] !== null && s.p[1] !== null) {
        var win = rpsRes(s.p[0], s.p[1]);
        if (win === 0) s.score[0]++; else if (win === 1) s.score[1]++;
        var names = { rock: '石头', scissors: '剪刀', paper: '布' };
        s.last = '你出「' + names[s.p[seat]] + '」对方出「' + names[s.p[1 - seat]] + '」';
      }
      return s;
    }

    if (k === 'dice') {
      if (act.t === 'roll_both' && act.next) { return act.next; }
      if (act.t === 'next') {
        if (s.r[0] === null || s.r[1] === null) return s;
        s.r = [null, null]; s.last = '';
        return s;
      }
      if (s.r[seat] !== null) return s;
      s.r[seat] = Math.max(1, Math.min(6, Number(act.v) || (1 + randInt(6))));
      if (s.r[0] !== null && s.r[1] !== null) {
        if (s.r[0] > s.r[1]) s.score[0]++; else if (s.r[1] > s.r[0]) s.score[1]++;
        s.last = '你掷 ' + s.r[seat] + ' 点，TA 掷 ' + s.r[other(seat)] + ' 点';
      }
      return s;
    }

    if (k === 'wyr') {
      if (act.t === 'next') {
        if (!s.done) return s;
        s.qIdx = ((s.qIdx || 0) + 1) % (s.q ? s.q.length : WYR_QS.length);
        s.opt = [null, null]; s.done = false;
        return s;
      }
      if (s.done || s.opt[actSeat(s, act, seat)] !== null) return s;
      if (s.opt[seat] !== null) return s;
      s.opt[seat] = act.i === 1 ? 1 : 0;
      if (s.opt[0] !== null && s.opt[1] !== null) {
        s.done = true;
        if (s.opt[0] === s.opt[1]) s.score = (s.score || 0) + 10;
      }
      return s;
    }

    if (k === 'truth') {
      if (act.t === 'draw') {
        if (s.phase !== 'pick' || s.turn !== seat) return s;
        s.label = act.kind === 'dare' ? '小冒险' : '真心话';
        s.text = act.text || '';
        s.phase = 'answer';
        return s;
      }
      if (act.t === 'done') {
        if (s.phase !== 'answer') return s;
        s.phase = 'pick'; s.turn = other(s.turn); s.round = (s.round || 1) + 1;
        return s;
      }
      return s;
    }

    if (k === 'word') {
      if (act.t === 'next') {
        if (!s.done) return s;
        s.wIdx = ((s.wIdx || 0) + 1) % (s.bank ? s.bank.length : WORD_BANK.length);
        s.p = [null, null]; s.done = false;
        return s;
      }
      if (s.done || s.p[seat]) return s;
      var w = String(act.word || '').trim().slice(0, 8);
      if (!w) return s;
      s.p[seat] = w;
      if (s.p[0] && s.p[1]) {
        s.done = true;
        if (s.p[0] === s.p[1]) s.score = (s.score || 0) + 5;
      }
      return s;
    }

    return s;
  }

  function actSeat(s, a, d) { return d; }

  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function ensureCSS() {
    if (typeof document === 'undefined' || document.getElementById('cg-css-v31')) return;
    var st = document.createElement('style');
    st.id = 'cg-css-v31';
    st.textContent = '.cg-box{background:linear-gradient(155deg,rgba(52,31,70,.97),rgba(28,18,40,.98));border:1px solid rgba(224,99,124,.32);border-radius:18px;padding:13px 14px;color:#f7eef2;box-shadow:0 14px 34px rgba(0,0,0,.4)}' +
      '.cg-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}' +
      '.cg-title{display:flex;align-items:center;gap:8px;font-weight:700;font-size:14px}.cg-title svg{color:#f2a2b4}' +
      '.cg-mini{font-size:11px;padding:4px 10px;border-radius:99px;background:rgba(255,255,255,.08);color:#eee;border:1px solid rgba(255,255,255,.12);margin-left:5px;cursor:pointer}' +
      '.cg-tip{text-align:center;font-size:12.5px;color:#f3bccb;margin:6px 0 10px;line-height:1.5}' +
      '.cg-grid{display:grid;grid-template-columns:repeat(3,54px);gap:7px;justify-content:center;margin:8px 0 6px}' +
      '.cg-cell{height:54px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);cursor:pointer;display:flex;align-items:center;justify-content:center}' +
      '.cg-cell:disabled{opacity:1;cursor:default}' +
      '.cg-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px}' +
      '.cg-btn{padding:9px 14px;border-radius:12px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#fff;font-size:12.5px;font-weight:600;cursor:pointer}' +
      '.cg-btn:disabled{opacity:.38;cursor:not-allowed}' +
      '.cg-btn.primary{background:linear-gradient(135deg,#d95372,#934e9b);border-color:transparent}' +
      '.cg-q{background:rgba(255,255,255,.06);border-left:3px solid #e0637c;border-radius:12px;padding:11px 13px;font-size:14px;line-height:1.6;color:#fff;margin:6px 0 8px}' +
      '.cg-meta{text-align:center;font-size:11px;color:#a893a3;margin-bottom:6px}' +
      '.cg-dices{display:flex;justify-content:center;gap:28px;margin:8px 0}' +
      '.cg-die{width:46px;height:46px;background:#fdf4f8;border-radius:11px;padding:8px;display:grid;grid-template-columns:repeat(3,1fr);gap:3px;margin:0 auto 4px}' +
      '.cg-pip{width:8px;height:8px;border-radius:50%;background:#c83d66;align-self:center;justify-self:center}' +
      '.cg-pip.off{background:transparent}';
    document.head.appendChild(st);
  }

  function diceFace(n) {
    var m = { 1:[5], 2:[1,9], 3:[1,5,9], 4:[1,3,7,9], 5:[1,3,5,7,9], 6:[1,3,4,6,7,9] };
    var on = n ? (m[n] || []) : [];
    var h = '<div class="cg-die">';
    for (var i = 1; i <= 9; i++) h += '<span class="cg-pip' + (on.indexOf(i) >= 0 ? '' : ' off') + '"></span>';
    return h + '</div>';
  }

  function render(container, game, handlers) {
    if (!container || !game) return;
    ensureCSS();
    handlers = handlers || {};
    var noop = function () {};
    var onA = handlers.onAction || noop;
    onCloseHandler = handlers.onClose || noop;
    onRestartHandler = handlers.onRestart || noop;
    var st = game.state, k = game.key, me = game.mySeat, peer = 1 - me;
    var peerName = game.peerNick || '对方';

    function metaName(key) {
      for (var i = 0; i < GAMES.length; i++) if (GAMES[i].key === key) return GAMES[i].name;
      return '小游戏';
    }

    var head = '<div class="cg-hd"><div class="cg-title">' + (ICONS[k] || '') + '<span>' + esc(metaName(k)) + '</span></div><div><button type="button" class="cg-mini" data-r="1">重开</button><button type="button" class="cg-mini" data-c="1">收起</button></div></div>';
    var body = '';

    if (game.status === 'inviting') {
      container.innerHTML = '<div class="cg-box">' + head + '<div class="cg-tip">已邀请 ' + esc(peerName) + '，等 TA 点同意就开始…</div></div>';
      bindCommon(container);
      return;
    }

    if (k === 'ttt') {
      var tip = st.winner !== null ? (st.winner === 'draw' ? '平局，势均力敌！' : (st.winner === me ? '你赢了这一局！' : '对方赢了这局，再来一盘？')) : (st.turn === me ? '轮到你落子' : '等对方落子…');
      body += '<div class="cg-tip">' + tip + '</div><div class="cg-grid">';
      for (var i = 0; i < 9; i++) {
        var v = st.board[i];
        var svg = v === 1 ? '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M5 5l14 14M19 5L5 19" stroke="#f08aa2" stroke-width="2.6" stroke-linecap="round"/></svg>' :
          (v === 2 ? '<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="7.5" fill="none" stroke="#e8c7a1" stroke-width="2.6"/></svg>' : '');
        body += '<button type="button" class="cg-cell" data-i="' + i + '"' + (v || st.winner !== null || st.turn !== me ? ' disabled' : '') + '>' + svg + '</button>';
      }
      body += '</div>';
    } else if (k === 'rps') {
      var tipR = st.last || (st.p[me] ? '已出招，等对方…' : '选一招');
      body += '<div class="cg-tip">比分 ' + st.score[me] + ' : ' + st.score[peer] + ' · ' + esc(tipR) + '</div><div class="cg-row">' +
        '<button type="button" class="cg-btn" data-p="rock"' + (st.p[me] !== null ? ' disabled' : '') + '>石头</button>' +
        '<button type="button" class="cg-btn" data-p="scissors"' + (st.p[me] !== null ? ' disabled' : '') + '>剪刀</button>' +
        '<button type="button" class="cg-btn" data-p="paper"' + (st.p[me] !== null ? ' disabled' : '') + '>布</button></div>';
      if (st.p[0] !== null && st.p[1] !== null) body += '<div class="cg-row"><button type="button" class="cg-btn primary" data-act="next">再来一局</button></div>';
    } else if (k === 'dice') {
      body += '<div class="cg-tip">比分 ' + st.score[me] + ' : ' + st.score[peer] + ' · ' + esc(st.last || '掷出你的点数') + '</div>' +
        '<div class="cg-dices"><div style="text-align:center;font-size:11px;color:#cbb7c4">' + diceFace(st.r[me]) + '<div>你</div></div><div style="text-align:center;font-size:11px;color:#cbb7c4">' + diceFace(st.r ? st.r[peer] : null) + '<div>对方</div></div></div>' +
        '<div class="cg-row"><button type="button" class="cg-btn primary" data-act="roll"' + (st.r[me] !== null && st.r[peer] === null ? ' disabled' : '') + '>' + (st.r[me] !== null && st.r[peer] !== null ? '再掷一轮' : '掷骰子') + '</button></div>';
    } else if (k === 'wyr') {
      var q = st.q[st.qIdx % st.q.length];
      body += '<div class="cg-meta">默契值 ' + (st.score || 0) + '</div><div class="cg-q">' + esc(q[0]) + '</div><div class="cg-row">' +
        '<button type="button" class="cg-btn" data-w="0"' + (st.opt[me] !== null ? ' disabled' : '') + '>A · ' + esc(q[1]) + '</button>' +
        '<button type="button" class="cg-btn" data-w="1"' + (st.opt[me] !== null ? ' disabled' : '') + '>B · ' + esc(q[2]) + '</button></div>';
      if (st.done) body += '<div class="cg-tip">' + (st.opt[0] === st.opt[1] ? '你们选了同一个答案，太有默契了！' : '选了不一样的答案，正好聊聊为什么') + '</div><div class="cg-row"><button type="button" class="cg-btn primary" data-act="next">下一题</button></div>';
    } else if (k === 'truth') {
      if (st.phase === 'pick') {
        body += '<div class="cg-tip">' + (st.turn === me ? '轮到你抽一张签' : '等对方抽一张签…') + '</div><div class="cg-row">' +
          '<button type="button" class="cg-btn primary" data-td="truth"' + (st.turn !== me ? ' disabled' : '') + '>真心话</button>' +
          '<button type="button" class="cg-btn" data-td="dare"' + (st.turn !== me ? ' disabled' : '') + '>小冒险</button></div>';
      } else {
        body += '<div class="cg-meta">' + esc(st.label) + '</div><div class="cg-q">' + esc(st.text) + '</div><div class="cg-row"><button type="button" class="cg-btn" data-act="done">答完了，下一位</button></div>';
      }
    } else if (k === 'word') {
      var wb = st.bank[st.wIdx % st.bank.length];
      body += '<div class="cg-meta">心有灵犀 · 默契分 ' + (st.score || 0) + '</div><div class="cg-q" style="text-align:center">看到「' + esc(wb.w) + '」想到哪个词？</div><div class="cg-row">' +
        wb.opts.map(function (w) { return '<button type="button" class="cg-btn" data-lex="' + esc(w) + '"' + (st.p[me] ? ' disabled' : '') + '>' + esc(w) + '</button>'; }).join('') + '</div>';
      if (st.done) body += '<div class="cg-tip">你选「' + esc(st.p[me]) + '」· TA 选「' + esc(st.p[peer]) + '」</div><div class="cg-row"><button type="button" class="cg-btn primary" data-act="next">下一题</button></div>';
    }

    container.innerHTML = '<div class="cg-box">' + head + body + '</div>';
    bindCommon(container);

    container.querySelectorAll('[data-i]').forEach(function (b) {
      b.onclick = function () { onA({ t: 'move', i: Number(b.getAttribute('data-i')) }); };
    });
    container.querySelectorAll('[data-p]').forEach(function (b) {
      b.onclick = function () { onA({ t: 'play', v: b.getAttribute('data-p') }); };
    });
    container.querySelectorAll('[data-w]').forEach(function (b) {
      b.onclick = function () { onA({ t: 'opt', i: Number(b.getAttribute('data-w')) }); };
    });
    container.querySelectorAll('[data-td]').forEach(function (b) {
      b.onclick = function () {
        var kind = b.getAttribute('data-td');
        var pool = kind === 'dare' ? DARE_QS : TRUTH_QS;
        onA({ t: 'draw', kind: kind, text: pool[randInt(pool.length)] });
      };
    });
    container.querySelectorAll('[data-lex]').forEach(function (b) {
      b.onclick = function () { onA({ t: 'pick', word: b.getAttribute('data-lex') }); };
    });
    container.querySelectorAll('[data-act]').forEach(function (b) {
      b.onclick = function () {
        var a = b.getAttribute('data-act');
        if (a === 'roll') {
          if (st.r[0] !== null && st.r[1] !== null) {
            var nst = applyAction(st, { t: 'next' }, me);
            onA({ t: 'roll_both', next: applyAction(nst, { t: 'roll', v: 1 + randInt(6) }, me) });
            return;
          }
          onA({ t: 'roll', v: 1 + randInt(6) });
        }
        else if (a === 'next') onA({ t: 'next' });
        else if (a === 'done') onA({ t: 'done' });
      };
    });
  }

  function bindCommon(container) {
    var btns = container.querySelectorAll('button');
    btns.forEach(function (b) {
      if (b.hasAttribute('data-c')) b.onclick = function () { onCloseHandler(); };
      if (b.hasAttribute('data-r')) b.onclick = function () { onRestartHandler(); };
    });
  }
  var onCloseHandler = function () {}, onRestartHandler = function () {};

  return { GAMES: GAMES, init: init, applyAction: applyAction, render: render, banks: function () { return { truth: TRUTH_QS, dare: DARE_QS }; } };
})();

window.ChatAIPlayer = (function () {
  'use strict';
  function randOf(a) { return a[Math.floor(Math.random() * a.length)]; }

  function bestTtt(b, seat) {
    var myV = seat + 1, opV = (seat === 0 ? 2 : 1);
    var lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    function scan(target) {
      for (var i = 0; i < lines.length; i++) {
        var vals = lines[i].map(function (idx) { return b[idx]; });
        if (vals.filter(function (v) { return v === target; }).length === 2 && vals.indexOf(0) >= 0) {
          return lines[i][vals.indexOf(0)];
        }
      }
      return -1;
    }
    var w = scan(myV); if (w >= 0) return w;
    var blk = scan(opV); if (blk >= 0) return blk;
    if (b[4] === 0) return 4;
    var free = b.map(function (v, i) { return v === 0 ? i : -1; }).filter(function (i) { return i >= 0; });
    return free.length ? free[Math.floor(Math.random() * free.length)] : 0;
  }

  function decide(state, aiSeat, uid, callAI) {
    if (!state) return null;
    var k = state.kind, myIdx = aiSeat, youIdx = 1 - aiSeat;
    if (k === 'ttt') {
      if (state.winner !== null || state.turn !== myIdx) return null;
      return { t: 'move', i: bestTtt(state.board, aiSeat) };
    }
    if (k === 'rps') {
      if (state.p[youIdx] !== null && state.p[myIdx] === null) {
        return { t: 'play', v: randOf(['rock', 'scissors', 'paper']) };
      }
      return null;
    }
    if (k === 'dice') {
      if (state.r[youIdx] !== null && state.r[myIdx] === null) return { t: 'roll', v: 1 + Math.floor(Math.random() * 6) };
      return null;
    }
    if (k === 'wyr') {
      if (state.opt[youIdx] !== null && state.opt[myIdx] === null) {
        return { t: 'opt', i: Math.random() < 0.5 ? state.opt[youIdx] : (1 - state.opt[youIdx]) };
      }
      return null;
    }
    if (k === 'truth') {
      if (state.turn !== myIdx) return null;
      if (state.phase === 'pick') {
        var isDare = Math.random() < 0.4;
        var bks = window.ChatGames.banks();
        var pool = isDare ? bks.dare : bks.truth;
        return { t: 'draw', kind: isDare ? 'dare' : 'truth', text: randOf(pool) };
      }
      return Promise.resolve().then(function () {
        return callAI('题目是「' + state.text + '」，请用第一人称简短真诚地回答这道题目本身（30~45字，不要解释你在玩游戏，不要emoji）。');
      }).then(function (reply) {
        return { __aiSpeak: reply || '这题让我有点害羞，先欠着下次偷偷告诉你。', nextAction: { t: 'done' } };
      });
    }
    if (k === 'word') {
      if (!state.done && state.p[youIdx] && !state.p[myIdx]) {
        var cur = state.bank[state.wIdx % state.bank.length];
        var pick = Math.random() < 0.35 ? state.p[youIdx] : randOf(cur.opts);
        return { t: 'pick', word: pick };
      }
      return null;
    }
    return null;
  }
  return { decide: decide };
})();

(function () {
  'use strict';
  var API = 'https://xiyu-live.jujubaoj646.workers.dev';
  var WS_URL = 'wss://xiyu-live.jujubaoj646.workers.dev/ws';
  var LS_KEY = 'kn_key_v1';
  var HALL_ID = 'HALL2027';
  var TOPIC_LABELS = { any: '随缘', flirty: '暧昧心动', spring: '春节年味', daily: '日常闲聊', deep: '走心树洞', game: '小游戏' };
  var NICKS = ['北岛的信', '失眠旅客', '半杯乌龙', '雾里看花', '日落之前', '晚风慢行', '第七封信', '风吹麦浪', '南巷听风', '拾光的人'];

  var TOPICS = {
    daily: [
      '你今晚桌子最边上放着什么？手机、茶杯还是零食？',
      '如果现在能立刻去一个地方坐十分钟，你选便利店、江边还是楼顶？',
      '你更喜欢清晨刚醒时的安静，还是深夜没人打扰的安静？',
      '冬天里最让你觉得被照顾到的小东西是什么？'
    ],
    flirty: [
      '今晚聊到哪一句开始，你会觉得气氛有点不一样了？',
      '你更在意一个人回消息的速度，还是回消息时的语气？',
      '如果此刻能隔着屏幕递一样东西给你，你想收到什么？',
      '你觉得陌生人的心动，是来得更快还是散得更快？'
    ],
    deep: [
      '过去一年里，有没有一个瞬间让你忽然觉得自己长大了一点？',
      '如果今年只允许自己放下一件负担，你会放哪一件？',
      '有没有一个曾经很想联系、后来还是没联系的人？',
      '你觉得自己最近最需要的是休息、肯定，还是一点新的开始？'
    ],
    spring: [
      '今年过年最让你放松的一刻，是饭桌散了以后，还是烟花响起来的时候？',
      '如果把今年装进一个红包，你最想塞进去哪一件小事？',
      '过年这几天你最想逃开哪种问候，又最想收到哪种关心？',
      '春节里你最喜欢哪种时刻，刚到家、开饭前，还是人散之后？'
    ]
  };

  var OPENERS = [
    '刚刷到窗外有人在放烟花，突然觉得今晚适合随便聊两句。',
    '你这会儿是在饭桌上，还是躲到房间里安静待着？',
    '有点奇怪，今晚明明很热闹，我却更想安静听你说几句。',
    '刚好缺一个能把天聊得不那么像拜年的人，你来得挺巧。',
    '过年这几天你过得放松吗，还是又被亲戚问东问西了？',
    '我这边刚泡了杯热茶，窗玻璃上全是雾，适合慢慢说话。'
  ];

  var S = {
    key: '', token: '', uid: '', user: null, nick: '',
    gender: 'male', seek: 'any', topics: ['any'], strict: false,
    mode: 'home', kind: '', roomId: '', peer: null, peerLeft: false,
    ws: null, wsOk: false, wsUid: '', wsTimer: null,
    sess: 0, matchTimer: null, waitTimer: null, hallTimer: null, hallLastTs: 0, hallIds: {},
    badPeers: [], game: null, pendingInvite: null,
    aiBusy: false, aiHist: [], aiSeq: 0, msgCount: 0, lastTopic: '', accPromise: null
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lsSet(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  function fmtKey(k) {
    var n = String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    return [n.slice(0, 4), n.slice(4, 8), n.slice(8, 12), n.slice(12, 16), n.slice(16, 20)].join('-');
  }
  function keyOk(k) { return /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{20}$/.test(String(k || '').replace(/[^A-Z0-9]/g, '')); }
  function randOf(a) { return a[Math.floor(Math.random() * a.length)]; }
  function gid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
  function nowHM() { var d = new Date(); return (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes(); }
  function stripEmoji(s) { return String(s || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').trim(); }

  var toastT = null;
  function toast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = String(msg || '');
    el.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.classList.remove('show'); }, 2900);
  }

  function api(path, body, method, ms) {
    var ctl = new AbortController();
    var timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms || 11000);
    var headers = { 'Content-Type': 'application/json' };
    if (S.token) headers['Authorization'] = 'Bearer ' + S.token;
    var opts = { method: method || (body ? 'POST' : 'GET'), headers: headers, signal: ctl.signal };
    if (body) opts.body = JSON.stringify(body);
    return fetch(API + path, opts)
      .then(function (r) { return r.json().then(function (j) { j.__status = r.status; return j; }); })
      .catch(function () { return { ok: false, error: '网络超时，请稍后再试', __status: 0 }; })
      .finally(function () { clearTimeout(timer); });
  }

  function mapOrigin() {
    var h = location.hostname || '';
    if (h.indexOf('pages.dev') >= 0 || h.indexOf('abrdns.com') >= 0) return location.origin;
    return 'https://kuanian-map2027.pages.dev';
  }


  function syncMapLoginCookie(knKey) {
    return fetch(mapOrigin() + '/api/auth', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', key: knKey })
    }).then(function (r) { return r.json(); }).catch(function () { return null; });
  }

  function applyAccount(info) {
    S.token = info.token || '';
    if (info.knKey) { S.key = fmtKey(info.knKey); lsSet(LS_KEY, S.key); }
    S.user = info.user || null;
    S.uid = (info.user && info.user.uid) || info.knUid || '';
    S.nick = (info.mapName || (S.user && S.user.nick) || S.nick || '旅人').slice(0, 12);
    if ($('me-nick')) $('me-nick').textContent = S.nick;
    if ($('me-ava')) $('me-ava').textContent = S.nick.charAt(0) || '夜';
    if ($('me-sub')) $('me-sub').textContent = '与地图同一账号 · 钥匙已绑定';
    if ($('key-code-text')) $('key-code-text').textContent = S.key || '—';
    connectWS();
  }

  function createFreshKeyAccount() {
    var g = S.gender === 'male' ? 'male' : (S.gender === 'female' ? 'female' : 'secret');
    return api('/api/xy/kn-autoreg', { nick: randOf(NICKS), gender: g }, 'POST', 12000).then(function (d) {
      if (!d || !d.ok || !d.token) return false;
      var k = fmtKey(d.knKey);
      lsSet(LS_KEY, k);
      return syncMapLoginCookie(k).then(function (m) {
        applyAccount({ token: d.token, knKey: k, user: d.user, mapName: (m && m.profile && m.profile.name) || (d.user && d.user.nick) });
        return true;
      });
    });
  }

  function ensureAccount(force) {
    if (!force && S.token && S.uid) return Promise.resolve(true);
    if (S.accPromise) return S.accPromise;
    var localK = lsGet(LS_KEY);
    var job;
    if (keyOk(localK)) {
      job = api('/api/xy/kn-login', { key: fmtKey(localK) }, 'POST', 10000).then(function (d) {
        if (d && d.ok && d.token) {
          return syncMapLoginCookie(fmtKey(d.knKey)).then(function (m) {
            applyAccount({ token: d.token, knKey: d.knKey, user: d.user, mapName: (m && m.profile && m.profile.name) });
            return true;
          });
        }
        return createFreshKeyAccount();
      });
    } else {
      // 地图已登录（Cookie 会话）时直接桥接成同一 uid 账号
      job = fetch(mapOrigin() + '/api/auth/bridge', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', credentials: 'include'
      }).then(function (r) { return r.json(); }).then(function (b) {
        if (b && b.ok && b.token) {
          applyAccount({ token: b.token, user: b.user, knUid: b.knUid, mapName: b.knName });
          return true;
        }
        return createFreshKeyAccount();
      }).catch(function () { return createFreshKeyAccount(); });
    }
    S.accPromise = job.finally(function () { S.accPromise = null; });
    return S.accPromise;
  }

  function renameBoth(name) {
    name = String(name || '').trim().slice(0, 10);
    if (!name) return;
    S.nick = name;
    if ($('me-nick')) $('me-nick').textContent = name;
    if ($('me-ava')) $('me-ava').textContent = name.charAt(0);
    api('/api/xy/profile', { nick: name, gender: S.gender === 'male' ? 'male' : (S.gender === 'female' ? 'female' : 'secret') }, 'POST', 8000)
      .then(function (d) { if (d && d.ok) toast('昵称已同步到聊天与地图账号：' + name); });
    fetch(mapOrigin() + '/api/me', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name })
    }).catch(function () {});
  }

  function connectWS() {
    if (!S.uid) return;
    if (S.ws && (S.ws.readyState === 0 || S.ws.readyState === 1) && S.wsUid === S.uid) return;
    try { if (S.ws) S.ws.close(); } catch (e) {}
    try {
      var ws = new WebSocket(WS_URL + '?uid=' + encodeURIComponent(S.uid));
      S.ws = ws; S.wsUid = S.uid;
      ws.onopen = function () { S.wsOk = true; updatePeerSub(); };
      ws.onmessage = function (ev) {
        if (ev.data === 'pong') return;
        try { onRealtimePush(JSON.parse(ev.data)); } catch (e) { console.error('PUSH_ERR', e && (e.stack || e.message || e)); }
      };
      ws.onclose = function () {
        S.wsOk = false;
        clearTimeout(S.wsTimer);
        S.wsTimer = setTimeout(connectWS, 3500);
      };
      ws.onerror = function () { try { ws.close(); } catch (e) {} };
    } catch (e) {}
  }

  function sendRT(evType, obj) {
    if (S.kind !== 'human' || !S.roomId || !S.peer || !S.peer.uid) return;
    obj = obj || {};
    if (S.ws && S.ws.readyState === 1) {
      var frame = { type: 'room.rt', roomId: S.roomId, peerUid: S.peer.uid, nick: S.nick, evType: evType };
      if (obj.text !== undefined) frame.text = obj.text;
      if (obj.payload !== undefined) frame.payload = obj.payload;
      try { S.ws.send(JSON.stringify(frame)); return; } catch (e) {}
    }
    var map = { 'room.msg': 'rtmsg', 'room.game': 'game', 'room.gift': 'gift', 'room.typing': 'typing' };
    api('/api/xy/room', {
      action: map[evType] || 'rtmsg', roomId: S.roomId, peerUid: S.peer.uid,
      text: obj.text, payload: obj.payload
    }, 'POST', 8000);
  }

  function onRealtimePush(d) {
    if (d.type === 'match.found' && d.roomId) {
      if (S.mode === 'waiting') enterHumanRoom(d.roomId, d.peer || { nick: '有缘人' }, d.ice || '');
      return;
    }
    if (S.mode !== 'room' || S.kind !== 'human') return;
    if (d.roomId && String(d.roomId) !== String(S.roomId)) return;
    if (d.type === 'room.msg') {
      if (d.from && String(d.from) === String(S.uid)) return;
      var txt = String(d.text || '');
      if (txt.indexOf('[[TOPIC]]') === 0) renderTopicCard(txt.slice(10), '对方抽的话题签');
      else appendBubble('peer', txt);
      if ($('typing-line')) $('typing-line').textContent = '';
    } else if (d.type === 'room.game') {
      handleGameEvent(d.payload);
    } else if (d.type === 'room.gift') {
      renderFirework('peer');
    } else if (d.type === 'room.peerLeft') {
      handlePeerLeft();
    } else if (d.type === 'room.typing') {
      if ($('typing-line')) {
        $('typing-line').textContent = ((S.peer && S.peer.nick) || '对方') + ' 正在输入…';
        clearTimeout(S._typT);
        setTimeout(function () { $('typing-line').textContent = ''; }, 2200);
      }
    }
  }


  function showView(name) {
    ['home', 'waiting', 'room'].forEach(function (v) {
      var el = $('view-' + v);
      if (el) el.classList.toggle('active', v === name);
    });
    document.body.classList.toggle('in-room', name === 'room');
    var tb = $('topbar');
    if (tb) tb.style.display = name === 'room' ? 'none' : '';
    if (name !== 'room') {
      closeModal('modal-games');
      hideInvite();
    }
  }

  function openModal(id) { var m = $(id); if (m) m.hidden = false; }
  function closeModal(id) { var m = $(id); if (m) m.hidden = true; }
  function hideInvite() { var b = $('game-invite-bar'); if (b) b.hidden = true; }

  function stopTimers() {
    clearInterval(S.matchTimer); S.matchTimer = null;
    clearInterval(S.waitTimer); S.waitTimer = null;
    clearInterval(S.hallTimer); S.hallTimer = null;
    S.aiSeq++;
    S.aiBusy = false;
  }

  function cancelServerQueue() {
    api('/api/xy/match', { action: 'cancel' }, 'POST', 6000);
  }

  function renderWaitSummary() {
    var gTxt = S.gender === 'male' ? '我是男生' : (S.gender === 'female' ? '我是女生' : '性别保密');
    var sTxt = S.seek === 'male' ? '想找男生' : (S.seek === 'female' ? '想找女生' : '男女都可以');
    var tTxt = S.topics.map(function (t) { return TOPIC_LABELS[t] || t; }).join(' · ');
    if ($('wait-chips')) $('wait-chips').innerHTML = '<span class="w-chip">' + gTxt + '</span><span class="w-chip">' + sTxt + '</span><span class="w-chip">' + esc(tTxt) + '</span>';
  }

  function syncFiltersFromUI() {
    var gs = document.querySelector('#grp-gender button.sel');
    var ss = document.querySelector('#grp-seek button.sel');
    if (gs) S.gender = gs.getAttribute('data-v');
    if (ss) S.seek = ss.getAttribute('data-v');
    S.strict = !!($('chk-strict') && $('chk-strict') && $('chk-strict').checked);
  }

  function topicIntentCode() {
    if (S.topics.indexOf('flirty') >= 0) return 'love';
    if (S.topics.indexOf('deep') >= 0) return 'treehole';
    return 'fate';
  }

  function startMatch() {
    if (S.mode === 'waiting') { cancelMatch(); return; }
    var sess = ++S.sess;
    stopTimers();
    syncFiltersFromUI();

    S.mode = 'waiting'; S.kind = ''; S.peer = null; S.peerLeft = false;
    showView('waiting');
    if ($('wait-sec')) $('wait-sec').textContent = '0';
    if ($('wait-title')) $('wait-title').textContent = S.seek === 'female' ? '正在为你找女生朋友…' : (S.seek === 'male' ? '正在为你找男生朋友…' : '正在茫茫人海找你…');
    if ($('wait-live-tip')) $('wait-live-tip').textContent = '正在优先撮合在线真人';
    renderWaitSummary();

    // 先发 cancel 清掉服务端残留状态
    cancelServerQueue();

    var t0 = Date.now();
    S.waitTimer = setInterval(function () {
      if (S.mode !== 'waiting' || S.sess !== sess) return;
      var sec = Math.floor((Date.now() - t0) / 1000);
      if ($('wait-sec')) $('wait-sec').textContent = String(sec);
      if (sec >= 10 && $('wa-hint')) $('wa-hint').textContent = '想马上开聊？也可以去大厅和大家一起聊，或先和 AI 搭子聊';
      if (sec >= 15 && !S._autoAiDone) {
        var chk = $('chk-ai');
        if (!chk || chk.checked) {
          S._autoAiDone = true;
          toast('真人还在赶来的路上，先为你请一位 AI 搭子陪聊（可点右上角随时换真人）');
          stopTimers();
          cancelServerQueue();
          enterAIRoom(true);
        }
      }
    }, 500);
    S._autoAiDone = false;

    function joinOnce() {
      if (S.mode !== 'waiting' || S.sess !== sess) return;
      var topicsArr = S.topics.indexOf('any') >= 0 ? ['random'] : S.topics.slice(0, 5);
      var tagsArr = S.topics.filter(function (t) { return t !== 'any'; }).map(function (t) { return TOPIC_LABELS[t] || t; });
      api('/api/xy/match', {
        action: 'join', loosen: false, strict: S.strict && S.topics.indexOf('any') < 0,
        badPeers: S.badPeers.slice(-8),
        profile: {
          nick: S.nick || '旅人', gender: S.gender, seekGender: S.seek,
          intent: topicIntentCode(), topics: topicsArr, tags: tagsArr
        }
      }, 'POST', 8000).then(function (d) {
        if (S.mode !== 'waiting' || S.sess !== sess) return;
        if (d && d.__status === 401) {
          S.token = '';
          ensureAccount(true);
          return;
        }
        if (d && d.ok && d.status === 'matched' && d.roomId) {
          stopTimers();
          cancelServerQueue();
          enterHumanRoom(d.roomId, d.peer || { nick: '有缘人' }, d.ice || '');
        } else if (d && typeof d.queueLen === 'number' && d.queueLen > 1 && $('wait-live-tip')) {
          $('wait-live-tip').textContent = '当前有 ' + d.queueLen + ' 人正在队列里一起匹配';
        }
      });
    }

    ensureAccount().then(function (ok) {
      if (S.mode !== 'waiting' || S.sess !== sess) return;
      if (!ok && $('wait-live-tip')) $('wait-live-tip').textContent = '正在重连账号（你也可以先去大厅聊）';
      joinOnce();
      S.matchTimer = setInterval(joinOnce, 1800);
    });
  }

  function cancelMatch() {
    S.sess++;
    stopTimers();
    cancelServerQueue();
    S.mode = 'home'; S.kind = '';
    showView('home');
  }

  function leaveRoom() {
    S.sess++;
    stopTimers();
    if (S.kind === 'human' && S.roomId) {
      sendRT('room.peerLeft', { text: '' });
      api('/api/xy/room', { action: 'leave', roomId: S.roomId, peerUid: S.peer && S.peer.uid }, 'POST', 6000);
    }
    cancelServerQueue();
    clearGameLocal();
    S.mode = 'home'; S.kind = ''; S.roomId = ''; S.peer = null;
    showView('home');
  }

  function nextStranger() {
    if (S.peer && S.peer.uid && S.kind === 'human' && S.badPeers.indexOf(S.peer.uid) < 0) {
      S.badPeers.push(S.peer.uid);
      if (S.badPeers.length > 12) S.badPeers.shift();
    }
    leaveRoom();
    startMatch();
  }

  function resetRoomDOM() {
    var ms = $('msg-stream'); if (ms) ms.innerHTML = '';
    var ig = $('inline-game'); if (ig) { ig.hidden = true; ig.innerHTML = ''; }
    if ($('typing-line')) $('typing-line').textContent = '';
    hideInvite();
  }

  function enterHumanRoom(roomId, peer, ice) {
    S.sess++;
    stopTimers();
    S.mode = 'room'; S.kind = 'human'; S.roomId = roomId;
    S.peer = peer || { uid: '', nick: '有缘人' };
    S.peerLeft = false; S.game = null; S.msgCount = 0;
    resetRoomDOM();
    if ($('peer-name')) $('peer-name').textContent = S.peer.nick || '有缘人';
    setBadge('真人', '');
    if ($('btn-switch-next')) $('btn-switch-next').textContent = '换人';
    if ($('vibe-topic-text')) $('vibe-topic-text').textContent = ice || '点右侧「抽话题」，给彼此找个轻松的开头';
    if ($('chat-input')) $('chat-input').placeholder = '和 ' + (S.peer.nick || '对方') + ' 说点什么…';
    updatePeerSub();
    appendSys('你和「' + (S.peer.nick || '有缘人') + '」相遇了 · 私聊不落库');
    showView('room');
    connectWS();
  }

  function enterAIRoom(auto) {
    if (S.kind !== 'human') cancelServerQueue();
    S.sess++;
    stopTimers();
    var wantGirl = S.seek === 'female' || (S.seek === 'any' && Math.random() < 0.5);
    var name = wantGirl ? randOf(['晚栀', '知夏', '苏棠', '宁宁']) : randOf(['林深', '陈屿', '沈舟', '陆野']);
    S.mode = 'room'; S.kind = 'ai'; S.roomId = 'AI_' + gid();
    S.peer = { uid: 'ai_' + gid(), nick: name, gender: wantGirl ? 'female' : 'male' };
    S.peerLeft = false; S.game = null; S.aiHist = []; S.msgCount = 0;
    resetRoomDOM();
    if ($('peer-name')) $('peer-name').textContent = name;
    setBadge('AI 搭子', 'ai');
    if ($('peer-sub')) $('peer-sub').textContent = '大模型 AI 搭子（明确标注非真人） · 点右上角「找真人」随时切回真人';
    if ($('btn-switch-next')) $('btn-switch-next').textContent = '找真人';
    if ($('chat-input')) $('chat-input').placeholder = '和 ' + name + ' 聊聊，或点下方「真心话」玩一局…';
    if ($('vibe-topic-text')) $('vibe-topic-text').textContent = TOPICS.daily[0];
    var opener = wantGirl ? ('嗨，我是' + name + '。今晚我在呢，今天是过得开心还是有点累？') : ('来了，我是' + name + '。这会儿是刚吃完饭还是已经躺下了？随便聊聊。');
    appendBubble('peer', opener);
    S.aiHist.push({ role: 'assistant', content: opener });
    appendSys(auto ? '排队暂时没遇到真人，先让 AI 搭子陪你聊（非真人）· 点「抽话题」或「真心话」马上能玩' : '已进入 AI 搭子房间（顶部已标明非真人）');
    showView('room');
  }

  function openHallRoom() {
    S.sess++;
    stopTimers();
    cancelServerQueue();
    S.mode = 'room'; S.kind = 'hall'; S.roomId = 'HALL';
    S.hallLastTs = 0; S.hallIds = {}; S.game = null;
    resetRoomDOM();
    if ($('peer-name')) $('peer-name').textContent = '春节夜话大厅';
    setBadge('群聊', 'hall');
    if ($('btn-switch-next')) $('btn-switch-next').textContent = '去匹配';
    if ($('vibe-topic-text')) $('vibe-topic-text').textContent = '今晚大厅话题：过年你最期待的一道菜是什么？';
    appendSys('欢迎来到夜话大厅 · 发言友善，别轻易透露隐私或转账');
    showView('room');
    hallPoll(true);
    S.hallTimer = setInterval(function () { if (!document.hidden) hallPoll(false); }, 3500);
  }

  function hallPoll(first) {
    if (S.kind !== 'hall' || S.mode !== 'room') return;
    var body = first ? { action: 'join', partyId: HALL_ID } : { action: 'poll', partyId: HALL_ID, since: S.hallLastTs || 0 };
    api('/api/xy/party', body, 'POST', 8000).then(function (d) {
      if (!d || !d.ok || S.kind !== 'hall' || S.mode !== 'room') return;
      var list = d.msgs || d.items || [];
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.ts && Number(m.ts) > S.hallLastTs) S.hallLastTs = Number(m.ts);
        var id = m.id || (m.ts + '_' + m.text);
        if (S.hallIds[id]) continue;
        S.hallIds[id] = 1;
        if (String(m.uid || '') === String(S.uid)) continue;
        appendBubble('peer', m.text || '', m.nick || '朋友');
      }
      if ($('peer-sub')) $('peer-sub').textContent = '实时群聊中 · ' + (d.online || 1) + ' 人在大厅里聊';
    });
  }

  function setBadge(txt, cls) {
    var b = $('peer-tag');
    if (b) { b.textContent = txt; b.className = 'peer-tag' + (cls ? ' ' + cls : ''); }
  }

  function updatePeerSub() {
    if (S.kind !== 'human') return;
    if ($('peer-sub')) $('peer-sub').textContent = S.peerLeft ? '对方已离开 · 点右上角换一位' : '真人实时私聊中';
  }

  function handlePeerLeft() {
    S.peerLeft = true;
    updatePeerSub();
    var ms = $('msg-stream');
    if (!ms) return;
    var d = document.createElement('div');
    d.className = 'away-card';
    d.innerHTML = '<p>TA 悄悄离开了，刚才那段对话就留在今晚吧。<br/>每一次开始，都值得遇见下一个同频的人。</p>' +
      '<button type="button" class="tiny-btn rose" id="btn-farewell-next" style="padding:8px 20px;border-radius:99px">遇见下一位</button>';
    ms.appendChild(d);
    ms.scrollTop = ms.scrollHeight;
    $('btn-farewell-next').addEventListener('click', nextStranger);
  }


  function appendBubble(role, text, customName) {
    var ms = $('msg-stream');
    if (!ms) return;
    var isMe = role === 'me';
    var wrap = document.createElement('div');
    wrap.className = 'msg ' + (isMe ? 'me' : 'peer');
    var row = document.createElement('div');
    row.className = 'msg-row';
    var av = document.createElement('div');
    av.className = 'msg-ava';
    var nm = customName || (isMe ? (S.nick || '我') : ((S.peer && S.peer.nick) || '友'));
    av.textContent = String(nm).trim().charAt(0) || '友';
    row.appendChild(av);
    var body = document.createElement('div');
    if (!isMe && customName) {
      var sn = document.createElement('div');
      sn.style.cssText = 'font-size:10.5px;color:#a893a3;margin-bottom:4px;';
      sn.textContent = customName;
      body.appendChild(sn);
    }
    var bub = document.createElement('div');
    bub.className = 'bubble';
    bub.textContent = String(text || '');
    body.appendChild(bub);
    var tm = document.createElement('div');
    tm.className = 'msg-time';
    tm.textContent = nowHM();
    body.appendChild(tm);
    row.appendChild(body);
    wrap.appendChild(row);
    ms.appendChild(wrap);
    ms.scrollTop = ms.scrollHeight;
    S.msgCount++;
  }

  function appendSys(text) {
    var ms = $('msg-stream');
    if (!ms) return;
    var d = document.createElement('div');
    d.className = 'sys-line';
    d.textContent = String(text || '');
    ms.appendChild(d);
    ms.scrollTop = ms.scrollHeight;
  }

  function renderTopicCard(q, tagLabel) {
    var ms = $('msg-stream');
    if (!ms) return;
    var wrap = document.createElement('div');
    wrap.className = 'tc-wrap';
    var card = document.createElement('div');
    card.className = 'tc-card';
    card.innerHTML = '<div class="tc-top"><span>TOPIC NOTE</span><span>' + esc(tagLabel || '随机话题签') + '</span></div>' +
      '<p class="tc-q">' + esc(q) + '</p>' +
      '<div class="tc-foot-row"><span class="tc-sub">谁先接都行，不用想标准答案</span><button type="button" class="tc-ans-btn">接住这个话题</button></div>';
    card.querySelector('.tc-ans-btn').addEventListener('click', function () {
      var inp = $('chat-input');
      if (inp) { inp.focus(); inp.placeholder = '说说你对这个话题的想法…'; }
    });
    wrap.appendChild(card);
    ms.appendChild(wrap);
    ms.scrollTop = ms.scrollHeight;
  }

  function renderFirework(role) {
    var ms = $('msg-stream');
    if (!ms) return;
    var d = document.createElement('div');
    d.className = 'fw-card';
    d.innerHTML = '<svg viewBox="0 0 40 40" width="26" height="26" fill="none" stroke="#e0637c" stroke-width="1.8" stroke-linecap="round"><path d="M20 4v8M20 28v8M4 20h8M28 20h8M8 8l6 6M26 26l6 6M32 8l-6 6M14 26l-6 6"/></svg><span>' +
      (role === 'me' ? '你为对方放了一朵烟花 · 只照亮此刻' : '对方为你放了一朵烟花 · 夜再深也有花为你开') + '</span>';
    ms.appendChild(d);
    ms.scrollTop = ms.scrollHeight;
  }

  function renderIceChips() {
    var ms = $('msg-stream');
    if (!ms || document.getElementById('ice-chips-live')) return;
    var box = document.createElement('div');
    box.id = 'ice-chips-live';
    box.className = 'ice-row';
    var pool = OPENERS.slice();
    for (var i = 0; i < 3 && pool.length; i++) {
      var pick = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ice-chip-btn';
      b.textContent = pick;
      (function (txt) {
        b.addEventListener('click', function () { box.remove(); sendText(txt); });
      })(pick);
      box.appendChild(b);
    }
    ms.appendChild(box);
    ms.scrollTop = ms.scrollHeight;
  }

  function drawTopic() {
    var keys = ['daily', 'flirty', 'deep', 'spring'];
    if (S.topics.indexOf('flirty') >= 0) keys = ['flirty', 'flirty', 'daily'];
    else if (S.topics.indexOf('spring') >= 0) keys = ['spring', 'spring', 'flirty'];
    else if (S.topics.indexOf('deep') >= 0) keys = ['deep', 'deep', 'daily'];
    else if (S.topics.indexOf('daily') >= 0) keys = ['daily', 'daily', 'flirty'];
    var pool = [];
    keys.forEach(function (k) { pool = pool.concat(TOPICS[k] || []); });
    var q = randOf(pool);
    for (var t = 0; t < 5 && q === S.lastTopic; t++) q = randOf(pool);
    S.lastTopic = q;

    if (S.mode !== 'room') { toast('随机话题：' + q); return; }
    if ($('vibe-topic-text')) $('vibe-topic-text').textContent = q;
    if (S.kind === 'hall') { sendText('【话题】' + q); return; }
    renderTopicCard(q, '你抽的话题签');
    if (S.kind === 'ai') {
      S.aiHist.push({ role: 'user', content: '我们来聊这个话题：' + q });
      requestAIReply();
    } else {
      sendRT('room.msg', { text: '[[TOPIC]]' + q });
    }
  }

  function sendFirework() {
    if (S.mode !== 'room') { toast('先开始匹配进房间，就能给对方放烟花啦'); return; }
    if (S.kind === 'hall') { sendText('给大家放了一朵新年烟花！'); return; }
    renderFirework('me');
    if (S.kind === 'ai') {
      S.aiHist.push({ role: 'user', content: '我刚为你放了一朵烟花。' });
      requestAIReply();
    } else {
      sendRT('room.gift', {});
    }
  }

  function sendText(text) {
    text = String(text || '').trim().slice(0, 200);
    if (!text || S.mode !== 'room') return;
    if (S.peerLeft && S.kind === 'human') { toast('对方已经离开了，点右上角「换人」认识新朋友吧'); return; }

    if (S.kind === 'hall') {
      appendBubble('me', text);
      api('/api/xy/party', { action: 'post', partyId: HALL_ID, text: text }, 'POST', 8000).then(function (d) {
        if (!d || !d.ok) toast('发送太快了，缓两秒再发');
      });
      return;
    }

    appendBubble('me', text);
    if (S.kind === 'ai') {
      S.aiHist.push({ role: 'user', content: text });
      requestAIReply();
    } else {
      sendRTHuman(text);
    }
  }

  function HALL_PARTY_ID() { return HALL_ID; }

  function sendRTHuman(text) {
    sendRT('room.msg', { text: text });
  }

  function callAIMessages(msgsArr) {
    var pName = (S.peer && S.peer.nick) || '晚栀';
    var pG = (S.peer && S.peer.gender === 'female') ? 'female' : 'male';
    return api('/api/xy/aichat', { peerNick: pName, personaGender: pG, messages: msgsArr }, 'POST', 20000)
      .then(function (d) {
        return (d && d.ok && d.reply) ? stripEmoji(d.reply) : '我在呢，刚才信号晃了一下。你接着说，我听着。';
      });
  }

  function requestAIReply() {
    if (S.aiBusy) return;
    S.aiBusy = true;
    var seq = S.aiSeq;
    if ($('typing-line')) $('typing-line').textContent = ((S.peer && S.peer.nick) || '对方') + ' 正在输入…';
    callAIMessages(S.aiHist.slice(-12)).then(function (reply) {
      S.aiBusy = false;
      if (seq !== S.aiSeq || S.kind !== 'ai' || S.mode !== 'room') return;
      if ($('typing-line')) $('typing-line').textContent = '';
      appendBubble('peer', reply);
      S.aiHist.push({ role: 'assistant', content: reply });
    });
  }


  function gameNameCn(key) {
    var list = window.ChatGames.GAMES;
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i].name;
    return '小游戏';
  }

  function clearGameLocal() {
    S.game = null;
    var b = $('inline-game');
    if (b) { b.hidden = true; b.innerHTML = ''; }
  }

  function openGamesModal() {
    if (S.mode !== 'room' || S.kind === 'hall') {
      toast('先点「开始匹配」进 1 对 1 房间，就能一起玩游戏啦');
      return;
    }
    var grid = $('games-grid');
    grid.innerHTML = '';
    window.ChatGames.GAMES.forEach(function (g) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gm-card';
      b.innerHTML = '<span class="gm-ico">' + (g.iconSvg || '') + '</span><div class="gm-info"><b>' + esc(g.name) + '</b><small>' + esc(g.sub) + '</small></div>';
      b.addEventListener('click', function () {
        closeModal('modal-games');
        launchGame(g.key);
      });
      grid.appendChild(b);
    });
    openModal('modal-games');
  }

  // 把 games.js 的 key 对齐（games.js GAMES 中 key 字段名是 key）
  function launchGame(key) {
    if (!window.ChatGames) return;
    if (S.kind === 'ai') {
      S.game = { key: key, state: window.ChatGames.init(key), mySeat: 0, status: 'playing' };
      renderGameUI();
      scheduleAIPlay();
    } else {
      S.game = { key: key, state: window.ChatGames.init(key), mySeat: 0, status: 'inviting' };
      renderGameUI();
      sendRT('room.game', { payload: { ev: 'invite', key: key, state: S.game.state } });
      appendSys('已向 ' + ((S.peer && S.peer.nick) || '对方') + ' 发出「' + gameNameCn(key) + '」邀请');
    }
  }

  function renderGameUI() {
    var box = $('inline-game');
    if (!box || !S.game) { if (box) box.hidden = true; return; }
    box.hidden = false;
    var selfGame = S.game;
    window.ChatGames.render(box, {
      key: selfGame.key, state: selfGame.state, mySeat: selfGame.mySeat,
      status: selfGame.status, peerNick: (S.peer && S.peer.nick) || '对方'
    }, {
      onAction: function (action) {
        if (!S.game) return;
        if (S.game.status === 'inviting' && S.kind === 'human') {
          toast('正在等对方点「同意」一起开玩…');
          return;
        }
        var next = window.ChatGames.applyAction(S.game.state, action, S.game.mySeat);
        S.game.state = next;
        renderGameUI();
        if (S.kind === 'human') {
          sendRT('room.game', { payload: { ev: 'move', key: S.game.key, action: action, state: next } });
        } else {
          scheduleAIPlay();
        }
      },
      onClose: function () {
        clearGameLocal();
        if (S.kind === 'human') sendRT('room.game', { payload: { ev: 'end' } });
      },
      onRestart: function () {
        if (!S.game) return;
        S.game.state = window.ChatGames.init(S.game.key);
        S.game.status = 'playing';
        renderGameUI();
        if (S.kind === 'human') {
          sendRT('room.game', { payload: { ev: 'restart', key: S.game.key, state: S.game.state } });
        } else {
          scheduleAIPlay();
        }
      }
    });
  }

  function handleGameEvent(p) {
    if (!p) return;
    if (p.ev === 'invite') {
      S.pendingInvite = p;
      if ($('invite-text')) $('invite-text').textContent = '对方想和你玩「' + gameNameCn(p.key) + '」';
      if ($('game-invite-bar')) $('game-invite-bar').hidden = false;
    } else if (p.ev === 'accept') {
      // 我是发起者（seat 0），对方接受了
      if (S.game) {
        S.game.status = 'playing';
        if (p.state) S.game.state = p.state;
        renderGameUI();
        appendSys('对方接受了邀请，游戏开始！');
      }
    } else if (p.ev === 'move') {
      if (!S.game || S.game.key !== p.key) return;
      // 优先用发送方算出的 state，但 mySeat 视角在 applyAction 已按对方 seat 计算过，直接替换状态保持双方一致（先按 action 推导保证 seat 映射正确）
      S.game.state = p.state || window.ChatGames.applyAction(S.game.state, p.action, 1 - S.game.mySeat);
      S.game.status = 'playing';
      renderGameUI();
    } else if (p.ev === 'restart') {
      if (!S.game || S.game.key !== p.key) return;
      S.game.state = p.state || window.ChatGames.init(p.key);
      S.game.status = 'playing';
      renderGameUI();
    } else if (p.ev === 'end') {
      clearGameLocal();
      appendSys('对方收起了这局游戏');
    } else if (p.ev === 'decline') {
      clearGameLocal();
      toast('对方这会儿不想玩，先聊聊天吧');
    }
  }

  function acceptInviteGame(accept) {
    var p = S.pendingInvite;
    hideInvite();
    S.pendingInvite = null;
    if (!p) return;
    if (!accept) {
      sendRT('room.game', { payload: { ev: 'decline' } });
      return;
    }
    // 接收方 seat 为 1
    var st = p.state || window.ChatGames.init(p.key);
    S.game = { key: p.key, state: null, mySeat: 1, status: 'playing' };
    S.game = { key: p.key, state: st, mySeat: 1, status: 'playing' };
    renderGameUI();
    sendRT('room.game', { payload: { ev: 'accept', key: p.key, state: st } });
  }

  function scheduleAIPlay() {
    if (S.kind !== 'ai' || !S.game || S.game.status !== 'playing') return;
    var gidSnapshot = S.game.key;
    clearTimeout(S._aiPlayTimer);
    S._aiPlayTimer = setTimeout(function () {
      if (!S.game || S.kind !== 'ai' || S.game.key !== gidSnapshot) return;
      var aiSeat = 1 - S.game.mySeat;
      var callAIForTruth = function (q) {
        // 真心话让 AI 用自己的身份回答（不带游戏内置 system 冲突）
        return api('/api/xy/aichat', {
          peerNick: S.peer && S.peer.nick || '林深',
          personaGender: S.peer && S.peer.gender === 'female' ? 'female' : 'male',
          messages: [{ role: 'user', content: '我们在玩真心话大冒险，请你回答这个问题：' + q }]
        }, 'POST', 16000).then(function (d) {
          return (d && d.ok && d.reply) ? stripEmoji(d.reply) : '这题有点害羞，先欠着下次告诉你。';
        });
      };
      var out = window.ChatAIPlayer.decide(S.game.state, aiSeat, S.uid, callAIForTruth);
      if (!out) return;
      var finishTurn = function (res) {
        if (!S.game || S.kind !== 'ai') return;
        if (res && res.__aiSpeak) {
          appendBubble('peer', res.__aiSpeak);
          S.aiHist.push({ role: 'assistant', content: res.__aiSpeak });
          if (res.nextAction) S.game.state = window.ChatGames.applyAction(S.game.state, res.nextAction, aiSeat);
        } else {
          S.game.state = window.ChatGames.applyAction(S.game.state, res, aiSeat);
        }
        renderGameUI();
        setTimeout(scheduleAIPlay, 600);
      };
      if (typeof out.then === 'function') out.then(finishTurn);
      else finishTurn(out);
    }, 950);
  }


  function bindSegGroup(boxId, attr, cb) {
    var box = $(boxId);
    if (!box) return;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || !box.contains(b)) return;
      box.querySelectorAll('button').forEach(function (x) { x.classList.remove('sel'); });
      b.classList.add('sel');
      cb(b.getAttribute(attr));
    });
  }

  function bindTopicsBox() {
    var box = $('grp-topics');
    if (!box) return;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || !box.contains(b)) return;
      var t = b.getAttribute('data-t');
      if (t === 'any') {
        S.topics = ['any'];
      } else {
        S.topics = S.topics.filter(function (x) { return x !== 'any'; });
        var i = S.topics.indexOf(t);
        if (i >= 0) S.topics.splice(i, 1); else S.topics.push(t);
        if (!S.topics.length) S.topics = ['any'];
      }
      box.querySelectorAll('button').forEach(function (x) {
        x.classList.toggle('sel', S.topics.indexOf(x.getAttribute('data-t')) >= 0);
      });
    });
  }

  function openKeyModal() {
    if ($('key-code-text')) $('key-code-text').textContent = S.key || '正在获取钥匙…';
    openModal('modal-key');
    if (!S.key) {
      // Cookie 桥接账号没有 20 位明文钥匙：提示可通过钥匙登入其他号，或为其生成一把新钥匙
      ensureAccount().then(function () {
        if (!S.key) $('key-code-text').textContent = '当前使用地图登录态（' + (S.nick || '') + '）';
      });
    }
  }

  function switchToKey(kRaw) {
    var k = fmtKey(kRaw);
    if (!keyOk(k)) { toast('钥匙格式不对：请输入 5 组共 20 位字符'); return; }
    toast('正在登入钥匙账号…');
    api('/api/xy/kn-login', { key: k }, 'POST', 10000).then(function (d) {
      if (!d || !d.ok || !d.token) { toast('没有找到这把钥匙对应的账号'); return; }
      leaveRoom();
      S.key = fmtKey(d.knKey || k); lsSet(LS_KEY, S.key);
      S.token = ''; S.uid = '';
      syncMapLoginCookie(S.key).then(function (m) {
        applyAccount({ token: d.token, knKey: S.key, user: d.user, mapName: (m && m.profile && m.profile.name) || (d.user && d.user.nick) });
        closeModal('modal-key');
        toast('已切换到账号：' + S.nick);
      });
    });
  }

  function copyKey() {
    var k = S.key || $('key-code-text').textContent;
    if (!k || k.indexOf('—') >= 0 || k.indexOf('当前') >= 0) { toast('请先复制你的专属钥匙，或输入已有钥匙'); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(k).then(function () { toast('钥匙已复制！地图和聊天通用'); }).catch(function () {});
    }
  }

  function bindAllEvents() {
    bindSegGroup('grp-gender', 'data-v', function (v) { S.gender = v; });
    bindSegGroup('grp-seek', 'data-v', function (v) { S.seek = v; });
    bindTopicsBox();
    if ($('chk-strict')) $('chk-strict').addEventListener('change', function (e) { S.strict = e.target.checked; });

    if ($('btn-edit-pref')) $('btn-edit-pref').addEventListener('click', function () {
      var pm = $('pref-more');
      if (!pm) return;
      pm.hidden = !pm.hidden;
      this.textContent = pm.hidden ? '更多偏好' : '收起偏好';
    });
    if ($('btn-rand-nick')) $('btn-rand-nick').addEventListener('click', function () {
      var n = randOf(NICKS);
      if ($('inp-nick')) $('inp-nick').value = n;
      renameBoth(n);
    });
    if ($('inp-nick')) {
      $('inp-nick').addEventListener('change', function () {
        var v = ($('inp-nick').value || '').trim() || randOf(NICKS);
        $('inp-nick').value = v;
        renameBoth(v);
      });
      $('inp-nick').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('inp-nick').blur(); } });
    }
    if ($('btn-rename')) $('btn-rename').addEventListener('click', function () {
      var pm = $('pref-more'); if (pm) pm.hidden = false;
      var inp = $('inp-nick'); if (inp) { inp.focus(); inp.select(); }
      toast('改好「化名」后按回车或点别处即可同步到地图账号');
    });

    if ($('btn-start')) $('btn-start').addEventListener('click', startMatch);
    if ($('btn-cancel-match')) $('btn-cancel-match').addEventListener('click', cancelMatch);
    if ($('btn-wait-ai')) $('btn-wait-ai').addEventListener('click', function () { S._autoAiDone = true; cancelMatchSilentToAI(); });
    if ($('btn-wait-hall')) $('btn-wait-hall').addEventListener('click', function () { stopTimers(); cancelServerQueue(); openHallRoom(); });

    if ($('btn-direct-ai')) $('btn-direct-ai').addEventListener('click', function () {
      ensureAccount().then(function (ok) {
        if (!ok) { toast('账号正在重连，请再点一次'); return; }
        enterAIRoom(false);
      });
    });
    if ($('btn-direct-hall')) $('btn-direct-hall').addEventListener('click', function () {
      ensureAccount().then(function (ok) {
        if (!ok) { toast('连接失败，请稍后再试'); return; }
        openHallRoom();
      });
    });

    if ($('btn-room-back')) $('btn-room-back').addEventListener('click', leaveRoom);
    if ($('btn-switch-next')) $('btn-switch-next').addEventListener('click', function () {
      if (S.kind === 'ai' || S.kind === 'hall') { leaveRoom(); startMatch(); }
      else nextStranger();
    });

    if ($('btn-draw-topic')) $('btn-draw-topic').addEventListener('click', drawTopic);
    if ($('btn-open-games')) $('btn-open-games').addEventListener('click', openGamesModal);

    if ($('tool-ice')) $('tool-ice').addEventListener('click', function () {
      if (S.mode !== 'room') { toast('先开始匹配进房间，就能发破冰话啦'); return; }
      renderIceChips();
      var ic = $('ice-chips-live'); if (ic && ic.scrollIntoView) ic.scrollIntoView({ block: 'nearest' });
    });
    if ($('tool-truth')) $('tool-truth').addEventListener('click', function () {
      if (S.mode !== 'room' || S.kind === 'hall') { toast('先匹配一位朋友进房间，就能玩真心话大冒险啦'); return; }
      launchGame('truth');
    });
    if ($('tool-wyr')) $('tool-wyr').addEventListener('click', function () {
      if (S.mode !== 'room' || S.kind === 'hall') { toast('先匹配一位朋友进房间，就能玩默契二选一啦'); return; }
      launchGame('wyr');
    });
    if ($('tool-fire')) $('tool-fire').addEventListener('click', sendFirework);
    if ($('tool-key-view')) $('tool-key-view').addEventListener('click', openKeyModal);


    if ($('chat-form')) $('chat-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = $('chat-input');
      var v = (inp && inp.value || '').trim();
      if (!v) return;
      inp.value = '';
      if ($('btn-send')) $('btn-send').disabled = true;
      sendText(v);
    });
    if ($('chat-input')) $('chat-input').addEventListener('input', function () {
      if ($('btn-send')) $('btn-send').disabled = !($('chat-input').value || '').trim();
      if (S.kind === 'human' && S.mode === 'room' && !S.peerLeft) {
        var now = Date.now();
        if (!S._lastTypAt || now - S._lastTypAt > 1600) { S._lastTypAt = now; sendRT('room.typing', {}); }
      }
    });

    if ($('btn-inv-ok')) $('btn-inv-ok').addEventListener('click', function () { acceptInviteGame(true); });
    if ($('btn-inv-no')) $('btn-inv-no').addEventListener('click', function () { acceptInviteGame(false); });

    if ($('btn-close-games')) $('btn-close-games').addEventListener('click', function () { closeModal('modal-games'); });
    if ($('modal-games')) $('modal-games').addEventListener('click', function (e) { if (e.target === $('modal-games')) closeModal('modal-games'); });
    if ($('btn-open-key')) $('btn-open-key').addEventListener('click', openKeyModal);
    if ($('btn-close-key')) $('btn-close-key').addEventListener('click', function () { closeModal('modal-key'); });
    if ($('modal-key')) $('modal-key').addEventListener('click', function (e) { if (e.target === $('modal-key')) closeModal('modal-key'); });
    if ($('btn-copy-key')) $('btn-copy-key').addEventListener('click', copyKey);
    if ($('btn-do-switch-key')) $('btn-do-switch-key').addEventListener('click', function () { switchToKey($('key-switch-inp').value); });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if ($('modal-games') && !$('modal-games').hidden) closeModal('modal-games');
      if ($('modal-key') && !$('modal-key').hidden) closeModal('modal-key');
    });

    window.addEventListener('storage', function (e) {
      if (e.key !== LS_KEY) return;
      var nk = lsGet(LS_KEY_SAFE());
      if (nk && fmtKey(nk) !== S.key) {
        S.key = ''; S.token = '';
        if (S.mode !== 'home') leaveRoom();
        ensureAccount(true).then(function () { toast('已跟随地图同步为同一账号：' + S.nick); });
      }
    });
  }

  function LS_KEY_SAFE() { return LS_KEY; }

  function cancelMatchSilentToAI() {
    S.sess++;
    stopTimers();
    cancelServerQueue();
    enterAIRoom(false);
  }

  function bootInit() {
    var now = Date.now();
    var chuxi = new Date('2027-02-05T00:00:00+08:00').getTime();
    var days = Math.max(1, Math.ceil((chuxi - now) / 86400000));
    if ($('days-to-cny')) $('days-to-cny').textContent = String(days);

    // 默认性別保持 male（后端默认也一致），或读上次
    var savedG = lsGet('xy_gender');
    if (savedG === 'male' || savedG === 'female' || savedG === 'secret') {
      S.gender = savedG;
      var box = $('grp-gender');
      if (box) box.querySelectorAll('button').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-v') === savedG); });
    }

    bindAllEvents();

    ensureAccount().then(function (ok) {
      if (!ok) {
        if ($('me-nick')) $('me-nick').textContent = '连接中';
        if ($('me-sub')) $('me-sub').textContent = '联网后即可开始匹配，或点下方直接体验';
      }
    });

    function pollOnline() {
      api('/api/xy/online', null, 'GET').then(function (d) {
        if (d && d.ok && document.getElementById('online-num')) document.getElementById('online-num').textContent = String(d.online || 0);
      });
    }
    pollOnline();
    setInterval(pollOnline, 20000);

    try {
      var sp = new URLSearchParams(location.search);
      if (sp.get('demo') === 'ai') setTimeout(function () { ensureAccount().then(function () { enterAIRoom(false); }); }, 350);
      else if (sp.get('match') === '1') setTimeout(startMatch, 400);
    } catch (e) {}

    window.__chatReadyFlag = true;
    window.__getChatState = function () {
      return {
        mode: S.mode, kind: S.kind, nick: S.nick || S.nickname, key: S.key, uid: S.uid, roomId: S.roomId,
        peer: S.peer ? S.peer.nick : null, msgs: S.msgCount, gameOpen: !!( $('inline-game') && !$('inline-game').hidden )
      };
    };
  }

  bootInit();

})();
