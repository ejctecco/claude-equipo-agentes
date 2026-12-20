// Hook PreToolUse (Bash): protege las ramas principales.
// Bloquea:
//   - push forzado (--force, -f, --force-with-lease)
//   - push a main/master/develop, salvo que la rama todavía no exista en el remoto (primer push de un repo nuevo)
//   - commit estando en main/master/develop, salvo el commit inicial de un repo vacío
//   - gh pr merge (el merge lo decide el usuario)
// Entiende `cd <dir>` y `git -C <dir>` dentro del comando, e ignora texto entre comillas y heredocs
// (así un mensaje de commit o un printf que diga "push main" no dispara el bloqueo).
// Salida 2 = bloquear (el mensaje de stderr le llega a Claude). Salida 0 = permitir.
const { execFileSync } = require('child_process');
const path = require('path');
const os = require('os');

const PROTEGIDAS = ['main', 'master', 'develop'];

let entrada = '';
process.stdin.on('data', (c) => (entrada += c));
process.stdin.on('end', () => {
  let datos;
  try { datos = JSON.parse(entrada); } catch { process.exit(0); }
  const cmd = String(datos?.tool_input?.command || '');
  let dir = datos?.cwd || process.cwd();

  const bloquear = (motivo) => {
    process.stderr.write(`Bloqueado por proteger-git: ${motivo}. Si el usuario lo pidió explícitamente, que lo ejecute él (prefijo "!").\n`);
    process.exit(2);
  };

  // 1. Sacar cuerpos de heredoc y reemplazar strings entre comillas por marcadores.
  const strings = [];
  const limpio = cmd
    .replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\s*\2\s*(?=\n|$)/g, '')
    .replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, (m) => {
      strings.push(m.slice(1, -1));
      return ` __S${strings.length - 1}__ `;
    });
  const valor = (tok) => tok.replace(/__S(\d+)__/g, (_, i) => strings[+i]);

  // 2. Revisar cada subcomando en orden.
  for (const parte of limpio.split(/;|&&|\|\||\||\n/)) {
    let t = parte.trim().split(/\s+/).filter(Boolean);
    while (t.length && /^\w+=/.test(t[0])) t.shift(); // VAR=x cmd
    if (!t.length) continue;

    if (t[0] === 'cd' || t[0] === 'pushd') {
      if (t[1]) dir = resolver(dir, valor(t[1]));
      continue;
    }

    if (t[0] === 'gh') {
      if (t[1] === 'pr' && t[2] === 'merge') bloquear('merge de un PR');
      continue; // gh repo create --push: repo nuevo, no pisa nada
    }

    if (t[0] !== 'git') continue;

    // Opciones globales de git: -C <dir>, -c <k=v>, --git-dir=..., etc.
    let i = 1;
    let gdir = dir;
    while (i < t.length && t[i].startsWith('-')) {
      if (t[i] === '-C') { gdir = resolver(gdir, valor(t[i + 1] || '.')); i += 2; }
      else if (t[i] === '-c') i += 2;
      else i += 1;
    }
    const sub = t[i];
    const args = t.slice(i + 1).map(valor);

    if (sub === 'push') {
      if (args.some((a) => /^(--force|-f|--force-with-lease)(=|$)/.test(a) || /^\+/.test(a))) bloquear('push forzado');
      const posicionales = args.filter((a) => !a.startsWith('-'));
      const remoto = posicionales[0] || 'origin';
      let ramas = posicionales.slice(1).map((r) => r.split(':').pop().replace(/^refs\/heads\//, ''));
      if (!ramas.length) ramas = [ramaActual(gdir)];
      for (const r of ramas) {
        if (PROTEGIDAS.includes(r) && existeEnRemoto(gdir, remoto, r)) bloquear(`push a la rama protegida "${r}"`);
      }
    }

    if (sub === 'commit') {
      const rama = ramaActual(gdir);
      if (PROTEGIDAS.includes(rama) && tieneCommits(gdir)) bloquear(`commit directo en "${rama}"; creá una rama feature/ o fix/`);
    }

    if (sub === 'merge' || sub === 'rebase') {
      // Integrar en una rama protegida localmente también es decisión del usuario.
      const rama = ramaActual(gdir);
      if (PROTEGIDAS.includes(rama) && tieneCommits(gdir)) bloquear(`${sub} sobre "${rama}"`);
    }
  }
  process.exit(0);
});

// Convierte rutas de Git Bash (/d/x, ~/x) y relativas en absolutas.
function resolver(base, p) {
  if (p === '~' || p.startsWith('~/')) p = path.join(os.homedir(), p.slice(1));
  const m = /^\/([a-zA-Z])(\/.*)?$/.exec(p);
  if (m && process.platform === 'win32') p = `${m[1]}:${m[2] || '/'}`;
  return path.resolve(base, p);
}

function git(cwd, args) {
  return execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'ignore'], timeout: 15000 }).toString().trim();
}

function ramaActual(cwd) {
  try { return git(cwd, ['branch', '--show-current']); } catch { return ''; }
}

function tieneCommits(cwd) {
  try { git(cwd, ['rev-parse', '--verify', '--quiet', 'HEAD']); return true; } catch { return false; }
}

// Ante la duda (sin red, remoto raro) se asume que existe: mejor bloquear de más.
function existeEnRemoto(cwd, remoto, rama) {
  try { return git(cwd, ['ls-remote', '--heads', remoto, rama]) !== ''; } catch { return true; }
}
