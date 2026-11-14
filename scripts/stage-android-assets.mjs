/**
 * Salin aset web Android (hasil `npx cap sync android`) ke folder DI LUAR OneDrive.
 * Alasan: OneDrive mengubah file di android/app/src/main/assets menjadi "ReparsePoint",
 * sehingga Gradle gagal ("Cannot snapshot … not a regular file").
 * android/app/build.gradle membaca aset dari folder tujuan ini.
 */
import { cpSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const src = 'android/app/src/main/assets';
const base = process.env.LOCALAPPDATA;
if (!base) throw new Error('LOCALAPPDATA tidak ditemukan (skrip ini untuk Windows).');
const dest = join(base, 'jembatan-fungsi-build', 'assets');
if (!existsSync(join(src, 'public', 'index.html'))) throw new Error('Jalankan dulu: npm run build && npx cap sync android');

rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, { recursive: true, dereference: true });
console.log(`Aset Android disalin ke ${dest}`);
