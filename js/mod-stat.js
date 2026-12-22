/* 模块二：统计基础（60 分） */
(function () {
  'use strict';
  const u = JX.u;

  function mcq(num, text, name, options) {
    return '<div class="q-block"><div class="q-label">' + num + '. ' + text + '</div>' + u.radioList(name, options) + '</div>';
  }
  function tf(num, text, name) {
    return '<div class="q-block"><div class="q-label">' + num + '. ' + text + '</div>' + u.radioList(name, ['正确（√）', '错误（×）']) + '</div>';
  }

  function barChartSVG() {
    const data = [
      { label: '一季度', v: 120, c: '#38bdf8' }, { label: '二季度', v: 150, c: '#60a5fa' },
      { label: '三季度', v: 180, c: '#34d399' }, { label: '四季度', v: 150, c: '#a78bfa' }
    ];
    const W = 480, H = 250, ml = 46, mr = 14, mt = 26, mb = 34;
    const plotH = H - mt - mb, maxY = 200;
    const y = v => mt + plotH - (v / maxY) * plotH;
    let s = '<svg viewBox="0 0 480 250" role="img" aria-label="2026年各季度销售额条形图" class="chart-svg">';
    for (let g = 0; g <= 200; g += 50) {
      const yy = y(g);
      s += '<line x1="' + ml + '" y1="' + yy + '" x2="' + (W - mr) + '" y2="' + yy + '" stroke="rgba(148,197,255,0.16)" stroke-width="1"/>';
      s += '<text x="' + (ml - 8) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="11" fill="#8fa3c4">' + g + '</text>';
    }
    const bw = 54, step = (W - ml - mr) / 4;
    data.forEach((d, i) => {
      const x = ml + step * i + (step - bw) / 2, yy = y(d.v);
      s += '<rect x="' + x + '" y="' + yy + '" width="' + bw + '" height="' + (mt + plotH - yy) + '" rx="6" fill="' + d.c + '" fill-opacity="0.92"/>';
      s += '<text x="' + (x + bw / 2) + '" y="' + (yy - 6) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#e8f0ff">' + d.v + '</text>';
      s += '<text x="' + (x + bw / 2) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="12" fill="#a9bcd9">' + d.label + '</text>';
    });
    s += '<line x1="' + ml + '" y1="' + (mt + plotH) + '" x2="' + (W - mr) + '" y2="' + (mt + plotH) + '" stroke="rgba(148,197,255,0.35)" stroke-width="1.5"/>';
    s += '<text x="' + ml + '" y="' + (mt - 10) + '" font-size="11.5" fill="#a9bcd9">某公司 2026 年各季度销售额（单位：万元）</text>';
    s += '</svg>';
    return s;
  }

  /* ---------------- B1 统计调查与统计指标（16 分） ---------------- */
  const b1 = {
    id: 'stat-1', title: '统计调查与统计指标', pts: 16, time: '约 4 分钟',
    brief: '从四个选项中选出最恰当的一项。<b>每小题 4 分，共 4 小题</b>。',
    mount(el) {
      el.innerHTML =
        mcq(1, '为了解某市居民家庭消费情况，从全市随机抽取 500 户家庭进行调查，这种调查方式属于：', 'stat1q1', ['普查', '抽样调查', '重点调查', '典型调查']) +
        mcq(2, '反映总体在一定时间、地点条件下规模或水平的绝对数指标称为：', 'stat1q2', ['总量指标', '相对指标', '平均指标', '变异指标']) +
        mcq(3, '某企业 2026 年产量为 2025 年的 115%，这个指标属于：', 'stat1q3', ['结构相对指标', '比较相对指标', '动态相对指标', '强度相对指标']) +
        mcq(4, '平均工资、平均产量等平均指标，反映的是总体的：', 'stat1q4', ['一般水平（集中趋势）', '离散程度', '内部结构', '发展速度']);
      u.bindRadios(el);
      const R = n => u.getRadio(el, n);
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：随机抽取部分单位进行调查 → 抽样调查', ok: R('stat1q1') === 1, pts: 4 },
            { label: '第 2 题：总量指标（绝对指标）反映总体规模或水平', ok: R('stat1q2') === 0, pts: 4 },
            { label: '第 3 题：同一现象不同时期数值之比 → 动态相对指标', ok: R('stat1q3') === 2, pts: 4 },
            { label: '第 4 题：平均指标反映总体的一般水平（集中趋势）', ok: R('stat1q4') === 0, pts: 4 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>抽样调查</b>：从总体中随机抽取一部分单位进行调查，并据以推断总体，如抽取 500 户居民调查消费情况。普查是对所有单位逐一调查。</li>' +
      '<li><b>总量指标</b>（绝对指标）：如人口总数、GDP 总量、销售额合计，反映总体的规模或水平。</li>' +
      '<li><b>动态相对指标</b>＝报告期数值 ÷ 基期数值，反映同一现象在不同时间上的发展变化（如 115% 即发展速度）。</li>' +
      '<li><b>平均指标</b>：反映总体各单位某一数量标志的一般水平，刻画数据的集中趋势，如平均工资、平均产量。</li></ul>'
  };

  /* ---------------- B2 统计图表读数与计算（20 分） ---------------- */
  const b2 = {
    id: 'stat-2', title: '统计图表读数与计算', pts: 20, time: '约 5 分钟',
    brief: '观察下面的条形图，完成计算与选择（销售额单位：万元）。<b>每小题 4 分，共 5 小题</b>。',
    mount(el) {
      el.innerHTML =
        '<div class="q-block">' + barChartSVG() +
          '<div class="q-label">1. 全年销售额合计为 ' + u.numField('stat-2-1', '万元', '') + '</div>' +
          '<div class="q-label">2. 平均每季度销售额为 ' + u.numField('stat-2-2', '万元', '') + '</div>' +
          '<div class="q-label">3. 第四季度销售额占全年的比重为 ' + u.numField('stat-2-3', '%', '') + '</div>' +
          '<div class="q-label">4. 第三季度销售额比第一季度增长 ' + u.numField('stat-2-4', '%', '') + '</div>' +
        '</div>' +
        mcq(5, '要直观比较四个季度销售额的多少，最适合的统计图是：', 'stat2q5', ['条形图', '饼图', '散点图', '茎叶图']);
      u.bindRadios(el);
      const v = k => u.num(u.getAns(el, k));
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：合计 = 120 + 150 + 180 + 150 = 600 万元', ok: u.near(v('stat-2-1'), 600, 0.005, 0.5), pts: 4 },
            { label: '第 2 题：平均 = 600 ÷ 4 = 150 万元', ok: u.near(v('stat-2-2'), 150, 0.005, 0.5), pts: 4 },
            { label: '第 3 题：150 ÷ 600 × 100% = 25%', ok: u.near(v('stat-2-3'), 25, 0.01, 0.2), pts: 4 },
            { label: '第 4 题：(180 - 120) ÷ 120 × 100% = 50%', ok: u.near(v('stat-2-4'), 50, 0.01, 0.5), pts: 4 },
            { label: '第 5 题：比较各季度销售额多少，适合用条形图', ok: u.getRadio(el, 'stat2q5') === 0, pts: 4 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>四个季度销售额：120、150、180、150 万元。合计 = 120 + 150 + 180 + 150 = <b>600 万元</b>。</li>' +
      '<li>平均每季度 = 600 ÷ 4 = <b>150 万元</b>。</li>' +
      '<li>第四季度占比 = 150 ÷ 600 × 100% = <b>25%</b>。</li>' +
      '<li>第三季度比第一季度增长 = (180 − 120) ÷ 120 × 100% = <b>50%</b>。</li>' +
      '<li><b>条形图</b>便于比较不同类别/时期数值的大小；饼图反映各部分占总体的比重；折线图反映随时间变化的趋势。</li></ul>'
  };

  /* ---------------- B3 平均数与相对指标计算（12 分） ---------------- */
  const b3 = {
    id: 'stat-3', title: '平均数与相对指标计算', pts: 12, time: '约 3 分钟',
    brief: '完成下列计算。<b>每小题 4 分</b>。',
    mount(el) {
      el.innerHTML =
        '<div class="q-block"><div class="q-label">1. 数据 5、7、8、10、10 的平均数为：</div>' +
          '<div class="q-label">平均数 = ' + u.numField('stat-3-1', '', '') + '</div></div>' +
        '<div class="q-block"><div class="q-label">2. 某地区 2025 年 GDP 为 500 亿元，2026 年为 550 亿元，则 2026 年比 2025 年增长：</div>' +
          '<div class="q-label">增长速度 = ' + u.numField('stat-3-2', '%', '') + '</div></div>' +
        '<div class="q-block"><div class="q-label">3. 某企业计划产量 200 吨，实际完成 220 吨，则计划完成程度为：</div>' +
          '<div class="q-label">计划完成程度 = ' + u.numField('stat-3-3', '%', '') + '</div></div>';
      const v = k => u.num(u.getAns(el, k));
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：(5 + 7 + 8 + 10 + 10) ÷ 5 = 8', ok: u.near(v('stat-3-1'), 8, 0.01, 0.05), pts: 4 },
            { label: '第 2 题：(550 - 500) ÷ 500 × 100% = 10%', ok: u.near(v('stat-3-2'), 10, 0.01, 0.1), pts: 4 },
            { label: '第 3 题：220 ÷ 200 × 100% = 110%', ok: u.near(v('stat-3-3'), 110, 0.01, 0.2), pts: 4 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li>简单算术平均数 = 各数值之和 ÷ 项数 = (5 + 7 + 8 + 10 + 10) ÷ 5 = 40 ÷ 5 = <b>8</b>。</li>' +
      '<li>增长速度 = (报告期水平 − 基期水平) ÷ 基期水平 × 100% = (550 − 500) ÷ 500 × 100% = <b>10%</b>。</li>' +
      '<li>计划完成程度 = 实际完成数 ÷ 计划数 × 100% = 220 ÷ 200 × 100% = <b>110%</b>。</li></ul>'
  };

  /* ---------------- B4 统计基础判断（12 分） ---------------- */
  const b4 = {
    id: 'stat-4', title: '统计基础判断题', pts: 12, time: '约 3 分钟',
    brief: '判断下列说法是否正确。<b>每小题 3 分，共 4 小题</b>。',
    mount(el) {
      el.innerHTML =
        tf(1, '普查是对总体的所有单位进行的全面调查。', 'stat4q1') +
        tf(2, '标志是说明总体单位特征的名称，指标是说明总体数量特征的范畴。', 'stat4q2') +
        tf(3, '我国人口普查属于抽样调查。', 'stat4q3') +
        tf(4, '中位数和众数都可以用来描述数据的集中趋势。', 'stat4q4');
      u.bindRadios(el);
      const R = n => u.getRadio(el, n);
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：正确。普查是全面调查', ok: R('stat4q1') === 0, pts: 3 },
            { label: '第 2 题：正确。标志说明总体单位特征，指标说明总体数量特征', ok: R('stat4q2') === 0, pts: 3 },
            { label: '第 3 题：错误。人口普查属于全面调查（普查）', ok: R('stat4q3') === 1, pts: 3 },
            { label: '第 4 题：正确。中位数、众数、平均数都描述集中趋势', ok: R('stat4q4') === 0, pts: 3 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>普查</b>是为特定目的对总体的全部单位进行的一次性全面调查，如人口普查、经济普查。</li>' +
      '<li><b>标志</b>是说明总体单位（个体）特征的名称，如每个职工的“年龄”“工资”；<b>指标</b>是说明总体数量特征的概念，如“职工平均工资”。</li>' +
      '<li>人口普查是全国范围内对所有人口逐一登记，属于<b>全面调查</b>，不是抽样调查。</li>' +
      '<li>描述集中趋势的指标有平均数、中位数、众数；描述离散程度的有极差、方差、标准差等。</li></ul>'
  };

  JX.registerModule({
    id: 'stat', name: '统计基础', icon: '📊',
    desc: '统计调查与指标、统计图表读数计算、平均数与相对指标、统计判断',
    tasks: [b1, b2, b3, b4]
  });
})();
