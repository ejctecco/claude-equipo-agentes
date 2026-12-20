#!/usr/bin/env node
// Instala el equipo de agentes en la configuración global de Claude Code (~/.claude o $CLAUDE_CONFIG_DIR).
// Uso: node install.js [--force]
//   --force  sobrescribe archivos que ya existan (por defecto se saltean).
const fs = require('fs');
const path = require('path');
const os = require('os');

const force = process.argv.includes('--force');
const origen = __dirname;
const destino = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');

function copiar(rel) {
  const de = path.join(origen, rel);
  const a = path.join(destino, rel);
  if (fs.statSync(de).isDirectory()) {
    for (const f of fs.readdirSync(de)) copiar(path.join(rel, f));
    return;
  }
  fs.mkdirSync(path.dirname(a), { recursive: true });
  if (fs.existsSync(a) && !force) return console.log(`  = ya existe, salteado: ${rel}`);
  fs.copyFileSync(de, a);
  console.log(`  + ${rel}`);
}

console.log(`Instalando en ${destino}`);
['agents', 'skills', 'hooks', 'CLAUDE.md'].forEach(copiar);

// Registrar el hook en settings.json sin pisar lo que haya.
const settingsPath = path.join(destino, 'settings.json');
const settings = fs.existsSync(settingsPath) ? JSON.parse(fs.readFileSync(settingsPath, 'utf8')) : {};
const hookPath = path.join(destino, 'hooks', 'proteger-git.js').replace(/\\/g, '/');
const comando = `node "${hookPath}"`;
settings.hooks ??= {};
settings.hooks.PreToolUse ??= [];
const yaEsta = settings.hooks.PreToolUse.some((h) => (h.hooks || []).some((x) => String(x.command).includes('proteger-git.js')));
if (yaEsta) {
  console.log('  = el hook proteger-git ya estaba en settings.json');
} else {
  settings.hooks.PreToolUse.push({ matcher: 'Bash', hooks: [{ type: 'command', command: comando }] });
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n');
  console.log('  + hook proteger-git agregado a settings.json');
}

console.log('\nListo. Abrí una sesión nueva de Claude Code para que cargue los agentes.');
