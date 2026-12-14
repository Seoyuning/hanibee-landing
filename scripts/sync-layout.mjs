// index.html의 공통 영역을 각 정적 페이지와 동기화한다.
// node scripts/sync-layout.mjs [--check]  (서비스와 별도 배포, 빌드 의존성 없음)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const template = readFileSync(join(root, "index.html"), "utf8");
const check = process.argv.includes("--check");
const sections = ["header", "footer"].map((name) => {
  const pattern = new RegExp(`<!-- shared-${name} -->[\\s\\S]*?<!-- /shared-${name} -->`);
  const text = template.match(pattern)?.[0];
  if (!text) throw new Error(`index.html 공통 ${name} 영역이 없습니다.`);
  return { name, text, pattern };
});

for (const name of ["notice", "support", "faq", "terms", "privacy"]) {
  const path = join(root, name + ".html");
  const source = readFileSync(path, "utf8");
  let html = source;
  for (const section of sections) {
    if (!section.pattern.test(html))
      throw new Error(`${name}.html 공통 ${section.name} 표시가 없습니다.`);
    html = html.replace(section.pattern, () => section.text);
  }
  if (html === source) continue;
  if (check) {
    console.error(name + ".html 공통 영역이 index.html과 다릅니다.");
    process.exitCode = 1;
  } else {
    writeFileSync(path, html);
  }
}
