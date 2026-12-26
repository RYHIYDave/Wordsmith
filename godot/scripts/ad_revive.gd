## THE AD REVIVE: a fallen hero offered to get back up where he fell, once per floor, by watching an ad he chooses to watch, or
## with the "no ads" pass without one (shop.gd PASS, $2.99). His answers, by pop-up: what watching an ad gives, 10 Dec 2026, "A revive
## on the spot"; the pass, "$2.99 (Recommended)"; and on 11 Dec 2026: his life, "Full life"; the monsters round him, "Pushed back,
## short shield (Recommended)" (a burst knocks the monsters near him back, and nothing can hurt him for 2 s); how often, "Once per
## floor (Recommended)"; asked "On Hardcore (a death is the end of the hero), can the ad revive be used?", "Yes". Never on an endless
## level (docs/publishing/PLAN.md, not asked again), in his town, in the practice room or in the boss door's fight.
##   HOW IT GOES: he falls (hero.gd _fall) and is seen falling a moment (SEEN); then, before anything of the fall is counted or saved
## (main.gd _fallen), the game is held and the question comes up over it: "Watch an ad to get back up?", WATCH AD, and for no,
## RESPAWN IN TOWN (in Hardcore END RUN, a short red "This hero is lost." under it: no_label); with the pass: "Get back up?",
## GET UP. WATCH AD: the ad (admob_ads.gd; in the checks a stand-in, fake_ad.gd); watched to its reward,
## he is up again on the spot with his life full (hero.gd revive), a burst in the friend's cyan throws the monsters near him back,
## and for SHIELD seconds nothing can hurt him, shown by a ring of cyan wards at his feet going out one by one. NO, or the ad not
## watched (closed early, not loaded, not reachable): the fall goes on exactly as it does without this (main.gd _fallen: YOU FELL or
## YOU DIED, what it cost, and the save). Once used on a floor, a second fall there goes on as before, back by a waypoint too; a
## new game, or a fall gone on to town, begins it afresh. Nothing is offered where there is neither an ad nor the pass (a computer,
## or the consent message said no).
##   AD_REVIVE: OFF until his yes to its pictures (pictures first; docs/publishing/REVIVE_RULE_DRAFT.md for his gameplay rulebook);
## off, nothing of this is made and nothing is different. `--adrevive=1` (or `0`) for a run; `--ad=fake` for the stand-in ad.
## Its check: `--only=adrevive --adrevive=1 --ad=fake --shop=fake` (check_adrevive.gd).
extends Control

const FakeAd := preload("res://scripts/fake_ad.gd")
const AdMob := preload("res://scripts/admob_ads.gd")
const PF := preload("res://scripts/pixel_font.gd")
const Iso := preload("res://scripts/iso.gd")
const OneLife := preload("res://scripts/one_life.gd")
const OneRun := preload("res://scripts/one_run.gd")

## THE SWITCH: off until his yes to the pictures.
static var AD_REVIVE := false

## (how long he is seen falling before the question comes up)
const SEEN := 1.0
## (how long nothing can hurt him after: his pick, "short shield", 2 s)
const SHIELD := 2.0
## (the burst: the monsters within NEAR tiles of him thrown PUSH tiles back over PUSH_SECS; a boss is not moved, but what it was
## winding up is broken off)
const NEAR := 3.5
const PUSH := 3.0
const PUSH_SECS := 0.3
## (the friend's cyan, the art rulebook's numbers: the friend's glow #28dcf0, the friend's edge #22d0e0; the menus' accent #7af8f0)
const CYAN := ["#28dcf0", "#22d0e0", "#7af8f0", "#ffffff"]
## (the wards of the shield, round his feet)
const WARDS := 8
const WARD_R := 1.25

## (the ad, shared by every game begun again while the app runs: the consent message is asked once an app start. admob_ads.gd,
## fake_ad.gd, or null where there is none)
static var _ads = null
static var _ads_kind := ""

var main
var hud
## ("" nothing under way; "falling" seen falling before the question; "asking" the question up; "watching" the ad asked for,
## loading or playing; "declined" said no, or the ad not watched: the fall goes on as before)
var state := ""
var _t := 0.0
## (the floor it was used on, by its place ("floor3"): once per floor, and back on the same floor by a waypoint is the same floor;
## "" not yet. A new game, or a fall that went on to town, begins it afresh)
var used_on := ""
## (the shield's time left)
var shield_t := 0.0
## (how many times he got back up, and how: "ad" or "pass"; for the checks)
var revived := 0
var how := ""
## (what the burst did: each monster near, its distance from him before and the way it was sent; for the checks)
var pushed: Array = []
var _hits: Array = []
## (ONE LIFE: how long the question has been up, its buttons dead for OneLife.GUARD; what it says of an ad that did not come; and the
## fall the game was closed on, asked of again ({} none): {place, depth, by, of})
var _asked_for := 0.0
var _note := ""
var _no_ad_came := false
var fell_before := {}
var _enter_was := true
var _ward: Node2D = null
var _ward_front: Node2D = null
var _mote_t := 0.0
var _muted_was := false


## The switch, with `--adrevive=1` or `0` for a run (main null: the switch alone).
static func switched(m) -> bool:
	if m != null and m.has_method("_arg") and str(m._arg("adrevive")) != "":
		return m._arg("adrevive") == "1"
	# (ONE LIFE, one_life.gd: on with it)
	return AD_REVIVE or OneLife.on()


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	process_mode = Node.PROCESS_MODE_ALWAYS
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_start_ads()


## The ad: the stand-in with `--ad=fake`; Google's, on a phone with the plugin built in; else none.
func _start_ads() -> void:
	var want := ""
	if main != null and main._arg("ad") == "fake":
		want = "fake"
	elif AdMob.present() and OS.has_feature("mobile"):
		want = "admob"
	if want == _ads_kind and _ads != null:
		return
	_ads = null
	_ads_kind = want
	if want == "fake":
		_ads = FakeAd.new()
	elif want == "admob":
		_ads = AdMob.new()
	if _ads != null and not _ads.start(self):
		_ads = null


## The ad in use (or null).
func ads():
	return _ads


func _shop():
	return main.get("shop") if main != null else null


## Whether the pass is his.
func has_pass() -> bool:
	var sh = _shop()
	return sh != null and sh.has_pass()


## (ONE LIFE for this fall: main.gd one_life_now; the floor a hero saved before it was on is finished as it was begun)
func _one() -> bool:
	return main.one_life_now() if main != null and main.has_method("one_life_now") else OneLife.on()


func _floor_id() -> String:
	if not fell_before.is_empty():
		return str(fell_before.get("place", ""))
	return str(main.place) if main != null else ""


## Whether this fall may be offered the revive: a Normal or Hardcore hero, on a dungeon floor (not his town, not an endless level,
## not the practice room), not yet used on this floor; and the pass his, or an ad that may be shown.
func can_offer() -> bool:
	if main == null or main.hero == null:
		return false
	# (made for ONE LIFE alone, and this fall is not of it)
	if not AD_REVIVE and OneLife.on() and not _one():
		return false
	if (main.in_endless and not (OneRun.on() and _one())) or main.is_home(main.place) or main.practice or main.boss_fight != null or main.map == null:
		return false
	if not str(main.hero_mode) in ["normal", "hardcore"]:
		return false
	if _one():
		# (one_life.gd: kept with him, main.gd risen_on; no ad to be had, for nothing)
		if main.risen_on != "" and main.risen_on == _floor_id():
			return false
		return has_pass() or OneLife.RISE_FREE_WITHOUT_AD or _ad_there()
	if used_on != "" and used_on == _floor_id():
		return false
	return has_pass() or (_ads != null and _ads.can_offer())


func _ad_there() -> bool:
	return _ads != null and _ads.can_offer()


## (ONE LIFE) Whether he rises for nothing: no ad to be had, or the one asked for did not come.
func for_nothing() -> bool:
	return _one() and OneLife.RISE_FREE_WITHOUT_AD and not has_pass() and (_no_ad_came or not _ad_there())


## Whether the question (or the ad) is on the screen.
func up() -> bool:
	return state == "asking" or state == "watching"


## (main.gd _process, each frame he lies fallen, before the fall is counted: true while this holds it, the question up or the ad
## under way; false and the fall goes on as before)
func holds(dt: float) -> bool:
	match state:
		"":
			if main._fell_for >= 0.0 or not can_offer():
				return false
			state = "falling"
			_t = 0.0
			return true
		"falling":
			_t += dt
			if _t >= SEEN:
				_ask()
			return true
		"asking", "watching":
			return true
	return false


func _ask() -> void:
	state = "asking"
	_asked_for = 0.0
	_note = ""
	_no_ad_came = false
	# (the question heard as it comes up: the new sound batch, sfx.gd NEW_SOUNDS)
	if main.sfx != null:
		main.sfx.play_new_held("revive_offer", -3.0)
	if main.has_method("revive_hold_save"):
		main.revive_hold_save()
	_enter_was = Input.is_key_pressed(KEY_ENTER)
	get_tree().paused = true


func _process(dt: float) -> void:
	if main == null or main.hero == null:
		return
	# (fallen and said no: once he is up again (a check's, where nothing is saved), the next fall may be asked again)
	if state == "declined" and main.hero.alive:
		state = ""
	if state == "watching" and _ads != null and _ads.has_method("step"):
		_ads.step(dt)
	if state == "asking":
		_asked_for += dt
		var enter := Input.is_key_pressed(KEY_ENTER)
		if (enter and not _enter_was) or Input.is_action_just_pressed("interact"):
			_press("yes")
		elif Input.is_action_just_pressed("pause") and not _one():
			_press("no")
		_enter_was = enter
	if shield_t > 0.0 and not get_tree().paused:
		var lit_was := ceili(shield_t / SHIELD * WARDS - 1e-6)
		shield_t = maxf(0.0, shield_t - dt)
		# (each ward heard as it goes out, the last the loudest: the new sound batch, sfx.gd NEW_SOUNDS)
		if main.sfx != null and ceili(shield_t / SHIELD * WARDS - 1e-6) < lit_was:
			main.sfx.play_new("ward_tick", -2.0 if shield_t <= 0.0 else -8.0)
		_mote_t -= dt
		if _mote_t <= 0.0 and main.fx != null and main.hero.alive:
			_mote_t = 0.07
			var w: Vector2 = main.hero.world
			var a := randf() * TAU
			main.fx.mote(w.x + cos(a) * WARD_R * 0.8, w.y + sin(a) * WARD_R * 0.8, _cols())
		for n in [_ward, _ward_front]:
			if n != null and is_instance_valid(n):
				n.queue_redraw()
				if shield_t <= 0.0:
					n.queue_free()
		if shield_t <= 0.0:
			_ward = null
			_ward_front = null
	queue_redraw()


func _input(e: InputEvent) -> void:
	if state != "asking":
		return
	if not (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT):
		return
	var p: Vector2 = (e.position - position) / 2.0
	for h in _hits:
		if h[0].has_point(p):
			_press(h[1])
			break
	get_viewport().set_input_as_handled()


## The NO button's words: what saying no does. His words, 11 Dec 2026, to the pictures: “Have it say respawn in town or end run in
## hardcore”. (Where a Normal fall wakes him in dungeon 1 instead of town, it says so.)
func no_label() -> String:
	if _one():
		return "LET GO"
	if main != null and str(main.hero_mode) == "hardcore":
		return "END RUN"
	if main != null and main.has_method("wakes_below") and main.wakes_below():
		return preload("res://scripts/phone_words.gd").f("RESPAWN IN DUNGEON 1")
	return "RESPAWN IN TOWN"


## A press of the question's buttons ("yes": WATCH AD or GET UP; "no").
func press(what: String) -> void:
	_press(what)


func _press(what: String) -> void:
	if state != "asking" or (_one() and _asked_for < OneLife.GUARD):
		return
	if main.sfx != null:
		main.sfx.play("click")
	if what == "no":
		_decline()
		return
	if has_pass():
		how = "pass"
		_revive()
		return
	if for_nothing():
		how = "free"
		_revive()
		return
	if _ads == null:
		_no_ad()
		return
	how = "ad"
	state = "watching"
	# (the game's sound quiet while an ad plays its own)
	_muted_was = AudioServer.is_bus_mute(0)
	AudioServer.set_bus_mute(0, true)
	_ads.show(_watched)


## (the ad over: watched to its reward, or not)
func _watched(ok: bool) -> void:
	AudioServer.set_bus_mute(0, _muted_was)
	if state != "watching":
		return
	if ok:
		_revive()
	else:
		_no_ad()


## The ad not come, or shut before its end: the fall goes on (_decline); under ONE LIFE the question again, and why: only LET GO loses
## him.
func _no_ad() -> void:
	if not _one():
		_decline()
		return
	state = "asking"
	_asked_for = 0.0
	# (shut by the player before its end: the ad again; none came: for nothing)
	_no_ad_came = _ads == null or str(_ads.said) != "closed early"
	_note = "" if for_nothing() else OneLife.NO_AD


## (ONE LIFE) The fall as it is kept with his run while the question is up (main.gd revive_hold_save).
func fall_now() -> Dictionary:
	if not fell_before.is_empty():
		return fell_before
	return {"place": str(main.place), "depth": main.depth_of(main.place), "by": main.hero.struck_by, "of": main.hero.fell_of}


## (ONE LIFE) The game was closed on the question: he lies fallen where the game brought him back, and it is asked again.
func take_up(f: Dictionary) -> void:
	fell_before = f
	main.hero.struck_by = str(f.get("by", ""))
	main.hero.life = 0.0
	main.hero._fall(str(f.get("of", "")))
	_ask()


## No, or the ad not watched: the fall goes on as before (main.gd _fallen), the game going on under the fallen hero's screen as it
## does without this.
func _decline() -> void:
	state = "declined"
	get_tree().paused = false
	if main.has_method("_drop_held_clicks"):
		main._drop_held_clicks()


## UP AGAIN: on the spot, his life full; the burst; the shield.
func _revive() -> void:
	var h = main.hero
	state = ""
	used_on = _floor_id()
	fell_before = {}
	revived += 1
	shield_t = SHIELD
	h.revive(SHIELD)
	if _one():
		h.life = maxf(1.0, h.max_life * OneLife.LIFE_BACK)
		main.risen_on = used_on
	_push(h)
	_burst(h)
	_ward_on(h)
	get_tree().paused = false
	if main.has_method("_drop_held_clicks"):
		main._drop_held_clicks()
	# (the run saved again as it stands, up: main.gd revive_hold_save)
	if main.get("saving"):
		main.save_now()


## The burst throws back the monsters near him (a boss stands, its blow broken off).
func _push(h) -> void:
	pushed = []
	var mons = main.get("_monsters")
	if mons == null:
		return
	for m in mons.list:
		if not is_instance_valid(m) or m.dead:
			continue
		var d: float = m.world.distance_to(h.world)
		if d > NEAR + float(m.r):
			continue
		pushed.append({"m": m, "d": d, "boss": bool(m.boss)})
		if m.has_method("break_off"):
			m.break_off()
		if m.has_method("throw_from"):
			m.throw_from(h.world, PUSH, PUSH_SECS)


func _cols() -> PackedColorArray:
	var out := PackedColorArray()
	for c in CYAN:
		out.append(Color(c))
	return out


## The burst, in the friend's cyan: a flash where he stands, a jagged ring thrown out as far as it reaches with a second close
## behind it, sparks and streaks flying out, and the screen kicked.
func _burst(h) -> void:
	var fx = main.fx
	var x: float = h.world.x
	var y: float = h.world.y
	if fx != null:
		var cols := _cols()
		fx.flash(x, y, 14.0, 0.6, 0.16, PackedColorArray([Color.WHITE, Color(CYAN[2]), Color(CYAN[0])]))
		fx.glow(x, y, NEAR * 0.8, 0.7)
		fx.ring(x, y, NEAR, 0.5, cols, false, {"heavy": true, "jag": true})
		fx.ring(x, y, NEAR * 0.6, 0.4, cols, false, {"delay": 0.06, "double": true})
		fx.ring(x, y, 0.9, 0.3, cols, true, {})
		fx.streaks(x, y, 36, cols, 10.0, 1.4, {"life": 0.35, "r": 0.4, "z": 10.0})
		fx.spray(x, y, 28, cols, 5.0, 60.0, 12.0)
		for i in 14:
			fx.mote(x, y, cols)
	h.kick(5.0)
	if main.sfx != null:
		if main.sfx.new_on():
			main.sfx.play("revive_rise", -1.0)
		else:
			main.sfx.play("nova")
			main.sfx.play("level_up", -4.0)


## THE SHIELD SHOWN: round his feet, on the floor, a ring of WARDS short cyan arcs, each with a rune's notch standing up at its head,
## turning slowly, one going out for each part of the shield's time gone; a faint dotted ring inside them; cyan motes rising off it
## (_process). Its far half is drawn behind him, its near half over what stands in front of him, that the monsters come back at
## him do not hide it.
func _ward_on(h) -> void:
	for n in [_ward, _ward_front]:
		if n != null and is_instance_valid(n):
			n.queue_free()
	_ward = Node2D.new()
	_ward.name = "ReviveWard"
	_ward.draw.connect(func() -> void: _draw_ward(_ward, false))
	h.add_child(_ward)
	h.move_child(_ward, 0)
	_ward_front = Node2D.new()
	_ward_front.name = "ReviveWardFront"
	_ward_front.z_index = 1
	_ward_front.draw.connect(func() -> void: _draw_ward(_ward_front, true))
	h.add_child(_ward_front)


func _draw_ward(n: Node2D, front: bool) -> void:
	if n == null or shield_t <= 0.0:
		return
	var k := shield_t / SHIELD
	var lit := ceili(k * WARDS - 1e-6)
	var spin := (SHIELD - shield_t) * 1.4
	var fade := minf(1.0, shield_t / 0.25)
	var c0 := Color(CYAN[0], fade)
	var c1 := Color(CYAN[1], 0.55 * fade)
	var c2 := Color(CYAN[2], fade)
	var white := Color(1, 1, 1, fade)
	# (drawn as the game's own rings are, fx.gd: squares on the floor's iso circle, in game pixels, two picture pixels each; the
	# near half (below his feet on the screen) on the front one)
	var hw := 16.0 * WARD_R
	var hh := 8.0 * WARD_R
	# (a faint dotted ring inside, the wards' bed)
	for i in 32:
		if i % 2 == 1:
			continue
		var a := TAU * i / 32.0 - spin * 0.5
		var py := floorf((cos(a) + sin(a)) * hh * 0.72 + 0.5)
		if (py > 0.0) != front:
			continue
		var px := floorf((cos(a) - sin(a)) * hw * 0.72 + 0.5)
		n.draw_rect(Rect2(px * 2.0, py * 2.0, 2.0, 2.0), c1)
	for w in WARDS:
		if w >= lit:
			continue
		var a0 := spin + TAU * w / WARDS
		var head := Vector2.ZERO
		for j in 6:
			var a := a0 + (TAU / WARDS) * 0.6 * j / 5.0
			var px := floorf((cos(a) - sin(a)) * hw + 0.5)
			var py := floorf((cos(a) + sin(a)) * hh + 0.5)
			head = Vector2(px, py)
			if (py > 0.0) != front:
				continue
			n.draw_rect(Rect2((px - 1.0) * 2.0, (py - 1.0) * 2.0, 6.0, 4.0), c0)
			n.draw_rect(Rect2(px * 2.0, (py - 0.5) * 2.0, 2.0, 2.0), c2)
		# (a rune's notch at each ward's head, standing up off the floor, white at its tip)
		if (head.y > 0.0) == front:
			n.draw_rect(Rect2(head.x * 2.0, (head.y - 5.0) * 2.0, 2.0, 8.0), c2)
			n.draw_rect(Rect2(head.x * 2.0, (head.y - 6.0) * 2.0, 2.0, 2.0), white)


# --- the question, drawn as the game's panels are (ui/ui.ts; minimap.gd's kit), in game pixels --------------------------------

func _rect(x: float, y: float, w: float, h: float, c: Color) -> void:
	if w > 0.0 and h > 0.0:
		draw_rect(Rect2(x, y, w, h), c)


func _block(x: float, y: float, w: float, h: float, c: Color) -> void:
	if w < 4 or h < 4:
		_rect(x, y, w, h, c)
		return
	_rect(x + 1, y, w - 2, h, c)
	_rect(x, y + 1, w, h - 2, c)
	_rect(x + 0.5, y + 0.5, w - 1, h - 1, c)


func _box(x: float, y: float, w: float, h: float, fill: Color, edge: Color) -> void:
	_block(x, y, w, h, edge)
	_rect(x + 1, y + 0.5, w - 2, h - 1, fill)
	_rect(x + 0.5, y + 1, w - 1, h - 2, fill)


func _text(s: String, x: float, y: float, c: Color, opts := {}) -> float:
	return PF.draw(self, s, x, y, c, opts)


## A button: the one to press in the friend's cyan (its fill deep, its edge and letters bright), or a plain one.
func _button(r: Rect2, label: String, primary: bool, T: Dictionary, P: Dictionary, icon := "") -> void:
	var hot := r.has_point((get_viewport().get_mouse_position() - position) / 2.0)
	var x := r.position.x
	var y := r.position.y
	var w := r.size.x
	var h := r.size.y
	if primary:
		_box(x, y, w, h, T["accentLo"] if hot else T["accentBg"], P["white"] if hot else T["accent"])
	else:
		_box(x, y, w, h, T["hot"] if hot else T["bg2"], T["accent"] if hot else T["edgeHi"])
	var tw := PF.width(label, "normal")
	var iw := 7.0 if icon != "" else 0.0
	var tx := x + floorf((w - tw - iw) / 2.0) + iw
	var ty := y + floorf((h - 8.0) / 2.0) + 1.0
	if icon == "play":
		# (the ad's own sign: a small triangle, pointing on)
		var ix := tx - iw
		for i in 7:
			_rect(ix, ty - 1 + i, mini(i, 6 - i) + 1, 1, P["white"])
	_text(label, tx, ty, P["white"] if primary else T["text"])


func _draw() -> void:
	_hits = []
	if main == null or hud == null or hud.T.is_empty() or not up():
		return
	var T: Dictionary = hud.T
	var P: Dictionary = hud.P
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var W := floorf(size.x / 2.0)
	var H := floorf(size.y / 2.0)
	if state == "watching" and _ads != null and _ads.get("playing") and _ads is FakeAd:
		_draw_fake_ad(W, H, T, P)
		return
	if preload("res://scripts/slate.gd").ON:
		_hits = preload("res://scripts/pages_anew.gd").revive(self)
		return
	if _one():
		_draw_one_life(W, H, T, P)
		return
	var pass_ := has_pass()
	var hard: bool = str(main.hero_mode) == "hardcore"
	var lines: Array = []
	var ask := "Get back up?" if pass_ else "Watch an ad to get back up?"
	var gives := "No-ads pass: no ad to watch." if pass_ else "Full life, right where you fell."
	var once := "Once per floor."
	var no_label := no_label()
	var pw := minf(W - 8, 220.0)
	# (Hardcore keeps one short red line under the buttons: END RUN loses the hero)
	var ph := 102.0 if hard else 94.0
	var px := floorf((W - pw) / 2.0)
	var py := maxf(3.0, floorf((H - ph) / 2.0))
	_rect(0, 0, W, H, Color(P["black"], 0.55))
	_block(px + 2, py + 2, pw, ph, Color(P["black"], 0.55))
	_box(px, py, pw, ph, T["bg"], T["edge"])
	_rect(px + 2, py + 0.5, pw - 4, 0.5, T["accentLo"])
	# (a touch of the world: a cyan rune-mark at each top corner)
	for cx in [px + 5.0, px + pw - 8.0]:
		_rect(cx + 1, py + 4, 1, 5, T["accentLo"])
		_rect(cx, py + 5, 3, 1, T["accentLo"])
		_rect(cx, py + 8, 3, 1, T["accentLo"])
	_text("YOU FELL", px + floorf(pw / 2.0), py + 8, T["bad"], {"align": "center", "scale": 2, "shadow": T["lifeLo"]})
	var y := py + 32.0
	var small := PF.width(ask, "normal") > pw - 10.0
	_text(ask, px + floorf(pw / 2.0), y, T["text"], {"align": "center", "font": "small" if small else "normal"})
	y += 12.0
	_text(gives, px + floorf(pw / 2.0), y, T["accent"], {"align": "center", "font": "small"})
	y += 7.0
	_text(once, px + floorf(pw / 2.0), y, T["dim"], {"align": "center", "font": "small"})
	var bh := 16.0
	var by := py + ph - bh - (16.0 if hard else 9.0)
	# (the two buttons each as wide as its words need and the same, that RESPAWN IN TOWN sits as neatly as WATCH AD)
	var gap := 6.0
	var need := maxf(PF.width("WATCH AD", "normal") + 26.0, PF.width(no_label, "normal") + 16.0)
	var bw_yes := minf(maxf(76.0, need), floorf((pw - 12.0 - gap) / 2.0))
	var bw_no := bw_yes
	var bx := px + floorf((pw - bw_yes - gap - bw_no) / 2.0)
	var yes := Rect2(bx, by, bw_yes, bh)
	var no := Rect2(bx + bw_yes + gap, by, bw_no, bh)
	_hits = [[yes, "yes"], [no, "no"]]
	var waiting: bool = state == "watching"
	if waiting:
		_box(yes.position.x, yes.position.y, yes.size.x, yes.size.y, T["bg2"], T["edge"])
		_text("WAIT...", yes.position.x + floorf(yes.size.x / 2.0), yes.position.y + 5.0, T["dim"], {"align": "center"})
		_box(no.position.x, no.position.y, no.size.x, no.size.y, T["bg2"], T["edge"])
		_text(no_label, no.position.x + floorf(no.size.x / 2.0), no.position.y + 5.0, T["dim"], {"align": "center"})
	else:
		_button(yes, "GET UP" if pass_ else "WATCH AD", true, T, P, "" if pass_ else "play")
		_button(no, no_label, false, T, P)
	if hard:
		_text("This hero is lost.", px + floorf(pw / 2.0), py + ph - 11.0, T["bad"], {"align": "center", "font": "small"})


## ONE LIFE's question: the game dark behind it; YOU FELL, what killed him, who he is; WATCH AND RISE (with the pass, RISE AGAIN), and
## LET GO, plain and apart from it, what it costs in red under it. For a second neither answers: dim, filling.
func _draw_one_life(W: float, H: float, T: Dictionary, P: Dictionary) -> void:
	var pass_ := has_pass()
	var pw := minf(W - 8, 236.0)
	var ph := 132.0
	var px := floorf((W - pw) / 2.0)
	var py := maxf(3.0, floorf((H - ph) / 2.0))
	var mid := px + floorf(pw / 2.0)
	_rect(0, 0, W, H, Color(P["black"], 0.72))
	_block(px + 2, py + 2, pw, ph, Color(P["black"], 0.55))
	_box(px, py, pw, ph, T["bg"], T["bad"])
	_text("YOU FELL", mid, py + 8, T["bad"], {"align": "center", "scale": 2, "shadow": T["lifeLo"]})
	var by := OneLife.killed_line(main.hero)
	if by != "":
		_text(by, mid, py + 31, T["text"], {"align": "center", "font": "small" if PF.width(by, "normal") > pw - 10.0 else "normal"})
	var free_ := for_nothing()
	_text("No-ads pass: rise again, no ad to watch." if pass_ else ("Rise again?" if free_ else "Watch an ad and rise again?"), mid, py + 47, T["text"], {"align": "center", "font": "small" if pass_ else "normal"})
	var gives := "Half your life, %s. %s" % ["back on your feet" if main.is_home(main.place) else "right where you fell", OneLife.once()]
	_text(_note if _note != "" else gives, mid, py + 59, T["bad"] if _note != "" else T["accent"], {"align": "center", "font": "small"})
	var yes := Rect2(px + 30, py + 70, pw - 60, 18)
	var no := Rect2(px + 68, py + 98, pw - 136, 14)
	_hits = [[yes, "yes"], [no, "no"]]
	var yl := "RISE AGAIN" if pass_ or free_ else "WATCH AND RISE"
	# (THE DAILY FLOOR: what it adds to his time, on the button before he taps it)
	if main.daily != null:
		yl += ", + " + main.Daily.told(main.Daily.RISE_ADDS)
	if state == "watching" or _asked_for < OneLife.GUARD:
		for b in [[yes, "WAIT..." if state == "watching" else yl], [no, no_label()]]:
			var r: Rect2 = b[0]
			_box(r.position.x, r.position.y, r.size.x, r.size.y, T["bg2"], T["edge"])
			if state != "watching":
				_rect(r.position.x + 1, r.end.y - 2, (r.size.x - 2) * clampf(_asked_for / OneLife.GUARD, 0.0, 1.0), 1, T["dim"])
			_text(b[1], r.position.x + floorf(r.size.x / 2.0), r.position.y + floorf((r.size.y - 8.0) / 2.0) + 1.0, T["dim"], {"align": "center"})
	else:
		_button(yes, yl, true, T, P, "" if pass_ or free_ else "play")
		_button(no, no_label(), false, T, P)
	_text("Let go, and this hero is lost for good." if main.daily == null else main.PortalRun.named_level("Let go, and today's floor is over. Your own heroes are safe."), mid, py + ph - 14.0, T["bad"], {"align": "center", "font": "small"})


## THE STAND-IN AD (fake_ad.gd, the checks only): the screen taken over as an ad takes it, TEST AD and the time left.
func _draw_fake_ad(W: float, H: float, T: Dictionary, P: Dictionary) -> void:
	_rect(0, 0, W, H, Color("#101018"))
	_text("TEST AD", floorf(W / 2.0), floorf(H / 2.0) - 20.0, P["white"], {"align": "center", "scale": 2})
	_text("A stand-in for Google's rewarded ad (checks only)", floorf(W / 2.0), floorf(H / 2.0) + 2.0, T["dim"], {"align": "center", "font": "small"})
	var bw := minf(160.0, W - 40.0)
	var bx := floorf((W - bw) / 2.0)
	var k: float = clampf(1.0 - _ads.left() / maxf(0.01, _ads.secs), 0.0, 1.0)
	_box(bx, floorf(H / 2.0) + 14.0, bw, 6.0, T["ink"], T["edge"])
	_rect(bx + 1, floorf(H / 2.0) + 15.0, (bw - 2) * k, 4.0, T["accent"])
	_text("%d" % ceili(_ads.left()), W - 12.0, 8.0, T["text"], {"align": "center"})
