import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Penjaga encoding: file yang pernah dibaca/ditulis dengan encoding salah (mis. PowerShell 5.1)
 * memunculkan "mojibake" (contoh: titik tengah berubah menjadi A-sirkumfleks + titik tengah).
 * Juga melarang BOM yang merusak Gradle/JSON.
 * Pola ditulis dengan escape Unicode agar file ini sendiri tidak memuat karakter yang dicari.
 */
const ROOTS = ['src', 'content', 'tests/unit', 'tools', 'scripts', 'analisis'];
const EXT = /\.(js|jsx|mjs|json|css|py|md)$/;
const MOJIBAKE = /\u00C3[\u0080-\u00FF]|\u00C2[\u00A0\u00B7\u2013\u2014 ]|\u00E2\u20AC|\u00E2\u2020|\u00E2\u2030/;

function files(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (n === '__pycache__' || n === 'node_modules') return [];
    return statSync(p).isDirectory() ? files(p) : EXT.test(n) ? [p] : [];
  });
}

describe('encoding file sumber', () => {
  const all = [...ROOTS.flatMap(files), 'package.json', 'index.html', 'android/app/build.gradle'];
  it.each(all)('%s tanpa mojibake & tanpa BOM', (f) => {
    const buf = readFileSync(f);
    expect(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf, 'BOM ditemukan').toBe(false);
    const text = buf.toString('utf8');
    const m = text.match(MOJIBAKE);
    expect(m ? `${f}: "${m[0]}"` : null).toBeNull();
  });
});
