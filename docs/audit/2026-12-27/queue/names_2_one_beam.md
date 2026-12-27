# ONE BEAM FOR THE MAGE: NOVA IN THE SMALL BEAM'S PLACE; THREE NAMES

Branch `feat/attack-names`, first merged with `feat/one-in-each-hand` cae806ed995db0a4ff300b1cabca879e0b0c0586 (the next build, which holds your names already).
His words, 27 Dec 2026: “What is the mage’s big hold?  She shouldn’t have two beams”; asked what she learns instead: “Nova is fine but not lightning, just a ring.  If lightning words are added it will have lightning.
No attack is damage specific without words”; to the names Kick Flurry and Belly Flop: “Yes, both (Recommended)”.

## 1. The names
Hundred Kicks → KICK FLURRY (long: Flaming Kick Flurry). The Cannoneer's roll stays BELLY FLOP. Rime Ward in front → Rimebound, so that it does not read like the meld Icebound.

## 2. NOVA
Today her HOLD is Orb, the talent `beam` ("Learn Beam", after `charged`) puts a small Beam there, and her swipe and hold is the big Beam. The big one stays as it is. The small one goes, whole: talent, hold, texts,
pictures and sounds that only it used.
In its place on the tree, at the same spot, with the same arrows: the talent NOVA. Text: "Learn Nova, for HOLD: a ring bursts out of you and hits every enemy within 3 tiles for N% damage."
- The way there: an area hit round the hero as the Warrior's Whirl and the Gunslinger's ring make it (hero.gd `_blast`, style "nova"); hero.gd `swap_moves_for`, LEARN_PUTS; words.json skill, hud.json `skillInfo`.
- N and the wait (about Orb's 5 seconds): with four enemies round her Nova does as much a second as Orb, within a tenth. Measure both, set N by it.
- WITHOUT WORDS A PLAIN RING OF HER OWN LIGHT: no lightning, no ice, no fire, neither in its damage nor in its look. A word gives it its kind, its colour and its ground, as with every other attack. Every word and every meld
  works on it, in front and behind.
- THE LOOK is what the game has and he likes: the ring that goes out from the Gunslinger after his reload, larger, in her light. Crisp stepped edges, two or three tones, gone within half a second; it lights the stones as it passes; no
  smooth glow, no fog. Under it her body: the painted cast that fits best (the one she tends her Aura with, or Orb's), nothing drawn new: her new figure gets a drawing of its own later.
- Its sign on the button and on the tree in the manner of the others: one ring going out.
- A save with Beam learned has Nova instead, on the same place, with the words that stood on it.
- Names: Flame Nova, Frost Nova, Poison Nova, Power Nova, Lightning Nova (short).

## 3. NO ATTACK HAS A KIND OF DAMAGE OF ITS OWN (his rule, for all twelve heroes)
Print for every attack that can stand on TAP, HOLD, SWIPE AND HOLD and the roll, all heroes, all weapons, all talents that swap one, what kind of damage it does with no word on it. Plain is right (the Mage's own light counts as plain).
Whatever does fire, frost, lightning or poison without a word is mended: kind and text. The Tinkerer's FENCE: it takes the kind from the words on her turrets; without words it is a plain current, and the text says so without "lightning".
Talents that name an element (Kindling, Stormcaller and so on) stay as they are.

## Checks and report
All scripts load; `attacknames`; Nova with each of the five damage words, ten shaping words and ten melds in front and behind; twenty uses by touch; a save with Beam learned; the finger test with the Mage; textroom for the changed names.
FOR HIS YES, before it goes in: docs/audit/2026-12-27/nova/nova.png, landscape, cut close, two to four times enlarged "nearest": the ring at its widest with no word, with Flame, with Frost, with Lightning, five skeletons round her, all four
in one row; and a film of about ten seconds, the same four one after the other, true speed, no buttons (`--barefilm=1`).
Commit headline: ONE BEAM, NOVA: DONE; what is weak; one short message to the dispatcher.
