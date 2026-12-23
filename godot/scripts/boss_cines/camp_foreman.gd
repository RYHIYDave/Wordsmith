## THE FOREMAN'S ENTRANCE (jungle/foreman_ground.gd is his clearing), for boss_cine.gd. Behind FOREMAN_INTRO, off: `--foremanintro=1` (with `--camp=1 --foreman=1`).
## At the clearing's edge a tree as thick as a house, and a saw going slowly to and fro through it. We see only our side of the trunk: the far grip, two gloves on it, and
## nobody in them. The wood groans; the tree goes over, away from the hero, across the stream; light falls in; and behind the stump, at the other end of the blade, he stands.
## He looks along the saw at the empty gloves; then at the hero: "I'm a man short." He takes the saw on his shoulder, and the fight begins from that very picture. He strikes nobody.
## No gate: it begins as the hero comes within MEET tiles of the tree (foreman_ground.gd asks). All that is seen is what his fight has: the same man, the same saw.
extends RefCounted

static var FOREMAN_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const LINE := "I'm a man short."
const MEET := 8.4
## (seconds: it groans; it goes; it lies; he looks up from the gloves; his line; his name; the saw up)
const GROANS := 2.5
const GOES := 3.1
const LIES := 4.25
const GLOVES := 5.0
const LOOKS := 6.0
const SAYS := 6.35
const TAKES := 8.55
const OVER := 9.45

const ENTRANCE := {
	"switch": "FOREMAN_INTRO",
	"meet": MEET,
	"walk": {"to": "mark", "until": 1.9},
	"cam": "cam",
	"long": OVER,
	"breath": 0.8,
	"no_ring": true,
	"zoom": 1.0, "ease": 7.0, "line_beside": 34.0, "line_at": "beside",
	"flips": 2,
	"beats": [
		{"t": GROANS, "do": "own", "fn": "groan"},
		{"t": GOES, "do": "own", "fn": "goes"},
		{"t": SAYS, "do": "own", "fn": "his_line", "secs": 2.0, "says": true},
		{"t": SAYS + 0.9, "do": "name", "secs": 2.4, "at": 0.8},
		{"t": TAKES, "do": "own", "fn": "takes"},
	],
}


static func ground(c):
	return c.main.louse


## The few steps he comes nearer: before it and a little to its left, so that he is in the picture and the saw's end is clear of him.
static func mark(c) -> Vector2:
	return Iso.to_world(ground(c).big["at"] + Vector2(-96, 118))


static func groan(c, _b) -> void:
	var F = ground(c).boss
	F.low("break_wood", -4.0, 0.45)
	F.low("colossus_tentacle_drag", -4.0, 0.5)


static func goes(c, _b) -> void:
	ground(c).big_goes()


static func his_line(c, b) -> void:
	c.m.say(LINE, float(b["secs"]))


static func takes(c, _b) -> void:
	var F = ground(c).boss
	F.low("scraper_claw", -2.0, 0.7)
	F.low("mirror_swing", -4.0, 0.7)


static func _e(a: float, b: float, t: float) -> float:
	var k := clampf((t - a) / (b - a), 0.0, 1.0)
	return k * k * (3.0 - 2.0 * k)


## Close on the gloves at first; drawn back as the wood groans, so that the whole of its fall is seen, the hero small under it; in again on the two ends of the saw.
static func cam(c, _V: Vector2) -> Dictionary:
	var G = ground(c)
	var t: float = c.t
	var at: Vector2 = G.big["at"]
	var near := at + Vector2(0, 22)
	var wide := at + Vector2(60, -20)
	var last := at + Vector2(-10, -66)
	var a := _e(1.5, 2.9, t)
	var b := _e(LIES - 0.1, LIES + 1.0, t)
	return {"at": near.lerp(wide, a).lerp(last, b), "zoom": lerpf(lerpf(2.0, 1.0, a), 1.5, b) if t < TAKES else lerpf(1.5, 1.0, _e(TAKES, OVER, t))}
