// Copies Brick Nova web assets (including bundled fonts/) from src/ into ios-app/www/.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '../..');
const srcDir = resolve(root, 'src');
const wwwDir = resolve(root, 'ios-app/www');

rmSync(wwwDir, { recursive: true, force: true });
mkdirSync(wwwDir, { recursive: true });
cpSync(srcDir, wwwDir, { recursive: true });
console.log('Synced src/ -> ios-app/www/');
