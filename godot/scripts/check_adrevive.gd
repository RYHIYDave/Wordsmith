## THE AD REVIVE, ITS CHECK AND PICTURES (ad_revive.gd; the ad a stand-in, fake_ad.gd; the shop's stand-in, shop.gd `--shop=fake`), a
## line a step (OK or WRONG):
##   `--only=adrevive --adrevive=1 --ad=fake --shop=fake --shots=<dir>`: on floor 1, set among a waking pack, a Normal hero falls:
##   seen falling, then the question comes up, the game held and nothing of the fall counted (prompt_ad.png); WATCH AD: the stand-in
##   ad plays (ad_playing.png), and watched, he is up on the spot at full life, the pack thrown back by the cyan burst
##   (revive_burst.png), nothing harming him for 2 s, shown (revive_shield.png), then harmed again; he falls again on the same floor:
##   no question, the fall as before (YOU FELL). On floor 2 (a new floor): the question again; NO: the fall as before; the ad not
##   loaded, or closed before its reward: the fall as before. THE PASS bought in the pause panel (pause_pass.png): the question
##   "Rise again?" with GET UP (prompt_pass.png), and up again with no ad asked for, still once per floor. On floor 3, HARDCORE: the
##   question too ("No: this hero is lost."); NO: YOU DIED; then up again with the ad. Never in his town, nor on an endless level.
##   `--film=1`: every frame of the first revive kept (film/), for the film of it.
##   `--only=adrevive --adrevive=0 --ad=fake --shop=fake`: THE SWITCH OFF: nothing of it made, no pass sold, the stores asked of the
##   three heroes alone, and the fall exactly as before (no question; the fall counted at once; YOU FELL after 2 s).
extends RefCounted

const AdRevive := preload("res://scripts/ad_revive.gd")
const Shop := preload("res://scripts/shop.gd")
const FakeAd := preload("res://scripts/fake_ad.gd")

var M
var h
var R
var n := 0
var bad: Array = []
var dir := ""
var film := false
var _frame := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("ADREVIVE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## (the game's frames, kept for the film while `film` is on)
func _step() -> void:
	await M.get_tree().process_frame
	if film:
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		img.save_png("%s/film/%04d.png" % [dir, _frame])
		_frame += 1


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await _step()
		t += 1.0 / 30.0


func _until(cond: Callable, secs: float) -> bool:
	var t := 0.0
	while t < secs:
		if cond.call():
			return true
		await _step()
		t += 1.0 / 30.0
	return cond.call()


## A blow that kills him, again each frame till one lands (none lands while something shelters him), 3 s at most.
func _kill() -> void:
	h.unhurt = false
	for i in 90:
		if not h.alive:
			return
		h.hurt_by(h.max_life * 20.0, "phys", [], {}, null)
		await _step()


## Set among a pack on this floor, woken and come at him.
func _among_pack() -> void:
	h.unhurt = true
	var skel = M._nearest_kind(h.world, "skeleton", 10.0)
	if skel == null:
		skel = M._nearest_kind(h.world, "skeleton", 0.0)
	if skel == null:
		return
	h.world = M._spot_near(skel.world, 1.6, h.world)
	h._place()
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 8.0:
			m.wake_up()
	await _run(1.6)


## The monsters within the burst's reach of him: [monster, distance].
func _near() -> Array:
	var out: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) <= AdRevive.NEAR + float(m.r):
			out.append([m, m.world.distance_to(h.world)])
	return out


## (after a fall shown and looked at: up again where he is, as a check's fall is, the screen gone; the game going on)
func _up_again() -> void:
	M._mini.open = ""
	M.get_tree().paused = false
	h._back()
	M._fell_for = -1.0
	await _run(0.3)


## The fall as before (main.gd _fallen): counted at once, YOU FELL (or YOU DIED) after FALL_SEEN.
func _fall_as_before(what: String, title: String) -> void:
	var counted: bool = await _until(func() -> bool: return M._fell_for >= 0.0, 0.3)
	var screen: bool = await _until(func() -> bool: return M._mini.open == "death", M.FALL_SEEN + 0.6)
	var info: Dictionary = M.death_info()
	_line(counted and screen and str(info["title"]) == title and (R == null or R.state != "asking"),
		"%s: the fall as before, counted at once (%s), then the screen: '%s'" % [what, counted, info["title"]])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	R = M._revive
	film = M._arg("film") == "1"
	if film:
		DirAccess.make_dir_recursive_absolute(dir + "/film")
	h.stays_down = true
	# (no HOW TO PLAY over the pictures)
	M.loot.taught = true
	h.walked = 1000.0
	_line(not AdRevive.AD_REVIVE, "the switch AD_REVIVE is off (pictures first)")
	if R == null:
		await _switched_off()
	else:
		await _switched_on()
	print("ADREVIVE: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])


# --- the switch off ------------------------------------------------------------------------------------------------------------

func _switched_off() -> void:
	var sh = M.shop
	_line(M._arg("adrevive") != "1" and M._revive == null, "switch off: nothing of the ad revive made")
	_line(not sh.pass_on and sh.sold() == ["hero_warlock", "hero_tinkerer", "hero_brawler"] and not sh.sells("no_ads") and not sh.has_pass(),
		"switch off: no pass sold, the stores asked of the three heroes alone (%s)" % [sh.sold()])
	M._mini.show_panel("pause")
	await _run(0.2)
	var hits: Array = M._mini._hits.map(func(x): return x[1])
	_line(not hits.has("pass"), "switch off: the pause panel as before (%s)" % [hits])
	M._mini.show_panel("")
	await _run(0.2)
	await _among_pack()
	await _kill()
	_line(not h.alive, "he falls")
	await _fall_as_before("switch off", "YOU FELL")


# --- the switch on -------------------------------------------------------------------------------------------------------------

func _switched_on() -> void:
	var ads = R.ads()
	var sh = M.shop
	_line(ads != null and ads is FakeAd and sh.pass_on and sh.on and not sh.has_pass(),
		"switch on: the stand-in ad ready; the pass sold (%s), not yet his" % sh.price(Shop.PASS))
	_line(sh.sold().has("no_ads") and sh.price(Shop.PASS) == "$2.99", "the pass: product no_ads, $2.99")
	ads.secs = 1.5

	# --- floor 1, Normal: the question, the ad, up again ---------------------------------------------------------------------
	await _among_pack()
	_line(M.hero_mode == "normal" and R.can_offer(), "floor 1, Normal: the revive may be offered")
	await _kill()
	_line(not h.alive, "he falls")
	await _run(0.3)
	_line(R.state == "falling" and M._fell_for < 0.0 and not M.get_tree().paused, "seen falling a moment; nothing of the fall counted yet")
	var asked: bool = await _until(func() -> bool: return R.state == "asking", 1.5)
	await _run(0.1)
	_line(asked and M.get_tree().paused and M._fell_for < 0.0 and M._mini.open == "" and R.up(),
		"the question up after %.1f s, the game held, the fall not counted, no death screen" % AdRevive.SEEN)
	var labels := _labels()
	_line(labels == ["yes", "no"] and not R.has_pass() and R.no_label() == "RESPAWN IN TOWN" and _fits(),
		"WATCH AD and RESPAWN IN TOWN, his words (\"%s\"), the words within their buttons" % R.no_label())
	await M._snap("%s/prompt_ad.png" % dir)
	await _run(0.5)
	var before := _near()
	R.press("yes")
	await _run(0.5)
	_line(R.state == "watching" and ads.playing and ads.asked == 1 and not h.alive, "WATCH AD: the ad plays (the stand-in), he still down")
	await M._snap("%s/ad_playing.png" % dir)
	var up: bool = await _until(func() -> bool: return h.alive, 3.0)
	_line(up and R.revived == 1 and R.how == "ad" and ads.rewarded == 1, "the ad watched to its reward: he is up again")
	_line(h.life == h.max_life, "on the spot, at full life (%d of %d)" % [h.life, h.max_life])
	_line(not M.get_tree().paused and R.state == "" and M._fell_for < 0.0 and M._mini.open == "", "the game goes on: no death screen, nothing of the fall counted")
	_line(h._invuln >= AdRevive.SHIELD - 0.1 and R.shield_t > 0.0, "the shield: nothing harms him for %.1f s (%.2f s left)" % [AdRevive.SHIELD, h._invuln])
	await _run(0.12)
	await M._snap("%s/revive_burst.png" % dir)
	await _run(0.35)
	var thrown := 0
	for p in before:
		var m = p[0]
		if is_instance_valid(m) and not m.dead and not m.boss and m.world.distance_to(h.world) > float(p[1]) + 1.0:
			thrown += 1
	_line(not before.is_empty() and R.pushed.size() == before.size() and thrown == before.filter(func(p): return not p[0].boss).size(),
		"the burst: the %d monsters near him thrown back (%d farther by more than a tile)" % [before.size(), thrown])
	var life_was: float = h.life
	h.unhurt = false
	h.hurt_by(h.max_life * 20.0, "phys", [], {}, null)
	_line(h.alive and h.life == life_was, "a killing blow during the shield: nothing")
	await _run(0.3)
	_line(R._ward != null and is_instance_valid(R._ward), "the shield shown: the cyan wards at his feet")
	await M._snap("%s/revive_shield.png" % dir)
	await _until(func() -> bool: return R.shield_t <= 0.0, 2.5)
	await _run(0.1)
	_line(R.shield_t <= 0.0 and h._invuln <= 0.0 and (R._ward == null or not is_instance_valid(R._ward)), "after 2 s the shield is over, its wards gone")
	film = false
	h.unhurt = false
	var life2: float = h.life
	h.hurt_by(10.0, "phys", [], {}, null)
	_line(h.life < life2, "and blows harm him again (%d -> %d)" % [life2, h.life])

	# --- floor 1 again: once per floor ---------------------------------------------------------------------------------------
	await _kill()
	await _run(0.2)
	_line(not R.can_offer() and R.state == "", "fallen again on floor 1: not offered again (once per floor)")
	await _fall_as_before("floor 1, second fall", "YOU FELL")
	await _up_again()

	# --- floor 2: a new floor; NO, and the ad not watched -----------------------------------------------------------------
	await _to("floor2")
	await _among_pack()
	_line(R.can_offer(), "floor 2, a new floor: offered again")
	await _fall_and_ask()
	R.press("no")
	await _fall_as_before("NO", "YOU FELL")
	_line(R.revived == 1 and ads.asked == 1, "NO: no ad asked for, not up again")
	await _up_again()
	ads.answer = "no_fill"
	await _fall_and_ask()
	R.press("yes")
	await _fall_as_before("the ad not loaded", "YOU FELL")
	await _up_again()
	ads.answer = "closed"
	await _fall_and_ask()
	R.press("yes")
	await _until(func() -> bool: return R.state != "watching", 3.0)
	await _fall_as_before("the ad closed before its reward", "YOU FELL")
	_line(R.revived == 1 and ads.rewarded == 1, "no reward, no revive (%d asked, %d rewarded)" % [ads.asked, ads.rewarded])
	await _up_again()
	ads.answer = "reward"

	# --- the pass: bought in the pause panel, then up with no ad ----------------------------------------------------------
	M._touch.on = M._arg("touch") == "1"
	M._mini.show_panel("pause")
	await _run(0.3)
	var hit = M._mini._hits.filter(func(x): return x[1] == "pass")
	_line(hit.size() == 1, "the pause panel: NO-ADS PASS: %s" % sh.price(Shop.PASS))
	await M._snap("%s/pause_pass.png" % dir)
	if hit.size() == 1:
		M._mini._press("pass")
	await _run(0.1)
	var busy: String = sh.busy
	await _run(0.6)
	_line(busy == Shop.PASS and sh.has_pass() and sh.owned.has("no_ads"), "pressed: the pass bought (the stand-in shop), his")
	await M._snap("%s/pause_pass_bought.png" % dir)
	M._mini.show_panel("")
	await _run(0.3)
	var asked_was: int = ads.asked
	await _fall_and_ask()
	_line(R.has_pass() and _labels() == ["yes", "no"] and R.no_label() == "RESPAWN IN TOWN" and _fits(),
		"with the pass: \"Get back up?\", GET UP and RESPAWN IN TOWN")
	await M._snap("%s/prompt_pass.png" % dir)
	R.press("yes")
	await _run(0.2)
	_line(h.alive and R.how == "pass" and ads.asked == asked_was and h.life == h.max_life and h._invuln > 1.5, "GET UP: up again at once, full life, the shield, no ad asked for")
	await _run(2.3)
	await _kill()
	await _run(0.2)
	_line(not R.can_offer(), "with the pass too, once per floor")
	await _fall_as_before("floor 2, after the pass's revive", "YOU FELL")
	await _up_again()
	sh.owned.erase(Shop.PASS)

	# --- floor 3, Hardcore -------------------------------------------------------------------------------------------------
	await _to("floor3")
	M.hero_mode = "hardcore"
	await _among_pack()
	await _fall_and_ask()
	_line(R.no_label() == "END RUN" and _fits(), "Hardcore: WATCH AD and END RUN (\"%s\")" % R.no_label())
	await M._snap("%s/prompt_hardcore.png" % dir)
	R.press("no")
	await _fall_as_before("Hardcore, NO", "YOU DIED")
	await _up_again()
	await _fall_and_ask()
	R.press("yes")
	var up3: bool = await _until(func() -> bool: return h.alive, 3.0)
	_line(up3 and R.revived == 3 and h.life == h.max_life, "Hardcore: watched, up again at full life (his answer: \"Yes\")")
	await _run(2.3)
	M.hero_mode = "normal"

	# --- never on an endless level, nor in town --------------------------------------------------------------------------
	M.in_endless = true
	R.used_on = ""
	_line(not R.can_offer(), "never on an endless level")
	M.in_endless = false
	var was_place: String = M.place
	M.place = "town"
	_line(not R.can_offer(), "never in his town")
	M.place = was_place


## (each button's words within it, and both buttons within the question's box, at this screen's size)
func _fits() -> bool:
	var PF := preload("res://scripts/pixel_font.gd")
	var r: Array = R._hits
	if r.size() != 2:
		return false
	var words := ["RISE AGAIN" if R.has_pass() else "WATCH AD", R.no_label()]
	var W: float = floorf(R.size.x / 2.0)
	for i in 2:
		var b: Rect2 = r[i][0]
		if PF.width(words[i], "normal") + 8.0 > b.size.x or b.position.x < 0.0 or b.end.x > W:
			return false
	return not r[0][0].intersects(r[1][0])


func _labels() -> Array:
	return R._hits.map(func(x): return x[1])


## He falls, and the question comes up.
func _fall_and_ask() -> void:
	await _kill()
	var asked: bool = await _until(func() -> bool: return R.state == "asking", 2.0)
	await _run(0.1)
	if not asked:
		_line(false, "the question did not come up (state '%s')" % R.state)


## Into another floor, as by its stairs.
func _to(where: String) -> void:
	h.unhurt = true
	M.go_to(where, "start")
	await _until(func() -> bool: return M.place == where and not M._going, 30.0)
	await _run(0.5)
