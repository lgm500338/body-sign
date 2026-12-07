// 바디시그널 다국어 지원
// 화면을 그린 뒤 한국어 글자를 찾아 고른 언어로 바꿔요 (I18N.apply).
// 기록은 항상 한국어 이름으로 저장되므로 언어를 바꿔도 기록은 그대로예요.
(function () {
  var LANGS = [
    ["ko", "한국어"], ["en", "English"], ["ja", "日本語"], ["zh-TW", "繁體中文"], ["de", "Deutsch"],
    ["pt-BR", "Português"], ["id", "Bahasa Indonesia"], ["es", "Español"], ["fr", "Français"], ["ru", "Русский"],
  ];
  var D = window.I18N_DICT || {};
  var KEY = "bodysign_lang";
  var HANGUL = /[가-힣]/;
  var WD = "일월화수목금토";

  function has(l) { return LANGS.some(function (x) { return x[0] === l; }); }
  function pick() {
    try { var s = localStorage.getItem(KEY); if (s && has(s)) return s; } catch (e) {}
    var list = navigator.languages || [navigator.language || "ko"];
    for (var i = 0; i < list.length; i++) {
      var l = String(list[i] || "").toLowerCase();
      if (l.indexOf("ko") === 0) return "ko";
      if (l.indexOf("zh") === 0) return "zh-TW";
      if (l.indexOf("in") === 0) return "id";
      if (l.indexOf("pt") === 0) return "pt-BR";
      for (var j = 0; j < LANGS.length; j++) if (l.indexOf(LANGS[j][0]) === 0) return LANGS[j][0];
    }
    return list.length && String(list[0]).toLowerCase().indexOf("ko") !== 0 ? "en" : "ko";
  }
  var LANG = pick();
  var MISS = null; // 번역 빠진 글자 모으기 (점검용)

  function fill(tpl, args) { return String(tpl).replace(/\{(\d)\}/g, function (_, i) { return args[+i] != null ? args[+i] : ""; }); }
  function dict() { return D[LANG] || {}; }

  // 날짜는 각 나라 방식으로
  function mkDate(mo, d, wd) {
    var y = new Date().getFullYear();
    var cands = [y, y - 1, y + 1];
    for (var i = 0; i < cands.length; i++) {
      var dt = new Date(cands[i], mo - 1, d);
      if (wd == null || dt.getDay() === WD.indexOf(wd)) return dt;
    }
    return new Date(y, mo - 1, d);
  }
  function fmt(dt, opt) { try { return new Intl.DateTimeFormat(LANG, opt).format(dt); } catch (e) { return dt.toDateString(); } }

  var PATS = [
    [/^오늘 기록 저장 \((\d+)\)$/, "오늘 기록 저장 ({0})"],
    [/^(.+) 기록 저장 \((\d+)\)$/, "{0} 기록 저장 ({1})"],
    [/^(.+) 기록 저장$/, "{0} 기록 저장"],
    [/^(.+) 기록을 수정하고 있어요\.$/, "{0} 기록을 수정하고 있어요."],
    [/^(.+) 기록을 추가하고 있어요\.$/, "{0} 기록을 추가하고 있어요."],
    [/^(.+) 기록이 저장됐어요\.$/, "{0} 기록이 저장됐어요."],
    [/^(\d+)일째 힘든 날이 이어지고 있어요\.$/, "{0}일째 힘든 날이 이어지고 있어요."],
    [/^'(.+)' 파일을 불러왔어요\. 아래 복원하기를 눌러주세요\.$/, "'{0}' 파일을 불러왔어요. 아래 복원하기를 눌러주세요."],
    [/^사진 (\d+)장을 넣지 못했어요\.$/, "사진 {0}장을 넣지 못했어요."],
    [/^최근 기록 요약 \(총 (\d+)회 체크\)$/, "최근 기록 요약 (총 {0}회 체크)"],
    [/^기록한 날 (\d+)일$/, "기록한 날 {0}일"],
    [/^(.+) 이상 (\d+)회$/, "{0} 이상 {1}회"],
    [/^(\d+)일째$/, "{0}일째"],
    [/^(\d+)일$/, "{0}일"],
    [/^(\d+)회$/, "{0}회"],
    [/^(\d+)개$/, "{0}개"],
    [/^(\d+)장$/, "{0}장"],
    [/^사진 (\d+)$/, "사진 {0}"],
    [/^근처 (.+)$/, "근처 {0}"],
    [/^(.+) 찾기$/, "{0} 찾기"],
    [/^(.+) 트랙$/, "{0} 트랙"],
    [/^(.+) 혈압$/, "{0} 혈압"],
    [/^(.+) 사진$/, "{0} 사진"],
    [/^(.+) 백업$/, "{0} 백업"],
    [/^평균 (.+)$/, "평균 {0}"],
    [/^최고 (.+)$/, "최고 {0}"],
    [/^최저 (.+)$/, "최저 {0}"],
    [/^혈압 (.+)$/, "혈압 {0}"],
    [/^강도 (.+)$/, "강도 {0}"],
  ];
  var SEPS = [" · ", ", ", " ~ ", " → "];

  function tr(s) {
    if (LANG === "ko" || s == null) return s;
    s = String(s);
    if (!HANGUL.test(s)) return s;
    var d = dict(), m, r;
    if (d[s] != null) return d[s];
    // 앞의 그림문자·기호
    if ((m = s.match(/^([^\p{L}\p{N}(\['"‹]+)(.+)$/u))) return m[1] + tr(m[2]);
    // 날짜
    if ((m = s.match(/^(\d{4})년 (\d{1,2})월$/))) return fmt(new Date(+m[1], +m[2] - 1, 1), { year: "numeric", month: "long" });
    if ((m = s.match(/^(\d{1,2})월 (\d{1,2})일$/))) return fmt(mkDate(+m[1], +m[2]), { month: "short", day: "numeric" });
    if ((m = s.match(/^(\d{1,2})월 (\d{1,2})일 \(([일월화수목금토])\)$/))) return fmt(mkDate(+m[1], +m[2], m[3]), { month: "short", day: "numeric", weekday: "short" });
    if ((m = s.match(/^(\d{1,2})\/(\d{1,2}) \(([일월화수목금토])\)$/))) return fmt(mkDate(+m[1], +m[2], m[3]), { month: "numeric", day: "numeric", weekday: "short" });
    // 문장 틀
    for (var i = 0; i < PATS.length; i++) {
      if ((m = s.match(PATS[i][0])) && d[PATS[i][1]] != null) return fill(d[PATS[i][1]], m.slice(1).map(tr));
    }
    if ((m = s.match(/^\(([^()]+)\)$/))) return "(" + tr(m[1]) + ")";
    // 나누어 번역
    for (var j = 0; j < SEPS.length; j++) {
      if (s.indexOf(SEPS[j]) > 0) return s.split(SEPS[j]).map(tr).join(SEPS[j]);
    }
    if ((m = s.match(/^(.+?)( ?)\(([^()]+)\)$/))) return tr(m[1]) + m[2] + "(" + tr(m[3]) + ")";
    if ((m = s.match(/^([^:]+): (.*)$/))) return tr(m[1]) + ": " + tr(m[2]);
    if ((m = s.match(/^(.+) ([↑↓])$/))) return tr(m[1]) + " " + m[2];
    if (MISS) MISS.add(s);
    return s;
  }

  // 미리 만든 문장 (HTML 포함) 틀 번역
  function t(key) {
    var args = [].slice.call(arguments, 1);
    var d = LANG === "ko" ? null : dict()[key];
    return fill(d != null ? d : key, args);
  }

  function apply(root) {
    document.documentElement.lang = LANG;
    document.title = LANG === "ko" ? "바디시그널 · Body Sign" : "Body Sign";
    if (LANG === "ko" || !root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p || p.closest("[data-notr],textarea,script,style")) return NodeFilter.FILTER_REJECT;
        return HANGUL.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      },
    });
    var list = [], n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (node) {
      var v = node.nodeValue, k = v.trim();
      var out = tr(k);
      if (out !== k) node.nodeValue = v.replace(k, out);
    });
    root.querySelectorAll("[placeholder],[title],[aria-label]").forEach(function (el) {
      ["placeholder", "title", "aria-label"].forEach(function (a) {
        var v = el.getAttribute(a);
        if (v && HANGUL.test(v)) el.setAttribute(a, tr(v));
      });
    });
  }

  function setLang(l) {
    if (!has(l)) return;
    LANG = l;
    try { localStorage.setItem(KEY, l); } catch (e) {}
  }

  window.I18N = {
    LANGS: LANGS, tr: tr, t: t, apply: apply, setLang: setLang,
    get lang() { return LANG; },
    langName: function () { for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === LANG) return LANGS[i][1]; return LANG; },
    collect: function () { MISS = new Set(); return MISS; },
  };
})();
