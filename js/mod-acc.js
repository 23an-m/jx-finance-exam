/* 模块一：会计基础（60 分） */
(function () {
  'use strict';
  const u = JX.u;

  function mcq(num, text, name, options) {
    return '<div class="q-block"><div class="q-label">' + num + '. ' + text + '</div>' + u.radioList(name, options) + '</div>';
  }
  function selectBlock(label, ansId, options, placeholder) {
    return '<label class="match-row"><span class="match-txt">' + label + '</span>' +
      '<select class="inp" data-ans="' + ansId + '"><option value="">' + (placeholder || '请选择') + '</option>' +
      options.map(o => '<option value="' + o + '">' + o + '</option>').join('') + '</select></label>';
  }

  /* ---------------- A1 会计要素分类（12 分） ---------------- */
  const a1Items = [
    ['acc-1-1', '库存现金', '资产'],
    ['acc-1-2', '应付账款', '负债'],
    ['acc-1-3', '实收资本', '所有者权益'],
    ['acc-1-4', '主营业务收入', '收入'],
    ['acc-1-5', '管理费用', '费用'],
    ['acc-1-6', '向银行借入期限 6 个月的借款', '负债']
  ];
  const a1Opts = ['资产', '负债', '所有者权益', '收入', '费用', '利润'];
  const a1 = {
    id: 'acc-1', title: '会计要素分类', pts: 12, time: '约 3 分钟',
    brief: '会计要素包括资产、负债、所有者权益、收入、费用、利润六大类。请为下列项目或业务选择对应的会计要素。<b>每小题 2 分</b>。',
    mount(el) {
      el.innerHTML = '<div class="q-block">' + a1Items.map((it, i) =>
        selectBlock((i + 1) + '. ' + it[1], it[0], a1Opts, '请选择会计要素')
      ).join('') + '</div>';
      return {
        grade() {
          return u.grade(a1Items.map((it, i) => ({
            label: '第 ' + (i + 1) + ' 题：' + it[1] + ' → ' + it[2], ok: u.getAns(el, it[0]) === it[2], pts: 2
          })));
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>资产</b>：企业过去交易或事项形成、由企业拥有或控制、预期能带来经济利益的资源，如库存现金、银行存款、应收账款、存货、固定资产。</li>' +
      '<li><b>负债</b>：过去交易或事项形成的、预期会导致经济利益流出企业的现时义务，如应付账款、短期借款、应付职工薪酬。</li>' +
      '<li><b>所有者权益</b>：资产扣除负债后由所有者享有的剩余权益，如实收资本（股本）、资本公积、盈余公积、未分配利润。</li>' +
      '<li><b>收入</b>：日常活动形成、会导致所有者权益增加的经济利益总流入，如主营业务收入；<b>费用</b>：日常活动发生、会导致所有者权益减少的经济利益总流出，如管理费用；<b>利润</b>＝收入－费用＋直接计入当期利润的利得－损失。</li></ul>'
  };

  /* ---------------- A2 经济业务会计分录（20 分） ---------------- */
  const accSubjects = ['库存现金', '银行存款', '应收账款', '原材料', '库存商品', '固定资产', '应付账款', '短期借款', '实收资本', '主营业务收入', '生产成本', '管理费用', '销售费用'];
  const a2Items = [
    { text: '以银行存款 10,000 元购入原材料一批（已验收入库）', d: '原材料', c: '银行存款' },
    { text: '向银行借入短期借款 50,000 元，款项已存入银行', d: '银行存款', c: '短期借款' },
    { text: '收到投资者投入的货币资金 100,000 元，存入银行', d: '银行存款', c: '实收资本' },
    { text: '以银行存款 8,000 元偿还前欠供应商货款（应付账款）', d: '应付账款', c: '银行存款' },
    { text: '生产车间领用原材料 6,000 元用于产品生产', d: '生产成本', c: '原材料' }
  ];
  const a2 = {
    id: 'acc-2', title: '经济业务会计分录', pts: 20, time: '约 6 分钟',
    brief: '采用<b>借贷记账法</b>，为下列经济业务选择正确的借方科目和贷方科目。<b>每笔业务 4 分</b>（借方科目 2 分 + 贷方科目 2 分）。',
    mount(el) {
      el.innerHTML = a2Items.map((it, i) =>
        '<div class="q-block"><div class="q-label">' + (i + 1) + '. ' + it.text + '</div>' +
        '<div class="entry-row">' +
          '<label class="entry-cell"><span class="entry-tag dr">借</span><select class="inp" data-ans="acc-2-' + (i + 1) + 'd"><option value="">请选择借方科目</option>' + accSubjects.map(o => '<option value="' + o + '">' + o + '</option>').join('') + '</select></label>' +
          '<label class="entry-cell"><span class="entry-tag cr">贷</span><select class="inp" data-ans="acc-2-' + (i + 1) + 'c"><option value="">请选择贷方科目</option>' + accSubjects.map(o => '<option value="' + o + '">' + o + '</option>').join('') + '</select></label>' +
        '</div></div>'
      ).join('');
      return {
        grade() {
          const items = [];
          a2Items.forEach((it, i) => {
            const d = u.getAns(el, 'acc-2-' + (i + 1) + 'd'), c = u.getAns(el, 'acc-2-' + (i + 1) + 'c');
            items.push({ label: '第 ' + (i + 1) + ' 笔 借方科目：' + it.d + '（2 分）', ok: d === it.d, pts: 2 });
            items.push({ label: '第 ' + (i + 1) + ' 笔 贷方科目：' + it.c + '（2 分）', ok: c === it.c, pts: 2 });
          });
          return u.grade(items);
        }
      };
    },
    solution: '<h5>解析（借贷记账法：有借必有贷，借贷必相等）</h5><ul>' +
      '<li>1. 借：原材料 10,000　贷：银行存款 10,000（资产增加记借方，资产减少记贷方）。</li>' +
      '<li>2. 借：银行存款 50,000　贷：短期借款 50,000（资产增加记借方，负债增加记贷方）。</li>' +
      '<li>3. 借：银行存款 100,000　贷：实收资本 100,000（资产增加记借方，所有者权益增加记贷方）。</li>' +
      '<li>4. 借：应付账款 8,000　贷：银行存款 8,000（负债减少记借方，资产减少记贷方）。</li>' +
      '<li>5. 借：生产成本 6,000　贷：原材料 6,000（成本费用增加记借方，存货减少记贷方）。</li>' +
      '<li>记忆口诀：资产、成本、费用类科目“借增贷减”；负债、所有者权益、收入类科目“贷增借减”。</li></ul>'
  };

  /* ---------------- A3 会计等式计算（13 分） ---------------- */
  const a3 = {
    id: 'acc-3', title: '会计等式计算', pts: 13, time: '约 4 分钟',
    brief: '利用会计基本等式「<b>资产 = 负债 + 所有者权益</b>」与「<b>利润 = 收入 − 费用</b>」完成计算。<b>第 1、2 题各 4 分，第 3 题 5 分</b>。',
    mount(el) {
      el.innerHTML =
        '<div class="q-block"><div class="q-label">1. 某企业月末资产总额 800,000 元，负债总额 300,000 元，则所有者权益为：</div>' +
          '<div class="q-label">所有者权益 = ' + u.numField('acc-3-1', '元', '') + '</div></div>' +
        '<div class="q-block"><div class="q-label">2. 某企业月初资产总额 500,000 元，本月以银行存款 60,000 元购入一台设备（不考虑其他业务），则月末资产总额为：</div>' +
          '<div class="q-label">月末资产总额 = ' + u.numField('acc-3-2', '元', '') + '</div></div>' +
        '<div class="q-block"><div class="q-label">3. 某企业本期实现收入 200,000 元，发生费用 150,000 元，不考虑其他因素，本期利润为：</div>' +
          '<div class="q-label">本期利润 = ' + u.numField('acc-3-3', '元', '') + '</div></div>';
      const v = k => u.num(u.getAns(el, k));
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：所有者权益 = 资产 - 负债 = 800,000 - 300,000 = 500,000 元', ok: u.near(v('acc-3-1'), 500000, 0.002, 1), pts: 4 },
            { label: '第 2 题：银行存款减少 60,000、固定资产增加 60,000，资产总额不变，仍为 500,000 元', ok: u.near(v('acc-3-2'), 500000, 0.002, 1), pts: 4 },
            { label: '第 3 题：利润 = 收入 - 费用 = 200,000 - 150,000 = 50,000 元', ok: u.near(v('acc-3-3'), 50000, 0.002, 1), pts: 5 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>会计基本等式：资产 = 负债 + 所有者权益 → 所有者权益 = 800,000 − 300,000 = <b>500,000 元</b>。</li>' +
      '<li>以银行存款购买设备，是资产内部一增（固定资产）一减（银行存款），资产总额不变，仍为 <b>500,000 元</b>。</li>' +
      '<li>利润 = 收入 − 费用 = 200,000 − 150,000 = <b>50,000 元</b>。</li></ul>'
  };

  /* ---------------- A4 会计基础单选（15 分） ---------------- */
  const a4 = {
    id: 'acc-4', title: '会计基础单项选择题', pts: 15, time: '约 3 分钟',
    brief: '从四个选项中选出最恰当的一项。<b>每小题 3 分，共 5 小题</b>。',
    mount(el) {
      el.innerHTML =
        mcq(1, '记录经济业务、明确经济责任，并作为登记账簿依据的书面证明是：', 'acc4q1', ['会计凭证', '会计账簿', '财务报表', '会计科目']) +
        mcq(2, '对库存现金进行清查，一般采用的方法是：', 'acc4q2', ['实地盘点法', '技术推算法', '询证核对法', '抽样推断法']) +
        mcq(3, '下列各项中，属于所有者权益类会计科目的是：', 'acc4q3', ['实收资本', '主营业务收入', '应付职工薪酬', '固定资产']) +
        mcq(4, '“有借必有贷，借贷必相等”是下列哪种记账方法的记账规则？', 'acc4q4', ['收付记账法', '增减记账法', '借贷记账法', '单式记账法']) +
        mcq(5, '资产负债表反映的是企业某一特定日期的：', 'acc4q5', ['经营成果', '财务状况', '现金流量', '产品成本']);
      u.bindRadios(el);
      const R = n => u.getRadio(el, n);
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：会计凭证是记录经济业务、明确经济责任的书面证明', ok: R('acc4q1') === 0, pts: 3 },
            { label: '第 2 题：库存现金清查一般采用实地盘点法', ok: R('acc4q2') === 0, pts: 3 },
            { label: '第 3 题：实收资本属于所有者权益类科目', ok: R('acc4q3') === 0, pts: 3 },
            { label: '第 4 题：借贷记账法的记账规则是“有借必有贷，借贷必相等”', ok: R('acc4q4') === 2, pts: 3 },
            { label: '第 5 题：资产负债表反映企业某一特定日期的财务状况', ok: R('acc4q5') === 1, pts: 3 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>会计凭证</b>是记录经济业务、明确经济责任、作为记账依据的书面证明（包括原始凭证和记账凭证）。</li>' +
      '<li>库存现金、存货等实物资产的清查一般采用<b>实地盘点法</b>；银行存款、往来款项用对账单/询证核对。</li>' +
      '<li>所有者权益类科目：实收资本（股本）、资本公积、盈余公积、本年利润、利润分配等。主营业务收入属于损益类，应付职工薪酬属于负债类。</li>' +
      '<li><b>借贷记账法</b>以“借”“贷”为记账符号，记账规则为“有借必有贷，借贷必相等”。</li>' +
      '<li>资产负债表是<b>静态报表</b>，反映特定日期的财务状况；利润表反映一定期间的经营成果；现金流量表反映现金及现金等价物的流入流出。</li></ul>'
  };

  JX.registerModule({
    id: 'acc', name: '会计基础', icon: '🧾',
    desc: '会计要素分类、会计分录、会计等式计算、会计基础单选',
    tasks: [a1, a2, a3, a4]
  });
})();
