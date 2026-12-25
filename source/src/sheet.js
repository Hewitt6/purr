// sheet.js - two pages of the notebook that one can open at any time: how it learns, and the machine. The story waits meanwhile.
import N from '../data/machine.json'; import { PARTS, BUY } from './machine.js'; import { ask } from './desk.js'; import { zip, save } from './zip.js'; import { Lesson } from './lesson.js'; import { EarView } from './ear.js'; import { Plan, MARK } from './plan.js';
const PRINT = PARTS.filter((p) => p.print), kg = (g) => (g / 1000).toFixed(1) + ' kg', el = (tag, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; }, no = (i) => String(i + 1).padStart(2, '0');
// ---- the words. Every number in them comes from data/machine.json (exp/statics.mjs) or from data/proof.jsonl (exp/numbers.mjs) ----
const HOW = `<p>Before every try the arm makes up seventeen numbers: where to touch, how fast, how deep, how long to wait. Then it does exactly that.</p>
<p>A disc in its palm listens. The seconds of purr it hears are the only thing it is ever told.</p>
<p>The numbers of its six best tries pull the next ones towards them. The band is what it believes: the narrower, the surer. When nothing purrs for a long time, its guesses get wilder.</p>
<p>That is all. It is called the cross-entropy method, and there is no neural network in it. At night 144 arms try at once, with 24 cats that do not exist, so that it finds out what most cats have in common.</p>
<p>Nobody wrote "do nothing". Look at "waits before it begins" with nobody's cat: it walks from a quarter of a second to almost four minutes, because only then did the arm hear anything.</p>
<p>People get the same advice: offer a hand and let the cat choose. When people in a shelter learned rules like this one, its cats rubbed against them more often, and hissed, hit and bit less (Haywood and others, 2021).</p>
<h3>To be honest</h3>
<ul><li>Everything happens in a simulation, in this page. No real cat was asked.</li>
<li>The arm in the story was chosen. We looked at how 9,341 arms begin and at 77 whole stories, and took one whose first tries go wrong in many different ways.</li>
<li>So here are 50 arms that nobody chose:<table><tr><th>cat</th><th>arm</th><th>ever heard a purr</th><th>first one, middle</th></tr><tr><td>Dumpling</td><td>newborn</td><td>50 of 50</td><td>try 4</td></tr><tr><td>The Duchess</td><td>newborn</td><td>16 of 50</td><td>never</td></tr><tr><td>The Duchess</td><td>after Dumpling</td><td>24 of 50</td><td>never</td></tr><tr><td>The Duchess</td><td>after the night</td><td>47 of 50</td><td>try 4</td></tr><tr><td>Nobody's cat</td><td>after the night</td><td>49 of 50</td><td>evening 39</td></tr></table>With nobody's cat 49 of the 50 end without a single stroke, one strokes after all. In 48 of 50 the cat sleeps on the open hand.</li>
<li>Given, not learned: where the cat sits, how its body runs, when its ears turn, and how the arm brings a hand to a place.</li>
<li>Made by hand: the faces and answers of the cats after a try, the gestures of the arm between tries, the camera, and what is skipped. When the black cat lies down, it lies 6 cm nearer to the arm than in the simulation, and its weight turns the palm flat.</li>
<li>The cats are one small model with different tastes. In all of them a quiet, open hand feels good once they trust it; the arm is not told this. That most friendly cats like a hand at the cheeks, some under the chin, and better not at the base of the tail or the belly, we have from the same paper (Haywood). That slow strokes feel best was measured on people (L&ouml;ken and others, 2009); we lent it to the cats.</li>
<li>Sine, logarithm and the like are written out in the code, because every browser rounds them a little differently. So the arm learns the same story on every computer.</li></ul>`;
const ARM = `<p class="big">Designed and calculated, not built.</p>
<p>The arm in the room is this one. It has these lengths and joints, and it never moves faster than these servos can.</p>
<dl><dt>Reach</dt><dd>57 cm from the middle of the foot</dd><dt>Weight</dt><dd>${kg(N.all)}, of it ${kg(N.steel)} flat steel in the foot</dd><dt>Joints</dt><dd>five, and one that opens the mitten</dd><dt>Hardest pose</dt><dd>${N.shoulder} N m at the shoulder, ${Math.round(N.shoulder / N.servo * 100)} % of what the servo can. Two springs take it down to ${N.sprung}.</dd><dt>Standing</dt><dd>Stretched out and still, the foot holds ${N.times} times what pulls at it.</dd><dt>Moving</dt><dd>No foot lifts in any of the ${N.tries} tries of the story. With arms that do anything at all one lifts in ${N.wildLifted} of ${N.wild}: clamp it to the table for the first evening.</dd><dt>Printing</dt><dd>${PRINT.length} parts, ${N.printed} g. Every part is one closed piece, and no two are in the same place, at every joint from one end to the other.</dd></dl>
<div class="get"></div><h3>Its ear</h3><p>A piezo disc under the wool gets everything: purr, rubbing, its own motors. The arm looks for something that repeats 21 to 28 times a second. That is its reward. This is the last try with Dumpling:</p><div class="ear"></div>
<h3>To print</h3><p>Choose a part to see it from near. Drag the drawing to turn it.</p><div class="parts print"></div><h3>To buy</h3><div class="parts buy"></div>`;
const README = (json) => `PURR - a robot arm that learns to stroke a cat. Its only teacher is the purr.
by Hewitt6

This arm is designed and calculated. It was not built yet, and it has not met a cat. Check every part before you trust it.

print/        ${PRINT.length} parts, binary STL, millimetres, z up. Turn them in your slicer so that a flat side lies on the plate.
              Weights are for PLA with three walls of 0.4 mm and 20 % filling: ${N.printed} g together.
parts.csv     what to print and what to buy
learned.json  the seventeen numbers of the arm, newborn and after every lesson, with units

Calculated (still, worst pose): shoulder ${N.shoulder} N m, with springs ${N.sprung}, forearm ${N.forearm}, wrist ${N.wrist}. Servos of the 35 kg cm class hold ${N.servo}.
Arm stretched out over the edge of the foot: it pulls with ${N.pulls} N m, the foot holds ${N.holds} N m.
In all ${N.tries} tries of the story no foot lifts. With ${N.wild} arms that do anything at all a foot lifts in ${N.wildLifted}: clamp it to the table for the first evening.
`;
const csv = () => 'number,what,how many,grams\n' + PRINT.map((p, i) => `${i + 1},"print: ${p.text}",1,${N.grams[p.id]}`).join('\n') + '\n' + BUY.map(([n, t], i) => `${String.fromCharCode(97 + i)},"${t}",${n},`).join('\n') + '\n';
export class Sheet {
  constructor({ ink, seed = 6329, onopen, onclose }) { Object.assign(this, { ink, seed, onopen, onclose }); this.root = document.querySelector('#sheet'); this.name = null; this.live = []; addEventListener('keydown', (e) => { if (this.name && e.key === 'Escape') this.close(); }); }
  get on() { return !!this.name; }
  lesson() { return this.les ??= ask('lesson', { seed: this.seed }, ([what, i, n]) => { this.load = { dumpling: 0, night: .3, nobody: .5 }[what] + i / n * { dumpling: .3, night: .2, nobody: .5 }[what]; }).then((d) => { this.load = 1; return d; }, (e) => { this.les = null; throw e; }); }
  open(name) {
    if (this.name === name) return; this.clear(); const r = this.root, big = Math.max(15, Math.min(23, innerWidth * .0146)); r.innerHTML = ''; this.name = name; r.className = name; r.setAttribute('aria-label', name === 'how' ? 'How it learns' : 'The machine'); const pic = this.pic = el('div', 'pic'), txt = this.txt = el('div', 'txt'), head = el('h2', '', this.ink(name === 'how' ? 'How it learns' : 'The machine', big, big * .13)); head.setAttribute('aria-label', name === 'how' ? 'How it learns' : 'The machine'); const back = el('button', 'back', this.ink('back to the cat', Math.max(10, big * .64), 1.6)); back.setAttribute('aria-label', 'back to the cat'); back.onclick = () => this.close(); const body = el('div', 'body', name === 'how' ? HOW : ARM); txt.append(head, body); r.append(pic, txt, back); txt.tabIndex = -1; r.hidden = false; r.scrollTop = 0; void r.offsetWidth; r.classList.add('on'); this.onopen?.(name); setTimeout(() => { if (this.name === name) back.focus({ preventScroll: true }); }, 700); name === 'how' ? this.how() : this.arm();
  }
  how() { const L = this.fig = new Lesson(this.pic); this.live.push(L, { tick: () => { if (!L.d && L.load !== this.load) { L.load = this.load || 0; L.dirty = true; } } }); this.lesson().then((d) => { if (this.fig === L) L.data(d); }); }
  arm() {
    const P = this.fig = new Plan(this.pic), $ = (s) => this.txt.querySelector(s), ear = new EarView($('.ear')); this.live.push(P, ear); this.lesson().then((d) => { if (this.fig === P) ear.data(d.ear); });
    const bar = el('label', 'open', '<span>together</span><input type="range" min="0" max="1" step=".001" value="0" aria-label="how far the parts are apart"><span>apart</span>'), inp = bar.querySelector('input'); inp.oninput = () => P.open(+inp.value, true); this.pic.appendChild(bar); let was = -1; this.live.push({ tick: () => { if (Math.abs(P.e - was) > .002 && document.activeElement !== inp) inp.value = was = P.e; } });
    // files, made here, at this moment
    const busy = async (b, f) => { if (b.busy) return; b.busy = 1; const old = b.innerHTML; try { await f((t) => { b.textContent = t; }); } catch (e) { b.textContent = 'that did not work'; console.warn(e); await new Promise((r) => setTimeout(r, 1800)); } b.innerHTML = old; b.busy = 0; }, get = $('.get'), button = (t, f) => { const b = el('button', 'do', t); b.onclick = () => busy(b, f); get.appendChild(b); };
    button(`all print files <small>zip, ${PRINT.length} STL</small>`, async (say) => { say('one moment ...'); const d = await this.lesson(), F = await ask('files', {}, ([i, n, t]) => say(`${i + 1} of ${n}: ${t}`)), b = await zip([...F, ['parts.csv', csv()], ['learned.json', JSON.stringify(d.json, null, 1)], ['README.txt', README()]], (i, n) => say(`packing ${i} of ${n}`)); save(b, 'PURR-arm.zip'); });
    button('what it learned <small>json</small>', async (say) => { say('one moment ...'); const d = await this.lesson(); save(JSON.stringify(d.json, null, 1), 'PURR-learned.json', 'application/json'); });
    const show = (ids, near) => { P.focus(ids, near); this.txt.querySelectorAll('.row').forEach((r) => r.classList.toggle('hot', !!ids && ids.some((i) => r.ids.includes(i)))); }; let held = null; const row = (box, mark, text, info, ids, f) => { const r = el('div', 'row'), a = el('button', 'name', `<b>${mark}</b><span>${text}</span><i>${info}</i>`); r.ids = ids; r.append(a); if (ids.length) { a.onpointerenter = (e) => { if (e.pointerType === 'mouse' && !held) show(ids); }; a.onpointerleave = () => { if (!held) show(null); }; a.onclick = () => { held = held === ids ? null : ids; if (P.goal < .5) P.open(1); show(held || (matchMedia('(hover: hover)').matches ? ids : null), !!held); }; } if (f) { const s = el('button', 'stl', 'stl'); s.setAttribute('aria-label', `save ${text} for printing`); s.onclick = () => busy(s, f); r.append(s); } box.appendChild(r); };
    PRINT.forEach((p, i) => row($('.print'), i + 1, p.text, N.grams[p.id] + ' g', [p.id], async (say) => { say('...'); save(await ask('stl', { id: p.id }), `PURR-${no(i)}-${p.id}.stl`, 'model/stl'); })); BUY.forEach(([n, t, ids], i) => row($('.buy'), String.fromCharCode(97 + i), t, n + ' x', ids));
    P.onhover = (id) => { if (held) return; if (!id) { show(null); return; } const ids = BUY.find((b) => b[2].includes(id))?.[2] || [id]; show(ids); }; void MARK;
  }
  size() { if (!this.name) return; for (const l of this.live) l.size?.(); }
  tick(dt) { for (const l of this.live) l.tick?.(dt); }
  clear() { for (const l of this.live) l.end?.(); this.live = []; this.fig = null; }
  close() { if (!this.name) return; this.name = null; const r = this.root; r.classList.remove('on'); setTimeout(() => { if (!this.name) { this.clear(); r.hidden = true; r.innerHTML = ''; } }, 620); this.onclose?.(); }
}
