import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const imagesDir = path.join(rootDir, 'public', 'images');
const tmpDir = path.join(rootDir, '.tmp-share-images');
const outPath = path.join(rootDir, '曦龙蒙台梭利之家-AI成长周报原型.html');

fs.mkdirSync(tmpDir, { recursive: true });

// 1. 压缩 6 张照片到 720px 宽、质量 76%，每张仅存一份 Base64 字典，大幅减小文件体积
const imageMap = {};
for (const file of fs.readdirSync(imagesDir)) {
  if (!file.endsWith('.jpg') && !file.endsWith('.jpeg') && !file.endsWith('.png')) continue;
  const srcPath = path.join(imagesDir, file);
  const dstPath = path.join(tmpDir, file.replace(/\.[^.]+$/, '.jpg'));
  try {
    execFileSync('sips', [
      '-Z', '720',
      '-s', 'format', 'jpeg',
      '-s', 'formatOptions', '76',
      srcPath,
      '--out', dstPath
    ], { stdio: 'ignore' });
  } catch {
    fs.copyFileSync(srcPath, dstPath);
  }
  const b64 = fs.readFileSync(dstPath).toString('base64');
  imageMap[`./images/${file}`] = `data:image/jpeg;base64,${b64}`;
}

// 2. 读取 Vite 打包后的 CSS 与 JS
const assetsDir = path.join(distDir, 'assets');
const assetFiles = fs.readdirSync(assetsDir);
const cssFile = assetFiles.find((f) => f.endsWith('.css'));
const jsFile = assetFiles.find((f) => f.endsWith('.js'));

if (!cssFile || !jsFile) {
  throw new Error('请先运行 vite build 生成 dist/assets 产物');
}

const cssContent = fs.readFileSync(path.join(assetsDir, cssFile), 'utf8');
let jsContent = fs.readFileSync(path.join(assetsDir, jsFile), 'utf8');

// 3. 将静态图片字符串字面量替换为共享字典引用（避免 21 次重复内联）
for (const urlPath of Object.keys(imageMap)) {
  const doubleQuoted = `"${urlPath}"`;
  const singleQuoted = `'${urlPath}'`;
  jsContent = jsContent.split(doubleQuoted).join(`__MONTESSORI_IMAGES__[${doubleQuoted}]`);
  jsContent = jsContent.split(singleQuoted).join(`__MONTESSORI_IMAGES__[${doubleQuoted}]`);
}

// 4. 避免内联 script 提前闭合
const safeJs = jsContent.replace(/<\/script/gi, '<\\/script');
const imageDictJson = JSON.stringify(imageMap);

// 5. 组装完全自包含的单文件 HTML（无需服务器、断网双击即用）
const html = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>曦龙蒙台梭利之家 · AI 成长周报小程序原型</title>
    <style>${cssContent}</style>
  </head>
  <body class="bg-[#EFECE6] text-[#2E322E] antialiased selection:bg-[#5B7A68]/20 selection:text-[#2E322E]">
    <div id="root"></div>
    <script>(function(){var __MONTESSORI_IMAGES__=${imageDictJson};${safeJs}})();</script>
  </body>
</html>
`;

fs.writeFileSync(outPath, html, 'utf8');
fs.rmSync(tmpDir, { recursive: true, force: true });

const sizeKB = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log(`Generated standalone shareable HTML: ${outPath} (${sizeKB} KB)`);
