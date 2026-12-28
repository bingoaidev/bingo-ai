import { ContorZilnic } from "../src/index.js";

// Durable Object simulat: aceeași clasă ContorZilnic, cu stocare în memorie.
export function contorSimulat() {
  const obiecte = new Map();
  const stocare = () => { const m = new Map(); let alarma = null; return {
    get: async (k) => m.get(k), put: async (o) => { for (const [k, v] of Object.entries(o)) m.set(k, v); },
    getAlarm: async () => alarma, setAlarm: async (t) => { alarma = t; }, deleteAll: async () => m.clear(), _m: m }; };
  return { obiecte, idFromName: (n) => n, get: (id) => { if (!obiecte.has(id)) obiecte.set(id, new ContorZilnic({ storage: stocare() })); const o = obiecte.get(id);
    return { fetch: (u, init) => o.fetch(new Request(u, init)) }; } };
}
