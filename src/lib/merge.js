// Junta duas versões que mudaram ao mesmo tempo a partir da mesma base (merge de três vias).
// Usado quando outra aba, outro aparelho ou o cliente (pelo link) salvou antes de você:
// em vez de apagar o que o outro fez, as duas mudanças ficam.

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const withIds = a => Array.isArray(a) && a.every(x => isObj(x) && x.id != null);

function mergeArrayById(base = [], mine = [], theirs = []) {
  const b = new Map(base.map(x => [x.id, x]));
  const m = new Map(mine.map(x => [x.id, x]));
  const t = new Map(theirs.map(x => [x.id, x]));
  const out = [];
  const seen = new Set();
  // Ordem: a do outro lado, depois os itens novos meus.
  for (const x of [...theirs, ...mine]) {
    if (seen.has(x.id)) continue;
    seen.add(x.id);
    const inB = b.has(x.id), inM = m.has(x.id), inT = t.has(x.id);
    if (inM && inT) { out.push(merge3(inB ? b.get(x.id) : undefined, m.get(x.id), t.get(x.id))); continue; }
    if (inB) {
      // Um lado apagou. Se o outro lado não mexeu no item, o item sai; se mexeu, fica.
      const kept = inM ? m.get(x.id) : t.get(x.id);
      if (!same(kept, b.get(x.id))) out.push(kept);
      continue;
    }
    out.push(inM ? m.get(x.id) : t.get(x.id)); // novo de um lado só
  }
  return out;
}

// Listas sem id (comentários, histórico): só crescem. Junta tudo, sem repetir.
function mergeAppend(base = [], mine = [], theirs = []) {
  const key = x => JSON.stringify(x);
  const out = [...theirs];
  const have = new Set(theirs.map(key));
  const baseKeys = new Set(base.map(key));
  for (const x of mine) if (!have.has(key(x)) && !baseKeys.has(key(x))) { out.push(x); have.add(key(x)); }
  return out;
}

export function merge3(base, mine, theirs) {
  if (same(mine, theirs)) return theirs;
  if (base === undefined) return mine;
  if (same(mine, base)) return theirs;
  if (same(theirs, base)) return mine;
  if (isObj(mine) && isObj(theirs)) {
    const b = isObj(base) ? base : {};
    const out = {};
    for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
      const inM = k in mine, inT = k in theirs, inB = k in b;
      if (inM && inT) out[k] = merge3(b[k], mine[k], theirs[k]);
      else if (inM) { if (!inB || !same(mine[k], b[k])) out[k] = mine[k]; }
      else if (inT) { if (!inB || !same(theirs[k], b[k])) out[k] = theirs[k]; }
    }
    return out;
  }
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const b = Array.isArray(base) ? base : [];
    if (withIds(mine) && withIds(theirs) && withIds(b)) return mergeArrayById(b, mine, theirs);
    if (mine.every(isObj) && theirs.every(isObj)) return mergeAppend(b, mine, theirs);
  }
  return mine; // os dois mudaram o mesmo campo simples: vale o que você acabou de fazer
}

/** Card de conteúdo: igual, mas a etapa que o cliente escolheu (aprovar, pedir ajuste) vence. */
export function mergeCard(base, mine, theirs) {
  const out = merge3(base, mine, theirs);
  if (base && theirs && theirs.col !== base.col) {
    out.col = theirs.col;
    if (theirs.sentAt !== undefined) out.sentAt = theirs.sentAt;
  }
  return out;
}

/** Erro de "alguém salvou antes": leva a versão mais nova do banco. */
export class Conflict extends Error {
  constructor(latest) { super('conflito de versão'); this.conflict = true; this.latest = latest; }
}
