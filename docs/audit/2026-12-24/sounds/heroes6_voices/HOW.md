# The six new heroes' voices

The owner has heard all six and picked them (24 Dec 2026): the necromancer a cold queen, the cleric a stern nun, the gunslinger (`spellslinger`) a dry old outlaw, the assassin a whispering killer, the cannoneer a pirate gunner, the gladiator a cocky British star of the arena.

84 files, fourteen a hero, 48 kHz mono, already at one level with each other. Copy every `*.mp3` into `godot/assets/sound/` under the same name and import. The names are those `sfx.gd` asks for (CRIES): `<hero>_attack_a_1` .. `_attack_c_2` (six shouts), `_hurt_a_1` .. `_hurt_c_2` (four grunts), `_hurt_b_1/2` (two lines when hurt), `_death_1/2`. Where a hero had stand-in files of these names, these take their place.

How often they speak stays as VOICE_TUNE has it. Check once in the running game for each of the six: a shout, a grunt, a line, the death are found and played (name the file that was played), and none of them is heard from another hero.

```
necromancer	attack_a_1	Rise.	0.84	0.92
necromancer	attack_a_2	Arise.	0.94	0.92
necromancer	attack_b_1	Kneel.	0.73	0.81
necromancer	attack_b_2	Bow.	0.67	0.92
necromancer	attack_c_1	Obey.	0.81	0.80
necromancer	attack_c_2	Mine now.	1.22	0.92
necromancer	hurt_a_1	(a hiss)	0.64	0.88
necromancer	hurt_a_2	(a click of the tongue)	0.35	0.82
necromancer	hurt_c_1	(a sharp breath)	0.94	0.67
necromancer	hurt_c_2	(a scoff)	0.79	0.60
necromancer	hurt_b_1	You dare touch me?	1.64	0.86
necromancer	hurt_b_2	How very rude.	1.39	0.91
necromancer	death_1	This… is beneath me.	1.96	0.92
necromancer	death_2	(her last breath)	1.90	0.92
cleric	attack_a_1	Repent!	0.75	0.82
cleric	attack_a_2	Confess!	0.81	0.92
cleric	attack_b_1	Down!	0.59	0.92
cleric	attack_b_2	On your knees!	1.03	0.92
cleric	attack_c_1	Judgement!	0.73	0.92
cleric	attack_c_2	Stand and answer!	1.36	0.92
cleric	hurt_a_1	Hngh!	0.50	0.92
cleric	hurt_a_2	Tch!	0.33	0.85
cleric	hurt_c_1	Nngh!	0.74	0.74
cleric	hurt_c_2	Hah!	0.45	0.75
cleric	hurt_b_1	I have been hit by better.	1.50	0.92
cleric	hurt_b_2	Is that all?	0.69	0.88
cleric	death_1	I do not… kneel.	1.64	0.92
cleric	death_2	My watch… is kept.	1.85	0.92
spellslinger	attack_a_1	Next.	0.77	0.92
spellslinger	attack_a_2	Step up.	0.67	0.86
spellslinger	attack_b_1	There you go.	0.75	0.92
spellslinger	attack_b_2	Easy now.	0.73	0.92
spellslinger	attack_c_1	Too slow.	0.91	0.92
spellslinger	attack_c_2	Draw.	0.56	0.88
spellslinger	hurt_a_1	Ugh!	0.53	0.82
spellslinger	hurt_a_2	Hff!	0.42	0.80
spellslinger	hurt_c_1	Ngh!	1.18	0.75
spellslinger	hurt_c_2	Gah!	0.51	0.80
spellslinger	hurt_b_1	Well now. That was unkind.	2.34	0.92
spellslinger	hurt_b_2	I liked this coat.	1.18	0.92
spellslinger	death_1	Reckon I'll… sit a spell.	1.89	0.90
spellslinger	death_2	Been a long road.	1.41	0.90
assassin	attack_a_1	Shh.	0.84	0.59
assassin	attack_a_2	Too late.	1.06	0.90
assassin	attack_b_1	Don't turn around.	1.35	0.92
assassin	attack_b_2	Between the ribs.	1.57	0.92
assassin	attack_c_1	No one heard you.	1.31	0.92
assassin	attack_c_2	Die quietly.	1.52	0.92
assassin	hurt_a_1	(hit)	0.45	0.67
assassin	hurt_a_2	(hit)	0.62	0.67
assassin	hurt_c_1	(hit)	0.70	0.81
assassin	hurt_c_2	(hit)	0.59	0.52
assassin	hurt_b_1	You'll bleed for that.	1.65	0.92
assassin	hurt_b_2	Now… I take my time.	2.30	0.92
assassin	death_1	So… that's how it feels.	2.35	0.92
assassin	death_2	Quiet… at last.	1.97	0.92
cannoneer	attack_a_1	Fire in the hole!	1.47	0.82
cannoneer	attack_a_2	Broadside!	1.18	0.92
cannoneer	attack_b_1	Stand clear, ye dogs!	1.84	0.92
cannoneer	attack_b_2	Heave… HO!	1.87	0.85
cannoneer	attack_c_1	Down to the deep with ye!	1.68	0.92
cannoneer	attack_c_2	There she blows!	1.63	0.87
cannoneer	hurt_a_1	(hit)	0.95	0.87
cannoneer	hurt_a_2	(hit)	0.50	0.61
cannoneer	hurt_c_1	(hit)	0.66	0.72
cannoneer	hurt_c_2	(hit)	0.67	0.92
cannoneer	hurt_b_1	I been hit harder by a crate o' fish!	2.65	0.92
cannoneer	hurt_b_2	Eh? Speak up, lad!	1.66	0.92
cannoneer	death_1	Strike… me colours…	1.83	0.92
cannoneer	death_2	That be… me shift done, lads.	2.39	0.92
gladiator	attack_a_1	Behold!	1.23	0.92
gladiator	attack_a_2	Bravo! Bravo!	2.13	0.92
gladiator	attack_b_1	This one's for the back row!	2.17	0.92
gladiator	attack_b_2	And down they go!	1.69	0.92
gladiator	attack_c_1	Louder! I can't hear you!	2.25	0.89
gladiator	attack_c_2	What a finish!	1.57	0.92
gladiator	hurt_a_1	(hit)	0.65	0.81
gladiator	hurt_a_2	(hit)	0.77	0.84
gladiator	hurt_c_1	(hit)	0.78	0.88
gladiator	hurt_c_2	(hit)	0.65	0.92
gladiator	hurt_b_1	Boo him! Boo!	2.05	0.81
gladiator	hurt_b_2	They came to see ME win!	2.10	0.92
gladiator	death_1	One last… bow.	2.20	0.87
gladiator	death_2	Encore…?	0.82	0.89
```
