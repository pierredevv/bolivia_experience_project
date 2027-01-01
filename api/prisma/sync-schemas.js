#!/usr/bin/env node
/**
 * prisma/schema.prisma es la única fuente del modelo de datos. Las variantes
 * schema.sqlite.prisma y schema.postgres.prisma se derivan de ella cambiando
 * solo el proveedor: no editarlas a mano.
 *
 *   node prisma/sync-schemas.js           regenera las variantes
 *   node prisma/sync-schemas.js --check   falla si están desactualizadas (CI)
 */
const fs = require('fs');
const path = require('path');

const PROVIDER = /(datasource\s+\w+\s*\{[^}]*?provider\s*=\s*)"\w+"/;
const file = (name) => path.join(__dirname, name);

function withProvider(schema, provider) {
  if (!PROVIDER.test(schema)) throw new Error('datasource sin provider');
  return schema.replace(PROVIDER, `$1"${provider}"`);
}

function syncSchemas({ check = false } = {}) {
  const source = fs.readFileSync(file('schema.prisma'), 'utf-8');
  const stale = [];
  for (const [name, provider] of [
    ['schema.sqlite.prisma', 'sqlite'],
    ['schema.postgres.prisma', 'postgresql'],
  ]) {
    const expected = withProvider(source, provider);
    const current = fs.existsSync(file(name))
      ? fs.readFileSync(file(name), 'utf-8')
      : null;
    if (current === expected) continue;
    stale.push(name);
    if (!check) fs.writeFileSync(file(name), expected);
  }
  return stale;
}

module.exports = { syncSchemas };

if (require.main === module) {
  const check = process.argv.includes('--check');
  const stale = syncSchemas({ check });
  if (check && stale.length) {
    console.error(`Desactualizados: ${stale.join(', ')}. Corré: npm run prisma:sync`);
    process.exit(1);
  }
  console.log(stale.length ? `Regenerados: ${stale.join(', ')}` : 'Esquemas en sync');
}
