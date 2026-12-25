// sheet.js - two pages of the notebook that one can open at any time: how it learns, and the machine. The story waits meanwhile.
import N from '../data/machine.json'; import { PARTS, BUY } from './machine.js'; import { ask } from './desk.js'; import { zip, save } from './zip.js'; import { Lesson } from './lesson.js'; import { EarView } from './ear.js'; import { Plan, MARK } from './plan.js';
const PRINT = PARTS.filter((p) => p.print), kg = (g) => (g / 1000).toFixed(1) + ' kg', el = (tag, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; }, no = (i) => String(i + 1).padStart(2, '0');
// ---- the words. Every number in them comes from data/machine.json (exp/statics.mjs) or from data/proof.jsonl (exp/numbers.mjs) ----
const HOW = `<p>Before every try the arm makes up seventeen numbers: where to touch, how fast, how deep, how long to wait. Then it does exactly that.</p>
<p>The only reward is the purr that arrives in its palm: how strong, and for how long. There are no right answers to copy.</p>
<p>The numbers of its six best tries pull the next ones towards them. When nothing purrs for a long time, its guesses get wilder.</p>
<p>Nobody wrote "do nothing". Look at the first line with nobody's cat: the wait walks from a quarter of a second to almost four minutes, because only then did the arm hear anything.</p>
<h3>Fifty arms that nobody chose</h3>
<p>The arm in the story was chosen. We looked at how 9,341 arms begin and at 77 whole stories, and took one whose first tries go wrong in many different ways. It is a lucky one, too: 453 seconds with Dumpling, where the middle of these fifty is 213.</p>
<table><tr><th>with</th><th>the arm is</th><th>it hears a purr</th><th>for the first time *</th></tr><tr><td>Dumpling</td><td>new</td><td>50 of 50</td><td>in try 4</td></tr><tr><td>The Duchess</td><td>new</td><td>16 of 50</td><td></td></tr><tr><td></td><td>after Dumpling</td><td>24 of 50</td><td></td></tr><tr><td></td><td>after the night</td><td>47 of 50</td><td>in try 4</td></tr><tr><td>Nobody's cat</td><td>after the night</td><td>49 of 50</td><td>on evening 39</td></tr></table>
<p class="small">* the one in the middle of the fifty</p>
<p>In 48 of the 50 the last cat ends asleep on the open hand, and none of these hands touched it first. One strokes the air twice before it lies still.</p>
<h3>But the cat is a formula, too</h3>
<p>Yes. Usually the reward is a formula written by somebody who knows the answer. Here it is a cat, and all it gives is a purr or none. Our cats are simulated, but as a reward they give no more than a real one could.</p>
<p>We wrote the last cat so that only a quiet, open hand is answered. Whether an arm that hears nothing but the purr would find that hand was not known.</p>
<p>Would it work with a real cat? Nobody knows yet. The arm is not built, and no real cat was asked.</p>
<h3>The method</h3>
<p>It is called the cross-entropy method, and there is no neural network in it. At night 144 arms try at once, in fourteen rounds, and in every round with 24 new cats that do not exist. So it finds out what most cats have in common.</p>
<p>People get the same advice: offer a hand and let the cat choose. When people in a shelter learned rules like this one, its cats rubbed against them more often and were less often aggressive (Haywood and others, 2021).</p>
<h3>To be honest</h3>
<ul><li>Everything happens in a simulation, in this page. In the thousands of tries a formula stands for the ear; the page about the machine shows the real detector.</li>
<li>Given, not learned: where the cat is, how its body runs, when its ears turn, how the arm brings its hand to a place, the pattern of a try (wait, touch, stroke, lift, again) and the range of every number. A real arm would need a camera for this; ours has none.</li>
<li>The floor stops only the middle of the palm. Finger tips and thumb often dip two or three centimetres into the rug; a real table would stop them.</li>
<li>When the simulated arm hurries, its elbow opens for a moment further than the rod of a real one would allow: in 52 of the 280 tries outside the night, and in 761 of the 2,016 of the night.</li>
<li>Made by hand: the faces and answers of the cats after a try, the gestures of the arm between tries, the camera, the light in the window, and what is skipped. When the black cat lies down, it lies 6 cm nearer to the arm than in the simulation, and its weight turns the palm flat; its legs are folded closer to the body. Every tail gives way to the mitten. At the end the simulation runs on for almost two minutes after the evening; that the cat then stays for good is ours.</li>
<li>The cats are one small model with different tastes. In all of them a quiet, open hand feels good once they trust it; the arm is not told this. That most friendly cats like a hand at the cheeks, some under the chin, and better not at the base of the tail or the belly, we have from the same paper (Haywood). That slow strokes feel best was measured on people (L&ouml;ken and others, 2009); we lent it to the cats.</li>
<li>Some of the cats that visitors make up never purr in 60 tries.</li>
<li>Sine, logarithm and the like are written out in the code, because every browser rounds them a little differently. So the arm learns the same story in every browser. We checked it in two, on one kind of processor.</li></ul>`;
const ARM = `<p class="big">Designed and calculated, not built.</p>
<p>The arm in the room is this one: drawn from the same solids as the print files, with these lengths and joints, and never faster than these servos can. (The 144 arms of the night are a simpler model.)</p>
<div class="get"></div>
<dl><dt>Reach</dt><dd>57 cm from the middle of the foot</dd><dt>Weight</dt><dd>${kg(N.all)}, of it ${kg(N.steel)} flat steel in the foot</dd><dt>Joints</dt><dd>five, and one that opens the mitten</dd><dt>Hardest pose</dt><dd>Holding still it needs ${N.shoulder} N m at the shoulder, ${Math.round(N.shoulder / N.servo * 100)} % of the stall torque of the servo. Two springs take it down to ${N.sprung}, as in a desk lamp. In motion it needs more.</dd><dt>Standing</dt><dd>Stretched out and still, the foot holds ${N.times} times what pulls at it.</dd><dt>Moving</dt><dd>In the ${N.tries} tries outside the night the foot never lifts from the floor. In the night it does in ${N.nightLifted} of ${N.night.toLocaleString('en')} tries, and with arms that do just anything in ${N.wildLifted} of ${N.wild}. So clamp it to the table for the first evening.</dd><dt>Printing</dt><dd>${PRINT.length} parts, about ${Math.round(N.printed / 10) * 10} g, the largest ${N.largest} mm. Every file is one closed body. For motion every joint was turned from one end to the other: no two neighbouring parts overlap.</dd></dl>
<h3>Its ear</h3><p>A piezo disc and a small microphone under the wool get everything: purr, rubbing, its own motors. The detector looks for something that repeats 21 to 28 times a second. This is the last try with Dumpling. (The hum of the mains, 50 or 60 a second, would also pass for a purr. A builder has to filter it out.)</p><div class="ear"></div>
<h3>To print</h3><p>Choose a part to see it from near.</p><div class="parts print"></div><h3>To buy</h3><div class="parts buy"></div>`;
const README = () => `PURR - a robot arm that learns to stroke a cat. Its only teacher is the purr.
by Hewitt6

This arm is designed and calculated. It was not built yet, and it has not met a cat. Check every part before you trust it.

print/        ${PRINT.length} parts, binary STL, millimetres, z up. Turn them in your slicer.
              Yoke, palm, fork and lid have no flat side worth the name: they need supports.
              Every file is one closed body, checked by our own program. No slicer has seen them yet.
              Weights are for PLA with three walls of 0.4 mm and 20 % filling: about ${Math.round(N.printed / 10) * 10} g together.
parts.csv     what to print and what to buy
learned.json  the seventeen numbers of the arm, with units: newborn, after Dumpling, after the night and after nobody's cat

Calculated (still, worst pose): shoulder ${N.shoulder} N m, with springs ${N.sprung}, forearm ${N.forearm}, wrist ${N.wrist}. Servos of the 35 kg cm class: ${N.servo} at stall. In motion it needs more.
Arm stretched out over the edge of the foot: it pulls with ${N.pulls} N m, the foot holds ${N.holds} N m.
In motion no foot lifts in the ${N.tries} tries of the story outside the night. In the night one lifts in ${N.nightLifted} of ${N.night} tries, and with arms that do just anything in ${N.wildLifted} of ${N.wild}. So clamp it to the table for the first evening.
Joints: every joint was turned from one end to the other, and no two neighbouring parts overlap. The brass rod runs free, too, but only with a spacer of 4 mm under each of its ball ends. Parts that are not neighbours were not compared.
Not on the list: a camera. The simulation tells the arm where the cat is; a real one has to see it.
The ear takes the hum of the mains (50, 60, 100, 120 Hz) for a purr: filter it out.
`;
const csv = () => 'number,what,how many,grams\n' + PRINT.map((p, i) => `${i + 1},"print: ${p.text}",1,${N.grams[p.id]}`).join('\n') + '\n' + BUY.map(([n, t], i) => `${String.fromCharCode(97 + i)},"${t}",${n},`).join('\n') + '\n';
export class Sheet {
  constructor({ ink, seed = 6329, onopen, onclose }) { Object.assign(this, { ink, seed, onopen, onclose }); this.root = document.querySelector('#sheet'); this.name = null; this.live = []; addEventListener('keydown', (e) => { if (this.name && e.key === 'Escape') this.close(); }); }
  get on() { return !!this.name; }
  lesson() { return this.les ??= ask('lesson', { seed: this.seed }, ([what, i, n]) => { this.load = { dumpling: 0, night: .3, nobody: .5 }[what] + i / n * { dumpling: .3, night: .2, nobody: .5 }[what]; }).then((d) => { this.load = 1; return d; }, (e) => { this.les = null; throw e; }); }
  open(name) {
    if (this.name === name) return; this.clear(); const r = this.root, big = Math.max(15, Math.min(23, innerWidth * .0146)); r.innerHTML = ''; this.name = name; r.className = name; r.setAttribute('aria-label', name === 'how' ? 'How it learns' : 'The machine'); const pic = this.pic = el('div', 'pic'), txt = this.txt = el('div', 'txt'), head = el('h2', '', this.ink(name === 'how' ? 'How it learns' : 'The machine', big, big * .13)); head.setAttribute('aria-label', name === 'how' ? 'How it learns' : 'The machine'); const back = el('button', 'back', this.ink('back to the cat', Math.max(10, big * .64), 1.6)); back.setAttribute('aria-label', 'back to the cat'); back.onclick = () => this.close(); const body = el('div', 'body', name === 'how' ? HOW : ARM); const more = el('button', 'more', '<span>more</span><svg aria-hidden="true" width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3l6 6 6-6"/></svg>'); more.setAttribute('aria-label', 'more text below'); more.onclick = () => body.scrollBy({ top: body.clientHeight * .8, behavior: 'smooth' }); const see = () => more.classList.toggle('gone', body.scrollTop + body.clientHeight > body.scrollHeight - 40); body.addEventListener('scroll', see); setTimeout(see, 900); txt.append(head, body, more); r.append(pic, txt, back); txt.tabIndex = -1; r.hidden = false; r.scrollTop = 0; void r.offsetWidth; r.classList.add('on'); this.onopen?.(name); setTimeout(() => { if (this.name === name) back.focus({ preventScroll: true }); }, 700); name === 'how' ? this.how() : this.arm();
  }
  how() { const L = this.fig = new Lesson(this.pic), b = el('button', 'all', 'all seventeen numbers'); b.onclick = () => { L.all(L.few); b.textContent = L.few ? 'all seventeen numbers' : 'only four of them'; }; this.pic.appendChild(b); this.live.push(L, { tick: () => { if (!L.d && L.load !== this.load) { L.load = this.load || 0; L.dirty = true; } } }); this.lesson().then((d) => { if (this.fig === L) L.data(d); }); }
  arm() {
    const P = this.fig = new Plan(this.pic), $ = (s) => this.txt.querySelector(s), ear = new EarView($('.ear')); this.live.push(P, ear); this.lesson().then((d) => { if (this.fig === P) ear.data(d.ear); });
    const bar = el('label', 'open', '<span>together</span><input type="range" min="0" max="1" step=".001" value="0" aria-label="how far the parts are apart"><span>apart</span>'), inp = bar.querySelector('input'); inp.oninput = () => P.open(+inp.value, true); this.pic.appendChild(bar); const turn = el('p', 'turn', matchMedia('(pointer: coarse)').matches ? 'draw across it to turn it' : 'drag it to turn it'); this.pic.appendChild(turn); P.onturn = () => { turn.classList.add('gone'); P.low = 52; P.dirty = true; }; let was = -1; this.live.push({ tick: () => { if (Math.abs(P.e - was) > .002 && document.activeElement !== inp) inp.value = was = P.e; } });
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
