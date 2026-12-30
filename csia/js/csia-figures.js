/* <csia-figure name="…"> — shared, theme-aware study figures (light DOM, uses csia theme tokens). */
(function () {
  if (window.customElements && customElements.get('csia-figure')) return;

  var script = document.currentScript;
  if (script && !document.querySelector('link[data-csia-figures]')) {
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL('../css/csia-figures.css', script.src).href;
    link.setAttribute('data-csia-figures', '');
    document.head.appendChild(link);
  }

  var frac = function (a, b) { return '<span class="fx-frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var head = function (eyebrow, title, lead) {
    return '<div class="fx-eyebrow">' + eyebrow + '</div><div class="fx-title">' + title + '</div>' + (lead ? '<p class="fx-lead">' + lead + '</p>' : '');
  };
  var tile = function (tone, h, p, sub) {
    return '<div class="fx-tile" data-tone="' + tone + '"><div class="fx-h">' + h + '</div>' + (p ? '<p>' + p + '</p>' : '') + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div>';
  };
  var rows = function (list) {
    return '<div class="fx-rows">' + list.map(function (r) { return '<div class="fx-row" data-tone="' + r[0] + '"><b>' + r[1] + '</b><span>' + r[2] + '</span></div>'; }).join('') + '</div>';
  };


  // [open, close, high, low] in price units (higher = up); trend/after: 'up' | 'down' | 'both'
  function candles(trend, cs, after, ref) {
    var Y = function (v) { return Math.max(6, Math.min(124, 120 - v)); };
    var x0 = 60, step = 22, f = cs[0], o = '';
    var top = Y(Math.max(f[0], f[1])) - 4, bot = Y(Math.min(f[0], f[1])) + 4;
    var a = trend === 'down' ? [Math.max(8, top - 42), top] : [Math.min(122, bot + 42), bot];
    var m = (a[1] - a[0]) / 4;
    o += '<polyline class="cd-tr" points="8,' + a[0] + ' 18,' + (a[0] + m * 1.6) + ' 26,' + (a[0] + m * 1.1) + ' 36,' + (a[0] + m * 2.8) + ' 46,' + a[1] + '"/>';
    if (ref != null) o += '<line class="cd-ref" x1="' + (x0 - 12) + '" x2="' + (x0 + step * (cs.length - 1) + 12) + '" y1="' + Y(ref) + '" y2="' + Y(ref) + '"/>';
    cs.forEach(function (c, i) {
      var x = x0 + step * i, k = c[1] > c[0] ? 'cd-up' : c[1] < c[0] ? 'cd-dn' : 'cd-dj';
      var y1 = Y(Math.max(c[0], c[1])), y2 = Y(Math.min(c[0], c[1]));
      o += '<line class="' + k + '" x1="' + x + '" x2="' + x + '" y1="' + Y(c[2]) + '" y2="' + Y(c[3]) + '"/>';
      o += k === 'cd-dj' ? '<line class="cd-dj" x1="' + (x - 9) + '" x2="' + (x + 9) + '" y1="' + y1 + '" y2="' + y1 + '"/>'
        : '<rect class="' + k + '" x="' + (x - 6) + '" y="' + y1 + '" width="12" height="' + Math.max(3, y2 - y1) + '" rx="1.5"/>';
    });
    var l = cs[cs.length - 1], sx = x0 + step * (cs.length - 1) + 12, sy = Y(l[1]);
    var path = function (d, cls) {
      var e = Math.max(6, Math.min(124, sy + d * 40));
      return '<polyline class="' + cls + '" points="' + sx + ',' + sy + ' ' + (sx + 12) + ',' + (sy + (e - sy) * .45) + ' ' + (sx + 18) + ',' + (sy + (e - sy) * .3) + ' ' + (sx + 30) + ',' + e + '"/>';
    };
    if (after !== 'down') o += path(-1, 'cd-af up');
    if (after !== 'up') o += path(1, 'cd-af dn');
    return '<svg class="fx-chart" viewBox="0 0 ' + (sx + 36) + ' 130" aria-hidden="true">' + o + '</svg>';
  }
  function candleCard(name, dir, chart, n) {
    var t = n ? [['한', '두', '세'][n - 1] + ' 개봉', 'muted'] : { up: ['상승전환', 'danger'], down: ['하락전환', 'primary'], both: ['방향 미확정', 'muted'] }[dir];
    return '<div class="fx-candle"><div class="fx-candle-plot">' + chart + '</div><b>' + name + '</b><span class="fx-tag" data-tone="' + t[1] + '">' + t[0] + '</span></div>';
  }
  function candleGroup(title, items, showCount) {
    return '<div class="fx-candle-group"><div class="fx-h">' + title + '</div><div class="fx-candles">' +
      items.map(function (p) { return candleCard(p[0], p[1], candles(p[2], p[3], p[1], p[4]), showCount && p[3].length); }).join('') + '</div></div>';
  }

  // [name, turn, prior trend, candles, reference line]
  var CANDLES = [
    ['해머형', 'up', 'down', [[28, 36, 37, 4]]],
    ['교수형', 'down', 'up', [[96, 86, 97, 58]]],
    ['역전된 해머형', 'up', 'down', [[22, 30, 64, 21]]],
    ['유성형', 'down', 'up', [[74, 66, 104, 65]]],
    ['상승샅바형', 'up', 'down', [[14, 62, 68, 14]]],
    ['하락샅바형', 'down', 'up', [[100, 52, 100, 46]]],
    ['십자형', 'both', 'down', [[50, 50, 66, 34]]],
    ['장족십자형', 'both', 'down', [[55, 55, 92, 18]]],
    ['비석십자형', 'both', 'up', [[40, 40, 100, 40]]],
    ['상승장악형', 'up', 'down', [[55, 40, 62, 32], [36, 66, 74, 30]]],
    ['하락장악형', 'down', 'up', [[70, 86, 94, 62], [92, 54, 100, 48]]],
    ['상승잉태형', 'up', 'down', [[70, 34, 74, 28], [46, 56, 60, 42]]],
    ['하락잉태형', 'down', 'up', [[54, 88, 94, 48], [80, 70, 84, 64]]],
    ['관통형', 'up', 'down', [[72, 42, 77, 36], [30, 64, 70, 24]], 57],
    ['먹구름형', 'down', 'up', [[54, 82, 88, 48], [94, 64, 100, 58]], 68],
    ['상승반격형', 'up', 'down', [[68, 42, 72, 38], [26, 42, 44, 20]], 42],
    ['하락반격형', 'down', 'up', [[58, 82, 86, 52], [104, 82, 110, 80]], 82],
    ['샛별형', 'up', 'down', [[76, 46, 80, 40], [30, 34, 37, 26], [42, 68, 74, 40]], 61],
    ['석별형', 'down', 'up', [[62, 90, 94, 58], [102, 105, 108, 100], [92, 64, 96, 60]], 76],
    ['까마귀형', 'down', 'up', [[46, 76, 80, 42], [90, 96, 99, 88], [100, 66, 104, 62]]]
  ];
  function candleTabs() {
    var tab = function (key, label, on) {
      return '<button type="button" role="tab" data-tab="' + key + '" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '">' + label + '</button>';
    };
    var byCount = [1, 2, 3].map(function (n) {
      return candleGroup(['한', '두', '세'][n - 1] + ' 개봉', CANDLES.filter(function (p) { return p[3].length === n; }));
    }).join('');
    var byTrend = [['up', '상승전환 · 하락 추세 끝에서'], ['down', '하락전환 · 상승 추세 끝에서'], ['both', '방향 미확정 · 십자형']].map(function (g) {
      return candleGroup(g[1], CANDLES.filter(function (p) { return p[1] === g[0]; }), true);
    }).join('');
    return '<div class="fx-tabbed"><div class="fx-tabs" role="tablist" aria-label="패턴 분류 방식">' + tab('trend', '추세별', true) + tab('count', '봉 개수별', false) + '</div>' +
      '<div role="tabpanel" data-panel="trend">' + byTrend + '</div><div role="tabpanel" data-panel="count" hidden>' + byCount + '</div></div>';
  }

  var F = {
    'fisher-tobin': head('Economics · Fisher & Tobin', '돈의 흐름과 기업의 투자 유인') +
      '<div class="fx-block"><div class="fx-h"><small>01</small>피셔의 교환방정식</div>' +
      '<div class="fx-eq">M × V = P × Y <span class="op">→</span> <span class="hl">V = ' + frac('P × Y', 'M') + '</span></div>' +
      '<div class="fx-kv"><span><b>M</b>통화량</span><span><b>V</b>유통속도</span><span><b>P</b>물가 수준</span><span><b>Y</b>실질 생산량</span></div>' +
      '<p>명목 GDP가 일정하고 통화량만 늘면 <b>유통속도는 하락</b>합니다.</p></div>' +
      '<div class="fx-block" data-tone="accent"><div class="fx-h"><small>02</small>토빈의 q</div>' +
      '<div class="fx-eq">q = ' + frac('기업의 시장가치', '자본의 대체비용') + '</div>' +
      '<div class="fx-grid">' + tile('success', 'q &gt; 1', '자본을 새로 만드는 비용보다 시장 평가가 높음 → 신규투자 유인') + tile('warning', 'q &lt; 1', '신규투자보다 기존 자산 취득(M&amp;A)이 상대적으로 유리') + '</div></div>' +
      '<p class="fx-warn">q의 분자·분모는 같은 범위의 기업·자본을 비교해야 합니다.</p>' +
      '<p class="fx-note">기본 개념도 · 실제 투자에는 조정비용·기대수익 등도 영향을 줍니다.</p>',

    'dupont-roe': head('Valuation · DuPont Analysis', 'ROE는 왜 높아졌을까요?', '자기자본이익률(ROE) = 순이익 ÷ 자기자본') +
      '<div class="fx-eq big">ROE = ' + frac('순이익', '매출액') + '<span class="op">×</span>' + frac('매출액', '총자산') + '<span class="op">×</span>' + frac('총자산', '자기자본') + '</div>' +
      '<div class="fx-grid c4">' + tile('primary', '순이익률', '수익성') + tile('accent', '총자산회전율', '자산 활용 효율') + tile('warning', '재무레버리지', '자본구조') + '</div>' +
      '<div class="fx-block"><div class="fx-eq">예시: 10% × 0.5회 × 4배 = <span class="hl">ROE 20%</span></div><p>매출액과 총자산을 약분하면 순이익 / 자기자본만 남습니다.</p></div>' +
      '<p class="fx-warn">ROE 상승이 항상 좋은 것은 아닙니다. 부채 증가의 영향도 확인!</p>' +
      '<p class="fx-note">기간·평균잔액 등 각 비율의 산정 기준을 일관되게 사용합니다.</p>',

    'gordon': head('Valuation · Gordon Growth Model', '고든의 배당할인모형', '주식의 현재 가치 = 다음 해 예상 배당 ÷ (요구수익률 − 성장률)') +
      '<div class="fx-block"><div class="fx-eq big">P<sub>0</sub> <span class="op">=</span> ' + frac('D<sub>1</sub>', 'k − g') + ' <span class="op">=</span> ' + frac('D<sub>0</sub> × (1 + g)', 'k − g') + '</div></div>' +
      '<div class="fx-block"><div class="fx-h"><small>01</small>기호를 먼저 구분하세요</div><div class="fx-kv">' +
      '<span><b>P<sub>0</sub></b>현재 시점의 이론 주가</span><span><b>k</b>주식 투자자의 요구수익률</span>' +
      '<span><b>D<sub>0</sub></b>올해 배당금 (기준 배당)</span><span><b>g</b>매년 일정한 배당성장률</span>' +
      '<span><b>D<sub>1</sub></b>다음 해 예상 배당금 = D<sub>0</sub> × (1 + g)</span></div></div>' +
      '<div class="fx-block" data-tone="accent"><div class="fx-h"><small>02</small>올해 배당 1,000원 · g = 3% · k = 8%</div>' +
      '<div class="fx-flow"><span>다음 해 배당 = 1,000 × 1.03 = 1,030원</span><i>→</i><span>이론 주가 = 1,030 ÷ (0.08 − 0.03) = <b>20,600원</b></span></div></div>' +
      '<p class="fx-warn">적용 조건: k &gt; g · 배당이 영구히 일정한 비율로 성장. 분자는 다음 해 배당! k ≤ g이면 이 모형을 적용하지 않습니다.</p>' +
      '<p class="fx-note">g = ROE × (1 − 배당성향): ROE·유보율이 일정한 성장 가정에서 사용</p>',

    'sharpe-treynor-jensen': head('Performance · Risk-adjusted Return', '수익을 어떤 위험으로 나눴나요?') +
      '<div class="fx-block"><div class="fx-h">샤프지수</div><div class="fx-eq">' + frac('R<sub>p</sub> − R<sub>f</sub>', 'σ<sub>p</sub>') + '</div><p><b>총위험</b> 1단위당 초과수익 · 전체 포트폴리오 위험 반영</p></div>' +
      '<div class="fx-block" data-tone="accent"><div class="fx-h">트레이너지수</div><div class="fx-eq">' + frac('R<sub>p</sub> − R<sub>f</sub>', 'β<sub>p</sub>') + '</div><p><b>시장위험</b> 1단위당 초과수익 · 분산된 포트폴리오 비교에 활용</p></div>' +
      '<div class="fx-block" data-tone="success"><div class="fx-h">젠센 알파</div><div class="fx-eq">R<sub>p</sub> − [R<sub>f</sub> + β<sub>p</sub> × (R<sub>m</sub> − R<sub>f</sub>)]</div><p><b>CAPM 기준</b>을 얼마나 초과했는가 · 수익률 차이로 측정</p></div>' +
      '<div class="fx-kv"><span><b>R<sub>p</sub></b>포트폴리오 수익률</span><span><b>R<sub>m</sub></b>시장수익률</span><span><b>R<sub>f</sub></b>무위험수익률</span></div>' +
      '<p class="fx-warn">동일 기간·같은 지표끼리 비교! 분모 0 또는 음의 β는 별도 해석이 필요합니다.</p>',

    'ncr': head('Regulation · Capital Adequacy & Entry', '진입 자격과 위험 감당 능력은 별개') +
      '<div class="fx-block"><div class="fx-h">순자본비율 (NCR)</div><div class="fx-eq big">' + frac('영업용순자본 − 총위험액', '필요유지자기자본') + '<span class="op">× 100(%)</span></div>' +
      '<p>구 영업용순자본비율 = 영업용순자본 / 총위험액 × 100(%)</p></div>' +
      '<div class="fx-block" data-tone="warning"><div class="fx-h">경영개선 조치의 강도</div><div class="fx-flow"><span>권고</span><i>→</i><span>요구</span><i>→</i><span>명령</span></div>' +
      '<p>적용 비율·발동 요건·예외는 대상 업종과 현행 감독규정으로 확인합니다.</p></div>' +
      rows([['primary', '인가', '매매 · 중개 · 집합투자 · 신탁'], ['success', '등록', '자문 · 일임 (업무 유형별 특례·예외는 별도 확인)']]) +
      '<p class="fx-note">학습용 기본 체계 · 일반 사모집합투자업 등 등록 특례와 적용 기준을 구분하세요.</p>',

    'deposit-protection': head('01 · Protection', '은행에서 샀다고 모두 예금은 아닙니다') +
      '<ol class="fx-steps">' +
      '<li>' + tile('primary', '1. 어떤 상품인가요?', '예금 등 보호상품 / 펀드 등 투자상품 구분') + '</li>' +
      '<li>' + tile('accent', '2. 어떤 제도가 적용되나요?', '예금보험 / 별도 기금 / 국가 지급보장 확인') + '</li>' +
      '<li>' + tile('success', '3. 어떤 단위로 합산하나요?', '같은 금융회사 합산 · 상품별 별도 보호 확인') + '</li></ol>' +
      '<p class="fx-warn">투자상품의 가격 하락을 보전하는 제도가 아닙니다.</p>' +
      '<p class="fx-note">학습용 개념도 · 한도와 예외는 적용 시점의 공식 안내 확인</p>',

    'capital-market-map': head('02 · Capital Markets', '간판보다 실제 기능을 봅니다') +
      '<ol class="fx-steps tight">' +
      '<li>' + tile('primary', '무엇을? → 금융투자상품', '증권 / 파생상품 등 상품의 실질') + '</li>' +
      '<li>' + tile('accent', '어떻게? → 금융투자업', '매매 · 중개 · 집합투자 · 신탁 · 자문 · 일임') + '</li>' +
      '<li>' + tile('success', '누구에게? → 투자자 유형', '일반투자자 / 전문투자자 등 구분') + '</li></ol>' +
      '<div class="fx-callout"><b>같은 경제적 기능에는 같은 규제</b><span>포괄주의 · 기능별 규제 · 업무 확대 · 투자자 보호</span></div>' +
      '<p class="fx-warn">포괄주의 ≠ 모든 상품·영업행위의 무제한 허용</p>',

    'aml-decision': head('03 · Anti-Money Laundering', '서로 다른 세 질문, 각각 판단하세요') +
      tile('primary', 'CDD · 누구와 거래하나요?', '고객 신원 · 실제 소유자 · 거래 목적 확인', '금융회사의 확인 절차 / 위험에 따라 강화된 확인') +
      tile('accent', 'STR · 의심할 근거가 있나요?', '의심거래 → FIU 보고', '금액이 작아도 대상이 될 수 있음 / 보고 사실 누설 금지') +
      tile('success', 'CTR · 현금거래 기준에 해당하나요?', '법정 고액 현금거래 → FIU 보고', '의심 여부와 별개 / 일반 계좌이체와 구분') +
      '<div class="fx-callout"><b>CDD + STR + CTR이 함께 적용될 수 있습니다.</b></div>' +
      '<p class="fx-note">학습용 개념도 · 보고 기준과 합산 방식은 현행 규정 확인</p>',

    'objection-aml': head('Sales Practice · Customer &amp; Compliance', '고객 이해와 준법 절차를 함께') +
      '<div class="fx-grid">' +
      '<div class="fx-block"><div class="fx-h">고객 우려 대응 4단계</div><ol class="fx-steps tight">' +
      '<li>' + tile('primary', '1. 경청', '말을 끊지 않고 우려를 듣기') + '</li><li>' + tile('primary', '2. 인정', '고객의 감정·우려를 인정하기') + '</li>' +
      '<li>' + tile('primary', '3. 응답', '사실·위험·대안을 설명하기') + '</li><li>' + tile('primary', '4. 확인', '이해 여부와 남은 질문 확인') + '</li></ol></div>' +
      '<div class="fx-block" data-tone="accent"><div class="fx-h">AML · 서로 다른 세 절차</div><ol class="fx-steps tight">' +
      '<li>' + tile('accent', 'CDD · 고객 확인', '고객 신원·실제 소유자 등 확인') + '</li><li>' + tile('accent', 'STR · 의심거래 보고', '의심할 근거를 바탕으로 FIU 보고') + '</li>' +
      '<li>' + tile('accent', 'CTR · 고액 현금거래 보고', '법정 현금거래 기준에 따라 보고') + '</li></ol><p>세 제도는 동시에 적용될 수 있음</p></div></div>' +
      '<p class="fx-warn">인정은 허위 주장에 동의한다는 뜻이 아닙니다. 수익 보장으로 설득하지 마세요.</p>' +
      '<p class="fx-note">AML 금액 기준·합산 방식·예외는 적용 시점의 규정을 확인합니다.</p>',

    'underwriting': head('04 · Underwriting', '절차와 위험 부담을 나눠 봅니다') +
      '<div class="fx-flow"><span>발행 준비</span><i>→</i><span>수요예측·가격 결정</span><i>→</i><span>투자자 청약</span><i>→</i><span>배정·납입</span></div>' +
      '<div class="fx-h" style="color:var(--text-primary)">팔리지 않은 물량은 누가 부담할까요?</div>' +
      rows([['primary', '모집주선', '판매를 도움 / 잔량 인수 의무 없음'], ['accent', '잔액인수', '판매 후 미판매 잔량을 인수'], ['success', '총액인수', '먼저 전량 인수 후 투자자에게 판매']]) +
      '<p class="fx-note">일반 절차의 단순화 · 실제 일정, 공시, 계약 조건은 별도 확인</p>',

    'solicitation-code': head('KOFIA · 표준투자권유준칙 (제1조~제24조)', '투자권유·판매 절차 4단계 핵심 흐름') +
      '<ol class="fx-steps">' +
      '<li>' + tile('primary', '1. 방문목적 &amp; 투자자 구분 (제4조·제5조)', '일반·전문투자자 확인 · 주권상장법인 장외파생은 원칙적 일반투자자', '전문투자자의 일반투자자 전환 서면통지 → 정당한 사유 없으면 동의 의무') + '</li>' +
      '<li><div class="fx-grid">' +
      '<div class="fx-tile" data-tone="warning"><div class="fx-h">2-A. 권유 불원 / 정보 미제공</div><ul class="fx-list"><li>불원확인서 징구 (투자권유 불가)</li><li>일임·비지정형 금전신탁은 불가</li><li><b>파생상품등 → 적정성원칙 필수</b></li><li>정보 미제공 시 거래 제한 고지</li></ul></div>' +
      '<div class="fx-tile" data-tone="success"><div class="fx-h">2-B. 투자권유 희망 (적합성)</div><ul class="fx-list"><li>투자자정보 확인 (유효 12~24개월)</li><li>일임·신탁: 연1회 확인·분기 통지</li><li><b>신규·고령자 ELS/DLS 등</b> → 계약 전 적합성보고서 교부</li></ul></div>' +
      '</div></li>' +
      '<li><div class="fx-tile" data-tone="primary"><div class="fx-h">3. 설명의무 &amp; 상품별 특칙 (제12조~제16조)</div><ul class="fx-list"><li>단순확인 불가 → 자필·육성 진술 / 중요단어 2pt 이상 강조 / 위험도 적·황·녹 3색</li><li>장외파생(위험회피 목적만) · 외화증권(환위험) · 조건부자본증권(상각·전환·순위)</li></ul></div></li>' +
      '<li><div class="fx-tile" data-tone="accent"><div class="fx-h">4. 계약서류 교부·금지행위·자료제공 (제17조~제24조)</div><ul class="fx-list"><li>자문계약 7일 내 해제 고지 · 로보어드바이저 변경 사전고지 · 자료 요청 시 6영업일 내 제공</li></ul></div></li>' +
      '</ol><p class="fx-note">근거: 금융투자협회 표준투자권유준칙 (자본시장법 제50조 제1항)</p>',

    'company-governance': head('05 · Company Law', '누가 결정하고, 누가 실행할까요?') +
      rows([['primary', '주주총회', '법정 중요 사항 결정 · 이사 선임'], ['accent', '이사회', '중요 업무집행 결정 · 감독'], ['success', '대표이사', '회사를 대표 · 업무집행']]) +
      '<div class="fx-h" style="color:var(--text-primary)">특별결의 = 두 문턱 모두 통과</div>' +
      '<div class="fx-and"><div class="fx-stat"><small>출석 의결권</small><b>2/3 이상</b></div><i>AND</i><div class="fx-stat"><small>발행주식 총수</small><b>1/3 이상</b></div></div>' +
      '<div class="fx-block"><div class="fx-eq">예: 총 900주 · 출석 600주 → 찬성 최소 <span class="hl">400주</span></div></div>' +
      '<p class="fx-note">의결권 제외 등 예외가 없는 예시 · 법정 산정 방식은 별도 확인</p>',

    'tax-event': head('06 · Taxation', '세율 전에 ‘무슨 일이 있었는가?’') +
      tile('primary', '보유 중 수익을 받았다', '이자 → 이자소득 / 배당 → 배당소득') +
      '<div class="fx-tile" data-tone="accent"><div class="fx-h">팔았다</div><p>양도차익 → 양도소득 과세 여부 판단</p><p>양도가액 → 증권거래세 과세 여부 판단</p></div>' +
      tile('success', '대가 없이 재산을 받았다', '생전 이전 → 증여 / 사망에 따른 이전 → 상속') +
      '<p class="fx-warn">양도차익 ≠ 양도가액 · 손실 매도도 거래세 가능</p>' +
      '<p class="fx-note">시장 · 상품 · 납세자 · 과세연도에 따른 과세 및 면제 요건 확인</p>',

    'business-cycle': head('Business Cycle', '경기순환은 네 국면을 반복합니다') +
      '<div class="fx-block"><svg class="fx-chart" viewBox="0 0 720 270" role="img" aria-label="불황기, 회복기, 호황기, 후퇴기가 반복되는 경기순환 곡선. 저점에서 다음 저점까지가 순환주기, 정점과 저점의 차이가 변동폭">' +
      '<path class="grid" d="M30 60H660M30 190H660M190 40V230M340 40V230M490 40V230"/>' +
      '<path class="cv" d="M40 190C115 190 115 60 190 60S265 190 340 190S415 60 490 60S565 190 640 190"/>' +
      '<g><circle class="pt" cx="40" cy="190" r="5"/><circle class="pt" cx="190" cy="60" r="5"/><circle class="pt" cx="340" cy="190" r="5"/><circle class="pt" cx="490" cy="60" r="5"/><circle class="pt" cx="640" cy="190" r="5"/></g>' +
      '<text class="lb" x="40" y="214" text-anchor="middle">① 불황기</text><text class="lb" x="340" y="214" text-anchor="middle">① 불황기</text>' +
      '<text class="lb" x="104" y="116" text-anchor="end">② 회복기</text><text class="lb" x="404" y="116" text-anchor="end">② 회복기</text>' +
      '<text class="lb" x="190" y="48" text-anchor="middle">③ 호황기</text><text class="lb" x="490" y="48" text-anchor="middle">③ 호황기</text>' +
      '<text class="lb" x="276" y="116">④ 후퇴기</text><text class="lb" x="576" y="116">④ 후퇴기</text>' +
      '<path class="arl" d="M196 24H334M346 24H484"/><path class="ar" d="M334 19L342 24L334 29ZM484 19L492 24L484 29Z"/>' +
      '<text x="265" y="16" text-anchor="middle">수축기</text><text x="415" y="16" text-anchor="middle">확장기</text>' +
      '<path class="arl" d="M44 250H334"/><path class="ar" d="M44 245L36 250L44 255ZM334 245L342 250L334 255Z"/><text class="lb" x="190" y="244" text-anchor="middle">순환주기</text>' +
      '<path class="arl" d="M690 66V184"/><path class="ar" d="M685 66L690 58L695 66ZM685 184L690 192L695 184Z"/><text class="lb" x="702" y="130">변동폭</text>' +
      '</svg></div><p class="fx-note">저점에서 다음 저점까지가 순환주기이며, 정점과 저점 사이의 차이가 변동폭입니다.</p>',

    'macro-flow': head('Macro Flow', '경제가 움직이면, 숫자와 심리도 움직입니다') +
      '<ol class="fx-hsteps"><li><div class="fx-tile solid"><div class="fx-h">경기 국면</div><p>회복 → 호황<br>후퇴 → 불황</p></div></li>' +
      '<li>' + tile('primary', '금리·심리', '유동성<br>기대와 수요') + '</li><li>' + tile('success', '기업·주가', '이익 전망<br>할인율·가격') + '</li></ol>',

    'financial-system': head('Financial System', '돈이 필요한 곳과 투자하는 곳을 연결합니다') +
      '<div class="fx-and fx-and3"><div class="fx-tile" data-tone="primary" style="text-align:center"><div class="fx-h">자금 공급자</div><p>가계·투자자</p></div><i>→</i>' +
      '<div class="fx-stat"><small>은행·증권·보험</small><b>금융기관</b></div><i>←</i>' +
      '<div class="fx-tile" data-tone="success" style="text-align:center"><div class="fx-h">자금 수요자</div><p>기업·정부</p></div></div>',

    'cycle-schools': head('Theories of Business Cycles', '경기변동을 보는 질문이 시대별로 달라졌습니다') +
      '<div class="fx-timeline">' +
      [['primary', '1930년대 이후', 'Keynesian', '케인즈학파', '총수요 · 투자심리', '승수효과 · 재정정책'],
       ['accent', '1960~70년대', 'Monetarist', '통화주의학파', '통화량 · 화폐충격', '통화준칙 · 물가안정'],
       ['warning', '1970년대 이후', 'New Classical', '새고전학파', '합리적 기대', '루카스 비판 · 최적화'],
       ['success', '1980년대 이후', 'New Keynesian', '새케인즈학파', '가격·임금 경직성', '시장 불완전성 · 정책효과']].map(function (c) {
        return '<div><span class="when">' + c[1] + '</span><div class="fx-tile" data-tone="' + c[0] + '"><span class="en">' + c[2] + '</span><div class="fx-h">' + c[3] + '</div><p>' + c[4] + '</p><p class="sub">' + c[5] + '</p></div></div>';
      }).join('') + '</div>' +
      '<p class="fx-note">비교 포인트: 충격의 원인 · 기대의 역할 · 가격 조정 속도 · 정책 처방</p>',

    'stock-analysis': head('Stock Analysis', '가치를 볼까, 흐름을 볼까?') +
      '<div class="fx-grid">' +
      '<div class="fx-tile solid"><div class="fx-h">기본적 분석</div><p>경제 → 산업 → 기업</p><p>이익·위험 → <b>내재가치</b></p></div>' +
      '<div class="fx-tile" data-tone="accent"><div class="fx-h">기술적 분석</div><svg class="fx-chart" viewBox="0 0 200 50" aria-hidden="true" style="max-width:200px;margin:4px 0"><path class="cv" style="stroke:var(--accent)" d="M5 45L55 20L95 35L150 5L195 25"/></svg><p>가격·거래량 → <b>추세·심리</b></p></div></div>',

    'ddm-flow': head('Dividend Discount Model', '미래에 받을 배당을 오늘의 가치로 환산합니다') +
      '<ol class="fx-hsteps"><li><div class="fx-tile solid"><div class="fx-h">미래 배당</div><p>D<sub>1</sub>, D<sub>2</sub>, D<sub>3</sub> …<br>받을 현금흐름</p></div></li>' +
      '<li>' + tile('primary', '할인', '요구수익률 k<br>성장률 g와 비교') + '</li>' +
      '<li><div class="fx-tile" data-tone="success"><div class="fx-h">현재 주가</div><p class="fx-eq" style="line-height:1.6">P<sub>0</sub> = ' + frac('D<sub>1</sub>', 'k − g') + '</p></div></li></ol>' +
      '<p class="fx-warn">정률성장모형은 요구수익률(k)이 성장률(g)보다 커야 성립합니다.</p>',

    'listing-flow': head('Listing', '시장에 들어오는 길은 순서가 있습니다') +
      '<ol class="fx-hsteps"><li><div class="fx-tile solid"><div class="fx-h">상장 신청</div><p>발행인의 신청</p></div></li>' +
      '<li>' + tile('primary', '심사·공시', '요건과 정보 확인') + '</li><li>' + tile('accent', '공모·배정', '투자자에게 배분') + '</li><li>' + tile('success', '거래', '시장 진입') + '</li></ol>',

    'bond-rate': head('Bond Market', '금리가 오르면, 기존 채권 가격은?') +
      '<ol class="fx-hsteps"><li>' + tile('danger', '▲ 시장금리 상승', '새 상품의 수익률이 높아짐') + '</li>' +
      '<li>' + tile('primary', '▼ 기존 채권 가격 하락', '고정된 현금흐름의 상대 매력 감소') + '</li></ol>' +
      '<p class="fx-lead" style="margin:0">금리와 채권 가격은 <b>시소처럼 반대로</b> 움직입니다.</p>',

    'ethics-flow': head('Duty Ethics · Capital Markets Act', '고객 보호는 권유 전부터 사후관리까지 이어집니다', '고객우선 · 적합성 · 설명의무 · 이해상충 관리 · 기록 보존') +
      '<ol class="fx-hsteps">' +
      [['primary', '고객 확인', '목표 · 경험 · 위험감수능력'], ['primary', '상품 판단', '적합성 · 적정성<br>권유 여부 구분'], ['accent', '설명·기록', '위험 · 비용 · 계약자료 보존'], ['warning', '통제·관리', '선행매매 · 과당매매<br>정보차단 · 보고'], ['success', '사후관리', '분쟁 대응']].map(function (c, i) {
        return '<li><div class="fx-tile" data-tone="' + c[0] + '"><div class="fx-h"><span class="fx-num">' + (i + 1) + '</span>' + c[1] + '</div><p class="sub">' + c[2] + '</p></div></li>';
      }).join('') + '</ol>' +
      rows([['primary', '핵심 원칙', '고객 이익 우선 · 불공정영업 금지 · 비밀정보 보호 · 위반 시 보고와 기록']]),

    'tax-corp-flow': head('Securities Tax · Corporate Law', '거래와 회사 의사결정은 질문을 나눠 확인합니다', '무엇을 했는가 → 누가 결정하는가 → 어떤 요건인가 → 어떻게 기록하는가') +
      '<ol class="fx-hsteps">' +
      [['primary', '상황 분류', '거래 · 소득 · 자본<br>회사 의사결정'], ['primary', '기준 확인', '과세대상 · 납세자<br>자본금 · 주주권'], ['accent', '요건·절차', '신고 · 납부 · 기간<br>총회 · 이사회 · 등기'], ['success', '검토·기록', '증빙과 의사록<br>최신 법령 재확인']].map(function (c, i) {
        return '<li><div class="fx-tile" data-tone="' + c[0] + '"><div class="fx-h"><span class="fx-num">' + (i + 1) + '</span>' + c[1] + '</div><p class="sub">' + c[2] + '</p></div></li>';
      }).join('') + '</ol>' +
      rows([['warning', '기억할 구분', '세금의 성립·확정·소멸 ≠ 회사의 결의·집행·감독']]),

    'candle-atlas': head('Technical Analysis · Candlestick Pattern Atlas', '앞선 추세 → 봉차트 패턴 → 이후 흐름') +
      '<div class="fx-legend"><span><i class="sw up"></i>양봉·상승</span><span><i class="sw dn"></i>음봉·하락</span><span><i class="ln"></i>앞선 추세</span><span><i class="ln dash"></i>이후 흐름 예시</span><span><i class="ln dash ref"></i>몸통 중간·종가 기준</span></div>' +
      candleTabs() +
      '<div class="fx-block"><div class="fx-h">그림 읽는 순서</div><ol class="fx-list"><li>먼저 상승·하락 <b>추세</b> 확인</li><li>몸통의 <b>길이·포함 관계</b> 확인</li><li>보라 점선: 몸통 중간·종가 기준</li><li>점선: 이후 전환 흐름의 예시</li></ol>' +
      '<p class="fx-note" style="margin:8px 0 0">십자형은 시가와 종가가 유사해 그 자체로 전환 방향을 확정하지는 않습니다.</p></div>' +
      rows([['warning', '핵심', '같은 봉 모양도 <b>추세 위치</b>에 따라 이름과 해석이 달라집니다.']]) +
      '<p class="fx-warn">점선은 확정 예측이 아닙니다. 이후 봉·거래량으로 재확인하며 패턴만으로 수익을 보장하지 않습니다.</p>',

    'elliott-dow': head('Technical Analysis · Wave &amp; Trend', '추세와 조정의 순서를 읽습니다', '엘리어트 기본형: 상승 5파 + 조정 3파') +
      '<div class="fx-block"><svg class="fx-chart" viewBox="0 0 640 250" role="img" aria-label="엘리어트 파동 기본형: 1에서 5까지 상승 5파, a b c 하강 3파, 총 8개 파동">' +
      '<path class="ax" d="M30 20V220H620"/>' +
      '<path class="cv-up" d="M40 210L120 120L170 170L300 50L350 100L420 30"/>' +
      '<path class="cv-dn" d="M420 30L480 120L520 85L600 190"/>' +
      '<g><circle class="pt" cx="120" cy="120" r="4"/><circle class="pt" cx="170" cy="170" r="4"/><circle class="pt" cx="300" cy="50" r="4"/><circle class="pt" cx="350" cy="100" r="4"/><circle class="pt" cx="420" cy="30" r="4"/><circle class="pt" cx="480" cy="120" r="4"/><circle class="pt" cx="520" cy="85" r="4"/><circle class="pt" cx="600" cy="190" r="4"/></g>' +
      '<text class="lb" x="114" y="108">1</text><text class="lb" x="165" y="192">2</text><text class="lb" x="295" y="38">3</text><text class="lb" x="346" y="122">4</text><text class="lb" x="416" y="18">5</text>' +
      '<text class="lb" x="476" y="142">a</text><text class="lb" x="517" y="73">b</text><text class="lb" x="597" y="212">c</text>' +
      '<text class="up" x="60" y="40">상승시장: 5개의 파동</text><text class="dn" x="470" y="240">하강시장: 3개의 파동</text>' +
      '<text x="40" y="242">세로축: 가격 · 가로축: 시간 (설명용 예시)</text></svg>' +
      '<p style="text-align:center"><b>한 사이클은 총 8개의 파동으로 구성 (기본형)</b></p></div>' +
      '<p class="fx-warn">3파는 1·3·5파 중 가장 짧을 수 없음 ≠ 반드시 가장 김</p>' +
      rows([['success', '다우이론 강세', '매집 → 상승 → 과열'], ['danger', '다우이론 약세', '분산 → 공포 → 침체']]) +
      '<p class="fx-note">일반적 충격파의 개념도 · 예외 패턴은 구분하며 실제 시세 예측을 보장하지 않습니다.</p>',

    'yield-curve': head('Bonds · Yield Curve', '한 시점에서 서로 다른 만기를 비교', '세로축: 수익률 / 가로축: 잔존만기 (짧음 → 김)') +
      '<div class="fx-grid c4">' +
      [['우상향', 'M10 90C40 40 80 25 110 20', '장기 &gt; 단기'], ['우하향', 'M10 20C40 70 80 85 110 90', '장기 &lt; 단기'], ['평탄형', 'M10 55H110', '만기별 금리 유사'], ['낙타형', 'M10 90C40 15 80 15 110 90', '중간 만기가 높음']].map(function (c) {
        return '<div class="fx-mini"><div class="fx-h">' + c[0] + '</div><svg class="fx-chart" viewBox="0 0 120 100" role="img" aria-label="' + c[0] + ' 수익률곡선"><path class="ax" d="M6 6V96H116"/><path class="cv" d="' + c[1] + '"/></svg><p>' + c[2] + '</p></div>';
      }).join('') + '</div>' +
      '<p class="fx-lead" style="margin:0">같은 신용위험 등 비교 조건을 맞추고 <b>만기의 차이</b>를 봅니다. 곡선에는 향후 금리 기대뿐 아니라 기간 프리미엄·수급도 반영됩니다.</p>' +
      '<p class="fx-warn">우상향만으로 미래 금리 상승이나 경기 확장을 확정할 수 없습니다.</p>'
  };

  var seq = 0;
  customElements.define('csia-figure', class extends HTMLElement {
    connectedCallback() {
      var name = this.getAttribute('name');
      if (!F[name] || this.dataset.rendered === name) return;
      this.innerHTML = '<div class="fx">' + F[name] + '</div>';
      this.dataset.rendered = name;
      var uid = 'fx' + (++seq);
      this.querySelectorAll('.fx-tabbed').forEach(function (box, b) {
        var tabs = [].slice.call(box.querySelectorAll('[role=tab]'));
        var select = function (t) {
          tabs.forEach(function (x) {
            var on = x === t;
            x.setAttribute('aria-selected', on);
            x.tabIndex = on ? 0 : -1;
            box.querySelector('[data-panel="' + x.dataset.tab + '"]').hidden = !on;
          });
        };
        tabs.forEach(function (t, i) {
          var panel = box.querySelector('[data-panel="' + t.dataset.tab + '"]');
          t.id = uid + '-' + b + '-t' + i; panel.id = uid + '-' + b + '-p' + i;
          t.setAttribute('aria-controls', panel.id); panel.setAttribute('aria-labelledby', t.id);
          t.addEventListener('click', function () { select(t); });
          t.addEventListener('keydown', function (e) {
            var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
            if (!d) return;
            e.preventDefault();
            var n = tabs[(i + d + tabs.length) % tabs.length];
            select(n); n.focus();
          });
        });
      });
    }
  });
  window.CSIA_FIGURES = Object.keys(F);
})();
