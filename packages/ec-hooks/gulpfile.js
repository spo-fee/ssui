const fs = require('node:fs');
const path = require('node:path');
const gulp = require('gulp');
const ts = require('typescript');
const commonConfig = require('../../gulpfile');

// 仅调整本包的 ESM 及声明文件，源码继续使用 Dumi 和 Jest 支持的 TS 模块路径。
async function finalizeESM() {
  const root = path.resolve('es');
  for (const name of fs.readdirSync(root, { recursive: true })) {
    if (!/\.(js|d\.ts)$/.test(name)) {
      continue;
    }
    const file = path.join(root, name);
    const dir = path.dirname(file);
    let code = fs.readFileSync(file, 'utf8');
    const { importedFiles } = ts.preProcessFile(code, true, true);
    // 从后往前补全文件名，避免前一个替换改变后续的位置。
    for (const { fileName, pos, end } of importedFiles.reverse()) {
      if (!fileName.startsWith('.') || path.extname(fileName)) {
        continue;
      }
      const target = require.resolve(path.resolve(dir, fileName));
      const suffix = path.relative(dir, target).split(path.sep).join('/');
      const specifier = suffix.startsWith('../') ? suffix : `./${suffix}`;
      code = code.slice(0, pos + 1) + specifier + code.slice(end + 1);
    }
    fs.writeFileSync(file, code);
  }
  fs.writeFileSync(path.join(root, 'package.json'), '{"type":"module"}\n');
}

exports.default = gulp.series(commonConfig.default, finalizeESM);
