/**
 * Terbitkan versi web ke GitHub Pages (cabang gh-pages).
 * Jalankan: npm run web:deploy   (otomatis menjalankan vite build lebih dulu)
 * Hasil: https://alyaamarine.github.io/aplikasi-jembatan-fungsi-2225250224/
 *
 * Isi dist/ disalin ke folder sementara di luar OneDrive, dijadikan satu commit,
 * lalu di-push paksa ke cabang gh-pages (cabang ini hanya berisi hasil build).
 */
import { execFileSync } from 'node:child_process';
import { cpSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const git = (args, cwd) => execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();

if (!existsSync('dist/index.html')) throw new Error('dist/ belum ada. Jalankan: npx vite build');
const remote = git(['remote', 'get-url', 'origin'], process.cwd());
const version = JSON.parse(execFileSync('node', ['-p', 'JSON.stringify(require("./package.json").version)']).toString());
const source = git(['rev-parse', '--short', 'HEAD'], process.cwd());

const dir = join(tmpdir(), 'jembatan-fungsi-gh-pages');
rmSync(dir, { recursive: true, force: true });
cpSync('dist', dir, { recursive: true });
writeFileSync(join(dir, '.nojekyll'), ''); // GitHub Pages: sajikan file apa adanya

git(['init', '-q', '-b', 'gh-pages'], dir);
git(['add', '-A'], dir);
git(['commit', '-q', '-m', `Versi web ${version} (dari commit ${source})`], dir);
git(['remote', 'add', 'origin', remote], dir);
execFileSync('git', ['push', '-f', 'origin', 'gh-pages'], { cwd: dir, stdio: 'inherit' });
rmSync(dir, { recursive: true, force: true });
console.log(`\nVersi web ${version} diterbitkan ke cabang gh-pages.`);
