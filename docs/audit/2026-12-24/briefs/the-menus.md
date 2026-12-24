# The menus and buttons, drawn first: ONE PAGE

Everything in the game is being painted anew: heroes, bosses, monsters, floors, town, items. The menus are the last thing nobody has drawn. This job is
ONE PAGE of pictures, today | new, for the owner to say yes or no to. NOTHING IS BUILT INTO THE GAME before that yes.

Read first: HELPERS.md (sections 9, 11, 19, 20, 25), `docs/art/RULEBOOK.md` "Menus and lettering", and the page of the items on branch
`art/items-anew` (f5cda07d9ee6506e05ff4724375c71d105f74f3c, docs/audit/2026-12-24/items/one_page.png: the thirty-seven new things are to be used here).
Today's menus as pictures: branch `audit/phone-ux`, docs/audit/2026-12-13/phone-ux/ (what is too small or badly placed on a phone stands in the texts there).
Today's code: godot/scripts/hud.gd, inventory.gd, class_cards.gd, title.gd, talents.gd, shop.gd, pixel_font.gd; pictures godot/assets/hud/hud.json.

## What the owner has said (keep all of it)
- "Clean with a touch". The rulebook: clean panels, deep blue, flat colour, no outlines, glowing cyan and pink accents. A TOUCH OF THE WORLD: a carved
  corner, a rune, an iron rivet: one or two touches to a panel, never a whole frame of stone. ONE LETTER everywhere: the game's own. THE GAME STAYS IN
  SIGHT: where it can, a menu takes half the screen.
- "The rune pouch covers the talent tree descriptions and allocation button": nothing may lie over a card or its button.
- A button for the whole lexicon near the gold and the level, and "keep the little bar of wards above the inventory" (words, he means).
- "Can I get the character select screen to have a confirm?"
- "Android screen is getting cut off in the corners and the inventory proportions are wrong": keep 40 dots free at the left and right edge and nothing in
  the round corners.
- Everything looks "too flat" was his word on another place; on the menus he has only said they are clean. So: no frames of stone, no parchment, no pages,
  no books (books and paper are out of this game altogether), no wood panels, no gold filigree.

## The five screens, each at the phone's size, 1266 x 585, today above and new below
1. IN PLAY: life, flask, gold and level, the map, the pause sign, INVENTORY, the three moves (TAP, HOLD, SWIPE) with their words in their sockets. As little
   as possible over the game; every sign readable at a glance; each thing one hand could tap at least 66 dots high.
2. GEAR: the hero large and lit, standing in his own light on a piece of ground (not in a box), his things round him in their slots with the NEW pictures, the
   bag, the words' bar, gold and level, the four tabs, DONE.
3. ATTACKS AND ONE WORD'S CARD: a move with a word before and one behind it; the card of FROST opened beside it, its sign large.
4. TALENTS: the Warrior's tree. Today it is a drawing of three weapons in thin lines. New: the three weapons as THINGS (solid, lit from the upper left, the
   materials of the new paint), points that light up along the blade as they are taken, the card of one talent with its button.
5. CHOOSE YOUR HERO: all twelve, in their new paint, two to a slot as the game has them; one chosen, large, moving into his light; the bought ones shown as
   such; BACK and CONFIRM.

## How it should look
- One idea for all: the menus are cut from the same deep blue night as the game's sky, and what you TOUCH is a thing: a button is a slab of dark blue slate with
  one lit upper edge; pressed, it sinks and its rune glows. Flat, clean, few lines. If you have a stronger idea, use it: say it in one sentence first.
- LETTERS: nothing smaller than 17 dots high for a capital at 1266 wide, headings about twice that. Fewer words rather than smaller ones: what can be a sign
  or a number is one. Texts stay as they are in the game (percent, plain words); do not write new rules.
- COLOURS: deep blue, cyan for what is his, pink for the one button that goes on. The rim that shows how rare a thing is stays.
- One light, from the upper left. No glow behind letters, no gradients, no glassy shine, no rounded plastic.
- It must read at ONE times: look at every screen at its own size on a phone's width before you show it.

## What to hand in
On branch `art/menus-anew`, docs/audit/2026-12-24/menus/: one_page.png (the five screens, today | new, 2400 dots wide or two pages of that width), one enlarged
detail of a button, a slot and a talent point; and REPORT as the message of your commit, first line exactly "MENUS: ONE PAGE": your one idea in one sentence;
what each screen changes and what stays; what it would cost to build (which files, how long); what is weak. Paint with the game's own tools (src/art, or
a small Godot script that draws the screens: whichever is quicker and honest; say which parts are the running game and which are drawn). "Today" is a
picture of the running game, not a drawing.
At most two hours. Then end your turn. No whole test suites; nothing of the game's code changes.
