# The quests, one floor each: every line, old and new

`{w}` a word given, `{k}` how many he has, `{n}` how many are left. A line not here is as it was. The new words: `godot/assets/quests/one_floor.json`.

## 1. The muster roll (6 to 10): one stronghold, the whole roll

| where | old | new |
|---|---|---|
| the asking | The mystic: "The cult writes every stronghold and every soldier into its muster roll, and each stronghold keeps a page. Their doors open only to a word given to the altar. The first stands in the Quarry. Bring me three pages, and we will know who truly leads them." | The mystic: "The cult cuts the name of every soldier into a muster roll. Each stronghold keeps one. Bring me a muster roll, and we will know who leads the cult." |
| the asking, after he has seen a stronghold | The mystic: "You have been at the cult's door. Each of their strongholds keeps a page of its muster roll: every stronghold, every soldier. Bring me three pages, and we will know who truly leads them." | The mystic: "You have been at the cult's door. Each stronghold keeps a muster roll, the name of every soldier cut into the wood. Bring me one, and we will know who leads the cult." |
| at the top, a stronghold won | The STRONGHOLD falls. Take the runedust and the muster roll page. | The STRONGHOLD falls. Take the runedust and the muster roll. |
| at the top, after a page | %d of %d PAGES. Every stronghold keeps one. Its seal comes back when you leave the floor. | *gone* |
| its name | Muster roll page | Muster roll |
| taken | MUSTER ROLL PAGE (1 of 3). / MUSTER ROLL PAGE (2 of 3). / MUSTER ROLL PAGE (3 of 3). | You take the MUSTER ROLL. |
| log | THE MUSTER ROLL: Take the muster roll page. | THE MUSTER ROLL: Take the muster roll. |
| log | THE MUSTER ROLL: Break strongholds for pages (%d of 3). | *gone* |
| the prize | The mystic reads the roll: "Under all their names, a circle with none: the SILENT ORDER. They will not come through the gate. They will come in under the city, through the sewers." She lays out three pieces: take your pick. | the same |

## 2. The Queen's feather (7): a word, at once

| where | old | new |
|---|---|---|
| the asking | The mystic: "No word has come up from the town below in weeks, and the stars will not say why. The Queen vulture nests on the Ledge Road and sees everything. Bring me one of her feathers, and I will see what she has seen." | The mystic: "The Queen vulture nests on the Ledge Road, and she sees the town below. Bring me one of her feathers, and I will see what she has seen." |
| not asked in town: as he comes onto 7 | - | The Queen vulture nests on this road. The mystic would give much for one of her feathers. |
| the prize | The mystic: "A dome of the cult's siege magic, fed from three obelisks in the Sunken Fen. Only a ward-stone can put them out, and the cult broke theirs in three. The beasts of the Pinewood carry the pieces: the Mist Wolf, the Troll Chieftain and the Hollow Stag." | The mystic closes her hand on the feather. "I see the town below. The cult has shut a dome of siege magic over the roofs." She gives you {w}. |
| the prize, turned round (gear) | - | The mystic closes her hand on the feather. "I see the town below. The cult has shut a dome of siege magic over the roofs. Take this for your climb." |

## 3. The ward-stone's three beasts (9): the floor's own hunt

| where | old | new |
|---|---|---|
| the asking | (part of the feather's answer, above) | The mystic: "The cult broke a ward-stone and fed it to three beasts of the Pinewood: the Mist Wolf, the Troll Chieftain, the Hollow Stag. Hunt them, and bring me the stone." |
| coming onto 9 | The Mist Wolf, the Troll Chieftain and the Hollow Stag carry the ward-stone's pieces. | Hunt the Mist Wolf, the Troll Chieftain and the Hollow Stag. The way home rises when all three are down. |
| under the banner's three lines | - | The way home rises when all three are down. |
| the Stag down, others up | - | The way home rises when {w} and {v} are down. / The way home rises when {w} is down. |
| a piece taken | You take a piece of the WARD-STONE (1 of 3). | You take a piece of the WARD-STONE ({k} of 3). |
| the third | All three pieces of the WARD-STONE. Find the obelisks. | The WARD-STONE is whole. Bring the ward-stone to the mystic. |
| the prize | - | The mystic sets the ward-stone into a breastplate. "No siege magic will find your heart now. The breastplate is yours." |
| log | THE WARD-STONE: Take its pieces (%d of 3). | THE WARD-STONE: Hunt the three beasts (%d of 3 pieces). |
| log | THE WARD-STONE: Set them in the obelisks. | THE WARD-STONE: Bring the ward-stone to the mystic. |
| log | THE WARD-STONE: Defeat the Drowned Eye. | *gone* |

## 4. A piece set into an obelisk (10): gone

| where | old | new |
|---|---|---|
| beside an obelisk | Set a ward-stone piece | *gone* |
| a piece set | The ward-stone piece flares, and the obelisk goes dark. 1 still burns. | *gone* |
| they light | Three obelisks blaze. While one burns, the Drowned Eye cannot be hurt. | Three obelisks blaze. While one burns, the Drowned Eye cannot be hurt. Strike them down. |

## 5. The Crier's voice (12)

| where | old | new |
|---|---|---|
| the asking | The mystic: "Every voice in this city is gone, and I cannot hear a thing in it. The Silent Order bottles what it steals. Bring me one of their jars from the sewers, and let us hear what it says." | The mystic: "The Crier has no voice. The Silent Order bottled it, and the rats dragged the jar into the sewers. Bring me the jar." |
| coming onto 12 | Find the Crier's voice. | The Crier's voice is in a jar somewhere in these sewers. The mystic would know what to do with the jar. |
| the prize | The mystic uncorks the jar. The Crier: "They bind our words into a book in the library. The Censor strikes out every page but those written before the Hush. Three survive: one under the Palimpsest, one in the Physician's ledger, one chained in the stacks." She gives you {w}. | The mystic uncorks the jar. The Crier: "My voice! Weeks in the dark, with nothing but rats to shout at." She gives you {w}. |
| log | THE CRIER'S VOICE: Find a Silent Order jar. | THE CRIER'S VOICE: Find the Crier's jar. |

## 6. The unstruck pages, now the city seals (15)

| where | old | new |
|---|---|---|
| the asking | (part of the jar's answer, above) | The mystic: "The Censor's ink cannot lie near the city's three old seals. They are hidden in the side rooms below his hall. Find the seals first." |
| coming onto the floor | An unstruck page is on this floor. | The city's three seals are hidden in the side rooms of this floor. The Censor's ink cannot lie near them. |
| its name | Unstruck page | City seal |
| taken | UNSTRUCK PAGE ({n} of 3). | You take a CITY SEAL ({k} of 3). |
| in the fight, the button | Wipe away the ink ({n} left) | Set down a city seal ({n} left) |
| used | The page drinks up his ink ({n} left). | The city seal flares, and all his ink dries away ({n} left). |
| log | THE UNSTRUCK PAGES: Find the pages (%d of 3). | THE CITY SEALS: Find the city seals (%d of 3). |
| log | THE UNSTRUCK PAGES: Wipe away the Censor's ink. | THE CITY SEALS: Set them down to dry the Censor's ink. |

## 7. The last chapter's lines (15, 20)

| where | old | new |
|---|---|---|
| the Censor falls | The book bursts, but its last chapter is gone: torn out, and carried up the hill. | The Censor falls, and every word he struck out flies home. |
| the Moth wakes | Here is what the last chapter names: the Hush, fat on every word stolen below and given away above. | The Moth feeds on silence. Every voice stolen from the city went up to her, and made her fat. |
| the Moth falls | The Moth dies screaming, the first sound it ever made, and every word it swallowed flies home. | The Moth dies screaming, the first sound she ever made. Every voice she swallowed flies home. |

## 8. The songbird (19): the bird alone

| where | old | new |
|---|---|---|
| the asking | The armourer: "The King had a clockwork songbird, the finest thing I ever saw made. They say it could sing over any silence. It's broken now. Bring me its key, its spring and the bird, and I'll make it sing again." | The armourer: "The King owns a clockwork songbird, the finest thing I ever saw made. They say the bird could sing over any silence. The bird lies broken before his throne. Bring it to me, and I'll make it sing again." |
| not asked in town: as he comes onto 19 | - | The King's clockwork songbird lies broken before his throne. The armourer could mend the bird. |
| its key, its spring | You take the songbird's key ({k} of 3). You take the songbird's spring ({k} of 3). | *gone* |
| taken | You take the songbird ({k} of 3). | You take the SONGBIRD. |
| the prize | The armourer winds the songbird, and it sings. "That song will open any door." He gives you {w}. The waypoint will take you up to the Quiet Tower. | The armourer winds the songbird, and the bird sings. "No silence can stand that song. Keep the bird close." He gives you {w}. |
| the words it may give | piercing, bleeding, reaping, culling, surging, plundering, mirroring | piercing, bleeding, reaping, surging |
| log | THE SONGBIRD: Find its parts (%d of 3). | THE SONGBIRD: Find the bird before the King's throne. |
| log | THE SONGBIRD: Bring it to the armourer. | THE SONGBIRD: Bring the bird to the armourer. |

## 9. The knight-captain's voice (19)

| where | old | new |
|---|---|---|
| coming onto 19 | - | The knight-captain stands silent in the barracks. His voice is in a jar somewhere in this keep. |
| spoken to, his voice not found | The knight-captain stands at his post, silent. The Silent Order took his voice. | The knight-captain stands at his post, silent. His voice is in a jar somewhere in this keep. |
| log | - | THE KNIGHT-CAPTAIN: Find the jar with his voice. |
| log | THE KNIGHT-CAPTAIN: Return his voice to him. | THE KNIGHT-CAPTAIN: Return his voice to him. |

## 10. The quiet tower's lock: gone

| where | old | new |
|---|---|---|
| the King down, no songbird | The door to the Quiet Tower stays shut. It opens only to a song. | *gone* |

## An old save, as he comes into town, once

| where | old | new |
|---|---|---|
| a quest more than half done | - | An old task is done: the ward-stone. Show the stone to the mystic. |
| a quest behind him, not half done | - | Old tasks from floors behind you are over. Everything you earned is still yours. |
| pages he had found | - | You carry 1 of the city's three seals. |
