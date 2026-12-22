// 구글 플레이·앱스토어 앱(Capacitor) 전용 연결. 웹(body-sign.vercel.app)에서는 아무것도 안 해요.
// 아이폰(앱스토어): 광고 없음(애드몹 플러그인 자체를 아이폰 앱에 안 넣어요 — capacitor.config.json ios.includePlugins),
//   인쇄/PDF 버튼은 숨겨요(아이폰 앱 화면에서는 window.print가 동작하지 않아서, 안 되는 버튼을 보여 주지 않으려고).
// - 뒤로가기 버튼: 사진 크게 보기를 닫거나 화면의 ‹ 버튼을 누른 것처럼, 첫 화면이면 앱 종료
// - 백업 파일 저장: 공유 창을 열어 드라이브·카카오톡 등에 저장
// - 백업 코드 복사: 앱 클립보드 사용
// - 인쇄/PDF: 안드로이드 인쇄 화면(“PDF로 저장” 포함)
// - 광고: 화면 맨 아래 작은 배너 하나만 (전면·보상형 광고 없음).
//   건강 기록 앱이라 맞춤 광고를 끄고(npa) 일반 광고만 받아요. 기록 내용은 광고에 전혀 쓰이지 않아요.
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var P = C.Plugins;
  var IOS = C.getPlatform && C.getPlatform() === "ios";

  if (IOS) {
    // 노치·홈 바 여백(env(safe-area-inset-*))이 계산되도록
    var vp = document.querySelector('meta[name="viewport"]');
    if (vp && !/viewport-fit/.test(vp.content)) vp.content += ", viewport-fit=cover";
    var st = document.createElement("style");
    st.textContent = "#btn-print{display:none!important}";
    document.head.appendChild(st);
  }

  // 뒤로가기
  if (P.App) P.App.addListener("backButton", function () {
    var b = document.getElementById("pv-close") || document.getElementById("btn-back-report") || document.getElementById("btn-back-checkup") || document.getElementById("btn-back");
    if (b) b.click(); else P.App.exitApp();
  });

  // 복사
  if (P.Clipboard && navigator.clipboard) {
    try {
      navigator.clipboard.writeText = function (t) { return P.Clipboard.write({ string: String(t) }); };
    } catch (e) {}
  }

  // 인쇄
  if (P.Printer) window.print = function () { P.Printer.print({ name: "바디시그널" }).catch(function () {}); };

  // 백업 파일(다운로드 링크) → 파일로 만들어 공유 창 열기
  var click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    var a = this;
    if (!(a.download && /^blob:/.test(a.href) && P.Filesystem && P.Share)) return click.apply(a, arguments);
    var name = a.download, href = a.href;
    fetch(href).then(function (r) { return r.text(); }).then(function (text) {
      return P.Filesystem.writeFile({ path: name, data: text, directory: "CACHE", encoding: "utf8" });
    }).then(function (res) {
      return P.Share.share({ title: name, files: [res.uri], dialogTitle: window.I18N ? I18N.tr("백업 파일 저장할 곳 고르기") : "백업 파일 저장할 곳 고르기" });
    }).catch(function () {});
  };

  // 하단 배너 광고
  var BANNER_ID = "ca-app-pub-8091759783636411/6705534096"; // 애드몹 → 앱 → 바디시그널 → 광고 단위 → 배너
  var A = IOS ? null : P.AdMob;
  if (A) A.initialize({}).then(function () {
    A.addListener("bannerAdSizeChanged", function (sz) {
      document.documentElement.style.setProperty("--adh", ((sz && sz.height) || 0) + "px");
    });
    return A.showBanner({ adId: BANNER_ID, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0, npa: true });
  }).catch(function () {});
})();
