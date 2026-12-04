# Crafting every mod

The Design lane's paper, from `main` at 8ef576ca. Nothing here is built. His words, 3 Dec 2026: “We need runes that burn
barrier, life, armor, and dodge.  I need crafting to be able to add all mods available on gear”. Then: “The gear crafting is
pretty important”.

Everything below was read in the Godot game's code and data at 8ef576ca (`godot/scripts/loot.gd`, `words.gd`,
`inventory.gd`, `melds52.gd`; `godot/assets/loot/items.json`, `imbue.json`, `depth/*.json`; `godot/assets/words/words.json`),
with `src/game/items.ts`, the source those tables were made from. The game was not run: every number is the code's own, or
counted from the 13,333 pieces the game rolls from (rarity white, blue and yellow; uniques left out).

## For him, in short

- Today a rune can burn **Barrier** into every piece (Guarding), **Life** into the off-hand, helm, chest, belt and boots
  (Leech, Culling), **Armour** into those same five (Power, Heavy, Binding, Vast), and **Dodge** into the off-hand, helm,
  chest and belt (Swift).
- What is missing: **Life** on gloves, rings and amulets; **Armour** on gloves; **Dodge** on gloves and boots; and eight
  smaller ones (life regen on rings and amulets, damage on the off-hand, and so on). Fourteen holes in all, in the table
  below.
- Also: the rune book still says Guarding gives “Chance to Block” and Swift “Cooldown Recovery” on gear. Since 22 Nov they
  give Barrier and Dodge. That is probably why it looks as if no rune burns them.
- Our plan: no new runes. Each hole is filled by giving a rune we have one more thing it can become, on the pieces named.
  Nothing a rune does today is taken away. Leech for Life, Heavy for Armour, Swift for Dodge, Guarding stays Barrier.
- A crafted mod stays a little stronger than a found one (1.2 times), as today.
- Three questions for you at the end.

## 1. Today

### 1a. How crafting works

- **Where:** on the gear screen, anywhere, once the wordsmith's ring is lit. Pick a spare rune up and press a piece of gear
  (or drag it there): the screen says what it could become and asks once (BURN IT, CANCEL). (`inventory.gd`; `loot.gd`
  `burn`, `burn_problem`.) The strongholds' altars and the Rim's door also burn runes, but into a dungeon, not into gear;
  they are not part of this paper.
- **What it costs:** the rune, used up. No gold. A rune comes from a monster that carries one, a chest, a boss, or the
  wordsmith's shelf (300 gold for each floor cleared so far: `loot.gd` `word_price`).
- **How many burns a piece takes:** a piece has room for four properties in all, the ones it was found with and the runes
  burned in (`items.json` `words.room` = 4; `loot.gd` `room`). So a white piece takes four burns, a blue one two or
  three, a yellow one one or none. A unique takes none (his words, 11 Nov 2026: “the uniques are uncraftable”). The piece's
  colour follows its count: three or more properties make it yellow.
- **Never two of a kind:** a rune cannot add what the piece already has, or anything of the same kind. Max Mana, Mana Regen
  and Cooldown Recovery count as one kind (they all read as Cooldown Recovery, since there is no mana). (`loot.gd`
  `burn_options`; `items.ts` `statGroup`.)
- **What a rune becomes:** each rune has a short list for each piece: on the pieces that strike (weapon, gloves, ring,
  amulet) one or two or three things, on the pieces that keep him (off-hand, helm, chest, belt, boots) others. **Which one
  it becomes is rolled, evenly, and so is its size**: the screen says “Which one, and how strong, is rolled. The word is used
  up.” (`inventory.gd` `_piece_rows`; `loot.gd` `burn`.)
- **How strong:** a crafted mod rolls in the range of a found mod of the same stat at the piece's level, times 1.2
  (`items.ts` `IMBUE_STRENGTH`). A melded rune gives one property of each of its two runes in one room, each 0.75 of what
  that rune gives alone (so 0.9 of a found one); a level 2 or Rank II rune gives its rune's own, 1.5 times (so 1.8 of a
  found one), but no more Strength, Dexterity or Intelligence than its plain rune (`melds52.gd` `GEAR`, `GEAR_RANK`;
  `words.gd` `EVEN_GEAR_ATTR`).
- **Barrier and Dodge on gear** (the three defences, 22 Nov 2026): they are not rolled as mods at all. They are built into a
  piece by its kind: heavy pieces (Iron, Steel, War) have Armour, leather pieces (Hide, Leather, Studded, the hoods) Dodge,
  cloth pieces (Linen, Silk, Velvet) Barrier (`loot.gd` `implicit_of`). A rune burns them in this way (`loot.gd`
  `_defence_option`, `words.gd` `DEFENCE_WORDS`): every “Chance to Block” a rune would give is Barrier, and Swift's Cooldown
  Recovery on the off-hand, helm, chest and belt is Dodge. Burned, each is 55% to 100% of 1.2 times a leather or cloth piece's
  own of that kind and level (a weapon, ring or amulet sized as gloves, an off-hand as a helm).
- **Splitting and Binding** change a piece instead of adding a mod (split in two; two bound into one).
- **Melds:** each of the hundreds of melded runes gives what its two runes give, paired (`loot.gd` `melds52_options`). So a
  melded rune can never add anything its two runes cannot. **Only the 28 plain runes and Greed decide what can be crafted.**

### 1b. Every mod a piece can be found with, and what crafts it today

“Found on”: the pieces it is rolled on (counted from the game's own pieces), or built into by the piece's kind. Sizes: the
lowest to highest a found mod rolls at item level 1, 10 and 20, then what a plain rune crafts (1.2 times). “Stops at 15”: a
percentage rolled at level 15's range from then on. Runes are named by the pieces they burn the mod into; “keeping pieces”
is off-hand, helm, chest, belt, boots; “striking pieces” is weapon, gloves, ring, amulet.

| Mod | Found on | Found, level 1 / 10 / 20 | Crafted, level 1 / 10 / 20 | Runes that burn it in today | Missing on |
|---|---|---|---|---|---|
| **Max Life** | off-hand, helm, chest, gloves, belt, boots, ring, amulet | 8–15 / 35–57 / 65–103 | 10–18 / 42–68 / 78–124 | Leech, Culling (keeping pieces) | **gloves, ring, amulet** |
| **Armour** | off-hand, helm, chest, gloves, belt, boots (and built into heavy pieces) | 4–8 / 27–48 / 53–92 | 5–10 / 33–57 / 63–111 | Power, Heavy, Binding, Vast (keeping pieces) | **gloves** |
| **Dodge** | built into leather helm, chest, gloves, belt, boots | chest's own 6 / 40 / 77; gloves' 2 / 16 / 31 | chest 4–7 / 26–48 / 51–93; gloves 1–3 / 10–19 / 20–37 | Swift (off-hand, helm, chest, belt) | **gloves, boots** |
| **Barrier** | built into cloth helm, chest, gloves, belt, boots | chest's own 12 / 80 / 155; gloves' 5 / 32 / 62 | chest 8–14 / 52–95 / 102–185; gloves 3–5 / 21–38 / 41–74 | Guarding (every piece), Mirroring (keeping pieces) | none |
| Strength, Dexterity, Intelligence | every piece | 2–5 / 7–13 / 13–23 | 2–6 / 9–16 / 15–27 | many runes each (8, 7, 8), every piece | none |
| Life Regen | off-hand, helm, chest, belt, ring, amulet | 0.3–0.6 / 1.4–2.8 / 2.6–5.2 | 0.4–0.7 / 1.7–3.3 / 3.1–6.3 | Leech, Lasting, Bleeding (keeping pieces) | **ring, amulet** |
| Life on Hit | weapon, gloves, ring | 0.5–1.0 / 2.1–3.6 / 3.9–6.4 | 0.6–1.2 / 2.5–4.3 / 4.7–7.7 | Leech (striking pieces) | none |
| Life on Kill | weapon, ring, amulet | 2–4 / 7–13 / 13–23 | 2–5 / 9–16 / 15–28 | Leech, Reaping (striking pieces) | none |
| Adds X–Y Damage | weapon, gloves, ring, amulet | about a fifth to a third of a plain sword's hit (level 10: Adds about 3–4 to 4–6) | the same, 1.2 times | Power (weapon, gloves, ring) | **amulet** |
| % Damage | weapon, off-hand, gloves, ring, amulet | 6–12 / 18–33 / 25–45 (stops at 15) | 7–14 / 22–40 / 30–54 | Binding, Culling, Hexing, Lasting, Mirroring, Splitting (striking pieces) | **off-hand** |
| % Physical Damage | weapon, gloves, ring, amulet | 6–12 / 18–33 / 25–45 | 7–14 / 22–40 / 30–54 | Power, Bleeding (striking pieces) | none |
| % Fire, Frost, Lightning, Poison Damage | weapon, off-hand, gloves, ring, amulet | 6–12 / 18–33 / 25–45 | 7–14 / 22–40 / 30–54 | its own rune (striking pieces) | **off-hand** (all four) |
| Fire, Frost, Lightning, Poison Resistance | every piece but the weapon | 8–14 / 19–31 / 25–40 | 10–17 / 23–37 / 30–48 | its own rune (every piece but the weapon) | none |
| Attack Speed | weapon, gloves, ring (and built into a quiver and leather gloves) | 4–7 / 8–14 / 10–18 | 5–8 / 9–17 / 12–22 | Swift, Frenzied (striking pieces) | **off-hand** (a quiver's own only) |
| Critical Chance | weapon, off-hand, gloves, ring, amulet (and built into a quiver) | 2–4 / 5–8 / 6–10 | 2–5 / 5–9 / 7–12 | Twin, Precise (striking pieces) | **off-hand** |
| Critical Damage | weapon, amulet | 10–18 / 23–39 / 30–50 | 12–22 / 27–46 / 36–60 | Piercing (every piece); Twin, Precise (keeping pieces) | none |
| Movement Speed | boots (and built into leather boots and jerkins) | 5–8 / 10–16 / 12–20 | 6–10 / 11–19 / 14–24 | Swift (boots), Frenzied (keeping pieces) | none |
| Cooldown Recovery (and Max Mana, Mana Regen, which read as it) | off-hand, helm, chest, gloves, belt, boots, ring, amulet | 3–5 / 6–11 / 8–14 | 4–6 / 7–13 / 10–17 | Stilling, Fleeting (every piece), Reaping (keeping pieces); Volatile, Surging give Max Mana, Mana Regen on keeping pieces | none |
| Area of Effect | weapon, amulet | 5–9 / 11–19 / 15–25 | 6–11 / 14–23 / 18–30 | Volatile, Surging, Vast (striking pieces) | none |
| Gold Find | helm, belt, boots, ring, amulet | 8–15 / 22–38 / 30–50 | 10–18 / 27–45 / 36–60 | Plundering (striking pieces) | **helm, belt, boots** |
| Magic Find | helm, belt, boots, ring, amulet | 8–15 / 22–38 / 30–50 | 10–18 / 27–45 / 36–60 | Plundering (keeping pieces), Greed (every piece) | none |

Only crafted, never found (they stay as they are): Chance to Stun (Heavy, striking pieces), Pickup Reach (Pulling, every
piece), Adds X–Y Fire, Frost, Lightning or Poison Damage (each its own rune, on a weapon, gloves or ring).

Only on uniques, never found on other gear: % Max Life, All Resistances, Adds Poison Damage on an amulet. These are what
makes those uniques theirs, and uniques take no runes, so this paper leaves them unique.

### 1c. What each rune burns in today

(For the build. “Strike”: weapon, gloves, ring, amulet. “Keep”: off-hand, helm, chest, belt, boots. Where a row differs on
one piece, that piece is named.)

| Rune | Drops from | Strike | Keep |
|---|---|---|---|
| Power | floor 1 | Physical Damage, Strength; and Adds Damage on weapon, gloves, ring | Armour, Strength |
| Fire, Frost, Lightning, Poison | floor 1 | its Damage; and its Adds Damage on weapon, gloves, ring; and its Resistance on gloves, ring, amulet (not the weapon) | its Resistance |
| Swift | floor 1 | Attack Speed, Dexterity | Dodge, Dexterity (off-hand, helm, chest, belt); Movement Speed, Dexterity (boots) |
| Leech | floor 6 | Life on Hit, Life on Kill | Max Life, Life Regen |
| Twin, Precise | floor 6 | Critical Chance, Dexterity | Critical Damage, Dexterity |
| Heavy | floor 6 | Chance to Stun, Strength | Armour, Strength |
| Frenzied | floor 6 | Attack Speed, Strength | Movement Speed, Strength |
| Volatile | floor 6 | Area, Intelligence | Max Mana (Cooldown Recovery), Intelligence |
| Guarding | floor 6 | Barrier, Strength | Barrier, Strength |
| Lasting | floor 6 | Damage, Intelligence | Life Regen, Intelligence |
| Fleeting | floor 6 | Cooldown Recovery, Dexterity | Cooldown Recovery, Dexterity |
| Vast | floor 6 | Area, Strength | Armour, Strength |
| Pulling | floor 11 | Pickup Reach | Pickup Reach |
| Splitting | floor 11 | Damage, Dexterity | Dexterity |
| Hexing | floor 11 | Damage, Intelligence | Intelligence |
| Stilling | floor 11 | Cooldown Recovery, Intelligence | Cooldown Recovery, Intelligence |
| Binding | floor 11 | Damage, Strength | Armour, Strength |
| Piercing | floor 16 | Critical Damage, Dexterity | Critical Damage, Dexterity |
| Bleeding | floor 16 | Physical Damage, Strength | Life Regen, Strength |
| Reaping | floor 16 | Life on Kill, Intelligence | Cooldown Recovery, Intelligence |
| Culling | floor 16 | Damage, Strength | Max Life, Strength |
| Surging | floor 16 | Area, Intelligence | Mana Regen (Cooldown Recovery), Intelligence |
| Plundering | endless levels only | Gold Find, Dexterity | Magic Find, Dexterity |
| Mirroring | the Glass Queen on an endless level, 1 in 100 | Damage, Intelligence | Barrier, Intelligence |
| Greed | endless levels only | Magic Find, Intelligence | Magic Find, Intelligence |

## 2. The gaps

Every mod that can be found on a piece, or is built into one, with no rune that burns it into that piece:

| # | Mod | Missing on | Why it matters |
|---|---|---|---|
| 1 | **Max Life** | gloves | he named it; gloves roll it |
| 2 | **Max Life** | ring | he named it; rings roll it, and the red-stone rings have it built in |
| 3 | **Max Life** | amulet | he named it; amulets roll it |
| 4 | **Armour** | gloves | he named it; gloves roll it, and heavy gauntlets have it built in |
| 5 | **Dodge** | gloves | he named it; leather gloves have it built in |
| 6 | **Dodge** | boots | he named it; leather boots have it built in |
| 7 | Life Regen | ring | rings roll it |
| 8 | Life Regen | amulet | amulets roll it |
| 9 | Adds X–Y Damage | amulet | amulets roll it |
| 10 | % Damage | off-hand | off-hands roll it |
| 11 | % Fire, Frost, Lightning, Poison Damage | off-hand | off-hands roll all four |
| 12 | Critical Chance | off-hand | off-hands roll it; quivers have it built in |
| 13 | Gold Find | helm, belt, boots | they roll it |
| 14 | Attack Speed | off-hand | only built into a quiver, never rolled there: the smallest gap |

**Barrier has no gap:** Guarding burns it into every piece. But the rune book says otherwise (next).

**The rune book is out of date.** Its ON GEAR lines (`words.json` `page`, shown by `inventory.gd` `_ws_page`) were not
changed when the three defences' runes were (22 Nov 2026): Guarding's says “Chance to Block or Strength”, Mirroring's
“Chance to Block or Intelligence” on keeping pieces, Rime Ward's (Guarding and Frost) “Chance to Block and …”, and Swift's
“Cooldown Recovery or Dexterity” on the off-hand, helm, chest and belt. On gear they give Barrier and Dodge (the burn's own
preview says so rightly; only the book is wrong). Every meld of Guarding or Swift reads the same way. A player reading the
book would think no rune burns Barrier or Dodge.

**Why the gaps are there:** each rune has one list for the striking pieces and one for the keeping pieces. But gloves,
rings and amulets strike and still roll Life (and gloves Armour, rings and amulets Life Regen); the off-hand keeps and still
rolls damage and Critical Chance; boots and gloves are leather pieces with Dodge built in, but Swift's Dodge was given only
where it had Cooldown Recovery to replace.

## 3. The proposal

### 3a. The rule

**No new runes. Each gap is filled by a rune we have, on the pieces named, with one more thing it can become there. Nothing
a rune does today is taken away.** Its size is the game's rule as it stands: 1.2 times a found mod of that stat at the
piece's level (Dodge: as Swift's on a belt today, 55% to 100% of 1.2 times leather gloves' or boots' own). So each new
crafted mod is in line with a found one, as every crafted mod is now. Melds and level 2 runes follow their runes on their
own, as they do now.

Why existing runes, not new ones:
- Each gap has a rune that already gives that very mod on other pieces (Leech's Life, Heavy's Armour, Swift's Dodge,
  Lasting's Life Regen, Power's Adds Damage, Plundering's Gold Find...). Giving it the same mod on one more piece reads as
  the rune he already knows.
- A new rune is not just a crafting line. Every rune has a front, a behind and a monster's side, a stone, its animations,
  sounds, its place in the drops, and melds with every other rune (each new one would need about 30 melds and a level 2,
  each with a twist, a stone and a film for his yes). Three new defence runes would be about a hundred new melds.
- His four defences each get one clear rune: **Guarding is Barrier, Leech is Life, Heavy is Armour, Swift is Dodge**, and
  each of those then burns its defence into every piece that can have it.

### 3b. Each gap, filled

Sizes at item level 10 (level 1 and 20 in the table of section 1b).

| # | Gap | Rune | Pieces | It could then become | Size at level 10 | Drops from | Why this rune |
|---|---|---|---|---|---|---|---|
| 1–3 | Max Life | **Leech** | gloves, ring, amulet | Life on Hit, Life on Kill, **or Max Life** | 42–68 | floor 6 | Leech is the life rune and already gives Max Life on every keeping piece. Culling (also Max Life on keeping pieces) drops only from floor 16. |
| 4 | Armour | **Heavy** | gloves | Chance to Stun, Strength, **or Armour** | 33–57 | floor 6 | Heavy already gives Armour on every keeping piece; heavy gauntlets are the gloves with Armour built in. Power (floor 1) was the other choice, but it already has three things on gloves. |
| 5–6 | Dodge | **Swift** | gloves; boots | gloves: Attack Speed, Dexterity, **or Dodge**; boots: Movement Speed, Dexterity, **or Dodge** | 10–19 (gloves and boots alike) | floor 1 | Swift is the Dodge rune since 22 Nov (behind it is Dodge too: “+45 dodge” in Speed Burst). Leather gloves and boots are the two leather pieces it could not reach. |
| 7–8 | Life Regen | **Lasting** | ring, amulet | Damage, Intelligence, **or Life Regen** | 1.7–3.3 | floor 6 | Lasting already gives Life Regen on every keeping piece (“life coming back”). Leech would have had four things on a ring; Bleeding drops only from floor 16. |
| 9 | Adds X–Y Damage | **Power** | amulet | Physical Damage, Strength, **or Adds Damage** | as on a ring (Adds about 3–5 to 5–7) | floor 1 | Power gives Adds Damage on the weapon, gloves and ring already; the amulet becomes the same as them. |
| 10 | % Damage | **Splitting, Hexing** | off-hand | Splitting: Dexterity **or Damage**; Hexing: Intelligence **or Damage** | 22–40 | floor 11 | Each gives only its attribute on keeping pieces today, and Damage on the striking ones; the off-hand gets the weapon's pair. Two runes so both a Dexterity and an Intelligence hero have one. |
| 11 | % Fire, Frost, Lightning, Poison Damage | **Fire, Frost, Lightning, Poison** | off-hand | its Resistance **or its Damage** | 22–40 | floor 1 | The off-hand becomes the same as the amulet for these four: Damage or Resistance. |
| 12 | Critical Chance | **Precise** | off-hand | Critical Damage, Dexterity, **or Critical Chance** | 5–9 | floor 6 | Precise is the critical rune; Twin keeps the off-hand as it is. |
| 13 | Gold Find | **Plundering** | every keeping piece (helm, belt, boots roll it; off-hand and chest go with them, as every rune's keeping row does) | Magic Find, Dexterity, **or Gold Find** | 27–45 | endless levels | Plundering is the gold rune and gives Gold Find on the striking pieces already. (Gold Find stays an endless-levels mod to craft, as Magic Find is.) |
| 14 | Attack Speed | **Frenzied** | off-hand | Movement Speed, Strength, **or Attack Speed** | 9–17 | floor 6 | A quiver's own; Frenzied is the attack-speed rune that already gives Attack Speed on the striking pieces. The smallest gap: can be left out if he would rather. |

After this every mod in section 1b can be burned into every piece it can be found on, and each of his four by its own
rune into every piece that can have it.

What this does **not** do (on purpose):
- No Dodge or Armour on a weapon, ring or amulet: no piece of those kinds is ever found with them (only a few uniques).
  Barrier is there already, through Guarding, because Chance to Block was.
- Nothing taken away: no rune loses a thing it can become today.
- The unique-only mods stay unique-only.

### 3c. One thing that comes with it

Today a burn is rolled between the things a rune can become on that piece. Adding a third choice makes the one he wants
less likely: Leech on a ring would give Max Life one time in three, and the rune is used up. To make “add all mods”
something he can do on purpose, we recommend **he picks which of them a rune becomes, and only its size is rolled**
(question 3). Without that, this proposal still fills every gap, but a burn may have to be tried a few times.

### 3d. For the build (when he says yes)

- `src/game/items.ts` `IMBUE_TABLE`: split the rows named in 3b out of their slot groups (Leech: weapon / gloves, ring,
  amulet; Heavy: gloves its own; Lasting: ring, amulet; Power: amulet with gloves and ring; the four elements: off-hand with
  the amulet; Splitting, Hexing, Precise, Frenzied: off-hand; Plundering: keeping pieces get Gold Find). **Add each new
  choice last in its row**, so that a meld's first two free pairs (`loot.gd` `burn_options` gives a melded rune two) stay
  as they are where they can.
- Swift's Dodge on gloves and boots: give Swift a Cooldown Recovery choice there in the table and widen `loot.gd`
  `_defence_option`'s `swift_here` to gloves and boots (it turns Swift's Cooldown Recovery into Dodge, sized by
  `defence_size`), or add Dodge in `_defence_option` directly. Either way gloves and boots size it as gloves.
- Remake `godot/assets/loot/imbue.json` with `tools/godot_loot.ts` and `tools/godot_loot_split.mjs`.
- The rune book: `words.json` `page` ON GEAR lines for every rune changed, and the Barrier and Dodge wording for Guarding,
  Mirroring, Swift and every meld of them (section 2).
- Pieces already crafted keep what they have.
- Checks: only what changes (a burn of each of the 14 on its piece gives the new mod in range; a meld of Leech on a ring
  offers Max Life; the book's lines), per CLAUDE.md.
- Nothing changes how the game looks but the book's text and the burn preview's lines, so no pictures are needed first; a
  card of the new rune book page could go with the question if he wants to see it.

### 3e. If he would rather have new runes

If he picks new runes in question 1, the smallest set is three, since Guarding is Barrier already. Each would burn its
defence into every piece that can have it, at the sizes above, and, like every rune, need its front, behind, monster side,
stone, animations and melds before it goes in (pictures first). A sketch only, for him to react to:

- **Hale** (Life; Strength): in front, each use heals 4% of your life; behind, leaves a spring for 3 s that heals you 2% a
  second while you stand in it; on a monster, 30% more life. From floor 1, so Life can be crafted from the start.
- **Ironclad** (Armour; Strength): in front, 25% more armour for 3 s after each use; behind, leaves iron ground for 4 s
  where you take 15% less physical damage; on a monster, 50% more armour. From floor 1.
- **Elusive** (Dodge; Dexterity): in front, the next blow within 2 s of each use misses; behind, leaves a smoke patch for
  3 s where you have +60 dodge; on a monster, it dodges one blow in five. From floor 6.

## 4. Questions for him

1. **How should every mod get a rune?**
   - **Give the runes we have one more thing each: Leech life, Heavy armour, Swift dodge, Guarding barrier (Recommended)**
   - Three new runes for life, armour and dodge (Guarding stays barrier)
   - (his own words)
2. **How strong is a crafted mod against a found one?**
   - **A little stronger, 1.2 times, as now (Recommended)**
   - The same as a found one
   - Stronger, 1.5 times
   - (his own words)
3. **When a rune can become more than one thing on a piece, who picks?**
   - **You pick which; how strong is still rolled (Recommended)**
   - Keep it rolled, as now
   - (his own words)
