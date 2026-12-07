# 번역 원본표(*.txt) → ../i18n-dict.js
import glob, json, os
here = os.path.dirname(os.path.abspath(__file__))
LANGS = ["en", "ja", "zh-TW", "de", "pt-BR", "id", "es", "fr", "ru"]
D = {l: {} for l in LANGS}
for f in sorted(glob.glob(os.path.join(here, "*.txt"))):
    for n, line in enumerate(open(f, encoding="utf-8"), 1):
        line = line.rstrip("\n")
        if not line.strip(): continue
        c = [x.strip() for x in line.split("¦")]
        if len(c) != 10: raise SystemExit(f"{os.path.basename(f)}:{n} 칸 수 {len(c)}")
        ko = c[0]
        for l, v in zip(LANGS, c[1:]):
            if ko in D[l] and D[l][ko] != v: raise SystemExit(f"중복 다른 번역: {ko}")
            D[l][ko] = v
out = "// 자동 생성 파일: i18n-src/*.txt 를 고친 뒤 python3 i18n-src/build.py 실행\nwindow.I18N_DICT = " + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + ";\n"
open(os.path.join(here, "..", "i18n-dict.js"), "w", encoding="utf-8").write(out)
print(len(D["en"]), "keys,", len(out.encode()) // 1024, "KB")
