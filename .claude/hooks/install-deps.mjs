// Instala as dependências quando faltam ou quando o package-lock.json mudou.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const stamp = path.join(root, 'node_modules', '.forgecon-lock-hash');
const hash = createHash('sha256').update(readFileSync(path.join(root, 'package-lock.json'))).digest('hex');

if (!existsSync(stamp) || readFileSync(stamp, 'utf8') !== hash) {
  // shell: true é necessário para o npm.cmd no Windows.
  const result = spawnSync('npm ci --no-audit --no-fund', { cwd: root, shell: true, encoding: 'utf8' });
  if (result.status === 0) {
    writeFileSync(stamp, hash);
    console.log('Dependências instaladas com npm ci.');
  } else {
    // Não bloqueia a sessão: a IA recebe o aviso e pode corrigir.
    console.log(`npm ci falhou. Rode manualmente.\n${(result.stderr || result.error?.message || '').slice(-1000)}`);
  }
}
