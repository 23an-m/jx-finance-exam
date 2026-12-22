/* 模块四：数字营销（60 分） */
(function () {
  'use strict';
  const u = JX.u;

  function mcq(num, text, name, options) {
    return '<div class="q-block"><div class="q-label">' + num + '. ' + text + '</div>' + u.radioList(name, options) + '</div>';
  }
  function tf(num, text, name) {
    return '<div class="q-block"><div class="q-label">' + num + '. ' + text + '</div>' + u.radioList(name, ['正确（√）', '错误（×）']) + '</div>';
  }

  /* ---------------- D1 营销基础：STP 与 4P（12 分） ---------------- */
  const d1 = {
    id: 'mkt-1', title: '营销基础：STP 与 4P 营销组合', pts: 12, time: '约 3 分钟',
    brief: '从四个选项中选出最恰当的一项。<b>每小题 3 分，共 4 小题</b>。',
    mount(el) {
      el.innerHTML =
        mcq(1, '企业把整体市场划分为若干个需求不同的子市场，并选择目标市场、确定市场定位，这一过程通常称为：', 'mkt1q1', ['STP 战略（市场细分、目标市场选择、市场定位）', '产品生命周期', 'SWOT 分析', '渠道管理']) +
        mcq(2, '产品（Product）、价格（Price）、渠道（Place）、促销（Promotion）合称为：', 'mkt1q2', ['4P 营销组合', '4C 理论', 'STP 理论', '品牌理论']) +
        mcq(3, '企业建立线上官方旗舰店，直接面向消费者销售商品，属于 4P 中的：', 'mkt1q3', ['产品策略', '价格策略', '渠道策略', '促销策略']) +
        mcq(4, '企业改进产品包装、提高产品质量以增强竞争力，属于 4P 中的：', 'mkt1q4', ['产品策略', '价格策略', '渠道策略', '促销策略']);
      u.bindRadios(el);
      const R = n => u.getRadio(el, n);
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：市场细分—目标市场选择—市场定位合称 STP 战略', ok: R('mkt1q1') === 0, pts: 3 },
            { label: '第 2 题：产品、价格、渠道、促销合称 4P 营销组合', ok: R('mkt1q2') === 0, pts: 3 },
            { label: '第 3 题：线上旗舰店直接销售属于渠道策略（Place）', ok: R('mkt1q3') === 2, pts: 3 },
            { label: '第 4 题：改进包装、提高质量属于产品策略（Product）', ok: R('mkt1q4') === 0, pts: 3 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>STP 战略</b>：市场细分（Segmentation）→ 目标市场选择（Targeting）→ 市场定位（Positioning）。</li>' +
      '<li><b>4P 营销组合</b>：产品（Product）、价格（Price）、渠道（Place）、促销（Promotion）。</li>' +
      '<li>线上旗舰店是销售通路的设计，属于<b>渠道策略</b>；包装、质量、功能、服务属于<b>产品策略</b>；定价、折扣属于价格策略；广告、人员推销、营业推广、公关属于促销策略。</li></ul>'
  };

  /* ---------------- D2 数字营销方式匹配（15 分） ---------------- */
  const d2Opts = ['搜索引擎营销（SEM）', '社交媒体营销', '直播营销', '内容营销', '精准营销'];
  const d2Items = [
    ['mkt-2-1', '企业在百度等搜索引擎投放关键词广告，使用户搜索相关词时看到推广信息', '搜索引擎营销（SEM）'],
    ['mkt-2-2', '运营微信公众号、微信社群和朋友圈，与用户互动并传播品牌', '社交媒体营销'],
    ['mkt-2-3', '主播在直播间实时展示商品、解答问题并促成下单', '直播营销'],
    ['mkt-2-4', '撰写产品科普文章、制作使用教程视频，以有价值的内容吸引用户关注', '内容营销'],
    ['mkt-2-5', '根据用户的浏览和购买记录，向其推荐可能感兴趣的商品', '精准营销']
  ];
  const d2 = {
    id: 'mkt-2', title: '数字营销方式匹配', pts: 15, time: '约 3 分钟',
    brief: '根据场景描述，选择对应的数字营销方式。<b>每小题 3 分，共 5 小题</b>。',
    mount(el) {
      el.innerHTML = '<div class="q-block">' + d2Items.map((it, i) =>
        '<label class="match-row"><span class="match-txt">' + (i + 1) + '. ' + it[1] + '</span>' +
        '<select class="inp" data-ans="' + it[0] + '"><option value="">请选择营销方式</option>' +
        d2Opts.map(o => '<option value="' + o + '">' + o + '</option>').join('') + '</select></label>'
      ).join('') + '</div>';
      return {
        grade() {
          return u.grade(d2Items.map((it, i) => ({
            label: '第 ' + (i + 1) + ' 题：' + it[2], ok: u.getAns(el, it[0]) === it[2], pts: 3
          })));
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>搜索引擎营销（SEM）</b>：在搜索引擎投放关键词广告，如竞价排名、信息流搜索广告。</li>' +
      '<li><b>社交媒体营销</b>：借助微信、微博、抖音等社交平台进行内容传播与用户互动。</li>' +
      '<li><b>直播营销</b>：通过直播间实时展示、互动、促单，强调即时性与互动性。</li>' +
      '<li><b>内容营销</b>：以文章、教程、短视频等有价值的内容吸引并留住用户，建立信任后再转化。</li>' +
      '<li><b>精准营销</b>：基于用户画像和行为数据，实现“千人千面”的个性化推荐。</li></ul>'
  };

  /* ---------------- D3 营销数据指标计算（18 分） ---------------- */
  const funnelSVG =
    '<svg viewBox="0 0 460 188" role="img" aria-label="营销漏斗图" class="chart-svg">' +
    '<defs><linearGradient id="fn1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#22d3ee"/></linearGradient>' +
    '<linearGradient id="fn2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#60a5fa"/></linearGradient>' +
    '<linearGradient id="fn3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>' +
    '<text x="230" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#cfe0ff">某网店 7 天推广数据（营销漏斗）</text>' +
    '<text x="96" y="48" text-anchor="end" font-size="12" fill="#a9bcd9">曝光（展现）</text>' +
    '<rect x="106" y="30" width="310" height="30" rx="7" fill="url(#fn1)" fill-opacity="0.92"/>' +
    '<text x="261" y="50" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">100,000 次</text>' +
    '<text x="96" y="88" text-anchor="end" font-size="12" fill="#a9bcd9">点击</text>' +
    '<rect x="106" y="70" width="240" height="30" rx="7" fill="url(#fn2)" fill-opacity="0.92"/>' +
    '<text x="226" y="90" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">5,000 次</text>' +
    '<text x="96" y="128" text-anchor="end" font-size="12" fill="#a9bcd9">成交</text>' +
    '<rect x="106" y="110" width="150" height="30" rx="7" fill="url(#fn3)" fill-opacity="0.92"/>' +
    '<text x="181" y="130" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">250 单</text>' +
    '<text x="106" y="166" font-size="12" fill="#a9bcd9">成交金额：25,000 元　　推广花费：2,000 元</text>' +
    '<text x="106" y="182" font-size="11" fill="#7c90b0">注：转化率 = 成交单数 ÷ 点击次数；ROI = 成交金额 ÷ 推广花费</text>' +
    '</svg>';

  const d3 = {
    id: 'mkt-3', title: '营销数据指标计算', pts: 18, time: '约 5 分钟',
    brief: '观察营销漏斗图与数据，完成指标计算（百分比保留数值即可，如 5% 填 5）。<b>第 1～3 题各 4 分，第 4、5 题各 3 分</b>。',
    mount(el) {
      el.innerHTML =
        '<div class="q-block">' + funnelSVG +
          '<div class="q-label">1. 点击率 = 点击次数 ÷ 曝光次数 × 100% = ' + u.numField('mkt-3-1', '%', '') + '</div>' +
          '<div class="q-label">2. 转化率 = 成交单数 ÷ 点击次数 × 100% = ' + u.numField('mkt-3-2', '%', '') + '</div>' +
          '<div class="q-label">3. 客单价 = 成交金额 ÷ 成交单数 = ' + u.numField('mkt-3-3', '元', '') + '</div>' +
          '<div class="q-label">4. 投入产出比 ROI = 成交金额 ÷ 推广花费 = ' + u.numField('mkt-3-4', '', '') + '</div>' +
          '<div class="q-label">5. 每单获客成本 = 推广花费 ÷ 成交单数 = ' + u.numField('mkt-3-5', '元', '') + '</div>' +
        '</div>';
      const v = k => u.num(u.getAns(el, k));
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：点击率 = 5,000 ÷ 100,000 × 100% = 5%', ok: u.near(v('mkt-3-1'), 5, 0.02, 0.05), pts: 4 },
            { label: '第 2 题：转化率 = 250 ÷ 5,000 × 100% = 5%', ok: u.near(v('mkt-3-2'), 5, 0.02, 0.05), pts: 4 },
            { label: '第 3 题：客单价 = 25,000 ÷ 250 = 100 元', ok: u.near(v('mkt-3-3'), 100, 0.01, 0.5), pts: 4 },
            { label: '第 4 题：ROI = 25,000 ÷ 2,000 = 12.5', ok: u.near(v('mkt-3-4'), 12.5, 0.01, 0.05), pts: 3 },
            { label: '第 5 题：每单获客成本 = 2,000 ÷ 250 = 8 元', ok: u.near(v('mkt-3-5'), 8, 0.01, 0.05), pts: 3 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>点击率</b> = 点击次数 ÷ 曝光次数 × 100% = 5,000 ÷ 100,000 × 100% = <b>5%</b>。</li>' +
      '<li><b>转化率</b> = 成交单数 ÷ 点击次数 × 100% = 250 ÷ 5,000 × 100% = <b>5%</b>。</li>' +
      '<li><b>客单价</b> = 成交金额 ÷ 成交单数 = 25,000 ÷ 250 = <b>100 元</b>。</li>' +
      '<li><b>ROI（投入产出比）</b> = 成交金额 ÷ 推广花费 = 25,000 ÷ 2,000 = <b>12.5</b>（即每投入 1 元带来 12.5 元成交）。</li>' +
      '<li><b>每单获客成本</b> = 推广花费 ÷ 成交单数 = 2,000 ÷ 250 = <b>8 元</b>。</li></ul>'
  };

  /* ---------------- D4 数字营销判断（15 分） ---------------- */
  const d4 = {
    id: 'mkt-4', title: '数字营销判断题', pts: 15, time: '约 3 分钟',
    brief: '判断下列说法是否正确。<b>每小题 3 分，共 5 小题</b>。',
    mount(el) {
      el.innerHTML =
        tf(1, '市场细分就是把整体市场划分为若干个需求不同的子市场。', 'mkt4q1') +
        tf(2, '数字营销只需要追求流量，无需关注转化率和客户留存。', 'mkt4q2') +
        tf(3, '优质的短视频营销内容应明确目标用户，并突出产品或服务的核心卖点。', 'mkt4q3') +
        tf(4, '企业微信社群运营属于私域流量运营的一种方式。', 'mkt4q4') +
        tf(5, '点击率越高，商品一定越好卖，可以不看转化率。', 'mkt4q5');
      u.bindRadios(el);
      const R = n => u.getRadio(el, n);
      return {
        grade() {
          return u.grade([
            { label: '第 1 题：正确。市场细分是按需求差异划分整体市场', ok: R('mkt4q1') === 0, pts: 3 },
            { label: '第 2 题：错误。数字营销既要流量也要转化与留存', ok: R('mkt4q2') === 1, pts: 3 },
            { label: '第 3 题：正确。优质内容应明确目标用户并突出卖点', ok: R('mkt4q3') === 0, pts: 3 },
            { label: '第 4 题：正确。微信社群属于私域流量运营', ok: R('mkt4q4') === 0, pts: 3 },
            { label: '第 5 题：错误。点击率高不代表转化好，需关注转化率', ok: R('mkt4q5') === 1, pts: 3 }
          ]);
        }
      };
    },
    solution: '<h5>解析</h5><ul>' +
      '<li><b>正确</b>。市场细分依据消费者需求、行为、人口特征等差异，把整体市场划分为若干子市场。</li>' +
      '<li><b>错误</b>。流量只是起点，营销最终要看转化率、复购率与客户留存，否则流量成本高而收益低。</li>' +
      '<li><b>正确</b>。短视频营销内容要在前几秒抓住目标用户注意力，突出核心卖点与行动号召。</li>' +
      '<li><b>正确</b>。微信社群、公众号、企业微信等可反复免费触达用户，是典型的私域流量运营。</li>' +
      '<li><b>错误</b>。点击率高但转化率低，说明落地页或商品与用户预期不匹配，必须结合转化率综合评估。</li></ul>'
  };

  JX.registerModule({
    id: 'mkt', name: '数字营销', icon: '📱',
    desc: 'STP 与 4P、数字营销方式匹配、营销数据指标计算、数字营销判断',
    tasks: [d1, d2, d3, d4]
  });
})();
