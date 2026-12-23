import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cliRoot = path.resolve(__dirname, '..');
const sourceSkill = path.resolve(cliRoot, '..', '..', 'skills', 'mad-scientist');
const destSkill = path.resolve(cliRoot, 'skills', 'mad-scientist');

if (!existsSync(path.join(sourceSkill, 'SKILL.md'))) {
  throw new Error(`Cannot locate source skill bundle at ${sourceSkill}`);
}

rmSync(destSkill, { recursive: true, force: true });
mkdirSync(path.dirname(destSkill), { recursive: true });
cpSync(sourceSkill, destSkill, { recursive: true });
console.log(`Bundled skill into ${path.relative(cliRoot, destSkill)}`);
