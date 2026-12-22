// 웹 index.html을 앱 안에 넣을 www 폴더로 복사하고, 앱 전용 연결(bridge.js)을 넣어요.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..'), out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
const swap = (from, to) => {
  if (!html.includes(from)) throw new Error('index.html에서 찾지 못함: ' + from);
  html = html.split(from).join(to);
};
// 앱에 맞는 안내 문구
swap('기록은 이 폰의 이 브라우저에만 저장돼요.', '기록은 이 폰의 앱 안에만 저장돼요.');
swap('백업 파일을 저장했어요. 다운로드 폴더를 확인해주세요.', '공유 창에서 백업 파일을 보관할 곳(드라이브, 카카오톡 나에게 등)을 골라주세요.');
// 공유 탭은 아직 실제로 다른 사람에게 보내지 않으므로 앱에서는 숨겨요 (구글 플레이 정책: 없는 기능을 있는 것처럼 보이면 안 됨)
swap('[["checklist","오늘"],["history","통계"],["sharing","공유"]]', '[["checklist","오늘"],["history","통계"]]');
// 상태바·내비게이션 바에 가리지 않게 여백을 줘요. bridge.js는 앱 코드보다 먼저 불러요.
swap('</head>', `<style>
body{padding-top:calc(24px + max(env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)));padding-bottom:calc(24px + var(--adh,0px) + max(env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))}
.photo-viewer{padding-bottom:calc(16px + var(--adh,0px) + env(safe-area-inset-bottom,0px))}
@media print{body{padding:0}}
</style>
<script src="bridge.js"></script>
</head>`);
// 앱 시작 로딩 화면(검정 배경 + 작은 로고 + 5칸 로딩바)을 <body> 바로 뒤에 넣어요. 안드로이드·아이폰 앱에서만 보여요.
if (!/<body[^>]*>/.test(html)) throw new Error('index.html에서 <body>를 찾지 못함');
html = html.replace(/<body[^>]*>/, m => m + '\n' + fs.readFileSync(path.join(__dirname, 'splash-loader.html'), 'utf8'));
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.copyFileSync(path.join(__dirname, 'splash-logo.png'), path.join(out, 'splash-logo.png'));
fs.copyFileSync(path.join(__dirname, 'bridge.js'), path.join(out, 'bridge.js'));
['i18n.js', 'i18n-dict.js'].forEach(f => fs.copyFileSync(path.join(src, f), path.join(out, f)));
console.log('copied web files to native/www');
