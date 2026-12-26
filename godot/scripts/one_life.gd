## ONE LIFE: there is one kind of hero, and a fall is the end of the hero. The choice between Normal and Hardcore, its button and its
## words are gone; what a lost hero leaves is what a Hardcore hero leaves today (the Lexicon, the stash, the heroes bought).
##   THE REVIVE (ad_revive.gd) is on with it: once a floor, for an ad watched to its end or with the no-ads pass, he rises where he
## fell with LIFE_BACK of his life, the monsters near him thrown back, a short shield on him. An ad shut before its
## end brings the question back: only LET GO loses the hero. Not on an endless level, as before.
##   WHAT KILLED HIM is named on the question and on the last screen (hero.gd `struck_by`, set with each blow that reaches him).
##   NOTHING TAPPED BY ACCIDENT: for GUARD seconds after the question, or the last screen, comes up, its buttons are dim and dead; no
## key skips the fall; Escape and Android's back do nothing on it.
##   NO AD TO BE HAD: RISE AGAIN, for nothing (RISE_FREE_WITHOUT_AD). An ad shut before its end by the player is not that.
##   A GAME CLOSED IS NEVER A DEATH: closed in a fight, he is in his town as he last was saved (as today). Closed on the question, or
## by the phone while the ad plays, his run is kept with `fallen` in it, and the question is there again when he is carried on
## (main.gd _one_life_step); risen from it, he stands where the game brought him back.
##   A HERO SAVED BEFORE IT, Normal or Hardcore, goes on as he is, and is told once, by a panel, as he is first carried on (minimap.gd "onelife");
## `oneLife` in his run says he has been. Every hero made with it on is kept as "normal" with `oneLife`, so that with the switch off
## again he is a Normal hero, and nothing is lost by it.
##   ONE_LIFE: OFF; `--onelife=1` for a run. Its check: `--only=onelife --onelife=1 --ad=fake --shop=fake` (check_one_life.gd).
extends RefCounted

## THE SWITCH.
static var ONE_LIFE := false
## The share of his life he rises with.
const LIFE_BACK := 0.5
## No ad to be had (no signal, no consent, the ad service down): he rises all the same, for nothing. False: no question, the fall final.
const RISE_FREE_WITHOUT_AD := true
## (the seconds in which the question's and the last screen's buttons answer nothing)
const GUARD := 1.0
## (the next hero is to be chosen: the game begins again at the hero cards)
static var to_cards := false

const CARDS_LINE := "One life: a hero who falls is gone for good. The stash and the Lexicon stay."
const NO_AD := "The ad did not play to its end. Try again."
const ENDLESS_WARN := "No rising again"
const ENDLESS_OPENS := "Endless mode is open: the waypoint leads on, each level harder. No rising again down there."
const ENDLESS_OPENS_DELVE := "Endless mode is open: the waypoint leads on. For harder levels and better finds, delve deeper at the gate in the Shaft's Rim. No rising again down there."
## (the panel a hero saved before it is told by)
const TOLD_TITLE := "ONE LIFE"
const TOLD_BUTTON := "I will tread with care"


static func on() -> bool:
	return ONE_LIFE


static func run_on() -> bool:
	return preload("res://scripts/one_floor.gd").on()


## What the panel says, a line a paragraph, the second in red.
static func told(mode: String) -> Array:
	if preload("res://scripts/one_run.gd").on():
		return _named(["The shaft has learned to keep what falls.",
			"You always had one life. Now every hero has: a fall is for good." if mode == "hardcore"
				else "Until now you woke after a fall. From today a fall is for good: a hero who dies is gone.",
			"Once down on a floor, the only way home is past its boss.",
			"Once on each floor you may rise again where you fell. What lies in the stash stays for the hero who comes after."])
	var out := ["The shaft has learned to keep what falls.",
		"You always had one life. Now every hero has: a fall is for good." if mode == "hardcore"
			else "Until now you woke in town after a fall. From today a fall is for good: a hero who dies is gone."]
	if run_on():
		out.append("One floor is one run now: down from town, its boss, and home by the waypoint.")
	out.append("Once %s you may rise again where you fell. What lies in the stash stays for the hero who comes after." % ("a run" if run_on() else "on each floor"))
	return out


## (THE PORTAL RUN: a floor is a level)
static func _named(lines: Array) -> Array:
	return lines.map(func(l): return str(l).replace("floor", "level")) if load("res://scripts/portal_run.gd").on() else lines


static func once() -> String:
	if preload("res://scripts/one_run.gd").on():
		return _named(["Once on each floor."])[0]
	return "Once a run." if run_on() else "Once per floor."


## A monster as the screen names it: a boss "the Headsman", any other "a Bone Archer".
static func name_of(m) -> String:
	if m == null or not is_instance_valid(m):
		return ""
	var t := str(m.get("title")) if m.get("title") != null else ""
	if t == "" and m.get("def") is Dictionary:
		t = str(m.def.get("name", ""))
	if t == "":
		return ""
	if t.begins_with("The "):
		return "the " + t.substr(4)
	if m.get("boss") == true:
		return "the " + t
	return ("an " if t.substr(0, 1).to_upper() in ["A", "E", "I", "O", "U"] else "a ") + t


## Who a blow is from, by name: the monster that struck, or whose shot or mark it was; the trap that did (hero.gd `trap_by`, set by
## the trap); "" where the game does not know.
static func striker(hero, src) -> String:
	for m in [src, hero.blow_by, hero.peril_by.get("of")]:
		var n := name_of(m)
		if n != "":
			return n
	return str(hero.trap_by)


## The line that names it: "Killed by the Headsman", "Killed by the poison of a Cave Bat"; "" where nothing struck him.
static func killed_line(hero) -> String:
	var by := str(hero.struck_by)
	if by == "":
		return ""
	return "Killed by %s" % (("the %s of %s" % [hero.fell_of, by]) if hero.fell_of != "" else by)
