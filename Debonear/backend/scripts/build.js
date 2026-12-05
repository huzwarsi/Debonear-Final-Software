import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, process.argv[2] || `dist/release-${Date.now()}`);
if (existsSync(output)) throw new Error('Choose a new output directory to avoid stale files.');

function checkJavaScript(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) checkJavaScript(path);
    else if (entry.name.endsWith('.js')) execFileSync(process.execPath, ['--check', path]);
  }
}
checkJavaScript(join(root, 'src'));
execFileSync(process.execPath, ['--check', join(root, 'server.js')]);
mkdirSync(output, { recursive: true });
// Explicit deployment allowlist: never copy .env, seeds, dumps or node_modules.
for (const name of ['src', 'public', 'server.js', 'package.json', 'package-lock.json', 'prisma/schema.prisma', 'prisma/migrations', 'scripts/build.js']) {
  const destination = join(output, name);
  mkdirSync(dirname(destination), { recursive: true });
  cpSync(join(root, name), destination, {
    recursive: true,
    filter: (source) => !source.split(/[\\/]/).some((part) => part.startsWith('.env') || part === 'node_modules' || /\.(pem|key|log|map)$/i.test(part)),
  });
}
console.log(`Backend source package ready (syntax checked): ${output}`);
