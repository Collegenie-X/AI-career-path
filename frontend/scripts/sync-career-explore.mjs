#!/usr/bin/env node
/**
 * 커리어 탐색(/jobs/explore) = 모바일 앱(teenpath/mobile) 「찾기」 화면을 그대로 웹에 싣는다.
 *
 * 모바일 소스와 모바일 JSON(src/content/generated/axis/*)을 Expo 웹으로 빌드해
 * public/career-explore 에 복사한다. 웹은 이 결과를 /jobs/explore 안에 띄우므로
 * UI와 JSON이 모바일과 한 벌이다. 모바일 화면이나 JSON을 고친 뒤 이 스크립트를 다시 돌린다.
 *
 *   pnpm sync:career-explore
 *   MOBILE_DIR=/path/to/teenpath/mobile pnpm sync:career-explore
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** 웹에서 모바일 빌드가 열리는 하위 경로. next.config.mjs 의 rewrites 와 같아야 한다. */
const BASE_URL = '/career-explore';

const frontendDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const mobileDir = resolve(process.env.MOBILE_DIR ?? join(frontendDir, '..', '..', 'teenpath', 'mobile'));
const outDir = join(frontendDir, 'public', BASE_URL.slice(1));

if (!existsSync(join(mobileDir, 'app.config.js'))) {
  console.error(`모바일 프로젝트를 찾지 못했어요: ${mobileDir}\nMOBILE_DIR 로 teenpath/mobile 경로를 넘겨 주세요.`);
  process.exit(1);
}

rmSync(outDir, { recursive: true, force: true });

console.log(`📦 모바일 웹 빌드: ${mobileDir} → ${outDir}`);
const result = spawnSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', outDir, '--clear'], {
  cwd: mobileDir,
  stdio: 'inherit',
  env: { ...process.env, EXPO_WEB_BASE_URL: BASE_URL, EXPO_PUBLIC_EMBED: 'career-explore' },
});
if (result.status !== 0) process.exit(result.status ?? 1);

// 어떤 모바일 커밋으로 만든 빌드인지 남긴다.
const git = (args) => spawnSync('git', args, { cwd: mobileDir, encoding: 'utf8' }).stdout.trim();
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else files.push(path);
  }
};
walk(outDir);
const bytes = files.reduce((sum, file) => sum + statSync(file).size, 0);
writeFileSync(
  join(outDir, 'build-info.json'),
  `${JSON.stringify(
    {
      source: 'teenpath/mobile',
      commit: git(['rev-parse', '--short', 'HEAD']),
      dirty: git(['status', '--porcelain', '--', 'src', 'app.json', 'app.config.js']).length > 0,
      builtAt: new Date().toISOString(),
      files: files.length,
      megabytes: Number((bytes / 1024 / 1024).toFixed(1)),
    },
    null,
    2,
  )}\n`,
);
console.log(`✅ 완료: 파일 ${files.length}개, ${(bytes / 1024 / 1024).toFixed(1)}MB`);
