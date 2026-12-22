/* 公共工具 */
(function (global) {
  'use strict';
  const JX = global.JX = global.JX || {};
  JX.modules = JX.modules || [];
  JX.registerModule = function (mod) { JX.modules.push(mod); };
  JX.examSets = JX.examSets || [];
  JX.registerExam = function (ex) { JX.examSets.push(ex); };

  const u = {};

  u.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  };

  u.fmtTime = function (sec) {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const p = n => String(n).padStart(2, '0');
    return h > 0 ? h + ':' + p(m) + ':' + p(s) : p(m) + ':' + p(s);
  };

  // 考试倒计时格式：始终为 分:秒（如 90:00、05:09）
  u.fmtTimer = function (sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  };

  // 解析数字输入：兼容全角数字、逗号、空格、常见单位符号
  u.num = function (v) {
    if (v == null) return NaN;
    let s = String(v).trim();
    if (!s) return NaN;
    s = s.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
         .replace(/[．。]/g, '.')
         .replace(/[＋]/g, '+').replace(/[－]/g, '-')
         .replace(/[，,\s]/g, '').replace(/[Ω欧]/g, '');
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    return parseFloat(s);
  };

  u.near = function (v, target, relTol, absTol) {
    relTol = relTol == null ? 0.02 : relTol;
    absTol = absTol || 0;
    return isFinite(v) && Math.abs(v - target) <= Math.max(Math.abs(target) * relTol, absTol);
  };

  // 统一评分：items = [{label, ok, pts, got?}]（got 用于部分得分项，缺省时 ok ? pts : 0）
  u.grade = function (items) {
    const out = items.map(it => {
      const pts = it.pts || 0;
      const got = it.got != null ? it.got : (it.ok ? pts : 0);
      return { label: it.label, ok: !!it.ok, pts, got };
    });
    return {
      items: out,
      score: out.reduce((s, it) => s + it.got, 0),
      max: out.reduce((s, it) => s + it.pts, 0)
    };
  };

  u.round = function (n, d) {
    const k = Math.pow(10, d == null ? 2 : d);
    return Math.round(n * k) / k;
  };

  // 本地存储（个别浏览器 file:// 下可能受限，做降级）
  const mem = {};
  u.store = {
    get(key, def) {
      try {
        const raw = global.localStorage.getItem(key);
        return raw == null ? (key in mem ? mem[key] : def) : JSON.parse(raw);
      } catch (e) { return key in mem ? mem[key] : def; }
    },
    set(key, val) {
      mem[key] = val;
      try { global.localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* 忽略 */ }
    }
  };

  // 高分屏画布：逻辑尺寸 w×h，返回已按 DPR 缩放的 2D 上下文
  u.setupCanvas = function (canvas, w, h) {
    const dpr = Math.min(2, global.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  };

  u.el = function (html) {
    const div = document.createElement('div');
    div.innerHTML = html.trim();
    return div.firstElementChild;
  };

  u.letters = ['A', 'B', 'C', 'D', 'E', 'F'];

  // 生成单选列表 HTML（name 需唯一）
  u.radioList = function (name, options) {
    return '<div class="opt-list" data-radio="' + u.esc(name) + '">' + options.map((op, i) =>
      '<label class="opt"><input type="radio" name="' + u.esc(name) + '" value="' + i + '"><span class="opt-key" aria-hidden="true">' + u.letters[i] + '</span><span class="opt-txt">' + op + '</span></label>'
    ).join('') + '</div>';
  };

  // 绑定选项选中样式
  u.bindRadios = function (root) {
    root.querySelectorAll('[data-radio]').forEach(group => {
      group.addEventListener('change', () => {
        group.querySelectorAll('.opt').forEach(l => l.classList.toggle('selected', l.querySelector('input').checked));
      });
    });
  };

  u.getRadio = function (root, name) {
    const el = root.querySelector('input[name="' + name + '"]:checked');
    return el ? parseInt(el.value, 10) : -1;
  };

  // 数值填空块 HTML
  u.numField = function (id, unit, placeholder) {
    return '<span class="inline"><input class="inp" data-ans="' + id + '" type="text" inputmode="decimal" autocomplete="off" placeholder="' + (placeholder || '输入数值') + '">' +
      (unit ? '<span class="unit">' + unit + '</span>' : '') + '</span>';
  };

  // 读取某任务容器内所有 [data-ans]
  u.getAns = function (root, id) {
    const el = root.querySelector('[data-ans="' + id + '"]');
    return el ? el.value : '';
  };

  JX.u = u;
})(typeof window !== 'undefined' ? window : globalThis);
