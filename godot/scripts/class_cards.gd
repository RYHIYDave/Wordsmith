## THE CLASS CARDS: CHOOSE A CLASS (ui/panels.ts drawTitle, its page of class cards, CARDS3 on: “Can I get the character select
## screen to have a confirm? Button when you select a character”, and “And can it be 3 across 2 rows for portraits”; main.ts
## pickClass, enter): a new game, with no hero saved, begins here.
##   Over the start screen's picture (art/title_ring.ts, the ring on the hill: assets/title/ring.png, its still, tools/godot_title.mjs)
## put back into the dark, the name of the game and "Choose a class"; under them the six heroes' cards, three across in two rows,
## each on its side: the hero on its left, down and to the right (art/sides.ts CARD_FACING), standing, in town dress (the cards
## bake, assets/heroes/cards.json); beside them the name in the colour of the class's attribute, its words, its three moves as the
## buttons carry them, and its numbers. A card under the pointer, or chosen, is lit and its hero runs on the spot; chosen, a second
## line of white inside its edge. Left standing, each in turn does a thing of their own (the first a second and a half after the
## cards come up, each next 2.6 s later, then every 4.2 s: render/figure.ts reset, standingFrame). At the foot: the MODE (Normal
## or Hardcore, game/modes.ts, kept for life; what it means under the cards) and CONFIRM, lit once a card is chosen. A number
## chooses a card, Enter confirms.
##   CONFIRMED: the hero picked MAKES READY on their card (their art's `ready`: draws their weapon and stands as they fight), the
## other five stand back in the dark; then they come apart in slices and fade (render/figure.ts drawPhased, ENTER_OUT), the warp
## heard as they begin to go; a press lets them go at once. The run begins, and they warp in where it begins (main.gd). A hero with
## no such picture (the Tinkerer, the Brawler) begins at once.
##   Each hero's scarf, feather or braids moves on their card (tails.gd), and the pool of light behind them (figure_glow.gd).
##   BACK, at the foot's left, goes back to the start screen's menu (title.gd), as Escape does; Escape while a hero makes ready
## stands them down, the cards as they were. Laid over the start screen (title.gd, `over_pic`) the picture behind is the start
## screen's own, alive (title_ring.gd), put back into the dark; a check of the cards alone has its still. A hero saved, CONFIRM
## asks first (`gate`, main.ts pickClass: "Press CONFIRM again to start over. Your saved <class> will be lost.", `note`, said
## above the foot in the colour of what is lost, in place of what the mode means).
##   THE HEROES FOR SALE (shop.gd, PAID_HEROES): a hero for sale and not bought has a padlock and the price in its card's top
## left corner (the padlock alone where the card is too narrow, held upright); chosen, CONFIRM is BUY and the price, and a line over the foot says what it is (in place of what the mode means).
## BUY brings up Google Play's own purchase sheet; bought, the padlock goes, UNLOCKED shines on the card a moment, and CONFIRM
## comes back.
##   RESTORE (the iPhone shop, shop.gd IOS_SHOP, off until his yes to its picture): on the iPhone only, at the foot's right, as
## Apple asks of an app that sells things kept for good: the App Store asked again what the player's Apple Account owns; each hero
## that comes back shines UNLOCKED, and a line over the foot says what came back.
extends Control

const Ink := preload("res://scripts/ink.gd")
const Carved := preload("res://scripts/runes_carved.gd")
const SixPics := preload("res://scripts/heroes/six_pics.gd")

signal picked(cls: String, mode: String)
signal back
## (A SAVE EACH, save.gd SAVE_EACH: a hero who has a save of his own, carried on with: CONTINUE on his card chosen)
signal carried(cls: String)

const PF := preload("res://scripts/pixel_font.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")
const Firsts := preload("res://scripts/first/first.gd")
const Tails := preload("res://scripts/tails.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const ClassWords := preload("res://scripts/class_words.gd")
const Words := preload("res://scripts/words.gd")

const TK := preload("res://scripts/heroes/tinkerer_turrets.gd")
var _tink_t := 0.0

var main  # main.gd
var sfx  # sfx.gd
## NORMAL OR HARDCORE (game/modes.ts): the mode the next hero is made in, remembered by the cards (main.ts meta.mode)
var mode := "normal"
## (in shot mode, where the pointer is taken to be, game pixels; null: the mouse)
var pointer = null

var D := {}  # assets/heroes/clips.json
var K := {}  # its `cards`
var H := {}  # assets/hud/hud.json
var T := {}
var P := {}
var _hud: Texture2D
var _ring: Texture2D
var _art := {}  # cls -> BakedHero of the cards bake
var _fig := {}  # cls -> the figure's state (render/figure.ts Figure, what a card's hero needs of it)
var _layers := {}  # cls -> {clip, root, aura, body, lights}
var chosen := ""
## the hero picked making ready: {cls, t, long, heard}, empty when none
var entering := {}
var t := 0.0
var _seen := -10.0
var _press = null
var _back: Control
var _front: Control
var _clip_rects := {}
## (laid over the start screen, whose living picture is behind: title.gd)
var over_pic := false
## (a line of warning over the foot, or ""; a hero saved: title.gd)
var note := ""
## (asked before a hero picked makes ready: false, not yet: title.gd, a saved hero's warning)
var gate := Callable()
## (a test hero's cards, the level select's: no mode, a test hero is Normal; main.ts `mode: ... !titleUi.practice`)
var no_mode := false
## (ONE LIFE, one_life.gd: no mode; what it is, the wordsmith tells: town_talk.gd)
var one_life := false
## (THE MENUS PAINTED ANEW, slate.gd ON: where things are and how they look: cards_anew.gd)
const Anew := preload("res://scripts/cards_anew.gd")
var _nu = null
## (A SAVE EACH, its switch on: the heroes who have a save, <cls> -> his line in the start screen's words ("level 7, dungeon 3"); a
## saved hero chosen, CONFIRM reads CONTINUE and START OVER stands beside it, through `over_gate` (title.gd: pressed twice))
var saves := {}
var over_gate := Callable()
## (a hero just bought: class -> seconds since, for UNLOCKED on its card)
var _unlocked := {}


## (THE HEROES FIRST: the pictures only the cards show go with them)
func _exit_tree() -> void:
	Firsts.menus_shut()


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	process_mode = Node.PROCESS_MODE_ALWAYS
	D = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/clips.json"))
	K = D["cards"]
	# (THE TINKERER A TURRET HERO: her words)
	if TK.TINK_TURRETS:
		K["classes"]["tinkerer"]["blurb"] = TK.BLURB
	H = JSON.parse_string(FileAccess.get_file_as_string("res://assets/hud/hud.json"))
	if DemonHero.on():
		_demon_in()
	if Six.on():
		SixCards.cards_in(self)
	# (those who live by the same in one column: heroes/mixes.gd)
	if Six.on() or Anew.S.ON:
		K["order"] = Mixes.sorted(K, K["order"])
	for k in H["theme"]:
		T[k] = Color(H["theme"][k])
	for k in H["palette"]:
		var v = H["palette"][k]
		if v is String and v.begins_with("#"):
			P[k] = Color(v)
	_hud = load(preload("res://scripts/items_anew.gd").file("res://assets/hud/hud.png"))
	_ring = load("res://assets/title/ring.png")
	_back = Control.new()
	_back.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_back.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_back.draw.connect(_draw_back)
	add_child(_back)
	for c in K["order"]:
		# (THE RANGER PAINTED ANEW, hero.gd RANGER_ANEW: his card a small group of its own)
		var anew: bool = c == "ranger" and preload("res://scripts/hero.gd").RANGER_ANEW
		_art[c] = SixCards.art(c) if Six.is_six(c) else BakedHero.new("res://assets/heroes", "demon-card" if c == "demon" else ("ranger_anew-card" if anew else "cards"), "card", c)
		if c == "warrior" and (saves.has(c) or Firsts.on(c)):
			_art[c] = _with_his_weapon(_art[c])
		# (the Brawler, with the wraps he wears: first/card_art.gd)
		if c == "brawler" and Firsts.on(c):
			_art[c] = _with_his_wraps(_art[c])
		# (THE HEROES FIRST: first/first.gd; one with lists painted for his card has them already, first/card_art.gd)
		var first = null if _art[c] is First else Firsts.stands(c, str(main.hero.skin) if main != null and main.get("hero") != null and str(main.hero.cls) == c else "")
		if first != null:
			_art[c] = first
		# (the Ranger with the bow he has laid over him: first/shown.gd)
		var nu = FirstShown.card(c, main, int(D[c]["card"]["ready"]["n"]) if D[c]["card"]["ready"] != null else 0)
		if nu != null:
			_art[c] = nu
		_fig[c] = _new_fig()
		# (THE WARRIOR PAINTED ANEW, warrior_anew.gd: his scarf in the paint his pictures ask for)
		_fig[c]["tails"].wear(_art[c].tail_looks)
		var clip := Control.new()
		clip.clip_contents = true
		clip.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(clip)
		var root := Node2D.new()
		root.scale = Vector2(2, 2)
		clip.add_child(root)
		var L := {"clip": clip, "root": root}
		for part in ["aura", "body", "lights"]:
			var n := Node2D.new()
			if part != "body":
				n.material = Glow.added()
			n.draw.connect(_draw_fig.bind(c, part, n))
			root.add_child(n)
			L[part] = n
		_layers[c] = L
	if Anew.S.ON:
		_nu = Anew.new(self)
		_nu.layers()
	_front = Control.new()
	_front.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_front.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_front.draw.connect(_draw_front)
	add_child(_front)
	var sh = _shop()
	if sh != null:
		sh.bought.connect(_on_bought)
		sh.changed.connect(_on_shop_changed.bind(sh))


## THE SAVED WARRIOR ON HIS CARD WITH WHAT HE HOLDS: his axe, his hammer, or the unique weapon he wears, as he stands in town (his great sword plain: the card's own pictures). Their
## lists are the card's, picture for picture: his stand, his run, what he does standing.
const First := preload("res://scripts/first/card_art.gd")


func _with_his_wraps(plain):
	var item = null
	if main != null and main.hero.cls == "brawler":
		item = main.loot.gear.get("mainhand")
	else:
		var run = preload("res://scripts/save.gd").others.get("brawler")
		if run is Dictionary and run.get("gear") is Dictionary:
			item = run["gear"].get("mainhand")
	var anew = First.of("brawler", "", preload("res://scripts/skins.gd").worn("brawler", item, "").get("group", ""))
	return anew if anew != null else plain


func _with_his_weapon(plain):
	if main == null:
		return First.of("warrior") if First.of("warrior") != null else plain
	var Skins := preload("res://scripts/skins.gd")
	var item = null
	var arm := ""
	if main.get("hero") != null and main.hero.cls == "warrior":
		arm = main.hero.arms()
		item = main.loot.gear.get("mainhand")
	else:
		var run = preload("res://scripts/save.gd").others.get("warrior")
		if not run is Dictionary:
			return First.of("warrior") if First.of("warrior") != null else plain
		arm = {"battleaxe": "axe", "warhammer": "hammer"}.get(preload("res://scripts/talents.gd").warrior_weapon(run.get("talents", [])), "")
		item = run["gear"].get("mainhand") if run.get("gear") is Dictionary else null
	var s: Dictionary = Skins.worn("warrior", item, arm)
	# (THE HEROES FIRST, first/card_art.gd: drawn new, with what he holds)
	var anew = First.of("warrior", arm, s.get("group", ""))
	if anew != null:
		return anew
	if s.is_empty() and arm == "":
		return plain
	return BakedHero.new("res://assets/heroes", s.get("group", "warrior-" + arm), s.get("town", arm + "Town"))


## THE DEMON (heroes/demon.gd DEMON_HERO): his card where the Warlock's stood. The Warlock keeps his only for a player with a save of
## his, after the others, so that no save is out of reach. WHAT IS BOUGHT is as it was, the Warlock's product (shop.gd FOR_SALE, PRODUCTS,
## PRICE): the Demon's card asks the shop as the Warlock (SHOP_AS) till it is settled what a buyer gets.
const FirstShown := preload("res://scripts/first/shown.gd")
const DemonHero := preload("res://scripts/heroes/demon.gd")
## (THE SIX NEW HEROES: twelve cards, a layout and a drawing of their own: heroes/six_cards.gd)
const Six := preload("res://scripts/heroes/six.gd")
const SixCards := preload("res://scripts/heroes/six_cards.gd")
const Mixes := preload("res://scripts/heroes/mixes.gd")
const SHOP_AS := {"demon": "warlock"}


func _demon_in() -> void:
	DemonHero.install()
	var ids: Array = (K["order"] as Array).duplicate()
	ids[ids.find("warlock")] = "demon"
	if saves.has("warlock") and not DemonHero.warlock_waits():
		ids.append("warlock")
	K["order"] = ids
	var C: Dictionary = Words.data()["classes"]["demon"]
	K["classes"]["demon"] = {"name": C["name"], "blurb": C["blurb"], "primary": C["primary"], "attrs": C["attrs"], "starts": C["starts"]}
	D["demon"] = {"card": DemonHero.CARD.duplicate(true)}
	H["skillsOf"]["demon"] = H["skillsOf"]["warlock:demon"]


static func _sold_as(cls: String) -> String:
	# (the shops' version: each hero is sold as the hero he is, release.gd)
	if preload("res://scripts/release.gd").on():
		return cls
	return str(SHOP_AS.get(cls, cls))


## THE WORDS THE PAID HEROES UNLOCK (class_words.gd): the line on a hero for sale's card, "" for none (the switch off, no shop).
func _word_line(cls: String) -> String:
	var sh = _shop()
	if sh == null or not bool(sh.get("on")) or not sh.FOR_SALE.has(cls):
		return ""
	return ClassWords.card_line(cls)


## The word's line on its card, centred on `tx`, at `y` (no lower than `floor_y`): the word's stone, then the line in its colour.
func _class_word(ci: CanvasItem, cls: String, line: String, tx: float, y: float, tw: float, floor_y: float) -> void:
	var w := ClassWords.word_of(cls)
	var col := ClassWords.color_of(w)
	var font := "small"
	var lines: Array = PF.wrap(line, tw - 14.0, font)
	var lw := 0.0
	for l in lines:
		lw = maxf(lw, _width(l, font))
	var iw := 12.0 if Carved.has(w) else 0.0
	var whole := lw + iw + (2.0 if iw > 0.0 else 0.0)
	var x0 := tx - floorf(whole / 2.0)
	# (kept inside the card: a long line moved left, over the hero's side of it)
	x0 = minf(x0, tx + floorf(tw / 2.0) + 1.0 - whole)
	var yy := minf(y, floor_y - 7.0 - 6.0 * lines.size())
	if iw > 0.0:
		Carved.small(ci, w, Rect2(x0, yy - 3.0, 12.0, 12.0))
	for l in lines:
		_text(ci, l, x0 + iw + (2.0 if iw > 0.0 else 0.0), yy, col, {"font": font, "shadow": T["ink"]})
		yy += 6.0


## The heroes for sale (shop.gd), or null.
func _shop():
	return main.get("shop") if main != null else null


## Whether a class is for sale and not yet bought.
func _locked(cls: String) -> bool:
	var sh = _shop()
	return sh != null and sh.locked(_sold_as(cls))


## (A SAVE EACH) Whether a hero has a save of his own (and is not for sale and unbought).
func _saved(cls: String) -> bool:
	return cls != "" and saves.has(cls) and not _locked(cls)


## Whether RESTORE is offered (the iPhone shop).
func _restorable() -> bool:
	var sh = _shop()
	return sh != null and sh.can_restore()


## RESTORE, or WAIT... while it is under way.
func _restore_label() -> String:
	var sh = _shop()
	return "WAIT..." if sh != null and sh.restoring else "RESTORE"


## BUY and the price ("BUY $2.99").
func _buy_label(cls: String) -> String:
	var sh = _shop()
	if sh != null and sh.busy == _sold_as(cls):
		return "WAIT..."
	return "BUY %s" % (sh.price(_sold_as(cls)) if sh != null else "")


## (THE NEW SOUND BATCH, sfx.gd NEW_SOUNDS: the store come back with nothing, or not reached, or a purchase let go with a reason:
## its low blip, once for each new thing said)
var _shop_was := ""
func _on_shop_changed(sh) -> void:
	var now := str(sh.why) + "|" + str(sh.said)
	if now == _shop_was:
		return
	_shop_was = now
	var nothing: bool = str(sh.said).begins_with("Restored. There was nothing")
	if sfx != null and (str(sh.why) != "" or nothing):
		sfx.play_new("store_fail", -2.0)


func _on_bought(cls: String) -> void:
	_unlocked[cls] = 0.0
	for c in SHOP_AS:
		if SHOP_AS[c] == cls:
			_unlocked[c] = 0.0
	# (the loot's rare till the new sound batch, sfx.gd NEW_SOUNDS: the hero's lock clicking open)
	if sfx != null:
		sfx.play_new_gap("hero_unlock", 0.4, -2.0) if sfx.new_on() else sfx.play("rare")


## render/figure.ts Figure, as much of it as a card's hero uses: standing, running on the spot, coming to a stand out of the run,
## the things done left standing, and the tails.
func _new_fig() -> Dictionary:
	return {"stood": 0.0, "wait": 4.0, "turn": 0, "gap": 0.0, "doing": 0, "doingT": 0.0, "loopFrom": 0.0, "runAt": -1.0, "sinceStop": -1.0,
		"stopOf": 0, "tails": Tails.new(BakedHero.tails_of(D["tails"])), "shown": {}, "gone": 0.0}


## figure.ts reset: a card that has just come on screen. `wait` before the first thing done; `turn`, which of the two first; `gap`
## between one and the next.
func _reset(F: Dictionary, wait: float, turn: int, gap: float) -> void:
	F["stood"] = 0.0
	F["wait"] = wait
	F["turn"] = turn
	F["gap"] = gap
	F["doing"] = 0
	F["doingT"] = 0.0
	F["loopFrom"] = 0.0
	F["runAt"] = -1.0
	F["sinceStop"] = -1.0
	F["tails"].reset()


static func _frame_of(c: Dictionary, secs: float) -> int:
	var n := int(c["n"])
	return clampi(int(floorf(secs * float(c["fps"]) + 1e-6)), 0, n - 1)


## figure.ts frame, for a card: [list, frame] of the front's lists (art/heroes3.ts bakeLists: 0 standing, 2 the run, 6 to 13 the
## stops, 113 and 114 the things done standing).
func _fig_frame(F: Dictionary, cls: String, anim: String, anim_t: float, dt: float, gestures: bool) -> Array:
	var C: Dictionary = D[cls]["card"]
	var standing := anim == "idle"
	if not standing or not gestures:
		F["doing"] = 0
		F["stood"] = 0.0
		F["loopFrom"] = 0.0
	var ran_at: float = F["runAt"]
	F["runAt"] = -1.0
	var s: Array
	if anim == "walk":
		# (a card's hero runs on the spot, by the clock)
		var n := int(C["walk"])
		var i := posmod(int(floorf(anim_t * float(C["walkFps"]))), n)
		s = [2, i]
		F["runAt"] = float(i) / n
		F["sinceStop"] = -1.0
	else:
		# COMING TO A STAND OUT OF THE RUN (AnimSet.stops): the stop from the moment of the run nearest where it was
		var stops: Array = C["stops"]
		if ran_at >= 0.0 and not stops.is_empty():
			F["sinceStop"] = 0.0
			F["stopOf"] = roundi(ran_at * stops.size()) % stops.size()
		elif F["sinceStop"] >= 0.0:
			F["sinceStop"] += dt
		var stop = stops[F["stopOf"]] if F["sinceStop"] >= 0.0 and not stops.is_empty() else null
		if stop != null and F["sinceStop"] < (float(stop["n"]) - 1.0) / float(stop["fps"]):
			s = [6 + int(F["stopOf"]), _frame_of(stop, F["sinceStop"])]
			F["loopFrom"] = anim_t
			F["stood"] = 0.0
		else:
			F["sinceStop"] = -1.0
			s = _standing(F, C, anim_t, dt, standing and gestures)
	if anim == "walk":
		F["sinceStop"] = -1.0
	return s


## figure.ts standingFrame: the standing loop, or the thing done in place of it (idleA, idleB, by turns), begun as the loop comes
## round to its first frame.
func _standing(F: Dictionary, C: Dictionary, anim_t: float, dt: float, free: bool) -> Array:
	var fps := float(C["idleFps"])
	var n := int(C["idle"])
	var a = C["idleA"]
	var b = C["idleB"]
	if F["doing"] != 0:
		var c = a if F["doing"] == 1 else b
		F["doingT"] += dt
		if c != null and F["doingT"] < (float(c["n"]) - 1.0) / float(c["fps"]):
			return [113 if F["doing"] == 1 else 114, _frame_of(c, F["doingT"])]
		F["doing"] = 0
		F["stood"] = 0.0
		F["wait"] = F["gap"] if F["gap"] > 0.0 else 5.0 + randf() * 4.0
		F["loopFrom"] = anim_t
	var at := int(floorf(maxf(0.0, anim_t - F["loopFrom"]) * fps))
	var i := posmod(at, n)
	if free and (a != null or b != null):
		F["stood"] += dt
		if F["stood"] >= F["wait"] and i == 0 and dt > 0.0:
			var pick_b: bool = (F["turn"] % 2 == 1 and b != null) or a == null
			F["doing"] = 2 if pick_b else 1
			F["turn"] += 1
			F["doingT"] = 0.0
			return [114 if pick_b else 113, 0]
	return [0, i]


# --- where everything is (drawTitle, the class page) -----------------------------------------------------------------------

func _W() -> float:
	return floorf(size.x / 2.0)


func _H() -> float:
	return floorf(size.y / 2.0)


func _big() -> int:
	return 3 if _W() >= 380 else 2


## A PHONE'S NOTCH, ROUNDED CORNERS AND HOME BAR (main.gd safe_insets): how far in from each edge, in game pixels, the cards and
## the buttons keep; the night behind them still goes out to every edge. None on a computer.
func _safe() -> Dictionary:
	if main != null and main.has_method("safe_insets"):
		return main.safe_insets()
	return {"l": 0.0, "t": 0.0, "r": 0.0, "b": 0.0}


func _anew() -> bool:
	return _nu != null and Anew.on(size)


func _layout() -> Dictionary:
	if _anew():
		return _nu.lay()
	var W := _W()
	var Hh := _H()
	var S := _safe()
	var sl: float = S["l"]
	var Ws: float = W - sl - float(S["r"])
	# (the buttons' row, above the home bar)
	var foot: float = Hh - float(S["b"])
	var ids: Array = K["order"]
	var across := mini(3, ids.size()) if not Six.on() or Ws < 400.0 else ceili(ids.size() / 2.0)
	var rows := ceili(float(ids.size()) / across)
	var seats := {}
	if Six.on() and Ws >= 400.0:
		seats = Mixes.seats(K, ids, true)
		across = seats["across"]
		rows = seats["rows"]
	var gap := 4.0
	var y0 := 6.0 + 9.0 * _big() + 11.0
	var cw := minf(168.0, floorf((Ws - 12.0 - gap * (across - 1)) / across))
	var ch := minf(120.0 if Six.on() else 96.0, floorf((foot - 22.0 - 12.0 - y0 - gap * (rows - 1)) / rows))
	var total := cw * across + gap * (across - 1)
	var x0 := sl + floorf((Ws - total) / 2.0)
	var cards: Array = []
	for i in ids.size():
		var q: Vector2i = seats["at"][ids[i]] if not seats.is_empty() else Vector2i(i % across, i / across)
		cards.append(Rect2(x0 + q.x * (cw + gap), y0 + q.y * (ch + gap), cw, ch))
	var back_w := _width("BACK") + 20.0
	var back := Rect2(4.0 + sl, foot - 22.0, back_w, 18)
	var mode_w := maxf(_width("MODE: HARDCORE"), _width("MODE: NORMAL")) + 16.0
	var confirm_w := _width("CONFIRM") + 28.0
	for c in ids:
		if _locked(c):
			confirm_w = maxf(confirm_w, _width(_buy_label(c)) + 28.0)
	var voice_x: float = W - 4.0 - float(S["r"])  # (VOICE_TOGGLE off: no voice button; its place the screen's edge)
	# (RESTORE, the iPhone shop: at the foot's right, against the screen's edge)
	var restore_r := Rect2()
	if _restorable():
		var restore_w := maxf(_width("RESTORE"), _width("WAIT...")) + 16.0
		restore_r = Rect2(voice_x - restore_w, foot - 22.0, restore_w, 18)
		voice_x = restore_r.position.x
	var beside := back_w + mode_w + 0.0 + 24.0 + confirm_w + 12.0 + (restore_r.size.x + 6.0 if restore_r.size.x > 0.0 else 0.0) <= Ws
	var mode_r := Rect2(back.position.x + back_w + 6.0, foot - 22.0, mode_w, 18) if beside else Rect2(sl + floorf((Ws - mode_w) / 2.0), foot - 44.0, mode_w, 18)
	var lo := mode_r.end.x + 6.0 if beside and not no_mode else back.position.x + back_w + 6.0
	var hi := voice_x - 6.0
	# (A SAVE EACH: START OVER's place kept beside CONFIRM whenever a hero has a save, so that CONFIRM stays where it is)
	var over_w := _width("START OVER") + 16.0 if not saves.is_empty() else 0.0
	var both := confirm_w + (over_w + 6.0 if over_w > 0.0 else 0.0)
	var cx := maxf(lo, minf(hi - both, floorf((W - both) / 2.0)))
	var out := {"cards": cards, "cw": cw, "ch": ch, "rows": rows, "gap": gap, "y0": y0, "end": y0 + rows * ch + gap * (rows - 1), "mode": mode_r, "confirm": Rect2(cx, foot - 22.0, confirm_w, 18), "back": back}
	if over_w > 0.0:
		out["over"] = Rect2(cx + confirm_w + 6.0, foot - 22.0, over_w, 18)
	if restore_r.size.x > 0.0:
		out["restore"] = restore_r
	return out


func _width(s: String, font := "normal") -> float:
	return PF.width(s, font)


func _pointer() -> Vector2:
	if pointer != null:
		return pointer
	return get_local_mouse_position() / 2.0


# --- what is pressed ---------------------------------------------------------------------------------------------------------

func _gui_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
		_press = e.position / 2.0
		accept_event()


## A press at (x, y), game pixels (shot mode presses through this).
func press_at(p: Vector2) -> void:
	_press = p


func _unhandled_key_input(e: InputEvent) -> void:
	if not (e is InputEventKey and e.pressed and not e.echo):
		return
	var k: int = e.keycode
	if k == KEY_ESCAPE:
		# (Escape: a hero making ready stands down, the cards as they were; else back to the start screen's menu)
		if not entering.is_empty():
			entering = {}
		else:
			_click()
			back.emit()
		get_viewport().set_input_as_handled()
		return
	if not entering.is_empty():
		return
	var ids: Array = K["order"]
	if k >= KEY_1 and k < KEY_1 + ids.size():
		chosen = ids[k - KEY_1]
		_click()
		get_viewport().set_input_as_handled()
	elif (k == KEY_ENTER or k == KEY_KP_ENTER) and chosen != "":
		if _saved(chosen):
			_click()
			carried.emit(chosen)
		else:
			_pick(chosen)
		get_viewport().set_input_as_handled()


func _click() -> void:
	if sfx != null:
		sfx.play("click")


## main.ts pickClass: the warp, where the art has a picture of the hero making ready; else the run begins at once.
func _pick(cls: String, over := false) -> void:
	# (a hero for sale and not bought: BUY, Google Play's purchase sheet)
	if _locked(cls):
		var sh = _shop()
		if sh.busy == "":
			_click()
			sh.buy(_sold_as(cls))
		return
	if not over and gate.is_valid() and not gate.call(cls):
		return
	_click()
	var ready = D[cls]["card"]["ready"]
	if ready != null:
		entering = {"cls": cls, "t": 0.0, "long": (float(ready["n"]) - 1.0) / float(ready["fps"]) + float(K["enterOut"]), "heard": false}
		return
	picked.emit(cls, mode)


func _process(dt: float) -> void:
	t += dt
	for c in _unlocked.keys():
		_unlocked[c] += dt
		if _unlocked[c] > 2.0:
			_unlocked.erase(c)
	var L := _layout()
	var ids: Array = K["order"]
	# (the cards just come on screen: none chosen yet, each hero's figure from the start)
	var fresh := t - _seen > 0.5 or t < _seen
	if fresh:
		# (MENUS_ANEW: the first of them, or the one with a save, stands in the light from the start; CONFIRM is still asked)
		chosen = "" if not _anew() else (str(ids[0]) if saves.is_empty() else str(ids.filter(func(c): return saves.has(c)).front()) if ids.any(func(c): return saves.has(c)) else str(ids[0]))
		for i in ids.size():
			_reset(_fig[ids[i]], 1.5 + i * 2.6, i, 4.2)
	var fdt := 0.0 if fresh else t - _seen
	_seen = t
	# (the hero picked making ready: the warp heard as they begin to go; gone, the run begins; a press lets them go at once)
	if not entering.is_empty():
		entering["t"] += dt
		if not entering["heard"] and entering["t"] >= entering["long"] - float(K["enterOut"]):
			entering["heard"] = true
			if sfx != null:
				sfx.play("dodge")
		if entering["t"] >= entering["long"] or (_press != null and entering["t"] > 0.15):
			_press = null
			var c: String = entering["cls"]
			entering = {}
			picked.emit(c, mode)
			return
	var p = _press
	_press = null
	if p != null and L.has("right"):
		# (its buttons are drawn smaller than what the finger may hit: slate.gd near)
		p = preload("res://scripts/pages_anew.gd").near(p, ["mode", "confirm", "over", "restore", "back"].filter(func(k): return L.has(k)).map(func(k): return L[k]) + L["cards"])
	if p != null and entering.is_empty():
		for i in ids.size():
			if L["cards"][i].has_point(p):
				if chosen != ids[i]:
					chosen = ids[i]
					_click()
				p = null
				break
	if p != null and entering.is_empty() and not no_mode and L["mode"].has_point(p):
		mode = "normal" if mode == "hardcore" else "hardcore"
		_click()
		p = null
	if p != null and entering.is_empty() and chosen != "" and L["confirm"].has_point(p):
		if _saved(chosen):
			_click()
			carried.emit(chosen)
		else:
			_pick(chosen)
		p = null
	if p != null and entering.is_empty() and _saved(chosen) and L.has("over") and L["over"].has_point(p):
		if not over_gate.is_valid() or over_gate.call(chosen):
			_pick(chosen, true)
		p = null
	if p != null and entering.is_empty() and L.has("restore") and L["restore"].has_point(p):
		var sh = _shop()
		if not sh.restoring and sh.busy == "":
			_click()
			sh.restore()
		p = null
	if p != null and entering.is_empty() and L["back"].has_point(p):
		_click()
		back.emit()
	# each card's hero
	var hp := _pointer()
	for i in ids.size():
		var c: String = ids[i]
		var r: Rect2 = L["cards"][i]
		var F: Dictionary = _fig[c]
		var mine: bool = not entering.is_empty() and entering["cls"] == c
		var hot: bool = entering.is_empty() and r.has_point(hp)
		var talks: bool = mine or chosen == c
		var shown: Dictionary
		F["gone"] = 0.0
		F.erase("lf")
		if mine and D[c]["card"]["ready"] != null:
			var ready: Dictionary = D[c]["card"]["ready"]
			var long := (float(ready["n"]) - 1.0) / float(ready["fps"])
			var k := clampi(int(floorf(minf(entering["t"], long) * float(ready["fps"]) + 1e-6)), 0, int(ready["n"]) - 1)
			shown = _art[c].frame(0, 115, k)
			F["gone"] = minf(1.0, (entering["t"] - long) / float(K["enterOut"])) if entering["t"] > long else 0.0
		else:
			var lf := _fig_frame(F, c, "walk" if (hot or talks) and not mine else "idle", t, fdt, entering.is_empty())
			var art = _art[c]
			if art is First:
				lf = art.at(lf[0], t)
			if art.count(0, lf[0]) == 0:
				lf = [0, 0]
			if c == "tinkerer" and int(lf[0]) == 0 and TK.TINK_TURRETS:
				# (nothing in her hand: the pictures of her holding a vial up are left out, 27 to 36; the one before and the one after are alike.
				# 26 Dec 2026, his words: “Remove the turret from the tinkerer’s character screen”)
				_tink_t += fdt
				var still := posmod(floori(_tink_t * float(D[c]["card"]["idleFps"])), art.count(0, 0) - 10)
				lf = [0, still if still < 27 else still + 10]
			shown = art.frame(0, lf[0], mini(lf[1], art.count(0, lf[0]) - 1))
		F["shown"] = shown
		var part: Dictionary = shown["part"]
		F["tails"].step(fdt, part.get("tails", []), float(part["ax"]), float(part["ay"]), 1.0, 0.0, 0.0)
		F["tails"].refresh()
		# (the figure stands on the foot of its card, at the left; the Warlock, wider, a little further in; the whole card its room)
		var port_w := minf(70.0, floorf(r.size.x * 0.42))
		var fx := r.position.x + floorf(port_w / 2.0) + (8.0 if c == "warlock" else (3.0 if c == "demon" else 0.0))
		# (the Demon, whose claws stand before him, a little higher)
		var fy := r.position.y + r.size.y - (13.0 if c == "demon" else 4.0)
		if Six.on():
			var foot := SixCards.foot(r, c)
			fx = foot.x
			fy = foot.y
		var Ly: Dictionary = _layers[c]
		Ly["clip"].position = (r.position + Vector2(1, 1)) * 2.0
		Ly["clip"].size = (r.size - Vector2(2, 2)) * 2.0
		Ly["root"].position = (Vector2(fx, fy) - r.position - Vector2(1, 1)) * 2.0
		# (THE HEROES FIRST: a quarter larger, so three quarters of the size on his card, all of him in it)
		Ly["root"].scale = Vector2(1, 1) if _art[c] is BakedHero or not _art[c] is Firsts.Stands else Vector2(0.75, 0.75)
		if _anew():
			_nu.place(r, c, Ly)
		for part_ in ["aura", "body", "lights"]:
			Ly[part_].queue_redraw()
	if _nu != null:
		if _anew():
			_nu.step(L)
		else:
			_nu.big["clip"].visible = false
	_back.queue_redraw()
	_front.queue_redraw()


# --- drawing -----------------------------------------------------------------------------------------------------------------

func _rect(ci: CanvasItem, x: float, y: float, w: float, h: float, c: Color) -> void:
	if w > 0.0 and h > 0.0:
		ci.draw_rect(Rect2(x, y, w, h), c)


## ui.ts box: a block of `fill` rimmed in `edge`, its corners cut by half a game pixel.
func _box(ci: CanvasItem, x: float, y: float, w: float, h: float, fill: Color, edge: Color) -> void:
	_rect(ci, x + 1, y, w - 2, h, edge)
	_rect(ci, x, y + 1, w, h - 2, edge)
	_rect(ci, x + 0.5, y + 0.5, w - 1, h - 1, edge)
	_rect(ci, x + 1, y + 0.5, w - 2, h - 1, fill)
	_rect(ci, x + 0.5, y + 1, w - 1, h - 2, fill)


func _text(ci: CanvasItem, s: String, x: float, y: float, c: Color, opts := {}) -> void:
	PF.draw(ci, s, x, y, c, opts)


## ui.ts drawButton (no pointer over it in the way: the cards' own hover only)
func _button(ci: CanvasItem, r: Rect2, label: String, opts := {}) -> void:
	var hot: bool = not opts.get("disabled", false) and r.has_point(_pointer())
	if opts.get("disabled", false):
		_box(ci, r.position.x, r.position.y, r.size.x, r.size.y, T["bg"], T["edge"])
	elif opts.get("primary", false):
		_box(ci, r.position.x, r.position.y, r.size.x, r.size.y, T["callHi"] if hot or opts.get("lit", false) else T["call"], P["white"] if hot else T["callHi"])
	else:
		_box(ci, r.position.x, r.position.y, r.size.x, r.size.y, T["hot"] if hot or opts.get("lit", false) else T["bg2"], T["accent"] if hot else T["edgeHi"])
	var col: Color = T["faint"] if opts.get("disabled", false) else (P["white"] if opts.get("primary", false) else opts.get("color", T["text"]))
	_text(ci, label, r.position.x + floorf(r.size.x / 2.0), r.position.y + floorf((r.size.y - 8.0) / 2.0) + 1.0, col, {"align": "center"})


func _draw_back() -> void:
	var ci := _back
	if _anew():
		_nu.back_of(ci, _layout())
		return
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var W := _W()
	var Hh := _H()
	var night := Color(K["smithNight"])
	if not over_pic:
		_rect(ci, 0, 0, W, Hh, night)
		# the start screen's picture where its layout puts it (smithLayout: the row under the ring's front stones `lift` above the
		# foot)
		var R: Dictionary = K["ring"]
		var wide := W >= 400.0 or W >= Hh * 1.3
		var head_room := float(R["lip"]) - float(R["headTop"]) + 9.0 * 2.0 + 6.0
		var lift := maxf(float(R["least"]), minf(float(R["lift"]), Hh - head_room))
		if not wide:
			lift = maxf(float(R["least"]), minf(float(R["under"]) + float(R["most"]) * 24.0 + (float(R["most"]) - 1.0) * 4.0 + 6.0, Hh - head_room))
		var oy := Hh - lift - float(R["lip"])
		ci.draw_texture(_ring, Vector2(floorf((W - float(R["w"])) / 2.0), oy))
	# (the picture put back into the dark for the cards)
	var veil := night
	veil.a = 0.74
	_rect(ci, 0, 0, W, Hh, veil)
	var L := _layout()
	var ids: Array = K["order"]
	var hp := _pointer()
	for i in ids.size():
		var c: String = ids[i]
		var r: Rect2 = L["cards"][i]
		var mine: bool = not entering.is_empty() and entering["cls"] == c
		var hot: bool = entering.is_empty() and r.has_point(hp)
		var is_chosen := chosen == c
		var talks := mine or is_chosen
		var col := Mixes.color(K, c) if Six.on() else Color(K["attrColor"][K["classes"][c]["primary"]])
		_box(ci, r.position.x, r.position.y, r.size.x, r.size.y, T["hot"] if hot or talks else T["bg"], P["white"] if talks else (T["accent"] if hot else col))
		if is_chosen and entering.is_empty():
			# (chosen: a second line of white inside its edge)
			ci.draw_rect(Rect2(r.position.x + 1.5, r.position.y + 1.5, r.size.x - 3.0, r.size.y - 3.0), P["white"], false, 1.0)


func _draw_front() -> void:
	var ci := _front
	if _anew():
		_nu.front_of(ci, _layout())
		return
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var W := _W()
	var Hh := _H()
	var big := _big()
	_text(ci, str(K["title"]), floorf(W / 2.0), 6, T["text"], {"align": "center", "scale": big, "shadow": T["call"]})
	var pitch := "Choose a class"
	_text(ci, pitch, floorf(W / 2.0), 6 + 9 * big + 1, T["text"], {"align": "center", "font": "normal" if _width(pitch) <= W - 8 else "small"})
	var L := _layout()
	var ids: Array = K["order"]
	for i in ids.size():
		var c: String = ids[i]
		var cl: Dictionary = K["classes"][c]
		var r: Rect2 = L["cards"][i]
		if Six.on():
			SixCards.draw(self, ci, c, r)
			continue
		var x := r.position.x
		var cy := r.position.y
		var cw := r.size.x
		var ch := r.size.y
		var port_w := minf(70.0, floorf(cw * 0.42))
		var tx := x + port_w + floorf((cw - port_w - 2.0) / 2.0)
		var tw := cw - port_w - 6.0
		var y := cy + 5.0
		_text(ci, str(cl["name"]), tx, y, Color(K["attrColor"][cl["primary"]]), {"align": "center"})
		y += 11.0
		for part in PF.wrap(str(cl["blurb"]), tw, "small"):
			_text(ci, part, tx, y, T["text"], {"align": "center", "font": "small"})
			y += 6.0
		# THEIR THREE MOVES, AS ICONS, on the foot of the card, with the numbers under them
		var kit: Array = H["skillsOf"][c]
		var slot := 18.0 if ch >= 135.0 else 16.0
		var attrs_y := cy + ch - 8.0
		var icons_y := attrs_y - 1.0 - slot
		# (THE WORDS THE PAID HEROES UNLOCK, class_words.gd, its switch on: a hero for sale's word under what it is, in the word's own
		# colour, its rune stone beside it: "Adds HEXING to the words you can find")
		var wl := _word_line(c)
		if wl != "":
			_class_word(ci, c, wl, tx, y + 3.0, tw, icons_y)
		var ix := tx - floorf((kit.size() * slot + (kit.size() - 1) * 4.0) / 2.0)
		for sk in kit:
			_box(ci, ix, icons_y, slot, slot, T["slot"], T["edgeHi"])
			var pic: Array = H["pics"].get("ability:" + ("contraption" if TK.TINK_TURRETS and str(sk["id"]) == "vialtoss" else str(sk["icon"])), [])
			var six := pic.is_empty()
			if six:
				pic = SixPics.at("ability:" + str(sk["icon"]))
			if not pic.is_empty():
				var iw := float(pic[2]) / 2.0
				var ih := float(pic[3]) / 2.0
				ci.draw_texture_rect_region(SixPics.tex() if six else _hud, Rect2(ix + floorf((slot - iw) / 2.0), icons_y + floorf((slot - ih) / 2.0), iw, ih), Rect2(pic[0], pic[1], pic[2], pic[3]))
			ix += slot + 4.0
		var A: Dictionary = cl["attrs"]
		_text(ci, "STR %d DEX %d INT %d" % [int(A["str"]), int(A["dex"]), int(A["int"])], tx, attrs_y, T["dim"], {"align": "center", "font": "small"})
		if _locked(c):
			_price_tag(ci, r, c, tx - floorf(_width(str(cl["name"])) / 2.0))
		elif _saved(c) and not _unlocked.has(c):
			_saved_tag(ci, r, c)
		elif _unlocked.has(c):
			# (just bought: UNLOCKED a moment where the price was, in the friend's cyan, then gone)
			var k: float = _unlocked[c]
			var a := clampf(minf(k / 0.15, (2.0 - k) / 0.5), 0.0, 1.0)
			var uw := _width("UNLOCKED", "small") + 8.0
			_box(ci, x + 3.0, cy + 3.0, uw, 12.0, Color(T["ink"], a), Color(T["accent"], a))
			_text(ci, "UNLOCKED", x + 7.0, cy + 6.0, Color(T["accent"], a), {"font": "small"})
		if not entering.is_empty() and entering["cls"] != c:
			# (they stand back in the dark while the one picked makes ready)
			_rect(ci, x, cy, cw, ch, Color(P["black"], 0.62))
	# the foot: CONFIRM, lit once a card is chosen; the MODE, and what it means under the cards
	var hy: float = L["end"] + 5.0
	_button(ci, L["back"], "BACK")
	if chosen != "" and _locked(chosen):
		_button(ci, L["confirm"], _buy_label(chosen), {"primary": true, "lit": true} if _shop().busy == "" else {"disabled": true})
	elif _saved(chosen):
		# (A SAVE EACH: his own save carried on, or begun again)
		_button(ci, L["confirm"], "CONTINUE", {"primary": true, "lit": true} if entering.is_empty() else {"disabled": true})
		_button(ci, L["over"], "START OVER", {} if entering.is_empty() else {"disabled": true})
	else:
		_button(ci, L["confirm"], "CONFIRM", {"primary": true, "lit": true} if chosen != "" and entering.is_empty() else {"disabled": true})
	if L.has("restore"):
		var rs = _shop()
		_button(ci, L["restore"], _restore_label(), {"disabled": true} if rs.restoring or rs.busy != "" else {})
	var mr: Rect2 = L["mode"]
	if not no_mode:
		_button(ci, mr, "MODE: HARDCORE" if mode == "hardcore" else "MODE: NORMAL", {"color": T["bad"]} if mode == "hardcore" else {})
	# (RESTORE done, or not reached: what came back, in place of what the mode means)
	var sh = _shop()
	if sh != null and L.has("restore") and note == "" and not (chosen != "" and _locked(chosen)) and (sh.said != "" or sh.why != ""):
		var bad: bool = sh.said == ""
		for part in PF.wrap(sh.why if bad else sh.said, W - 16.0, "small"):
			if hy + 6.0 > mr.position.y - 2.0 and not no_mode:
				break
			_text(ci, part, floorf(W / 2.0), hy, T["bad"] if bad else T["accent"], {"align": "center", "font": "small"})
			hy += 6.0
		return
	# (a hero for sale chosen: what it is, in place of what the mode means)
	if chosen != "" and _locked(chosen) and note == "":
		var nm := str(K["classes"][chosen]["name"])
		var why: String = _shop().why
		# (THE WORDS THE PAID HEROES UNLOCK: and its word with it, class_words.gd)
		var cwl := ClassWords.word_of(chosen)
		var offer := "Unlock the %s. Unlocked for good, on every save." % nm if cwl == "" else "Unlock the %s for good, on every save. %s." % [nm, ClassWords.card_line(chosen)]
		for part in PF.wrap(why if why != "" else offer, W - 16.0, "small"):
			if hy + 6.0 > mr.position.y - 2.0 and not no_mode:
				break
			_text(ci, part, floorf(W / 2.0), hy, T["bad"] if why != "" else T["accent"], {"align": "center", "font": "small"})
			hy += 6.0
		return
	# (A SAVE EACH: a saved hero chosen: his save, in the friend's cyan, in place of what the mode means)
	if _saved(chosen) and note == "":
		var line := "Carry on with your %s (%s), or start over." % [str(K["classes"][chosen]["name"]), str(saves[chosen])]
		for part in PF.wrap(line, W - 16.0, "small"):
			if hy + 6.0 > mr.position.y - 2.0 and not no_mode:
				break
			_text(ci, part, floorf(W / 2.0), hy, T["accent"], {"align": "center", "font": "small"})
			hy += 6.0
		return
	for part in ([] if note != "" or no_mode else PF.wrap(str(K["modeLine"][mode]), W - 16.0, "small")):
		if hy + 6.0 > mr.position.y - 2.0:
			break
		_text(ci, part, floorf(W / 2.0), hy, T["bad"] if mode == "hardcore" else T["dim"], {"align": "center", "font": "small"})
		hy += 6.0
	# (a hero saved: the warning, in place of what the mode means)
	for part in (PF.wrap(note, W - 16.0, "small") if note != "" else []):
		_text(ci, part, floorf(W / 2.0), hy + 2.0, T["bad"], {"align": "center", "font": "small"})
		hy += 6.0


## (A SAVE EACH) A hero with a save of his own: in his card's top left corner, over his head, a small dark tab rimmed in the friend's
## cyan, his save's line in it a part a line ("LEVEL 7" / "DUNGEON 3" / "HARDCORE", the last in the bad colour), as UNLOCKED's.
func _saved_tag(ci: CanvasItem, r: Rect2, cls: String) -> void:
	var parts: Array = []
	for part in str(saves[cls]).split(", "):
		# (ONE RUN: no wider than the hero's own half of the card, so that it lies over none of what is written beside him)
		if main != null and main.OneRun.on():
			parts.append_array(PF.wrap(part.to_upper(), minf(70.0, floorf(r.size.x * 0.42)) - 11.0, "small"))
		else:
			parts.append(part.to_upper())
	var w := 0.0
	for part in parts:
		w = maxf(w, _width(part, "small"))
	_box(ci, r.position.x + 3.0, r.position.y + 3.0, w + 8.0, 6.0 * parts.size() + 6.0, T["ink"], T["accent"])
	var y := r.position.y + 6.0
	for part in parts:
		_text(ci, part, r.position.x + 7.0, y, T["bad"] if part == "HARDCORE" else T["accent"], {"font": "small"})
		y += 6.0


## A hero for sale and not bought: in its card's top left corner, over the hero's head, a small dark tab, a padlock painted in it
## and the price beside (in the larger letters: the small have no "$").
func _price_tag(ci: CanvasItem, r: Rect2, cls: String, name_left: float) -> void:
	var label: String = _shop().price(_sold_as(cls))
	var tw := _width(label)
	var w := 4.0 + 5.0 + 3.0 + tw + 4.0
	# (a card too narrow for the price beside the name, as held upright: the padlock alone; the price is on BUY)
	if r.position.x + 3.0 + w + 3.0 > name_left:
		label = ""
		w = 4.0 + 5.0 + 4.0
	var h := 12.0
	var x := r.position.x + 3.0
	var y := r.position.y + 3.0
	_box(ci, x, y, w, h, T["ink"], T["edgeHi"])
	# (the padlock: its shackle, then its body, a keyhole in it)
	var lx := x + 4.0
	var ly := y + 2.0
	var steel: Color = P["sl3"]
	_rect(ci, lx + 1, ly, 3, 1, steel)
	_rect(ci, lx + 1, ly + 1, 1, 2, steel)
	_rect(ci, lx + 3, ly + 1, 1, 2, steel)
	_rect(ci, lx, ly + 3, 5, 5, P["sl5"])
	_rect(ci, lx, ly + 7, 5, 1, P["sl4"])
	_rect(ci, lx + 2, ly + 4, 1, 2, T["ink"])
	if label != "":
		_text(ci, label, lx + 5.0 + 3.0, y + 2.0, T["text"])


## A card's hero (render/figure.ts draw, lights, drawPhased), in its card's clip, in picture pixels (two to a game pixel of the
## figure, drawn twice its size: one to a game pixel of the screen): `aura`, the pool of light behind (added); `body`, the tails
## behind, the picture, the tails in front, or, warping away, the picture in slices pulled apart, fading; `lights`, what it gives
## off (the Mage's crystal, the Ranger's feather), added.
func _draw_fig(cls: String, part: String, n: Node2D) -> void:
	var F: Dictionary = _fig[cls]
	var f: Dictionary = F["shown"]
	if f.is_empty():
		return
	var p: Dictionary = f["part"]
	var ax := float(p["ax"])
	var ay := float(p["ay"])
	var gone: float = F["gone"]
	# (units: a figure's game pixel is 4 here; the figure is drawn at 2 game pixels to its own)
	var u := 4.0
	if cls == "demon":
		# (his pictures one dot to a dot of the screen: painted at his card's size)
		u = 2.0
		_demon_ring(part, n, gone)
	if part == "aura":
		var au = p.get("aura")
		if au == null or gone > 0.0:
			return
		var r := float(au["r"]) * u
		n.draw_texture_rect(Glow.tex(), Rect2((float(au["x"]) - ax) * u - r, (float(au["y"]) - ay) * u - r, r * 2.0, r * 2.0), false, Glow.tint(au))
		return
	if part == "lights":
		if gone > 0.0:
			return
		for l in p.get("lights", []):
			var r := float(l["r"]) * u
			n.draw_texture_rect(Glow.tex(), Rect2((float(l["x"]) - ax) * u - r, (float(l["y"]) - ay) * u - r, r * 2.0, r * 2.0), false, Glow.tint(l))
		for l in F["tails"].lights():
			var r := float(l["r"]) * u
			n.draw_texture_rect(Glow.tex(), Rect2(float(l["x"]) * u - r, float(l["y"]) * u - r, r * 2.0, r * 2.0), false, Glow.tint(l))
		return
	var tex: AtlasTexture = f["tex"]
	var d := float(p.get("density", 1))
	var w := float(p["w"])
	var h := float(p["h"])
	var mod := Color(1, 1, 1, clampf(1.0 - gone * gone, 0.0, 1.0))
	# (a table for each hero: two of them may have sheets of one size, and by its size a sheet is known there: ink.gd among)
	Ink.among(n, tex, StringName("cards " + cls))
	F["tails"].draw_on(n, 0.0, 0.0, false, u, mod)
	if gone > 0.0:
		var phase := 0.15 + gone * 0.85
		var apart := float(K["phaseApart"])
		var j := 0
		while j * 2 < h:
			var tall := minf(2.0, h - j * 2)
			var off := roundf((1.0 if j % 2 == 0 else -1.0) * phase * (apart - (j % 3) * 2.0)) * 2.0
			var src := Rect2(tex.region.position + Vector2(0, j * 2 * d), Vector2(w * d, tall * d))
			n.draw_texture_rect_region(tex.atlas, Rect2(-ax * u + off * 2.0, (j * 2.0 - ay) * u, w * u, tall * u), src, mod)
			j += 1
	else:
		n.draw_texture_rect_region(tex.atlas, Rect2(-ax * u, -ay * u, w * u, h * u), tex.region, mod)
	FirstShown.draw_over(n, f, Vector2.ZERO, u, StringName("cards " + cls), mod)
	F["tails"].draw_on(n, 0.0, 0.0, true, u, mod)


## THE DEMON MAKING READY: his ring lights round his feet as his claws come up, its far side behind him, its near side before him
## (his own tongues of fire, heroes/demon_look.gd's sheet); chosen, a low one already burns there.
var _dfire: Texture2D
var _dpics := {}
func _demon_ring(part: String, n: Node2D, gone: float) -> void:
	if part == "lights" or gone > 0.6:
		return
	if _dfire == null:
		_dfire = load("res://assets/heroes/demon_fire.png")
		_dpics = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/demon_fire.json"))["pics"]
	var mine: bool = not entering.is_empty() and entering["cls"] == "demon"
	var k := smoothstep(0.3, 0.55, float(entering["t"])) if mine else 0.0
	if k <= 0.0:
		return
	var rx := 26.0 + 36.0 * k
	for i in 18:
		var a := TAU * (i + 0.5) / 18.0
		if (sin(a) < 0.0) != (part == "aura"):
			continue
		var p: Array = _dpics["%s%d:%d" % ["w" if i % 3 == 0 else "f", clampi(roundi(k * 2.0 + 0.5 * sin(t * 5.0 + i * 2.0)), 0, 2), posmod(floori(t * 13.0) + i * 3, 8)]]
		n.draw_texture_rect_region(_dfire, Rect2(roundf(cos(a) * rx) - float(p[4]), roundf(sin(a) * rx * 0.42) - 4.0 - float(p[5]), p[2], p[3]), Rect2(p[0], p[1], p[2], p[3]), Color(1, 1, 1, 1.0 - gone))
