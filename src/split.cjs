// 자주 안 바뀌는 것(three·수파베이스·QR)은 vendor.js로 따로: 새로 배포해도 다시 받지 않게
const es = require('./node_modules/esbuild'), fs = require('fs');
const src = fs.readdirSync('.').filter((f) => /\.js$/.test(f) && !/^(bundle|part_|vendor|toss|main_toss|mockclaude)/.test(f)), txt = src.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const names = [...new Set([...txt.matchAll(/THREE\.([A-Za-z]\w*)/g)].map((m) => m[1]))].sort();
const MOD = {}; const T = require.resolve('three'); const mods = [...new Set([...txt.matchAll(/^import .*? from '((?:three\/|@supabase|qrcode)[^']+)'/gm)].map((m) => m[1]))].sort();
const all = require('fs').existsSync('node_modules/three/build/three.module.js') ? fs.readFileSync('node_modules/three/build/three.module.js', 'utf8') + fs.readFileSync('node_modules/three/build/three.core.js', 'utf8') : '';
const ok = names.filter((n) => !all || new RegExp('\\b' + n + '\\b').test(all));
let e = `import { ${ok.join(', ')} } from 'three';\n`; mods.forEach((m, i) => { e += `import * as m${i} from '${m}';\n`; });
e += `window.__V = { 'three': { ${ok.join(', ')} }, ${mods.map((m, i) => `'${m}': m${i}`).join(', ')} };\n`;
const opt = { bundle: true, minify: true, format: 'iife', target: 'es2020', charset: 'utf8', logLevel: 'warning' };
es.buildSync({ ...opt, stdin: { contents: e, resolveDir: __dirname }, outfile: 'vendor.js' });
const plug = { name: 'v', setup(b) { b.onResolve({ filter: /^(three($|\/)|@supabase|qrcode)/ }, (a) => ({ path: a.path, namespace: 'v' })); b.onLoad({ filter: /.*/, namespace: 'v' }, (a) => { if (a.path !== 'three' && !mods.includes(a.path)) throw new Error('vendor에 없음: ' + a.path); return { contents: `const v = window.__V[${JSON.stringify(a.path)}]; module.exports = Object.assign({}, v); Object.defineProperty(module.exports, '__esModule', { value: true });`, loader: 'js' }; }); } };
es.build({ ...opt, entryPoints: ['main.js'], outfile: 'bundle.app.js', plugins: [plug] }).then(() => { console.log('나눔', ok.length, mods.join(' '), fs.statSync('vendor.js').size, fs.statSync('bundle.app.js').size); });
