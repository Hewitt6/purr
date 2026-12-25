// worker.js - does the jobs of work.js beside the page
import { job } from './work.js'; const bufs = (v, o = new Set()) => { if (ArrayBuffer.isView(v)) o.add(v.buffer); else if (v && typeof v === 'object') Object.values(v).forEach((x) => bufs(x, o)); return o; };
onmessage = (e) => { const { id, name, args } = e.data; try { const g = job(name, args); let r; while (!(r = g.next()).done) postMessage({ id, step: r.value }); postMessage({ id, done: r.value }, [...bufs(r.value)]); } catch (x) { postMessage({ id, error: String(x && x.stack || x) }); } };
