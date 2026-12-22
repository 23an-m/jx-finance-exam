/* 财经商贸模拟机考 · 纯逻辑工具（浏览器 / Node 均可加载） */
(function (global) {
  'use strict';
  const JX = global.JX = global.JX || {};

  // 排序题评分：将用户排序与正确顺序逐位比较
  // userOrder / correctOrder: 步骤 id 数组；ptsEach: 每位正确得分
  function gradeSequence(userOrder, correctOrder, ptsEach) {
    const items = correctOrder.map((id, i) => ({
      id,
      index: i,
      ok: !!userOrder && userOrder[i] === id,
      pts: ptsEach
    }));
    return {
      items,
      score: items.reduce((s, it) => s + (it.ok ? it.pts : 0), 0),
      max: correctOrder.length * ptsEach
    };
  }

  JX.fin = { gradeSequence };
})(typeof window !== 'undefined' ? window : globalThis);
