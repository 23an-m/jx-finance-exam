/* 模块五：智慧物流与供应链基础（60 分） */
(function () {
  'use strict';
  const u = JX.u;

  function tf(num, text, name) {
    return '<div class="q-block"><div class="q-label">' + num + '. ' + text + '</div>' + u.radioList(name, ['正确（√）', '错误（×）']) + '</div>';
  }

  /* ---------------- E1 物流功能要素与单证匹配（15 分） ---------------- */
  const e1Opts = ['运输', '仓储', '包装', '流通加工', '装卸搬运', '货物运单', '入库单', '出库单', '拣货单'];
  const e1Items = [
    ['logi-1-1', '实现商品从供应地向接收地的空间位移，是物流的核心功能之一', '运输'],
    ['logi-1-2', '将大包装改成小包装、贴标签、进行简单组装等作业', '流通加工'],
    ['logi-1-3', '储存商品，调节生产与消费在时间上的差异', '仓储'],
    ['logi-1-4', '货物到达仓库经验收后，据以办理入库手续、登记品名与数量的单证', '入库单'],
    ['logi-1-5', '托运人与承运人之间签订的货物运输凭证', '货物运单']
  ];
  const e1 = {
    id: 'logi-1', title: '物流功能要素与单证匹配', pts: 15, time: '约 3 分钟',
    brief: '根据描述选择对应的物流功能要素或物流单证。<b>每小题 3 分，共 5 小题</b>。',
    mount(el) {
      el.innerHTML = '<div class="q-block">' + e1Items.map((it, i) =>
        '<label class="match-row"><span class="match-txt">' + (i + 1) + '. ' + it[1] + '</span>' +
        '<select class="inp" data-ans="' + it[0] + '"><option value="">请选择</option>' +
        e1Opts.map(o => '<option value="' + o + '">' + o + '</option>').join('') + '</select></label>'
      ).join('') + '</div>';
      return {
        grade() {
          return u.grade(e1Items.map((it, i) => ({
            label: '第 ' + (i + 1) + ' 题：' + it[2], ok: u.getAns(el, it[0]) === it[2], pts: 3
          })));
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>运输</b>：实现物品的空间位移，是物流的核心功能。仓储：调节时间的差异；包装：保护商品、便于储运和销售；装卸搬运：衔接各物流环节；流通加工：在流通过程中对商品进行加工（如大包装改小包装、贴标签）。</li>' +
      '<li><b>入库单</b>：货物入库时，仓库据以办理入库手续、登记品名与数量的单证。</li>' +
      '<li><b>货物运单</b>：托运人与承运人之间签订的运输凭证，明确了货物信息和双方权利义务。</li></ul>'
  };

  /* ---------------- E2 出库作业流程排序（15 分） ---------------- */
  const stepText = {
    s1: '接收并审核出库单（客户订单）',
    s2: '按拣货单到货位拣货',
    s3: '对拣出的商品进行复核',
    s4: '打包、装车',
    s5: '办理出库交接，登记出库单并更新库存'
  };
  const correctOrder = ['s1', 's2', 's3', 's4', 's5'];
  const initialPool = ['s3', 's1', 's5', 's2', 's4'];

  const e2 = {
    id: 'logi-2', title: '出库作业流程排序', pts: 15, time: '约 4 分钟',
    brief: '请按正确的先后顺序排列商品出库作业的一般流程：点击上方步骤卡片依次加入下方「我的顺序」；点击已选步骤可撤回。<b>每一步顺序正确得 3 分，共 15 分</b>。',
    mount(el) {
      let seq = [];
      el.innerHTML =
        '<div class="q-block">' +
          '<div class="q-sub" style="margin-bottom:6px"><b>待排序步骤</b>（点击加入顺序）：</div>' +
          '<div class="sort-pool" data-pool></div>' +
          '<div class="q-sub" style="margin:14px 0 6px"><b>我的顺序</b>（第 1 步 → 第 5 步；点击可撤回）：</div>' +
          '<div class="sort-seq" data-seq></div>' +
          '<div class="sim-bar" style="margin-top:10px"><button class="btn sm" data-act="reset-order">清空顺序</button></div>' +
        '</div>';
      const poolBox = el.querySelector('[data-pool]'), seqBox = el.querySelector('[data-seq]');
      function render() {
        poolBox.innerHTML = initialPool.map(id => {
          const used = seq.indexOf(id) >= 0;
          return '<button type="button" class="sort-item' + (used ? ' used' : '') + '" data-pick="' + id + '"' + (used ? ' disabled' : '') + '>' + stepText[id] + '</button>';
        }).join('');
        seqBox.innerHTML = seq.length ? seq.map((id, i) =>
          '<button type="button" class="sort-item chosen" data-unpick="' + id + '"><b class="sort-no">' + (i + 1) + '</b>' + stepText[id] + '</button>'
        ).join('') : '<div class="small muted" style="padding:8px 2px">还未选择步骤，点击上方步骤依次加入……</div>';
      }
      poolBox.addEventListener('click', e => {
        const b = e.target.closest('[data-pick]');
        if (!b || b.disabled) return;
        seq.push(b.getAttribute('data-pick'));
        render();
      });
      seqBox.addEventListener('click', e => {
        const b = e.target.closest('[data-unpick]');
        if (!b) return;
        const id = b.getAttribute('data-unpick');
        seq = seq.filter(x => x !== id);
        render();
      });
      el.querySelector('[data-act="reset-order"]').addEventListener('click', () => { seq = []; render(); });
      render();
      return {
        grade() {
          const g = JX.fin.gradeSequence(seq, correctOrder, 3);
          return u.grade(g.items.map((it, i) => ({
            label: '第 ' + (i + 1) + ' 步：' + stepText[it.id], ok: it.ok, pts: 3
          })));
        }
      };
    },
    solution: '<h5>解析（商品出库的一般流程）</h5><ul>' +
      '<li>① 接收并审核出库单（客户订单），确认品名、数量、时间等信息；</li>' +
      '<li>② 按拣货单到货位拣货；</li>' +
      '<li>③ 对拣出的商品进行复核（核对品名、规格、数量、质量）；</li>' +
      '<li>④ 打包、装车；</li>' +
      '<li>⑤ 办理出库交接，登记出库单并更新库存记录（账、卡、物一致）。</li></ul>'
  };

  /* ---------------- E3 库存与运输计算（16 分） ---------------- */
  const e3 = {
    id: 'logi-3', title: '库存与运输计算', pts: 16, time: '约 5 分钟',
    brief: '完成下列计算。<b>每小题 4 分，共 4 小题</b>。',
    mount(el) {
      el.innerHTML =
        '<div class="q-block"><div class="q-label">1. 某商品日均需求量 20 件，备货提前期 5 天，安全库存 30 件，则再订货点 = 日均需求 × 提前期 + 安全库存 = ' + u.numField('logi-3-1', '件', '') + '</div></div>' +
        '<div class="q-block"><div class="q-label">2. 某企业全年销售成本 600 万元，平均库存 100 万元，则库存周转次数 = 销售成本 ÷ 平均库存 = ' + u.numField('logi-3-2', '次', '') + '</div></div>' +
        '<div class="q-block"><div class="q-label">3. 接上题，若全年按 360 天计算，则库存周转天数 = 平均库存 ÷ 销售成本 × 360 = ' + u.numField('logi-3-3', '天', '') + '</div></div>' +
        '<div class="q-block"><div class="q-label">4. 一批货物实际重量 500 kg，体积 3 m³；按 1 m³ 折合 200 kg 计算，体积重量为 600 kg。则该批货物的计费重量为 ' + u.numField('logi-3-4', 'kg', '') + '</div></div>';
      const v = k => u.num(u.getAns(el, k));
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：再订货点 = 20 × 5 + 30 = 130 件', ok: u.near(v('logi-3-1'), 130, 0.01, 0.5), pts: 4 },
            { label: '第 2 题：库存周转次数 = 600 ÷ 100 = 6 次', ok: u.near(v('logi-3-2'), 6, 0.01, 0.05), pts: 4 },
            { label: '第 3 题：库存周转天数 = 100 ÷ 600 × 360 = 60 天', ok: u.near(v('logi-3-3'), 60, 0.01, 0.5), pts: 4 },
            { label: '第 4 题：体积重量 600 kg > 实际重量 500 kg，计费重量取 600 kg', ok: u.near(v('logi-3-4'), 600, 0.01, 0.5), pts: 4 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>再订货点</b> = 日均需求量 × 提前期 + 安全库存 = 20 × 5 + 30 = <b>130 件</b>。</li>' +
      '<li><b>库存周转次数</b> = 销售成本 ÷ 平均库存 = 600 ÷ 100 = <b>6 次</b>。</li>' +
      '<li><b>库存周转天数</b> = 平均库存 ÷ 销售成本 × 360 = 100 ÷ 600 × 360 = <b>60 天</b>（也可用 360 ÷ 6）。</li>' +
      '<li>计费重量取<b>实际重量与体积重量中的较大者</b>：600 kg &gt; 500 kg，故计费重量为 <b>600 kg</b>。</li></ul>'
  };

  /* ---------------- E4 物流与供应链判断（14 分） ---------------- */
  const e4 = {
    id: 'logi-4', title: '物流与供应链判断题', pts: 14, time: '约 3 分钟',
    brief: '判断下列说法是否正确。<b>每小题 2 分，共 7 小题</b>。',
    mount(el) {
      el.innerHTML =
        tf(1, '物流就是货物运输，只包括运输这一个环节。', 'logi4q1') +
        tf(2, '供应链管理强调企业之间的合作与信息共享，追求整个供应链的整体最优。', 'logi4q2') +
        tf(3, '仓储的功能之一是调节生产与消费在时间上的矛盾。', 'logi4q3') +
        tf(4, '包装只是为了美观，对保护商品没有作用。', 'logi4q4') +
        tf(5, '配送中心一般具有集货、储存、分拣、配送等功能。', 'logi4q5') +
        tf(6, '智慧物流借助物联网、大数据、人工智能等技术，实现物流作业的自动化与可视化。', 'logi4q6') +
        tf(7, '库存越多越能保证供应，因此库存量越大越好。', 'logi4q7');
      u.bindRadios(el);
      const R = n => u.getRadio(el, n);
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：错误。物流包括运输、仓储、装卸搬运、包装、流通加工、配送、信息等环节', ok: R('logi4q1') === 1, pts: 2 },
            { label: '第 2 题：正确。供应链管理强调协同与整体最优', ok: R('logi4q2') === 0, pts: 2 },
            { label: '第 3 题：正确。仓储调节生产与消费的时间差异', ok: R('logi4q3') === 0, pts: 2 },
            { label: '第 4 题：错误。包装的重要作用是保护商品、方便储运和销售', ok: R('logi4q4') === 1, pts: 2 },
            { label: '第 5 题：正确。配送中心具有集货、储存、分拣、配送等功能', ok: R('logi4q5') === 0, pts: 2 },
            { label: '第 6 题：正确。智慧物流利用物联网、大数据、AI 等技术', ok: R('logi4q6') === 0, pts: 2 },
            { label: '第 7 题：错误。库存过多占用资金、增加仓储成本，应保持合理库存', ok: R('logi4q7') === 1, pts: 2 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>物流包括<b>运输、仓储、装卸搬运、包装、流通加工、配送、物流信息</b>等基本功能要素，不只是运输。</li>' +
      '<li>供应链是从供应商到最终用户的网链结构，供应链管理追求链条上各企业协同合作、信息共享，实现<b>整体最优</b>。</li>' +
      '<li>仓储可调节生产与消费在时间上的差异（季节性生产、均衡消费）。</li>' +
      '<li>包装的作用包括<b>保护商品、方便储运、促进销售</b>等，并非只为美观。</li>' +
      '<li>配送中心集集货、储存、分拣、流通加工、配送、信息处理等功能于一体。</li>' +
      '<li>智慧物流以物联网、大数据、人工智能、自动化设备等为支撑，提高效率与可视化水平。</li>' +
      '<li>库存能保障供应，但库存过量会占用资金、增加仓储与损耗成本，应确定<b>合理库存</b>。</li></ul>'
  };

  JX.registerModule({
    id: 'logi', name: '智慧物流与供应链基础', icon: '🚚',
    desc: '物流功能要素与单证、出库流程排序、库存与运输计算、物流判断',
    tasks: [e1, e2, e3, e4]
  });
})();
