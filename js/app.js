/* 应用主逻辑：首页、模拟机考、分模块练习、成绩报告、记录 */
(function () {
  'use strict';
  const u = JX.u;
  const app = document.getElementById('app');
  const STORE_KEY = 'jx_financesim_records_v1';
  const EXAM_TIME = 90 * 60;

  const state = {
    screen: 'home',
    mode: null,
    exam: null,
    practice: null
  };

  const pad = n => String(n).padStart(2, '0');
  function nowText(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function allTasks() {
    const out = [];
    JX.modules.forEach((mod, mi) => mod.tasks.forEach((task, ti) => out.push({ task, mod, mi, ti, num: out.length + 1 })));
    return out;
  }
  function lookupTask(id) {
    for (const mod of JX.modules) for (const task of mod.tasks) if (task.id === id) return task;
    for (const ex of (JX.examSets || [])) for (const sec of ex.sections) for (const task of sec.tasks) if (task.id === id) return task;
    return null;
  }
  function rating(total, max) {
    const pct = max ? total / max : 0;
    if (pct >= 0.9) return '优秀（A）';
    if (pct >= 0.75) return '良好（B）';
    if (pct >= 0.6) return '合格（C）';
    return '需要加强（D）';
  }

  /* ---------------- 弹窗 ---------------- */
  function showModal(opts) {
    const mask = document.createElement('div');
    mask.className = 'modal-mask';
    mask.innerHTML = '<div class="modal"><h3>' + opts.title + '</h3><p>' + opts.html + '</p><div class="btns">' +
      (opts.cancelText === null ? '' : '<button class="btn" data-m="cancel">' + (opts.cancelText || '取消') + '</button>') +
      '<button class="btn ' + (opts.okClass || 'primary') + '" data-m="ok">' + (opts.okText || '确定') + '</button></div></div>';
    document.body.appendChild(mask);
    const close = () => mask.remove();
    mask.addEventListener('click', e => { if (e.target === mask) close(); });
    const c = mask.querySelector('[data-m="cancel"]'); if (c) c.addEventListener('click', close);
    mask.querySelector('[data-m="ok"]').addEventListener('click', () => { close(); if (opts.onOk) opts.onOk(); });
  }

  /* ---------------- 结果渲染 ---------------- */
  function normResult(task, raw) {
    raw = raw || {};
    const items = (raw.items || []).map(it => {
      const pts = it.pts || 0;
      const got = it.got != null ? it.got : (it.ok ? pts : 0);
      return { label: it.label, ok: !!it.ok, pts, got };
    });
    let score = typeof raw.score === 'number' ? raw.score : items.reduce((s, it) => s + it.got, 0);
    let max = typeof raw.max === 'number' ? raw.max : items.reduce((s, it) => s + it.pts, 0);
    if (!max) max = task ? task.pts : 0;
    score = Math.max(0, Math.min(max, Math.round(score)));
    return { items, score, max };
  }
  function itemMark(it) { return it.got >= it.pts && it.pts > 0 ? 'ok' : (it.got > 0 ? 'ok' : 'bad'); }
  function itemSuffix(it) {
    if (it.pts > 0 && it.got >= it.pts) return '（' + it.pts + ' 分）';
    return '（' + (it.got || 0) + ' / ' + it.pts + ' 分）';
  }
  function resultBoxHTML(result, task, showSolution) {
    const cls = result.score >= result.max * 0.85 ? 'good' : (result.score >= result.max * 0.6 ? 'mid' : 'low');
    return '<div class="result-box">' +
      '<div class="sum ' + cls + '">本题得分：' + result.score + ' / ' + result.max + '</div>' +
      '<ul class="grade-list">' + result.items.map(it =>
        '<li><span class="mk ' + itemMark(it) + '">' + (itemMark(it) === 'ok' ? '✓' : '✗') + '</span><span>' +
        u.esc(it.label) + itemSuffix(it) + '</span></li>'
      ).join('') + '</ul>' +
      (showSolution && task && task.solution ? '<div class="solution">' + task.solution + '</div>' : '') +
      '</div>';
  }

  /* ================= 首页 ================= */
  function renderHome() {
    state.screen = 'home'; state.mode = null;
    if (state.exam) { clearInterval(state.exam.timerId); state.exam = null; }
    state.practice = null;
    document.title = '江西单招财经商贸大类 · 虚拟仿真实操模拟机考';
    const records = u.store.get(STORE_KEY, []);
    const tasks = allTasks();
    const best = records.filter(r => !r.mode || r.mode === 'exam').reduce((m, r) => Math.max(m, r.total || 0), 0);
    const recHtml = records.length ? records.slice(0, 6).map((r, i) =>
      '<div class="rec-item"><div class="big">' + r.total + '<small class="muted" style="font-size:12px"> / ' + r.max + '</small></div>' +
      '<div><div>' + u.esc(r.title || '全卷模拟机考') + '</div><div class="dt">' + r.date + ' · 用时 ' + u.fmtTime(r.durationSec || 0) + '</div></div><span class="sp"></span>' +
      '<button class="btn sm ghost" data-rec="' + i + '">查看报告</button></div>'
    ).join('') : '<div class="empty">还没有成绩记录。完成一次「模拟机考」或「单科专项模考」后，成绩会自动保存在这里。</div>';
    const examSets = JX.examSets || [];
    const examCards = JX.modules.map(mod => {
      const ex = examSets.find(x => x.moduleId === mod.id);
      if (ex) {
        const total = ex.sections.reduce((s, sec) => s + sec.tasks.reduce((a, t) => a + t.pts, 0), 0);
        const cnt = ex.sections.reduce((s, sec) => s + sec.tasks.length, 0);
        return '<button class="mod-card exam-card" data-exam="' + ex.id + '">' +
          '<div class="ico">' + ex.icon + '</div>' +
          '<div class="nm">' + ex.short + '专项模考</div>' +
          '<div class="ds">' + ex.desc + '</div>' +
          '<div class="go">⏱ ' + Math.round(ex.duration / 60) + ' 分钟 · ' + cnt + ' 大题 · ' + total + ' 分　开始考试 →</div>' +
        '</button>';
      }
      return '<div class="mod-card disabled"><div class="ico">' + mod.icon + '</div><div class="nm">' + mod.name + '专项模考</div>' +
        '<div class="ds">覆盖本科核心考点的独立试卷（多种题型）。</div><div class="go muted">🚧 即将推出</div></div>';
    }).join('');

    app.innerHTML =
      '<div class="screen">' +
        '<div class="hero">' +
          '<div class="kicker">江西省高职单招 · 财经商贸大类</div>' +
          '<h1>职业技能 · 虚拟仿真实操 模拟机考</h1>' +
          '<p>依据公开的 2027 年单招政策与财经商贸大类考试方案制作的练习软件：五科交互实操、自动评分、成绩记录；电脑与手机（iPhone / 安卓）均可使用，离线可用。</p>' +
          '<div class="chips"><span class="chip">⏱ 全卷 90 分钟 / 300 分</span><span class="chip">💯 5 科各 60 分</span><span class="chip">🧩 ' + tasks.length + ' 道题 · 多种题型</span><span class="chip">📱 手机可用</span><span class="chip">🔒 无需联网</span></div>' +
        '</div>' +
        '<div class="home-grid">' +
          '<div class="panel">' +
            '<h3>开始练习</h3>' +
            '<div class="actions">' +
              '<button class="btn primary big block" data-act="start-exam">🚀 开始模拟机考（90 分钟 · 300 分）</button>' +
              '<div class="small muted">考试模式：90 分钟倒计时，左侧题号导航，可标记题目；交卷后自动评分并生成逐题报告与解析。</div>' +
            '</div>' +
            '<h3 style="margin-top:20px">考试结构说明</h3>' +
            '<ul class="small home-list" style="margin:0;padding-left:20px;line-height:1.9">' +
              '<li>五科各 <b>60 分</b>：会计基础、统计基础、金融基础、数字营销、智慧物流与供应链基础，合计 <b>300 分</b>、<b>90 分钟</b>。</li>' +
              '<li>对应 2027 年单招：职业技能统考 = 专业理论 150 分 + 技能实操 300 分（原始 450 分），按 原始分 ÷ 450 × 250 折算为 250 分计入录取总分。</li>' +
              '<li>本软件模拟的是其中的<b>技能实操（机考）</b>部分。财经商贸大类主考学校为江西财经职业学院，实际形式以主考学校公布的方案为准。</li>' +
            '</ul>' +
            '<h3 style="margin-top:20px">📱 手机使用说明（iPhone / 安卓）</h3>' +
            '<ol class="small home-list" style="margin:0;padding-left:20px;line-height:1.85">' +
              '<li>电脑和手机连接<b>同一个 Wi-Fi</b>；</li>' +
              '<li>在电脑上双击 <b>启动手机服务.bat</b>（弹出的小黑窗不要关闭）；</li>' +
              '<li>iPhone 用 Safari、安卓用系统浏览器，打开窗口里显示的 <b>http://192.168.x.x:8080</b> 地址；</li>' +
              '<li>iPhone 可在 Safari 点“分享”→“添加到主屏幕”，像 App 一样全屏使用；</li>' +
              '<li>也可以把整个文件夹拷贝到手机上，用浏览器直接打开 <b>index.html</b>（若手机浏览器限制本地脚本加载，请改用上面的局域网方式，最稳定）。</li>' +
            '</ol>' +
          '</div>' +
          '<div class="panel">' +
            '<h3>历史成绩' + (records.length ? ' <span class="small muted">（共 ' + records.length + ' 次' + (best ? ' · 全卷最高 ' + best + ' 分' : '') + '）</span>' : '') + '</h3>' +
            recHtml +
            (records.length ? '<div style="margin-top:6px"><button class="btn sm" data-act="clear-records">清空成绩记录</button></div>' : '') +
          '</div>' +
        '</div>' +
        '<h3 style="margin:26px 0 10px;font-size:17px">单科专项模拟考试 <span class="small muted">（五科各一份独立试卷，正在逐步补齐中）</span></h3>' +
        '<div class="mod-cards">' + examCards + '</div>' +
        '<h3 style="margin:26px 0 10px;font-size:17px">分模块练习 <span class="small muted">（点击卡片进入，即时评分与解析）</span></h3>' +
        '<div class="mod-cards">' + JX.modules.map(mod =>
          '<button class="mod-card" data-mod="' + mod.id + '">' +
            '<div class="ico">' + mod.icon + '</div>' +
            '<div class="nm">' + mod.name + '</div>' +
            '<div class="ds">' + mod.desc + '</div>' +
            '<div class="go">' + mod.tasks.length + ' 题 · ' + mod.tasks.reduce((s, t) => s + t.pts, 0) + ' 分　进入练习 →</div>' +
          '</button>'
        ).join('') + '</div>' +
        '<div class="note">' +
          '<b>说明：</b>本软件为依据公开考试政策与财经商贸大类考试方案（主考学校：江西财经职业学院）相关公开信息、以及中职财经商贸类教学标准常见考点自制的练习工具，<b>不是官方机考系统</b>，题型、分值与界面仅供模拟练习；实际考试范围与形式以主考学校正式公布的方案为准。<br>' +
          '<b>操作提示：</b>手机与电脑操作相同——点选选项、下拉选择、填写数字（手机自动弹出数字键盘）、点击排序；练习模式下点击「提交本题」立即评分并显示解析。成绩记录保存在本机浏览器中。' +
        '</div>' +
      '</div>';

    app.querySelector('[data-act="start-exam"]').addEventListener('click', startExam);
    app.querySelectorAll('[data-exam]').forEach(btn => btn.addEventListener('click', () => startSubjectExam(btn.getAttribute('data-exam'))));
    app.querySelectorAll('[data-mod]').forEach(btn => btn.addEventListener('click', () => startPractice(btn.getAttribute('data-mod'))));
    app.querySelectorAll('[data-rec]').forEach(btn => btn.addEventListener('click', () => {
      const r = u.store.get(STORE_KEY, [])[parseInt(btn.getAttribute('data-rec'), 10)];
      if (r) renderReport(r, { record: true });
    }));
    const clr = app.querySelector('[data-act="clear-records"]');
    if (clr) clr.addEventListener('click', () => showModal({
      title: '清空成绩记录？', html: '将删除本机保存的全部模拟考试成绩记录，操作不可恢复。',
      okText: '确认清空', okClass: 'danger', onOk: () => { u.store.set(STORE_KEY, []); renderHome(); }
    }));
  }

  /* ================= 模拟机考（全卷 + 单科专项） ================= */
  function fullExamCfg() {
    return {
      kind: 'full', id: 'full', storageMode: 'exam',
      topTitle: '财经商贸大类 · 虚拟仿真实操模拟机考',
      recordName: '全卷模拟机考（财经商贸大类）',
      duration: EXAM_TIME,
      sections: JX.modules.map(mod => ({ name: mod.name, icon: mod.icon, tasks: mod.tasks }))
    };
  }
  function subjectExamCfg(ex) {
    return {
      kind: 'subject', id: ex.id, examId: ex.id, storageMode: 'subject',
      topTitle: ex.icon + ' ' + ex.name,
      recordName: ex.name,
      duration: ex.duration,
      sections: ex.sections.map(sec => ({ name: sec.name, icon: ex.icon, tasks: sec.tasks }))
    };
  }
  function startExam() { startExamWithCfg(fullExamCfg()); }
  function startSubjectExam(examId) {
    const ex = (JX.examSets || []).find(x => x.id === examId);
    if (!ex) return;
    startExamWithCfg(subjectExamCfg(ex));
  }
  function startExamWithCfg(cfg) {
    if (state.exam) clearInterval(state.exam.timerId);
    state.mode = 'exam'; state.screen = 'exam';
    state.practice = null;
    state.exam = {
      cfg, timeLeft: cfg.duration, startAt: Date.now(), submitted: false,
      flags: {}, visited: {}, cards: {}, current: null, timerId: null
    };
    renderExam();
    startTimer();
  }

  function startTimer() {
    clearInterval(state.exam.timerId);
    state.exam.timerId = setInterval(() => {
      const ex = state.exam;
      if (!ex || ex.submitted) { clearInterval(ex && ex.timerId); return; }
      ex.timeLeft = Math.max(0, ex.cfg.duration - Math.floor((Date.now() - ex.startAt) / 1000));
      const el = document.querySelector('[data-timer]');
      if (el) {
        el.textContent = u.fmtTimer(ex.timeLeft);
        el.classList.toggle('warn', ex.timeLeft <= 300);
      }
      if (ex.timeLeft <= 0) finishExam(true);
    }, 500);
  }

  function renderExam() {
    const cfg = state.exam.cfg;
    const flat = [];
    cfg.sections.forEach(sec => sec.tasks.forEach(task => flat.push(task)));
    let navHtml = '';
    let idx = 0;
    let mainHtml = '';
    cfg.sections.forEach(sec => {
      navHtml += '<div class="nav-sec"><div class="nav-sec-title"><span>' + (sec.icon ? sec.icon + ' ' : '') + u.esc(sec.name) + '</span><span>' + sec.tasks.reduce((s, t) => s + t.pts, 0) + ' 分</span></div>';
      sec.tasks.forEach(task => {
        idx++;
        navHtml += '<button class="nav-item" data-nav="' + task.id + '"><span class="nav-num">' + idx + '</span><span class="nm">' + u.esc(task.title) + '</span><span class="flag" data-flag="' + task.id + '"></span></button>';
        mainHtml += '<div class="task-card hidden" data-card="' + task.id + '">' +
          '<div class="task-head"><h2>' + u.esc(task.title) + '</h2><span class="pts-chip">' + task.pts + ' 分</span><span class="task-meta">第 ' + idx + ' 题 · 建议用时 ' + (task.time || '—') + '</span></div>' +
          '<div class="brief">' + task.brief + '</div>' +
          '<div data-work></div>' +
          '<div class="foot-bar">' +
            '<button class="btn ghost sm" data-act="flag">⚑ 标记本题</button>' +
            '<span class="gap"></span>' +
            '<button class="btn ghost sm" data-act="prev">← 上一题</button>' +
            '<button class="btn ghost sm" data-act="next">下一题 →</button>' +
          '</div>' +
        '</div>';
      });
      navHtml += '</div>';
    });
    const totalPts = flat.reduce((s, t) => s + t.pts, 0);

    app.innerHTML =
      '<div class="exam-screen">' +
        '<div class="exam-top">' +
          '<div class="brand"><span class="dot"></span><span class="bt">' + u.esc(cfg.topTitle) + '</span></div>' +
          '<span class="who">模拟考生</span>' +
          '<span class="spacer"></span>' +
          '<span class="who" data-progress></span>' +
          '<div class="timer" data-timer>' + u.fmtTimer(cfg.duration) + '</div>' +
          '<button class="btn sm accent" data-act="submit">交卷</button>' +
        '</div>' +
        '<div class="exam-body">' +
          '<aside class="exam-nav">' + navHtml +
            '<div class="nav-foot"><div class="legend">⚑ 已标记 · 共 ' + flat.length + ' 题 · 满分 ' + totalPts + ' 分<br>点击题号可跳转，答案在交卷前均可修改。</div></div>' +
          '</aside>' +
          '<main class="exam-main" data-main>' + mainHtml + '</main>' +
        '</div>' +
      '</div>';

    const main = app.querySelector('[data-main]');
    // 挂载全部题目，保证切题后作答状态保留
    flat.forEach(task => {
      const cardEl = main.querySelector('[data-card="' + task.id + '"]');
      const workEl = cardEl.querySelector('[data-work]');
      let api = null;
      try { api = task.mount(workEl, { mode: 'exam' }); }
      catch (err) { workEl.innerHTML = '<div class="status-line bad">题目初始化出错：' + u.esc(err.message) + '</div>'; console.error(err); }
      state.exam.cards[task.id] = { el: cardEl, workEl, api };
    });
    const seq = flat.map(t => t.id);
    const tasks = flat;
    function go(id) {
      if (state.exam.current === id) return;
      state.exam.current = id;
      state.exam.visited[id] = true;
      main.querySelectorAll('.task-card').forEach(c => c.classList.toggle('hidden', c.getAttribute('data-card') !== id));
      app.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.getAttribute('data-nav') === id));
      const visitedCnt = Object.keys(state.exam.visited).length;
      const pg = app.querySelector('[data-progress]'); if (pg) pg.textContent = '已查看 ' + visitedCnt + ' / ' + tasks.length + ' 题';
      const cur = state.exam.cards[id].el;
      cur.scrollIntoView({ block: 'nearest' });
      main.scrollTop = 0;
    }
    function toggleFlag(id) {
      state.exam.flags[id] = !state.exam.flags[id];
      const f = app.querySelector('[data-flag="' + id + '"]');
      if (f) f.textContent = state.exam.flags[id] ? '⚑' : '';
      const btn = state.exam.cards[id].el.querySelector('[data-act="flag"]');
      if (btn) btn.textContent = state.exam.flags[id] ? '⚑ 取消标记' : '⚑ 标记本题';
    }
    app.querySelectorAll('.nav-item').forEach(btn => btn.addEventListener('click', () => go(btn.getAttribute('data-nav'))));
    main.querySelectorAll('[data-card]').forEach(card => {
      const id = card.getAttribute('data-card');
      card.querySelector('[data-act="flag"]').addEventListener('click', () => toggleFlag(id));
      card.querySelector('[data-act="prev"]').addEventListener('click', () => {
        const i = seq.indexOf(id); if (i > 0) go(seq[i - 1]);
      });
      card.querySelector('[data-act="next"]').addEventListener('click', () => {
        const i = seq.indexOf(id); if (i < seq.length - 1) go(seq[i + 1]);
      });
    });
    app.querySelector('[data-act="submit"]').addEventListener('click', () => {
      const unanswered = seq.length - Object.keys(state.exam.visited).length;
      showModal({
        title: '确认交卷？',
        html: '交卷后将立即评分并生成成绩报告，答案不能再修改。' + (unanswered > 0 ? '<br>还有 <b>' + unanswered + '</b> 道题未打开查看，将按 0 分计。' : ''),
        okText: '确认交卷', cancelText: '继续答题', onOk: () => finishExam(false)
      });
    });
    go(seq[0]);
  }

  function gradeAllExam() {
    const cfg = state.exam.cfg;
    const modules = cfg.sections.map(sec => ({ name: sec.name, icon: sec.icon || '', score: 0, max: 0, tasks: [] }));
    let total = 0, max = 0;
    cfg.sections.forEach((sec, mi) => {
      sec.tasks.forEach(task => {
        const entry = state.exam.cards[task.id];
        let raw;
        try { raw = entry && entry.api ? entry.api.grade() : { items: [], score: 0, max: task.pts }; }
        catch (err) {
          console.error(err);
          raw = { items: [{ label: '评分出错：' + err.message, ok: false, pts: task.pts }], score: 0, max: task.pts };
        }
        const res = normResult(task, raw);
        modules[mi].tasks.push({ id: task.id, title: task.title, pts: res.max, score: res.score, items: res.items });
        modules[mi].score += res.score; modules[mi].max += res.max;
        total += res.score; max += res.max;
      });
    });
    return { total, max, modules };
  }

  function finishExam(auto) {
    if (!state.exam || state.exam.submitted) return;
    state.exam.submitted = true;
    clearInterval(state.exam.timerId);
    const cfg = state.exam.cfg;
    const g = gradeAllExam();
    const durationSec = Math.min(cfg.duration, Math.max(0, Math.floor((Date.now() - state.exam.startAt) / 1000)));
    const rec = {
      id: Date.now(), date: nowText(), total: g.total, max: g.max, durationSec,
      mode: cfg.storageMode, examId: cfg.id, title: cfg.recordName, modules: g.modules
    };
    const records = u.store.get(STORE_KEY, []);
    records.unshift(rec);
    if (records.length > 30) records.length = 30;
    u.store.set(STORE_KEY, records);
    renderReport(rec, { auto: !!auto });
  }

  /* ================= 分模块练习 ================= */
  function startPractice(modId) {
    state.mode = 'practice'; state.screen = 'practice';
    state.practice = { modId: modId || JX.modules[0].id, cards: {}, results: {}, current: null };
    renderPractice();
  }

  function renderPractice(keepCurrent) {
    const pr = state.practice;
    const mod = JX.modules.find(m => m.id === pr.modId) || JX.modules[0];
    pr.modId = mod.id;
    let navHtml = '<div class="nav-sec"><div class="nav-sec-title"><span>' + mod.icon + ' ' + mod.name + '</span><span>' + mod.tasks.reduce((s, t) => s + t.pts, 0) + ' 分</span></div>';
    let mainHtml = '';
    mod.tasks.forEach((task, i) => {
      navHtml += '<button class="nav-item" data-nav="' + task.id + '"><span class="nav-num">' + (i + 1) + '</span><span class="nm">' + u.esc(task.title) + '</span><span class="flag" data-mark="' + task.id + '"></span></button>';
      mainHtml += '<div class="task-card hidden" data-card="' + task.id + '">' +
        '<div class="task-head"><h2>' + u.esc(task.title) + '</h2><span class="pts-chip">' + task.pts + ' 分</span><span class="task-meta">' + mod.name + ' · 练习模式</span></div>' +
        '<div class="brief">' + task.brief + '</div>' +
        '<div data-work></div>' +
        '<div class="foot-bar">' +
          '<button class="btn primary" data-act="submit-task">提交本题</button>' +
          '<button class="btn" data-act="redo-task">重做本题</button>' +
          '<span class="gap"></span>' +
          '<button class="btn ghost sm" data-act="prev">← 上一题</button>' +
          '<button class="btn ghost sm" data-act="next">下一题 →</button>' +
        '</div>' +
        '<div data-result aria-live="polite"></div>' +
      '</div>';
    });
    navHtml += '</div><div class="nav-foot"><div class="legend">练习模式：做完一题点击「提交本题」立即评分并显示解析。<br>成绩不会计入模拟机考记录。</div></div>';

    app.innerHTML =
      '<div class="exam-screen">' +
        '<div class="exam-top">' +
          '<div class="brand"><span class="dot"></span><span class="bt">财经商贸大类 · 分模块练习</span></div>' +
          '<span class="who">练习模式 · 即时评分</span>' +
          '<span class="spacer"></span>' +
          '<select class="inp" data-modsel>' + JX.modules.map(m => '<option value="' + m.id + '"' + (m.id === mod.id ? ' selected' : '') + '>' + m.icon + ' ' + m.name + '</option>').join('') + '</select>' +
          '<button class="btn sm ghost" data-act="home">返回首页</button>' +
        '</div>' +
        '<div class="exam-body">' +
          '<aside class="exam-nav">' + navHtml + '</aside>' +
          '<main class="exam-main" data-main>' + mainHtml + '</main>' +
        '</div>' +
      '</div>';

    const main = app.querySelector('[data-main]');
    // 重新构建卡片（模块切换时全部重新挂载）
    pr.cards = {}; pr.results = {};
    mod.tasks.forEach(task => {
      const cardEl = main.querySelector('[data-card="' + task.id + '"]');
      const workEl = cardEl.querySelector('[data-work]');
      const resultEl = cardEl.querySelector('[data-result]');
      let api = null;
      try { api = task.mount(workEl, { mode: 'practice' }); }
      catch (err) { workEl.innerHTML = '<div class="status-line bad">题目初始化出错：' + u.esc(err.message) + '</div>'; console.error(err); }
      pr.cards[task.id] = { el: cardEl, workEl, resultEl, api, task };
    });
    const seq = mod.tasks.map(t => t.id);

    function markNav(id) {
      const res = pr.results[id];
      const el = app.querySelector('[data-mark="' + id + '"]');
      if (!el) return;
      if (res) { el.textContent = res.score + '分'; el.style.color = res.score >= res.max * 0.6 ? '#34d399' : '#fb7185'; el.style.fontWeight = '700'; }
      else { el.textContent = ''; }
    }
    function go(id) {
      if (!pr.cards[id]) return;
      pr.current = id;
      main.querySelectorAll('.task-card').forEach(c => c.classList.toggle('hidden', c.getAttribute('data-card') !== id));
      app.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.getAttribute('data-nav') === id));
      main.scrollTop = 0;
    }
    app.querySelectorAll('.nav-item').forEach(btn => btn.addEventListener('click', () => go(btn.getAttribute('data-nav'))));
    mod.tasks.forEach(task => {
      const c = pr.cards[task.id];
      c.el.querySelector('[data-act="submit-task"]').addEventListener('click', () => {
        let raw;
        try { raw = c.api ? c.api.grade() : { items: [], score: 0, max: task.pts }; }
        catch (err) { console.error(err); raw = { items: [{ label: '评分出错：' + err.message, ok: false, pts: task.pts }], score: 0, max: task.pts }; }
        const res = normResult(task, raw);
        pr.results[task.id] = res;
        c.resultEl.innerHTML = resultBoxHTML(res, task, true);
        markNav(task.id);
        c.resultEl.scrollIntoView({ block: 'nearest' });
      });
      c.el.querySelector('[data-act="redo-task"]').addEventListener('click', () => {
        c.workEl.innerHTML = '';
        c.resultEl.innerHTML = '';
        delete pr.results[task.id];
        markNav(task.id);
        try { c.api = task.mount(c.workEl, { mode: 'practice' }); }
        catch (err) { console.error(err); }
      });
      c.el.querySelector('[data-act="prev"]').addEventListener('click', () => {
        const i = seq.indexOf(task.id); if (i > 0) go(seq[i - 1]);
      });
      c.el.querySelector('[data-act="next"]').addEventListener('click', () => {
        const i = seq.indexOf(task.id); if (i < seq.length - 1) go(seq[i + 1]);
      });
    });
    app.querySelector('[data-modsel]').addEventListener('change', e => {
      pr.modId = e.target.value; pr.current = null;
      renderPractice();
    });
    app.querySelector('[data-act="home"]').addEventListener('click', () => renderHome());
    go((keepCurrent && pr.current && pr.cards[pr.current]) ? pr.current : seq[0]);
  }

  /* ================= 成绩报告 ================= */
  function renderReport(rec, opts) {
    opts = opts || {};
    state.screen = 'report'; state.mode = null;
    if (state.exam) { clearInterval(state.exam.timerId); state.exam = null; }
    state.practice = null;
    const pct = rec.max ? rec.total / rec.max : 0;
    const ratingTxt = rating(rec.total, rec.max);
    const conv = Math.round(rec.total / 450 * 250);
    const isSubject = rec.mode === 'subject';
    const reportTitle = opts.record ? '历史成绩回看' : (opts.auto ? '时间到 · 自动交卷' : '考试成绩报告');
    const explainHtml = isSubject
      ? '专项模拟：本科目共 <b>' + rec.max + '</b> 分，覆盖本科目各核心考点，用于查漏补缺；正式单招中本科目属于职业技能统考（专业理论 + 技能实操）的考查内容之一，本卷为专项练习模拟，不计入单招折算。'
      : '折算参考：单招职业技能总分 = 专业理论 150 + 技能实操 300 = 450 分，按 原始分 ÷ 450 × 250 折算为 250 分计入录取总分。本次实操得分 <b>' + rec.total + '</b> / ' + rec.max + '，折算后实操部分约占 <b>' + conv + '</b> 分（实操满分折算为 167 分）。';
    const modBars = rec.modules.map(m =>
      '<div class="mod-bar-card"><div class="nm">' + (m.icon || '') + ' ' + m.name + '</div>' +
      '<div class="val">' + m.score + '<small> / ' + m.max + '</small></div>' +
      '<div class="bar"><i style="width:' + (m.max ? Math.round(m.score / m.max * 100) : 0) + '%"></i></div></div>'
    ).join('');
    let rows = '';
    rec.modules.forEach(m => {
      m.tasks.forEach(t => {
        const task = lookupTask(t.id);
        const detail = '<details><summary>查看评分明细' + (task && task.solution ? '与解析' : '') + '</summary>' +
          '<ul class="grade-list">' + t.items.map(it =>
            '<li><span class="mk ' + itemMark(it) + '">' + (itemMark(it) === 'ok' ? '✓' : '✗') + '</span><span>' + u.esc(it.label) +
            itemSuffix(it) + '</span></li>'
          ).join('') + '</ul>' +
          (task && task.solution ? '<div class="solution">' + task.solution + '</div>' : '') + '</details>';
        const cls = t.score >= t.pts * 0.85 ? 'color:#34d399' : (t.score >= t.pts * 0.6 ? 'color:#fbbf24' : 'color:#fb7185');
        rows += '<tr><td><div class="small muted">' + m.name + '</div><div>' + u.esc(t.title) + '</div></td>' +
          '<td class="sc" style="' + cls + '">' + t.score + ' / ' + t.pts + '</td><td>' + detail + '</td></tr>';
      });
    });

    app.innerHTML =
      '<div class="screen">' +
        '<div class="panel">' +
          '<div class="report-head">' +
            '<div>' +
              '<div class="small muted" style="letter-spacing:1px;font-weight:700">' + reportTitle + '</div>' +
              '<div class="report-title" style="font-size:17px;font-weight:700;margin-top:2px">' + u.esc(rec.title || '全卷模拟机考（财经商贸大类）') + '</div>' +
              '<div class="score-big" style="margin-top:6px">' + rec.total + '<small> / ' + rec.max + '</small></div>' +
              '<div class="score-sub">' + rec.date + '　·　用时 ' + u.fmtTime(rec.durationSec || 0) + '　·　等级参考：<b>' + ratingTxt + '</b></div>' +
              '<div class="score-sub" style="margin-top:8px;max-width:680px">' + explainHtml + '</div>' +
            '</div>' +
            '<div style="flex:1"></div>' +
            '<div style="font-size:64px;line-height:1">' + (pct >= 0.85 ? '🏆' : pct >= 0.6 ? '💪' : '📚') + '</div>' +
          '</div>' +
          '<div class="mod-bars">' + modBars + '</div>' +
        '</div>' +
        '<div class="panel" style="margin-top:16px">' +
          '<h3>逐题成绩与解析</h3>' +
          '<table class="tbl"><thead><tr><th style="width:30%">题目</th><th style="width:90px">得分</th><th>评分明细与解析</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '</div>' +
        '<div class="foot-bar">' +
          '<button class="btn primary" data-act="home">返回首页</button>' +
          (opts.record ? '' : '<button class="btn accent" data-act="again">再考一次</button>') +
        '</div>' +
        '<div class="note">提示：点击每题的「查看评分明细与解析」可展开逐项得分与知识点解析。本报告为模拟练习结果，仅供参考。</div>' +
      '</div>';

    app.querySelector('[data-act="home"]').addEventListener('click', renderHome);
    const again = app.querySelector('[data-act="again"]');
    if (again) again.addEventListener('click', () => {
      if (rec.mode === 'subject' && rec.examId && (JX.examSets || []).some(x => x.id === rec.examId)) startSubjectExam(rec.examId);
      else startExam();
    });
  }

  /* ---------------- 离开提醒 ---------------- */
  window.addEventListener('beforeunload', e => {
    if (state.exam && !state.exam.submitted) { e.preventDefault(); e.returnValue = ''; }
  });

  /* ---------------- 启动 ---------------- */
  if (!JX.modules.length) {
    app.innerHTML = '<div class="screen"><div class="panel"><h3>加载失败</h3><p>未找到题目模块，请确认 js 目录下的脚本文件完整。</p></div></div>';
  } else {
    renderHome();
  }
})();
