# PURR

**A robot arm learns to stroke a cat. Its only teacher is the purr.**

**Play it:** https://hewitt6.github.io/purr/ (about six minutes, with sound if you can; one click begins, the rest happens by itself)

![Night school: 144 rooms, a lamp is on while a cat purrs](pictures/06-night-school.jpg)

A small robot arm with a knitted mitten makes up a way to stroke a cat, does it, and listens with its palm. Nobody tells it what was right. One cat likes nearly everything, one hardly anything, and the last one teaches it to do nothing at all. In between it practises for one night in 144 rooms with cats that do not exist.

It really learns, live in your browser: 17 readable numbers, no neural network, no recorded answers. On the last page you paint what your own cat loves and hates, and watch the arm find out.

The arm is designed and calculated as a machine, but it was **not built**: 37 parts, 17 of them to print, six ordinary servos. The page makes the 17 STL files itself.

## Check the numbers yourself

Nothing has to be installed for this but Node 20 or newer. The folder `source` has everything the page is made of.

    cd source
    rm data/proof.jsonl          # what 50 arms did that nobody chose
    node exp/prove.mjs 50 60     # works for a minute, start it again until it says 50 of 50
    node exp/numbers.mjs         # the table: first purr, how much, how many never

The learning gives the same result on every computer, to the last digit. `exp/story.mjs` prints the story that is shown, try by try, `exp/fit.mjs` looks whether two parts of the arm are ever in the same place, `exp/statics.mjs` calculates weights and torques. `npm install && npm run build` makes the page again.

| cat | arm | ever heard a purr | first purr (middle) |
|---|---|---|---|
| Dumpling | newborn | 50 of 50 | try 4 |
| The Duchess | newborn | 16 of 50 | never |
| The Duchess | after one night (2,016 tries) | 47 of 50 | try 4 |
| Nobody's cat | after the night | 49 of 50 | evening 39 |

The arm in the story was picked, because it fails in many funny ways. These 50 were not.

## Who made it

Hewitt6 with Claude Code, in December 2026. All 3D, all sounds and all pictures are made by code; there is no 3D file, no recording and no image in the page. Everything happens in a simulation: no real cat was asked. The page uses [three.js](https://threejs.org) (MIT), see `licenses.txt`.
