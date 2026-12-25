# PURR

**A robot arm learns to stroke a cat. Its only teacher is the purr.**

**Play it:** https://hewitt6.github.io/purr/ (about six minutes, with sound if you can; one click begins, the rest happens by itself)

![Night school: 144 rooms. Where a cat has purred, the lamp stays on](pictures/06-night-school.jpg)

PURR is a robot simulation that runs live in the browser. A small arm with a knitted mitten makes up a way to stroke a cat, does it, and listens with its palm. Nobody tells it what was right. One cat likes nearly everything, one hardly anything, and the last one teaches it to do nothing at all. In between it practises for one night in 144 rooms with cats that do not exist.

It really learns, live in your browser: 17 readable numbers, no neural network, no recorded answers. On the last page you sew patches on a cat of your own, hearts where it loves to be touched and crosses where not, and see whether the arm finds out.

The arm is designed and calculated as a machine, but it was **not built**: 17 parts to print, seven ordinary servos. The page makes the 17 STL files itself.

## Check the numbers yourself

Nothing has to be installed for this but Node 20 or newer. The folder `source` has everything the page is made of.

    cd source
    rm data/proof.jsonl          # what 50 arms did that nobody chose
    node exp/prove.mjs 50 60     # works for a minute, start it again until it says 50 of 50
    node exp/numbers.mjs         # the table: first purr, how much, how many never

- `exp/story.mjs` prints the story that is shown, try by try.
- `exp/files.mjs` reads the finished print files: is every file one closed body, is every hole open, how thin is the thinnest wall?
- `exp/fit.mjs` turns every joint from one end to the other and looks whether two neighbouring parts overlap or the brass rod touches one of them.
- `exp/statics.mjs move` calculates weights, torques, and how often a foot of the arm would lift.
- `npm install && npm run build` makes the page again.

The learning gives the same result to the last digit in Chrome's and in Apple's engine, on the one kind of processor that we have (Apple M2).

| cat | the arm is | it hears a purr | for the first time (middle of the 50) |
|---|---|---|---|
| Dumpling | new | 50 of 50 | in try 4 |
| The Duchess | new | 16 of 50 | never |
| The Duchess | straight after Dumpling | 24 of 50 | never |
| The Duchess | after one night (2,016 tries) | 47 of 50 | in try 4 |
| Nobody's cat | after the night | 49 of 50 | on evening 39 |

The arm in the story was chosen, because it fails in many funny ways. It is also one of the lucky ones: 453 seconds with Dumpling, where the middle of the 50 is 213. These 50 were not chosen.

## To be honest

- Everything happens in a simulation. No real cat was asked. The arm was not built, nothing was printed, and no slicer has seen the files.
- The cat is a formula, too: one small model with different tastes (`src/cat.js`). But as a reward it gives no more than a real one could: a purr, or none. Some painted cats never purr in 60 tries.
- In the thousands of tries a formula (`heard()` in `src/hear.js`) stands for the ear. The real detector is beside it and works on the page about the machine. It takes the hum of the mains (50, 60, 100, 120 Hz) for a purr; whoever builds the ear has to filter that out.
- Given, not learned: where the cat is, how its body runs, when its ears turn, how the arm brings its hand to a place, the pattern of a try (wait, touch, stroke, lift, again) and the range of every number. A real arm would need a camera for this; ours has none.
- The floor stops only the middle of the palm. Finger tips and thumb often dip two or three centimetres into the rug; a real table would stop them.
- When the simulated arm hurries, its elbow opens for a moment further than the rod of a real one would allow: in 52 of the 280 tries outside the night, and in 761 of the 2,016 of the night.
- In motion no foot lifts in the 280 tries outside the night. In the night one lifts in 54 of 2,016 tries, and with 400 arms that do just anything in 27. So clamp the arm to the table for the first evening.

## Who made it

Hewitt6 with Claude Code, in December 2026. All 3D, all sounds and all pictures are made by code; there is no 3D file, no recording and no image in the page. It uses [three.js](https://threejs.org) (MIT) for drawing and the coefficients of fdlibm (Sun Microsystems, 1993) for sine and logarithm, see `licenses.txt`. Everything else in the page is our own code; parts of the sound (echo, rain) and of the last touches on the picture come from an earlier piece of ours.
