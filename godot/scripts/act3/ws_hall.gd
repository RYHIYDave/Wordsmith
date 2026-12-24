## HIS WORDS ON HIS HALL: four switches, a word each, which the hall may answer (the bottom of the Shaft painted anew: branch art/last-hall). Asked every picture while a word is at work:
##   word      "fire" lights the wall red from below, "frost" climbs it as rime, "lightning" comes down the whole shaft, "poison" runs down its stones
##   strength  0 (nothing) to 1
##   where     the place of the floor it is at (tiles); the wall behind it is the hall's to find
## THE HALL ANSWERS by laying its own function in: `ws_hall.gd ANSWER["fire"] = func(strength: float, where: Vector2, seconds: float) -> void`. Until it does, the plain answer below is seen.
extends RefCounted

const K := preload("res://scripts/act3/ws_anew_kit.gd")
const WS := preload("res://scripts/act3/wsboss.gd")
static var ANSWER := {}


static func ask(P, S, word: String, strength: float, where: Vector2) -> void:
	var k := clampf(strength, 0.0, 1.0)
	# (the last hall painted anew hears his words itself: last_hall.gd _listen)
	if k <= 0.02 or load("res://scripts/places_anew.gd").ON.has(21):
		return
	if ANSWER.has(word):
		ANSWER[word].call(k, where, P._clock)
		return
	var Pl := WS.place()
	var mid := K.at(Vector2(Pl["cx"], Pl["cy"]))
	var rx := float(Pl["wall"]) * 45.25
	var x := clampf(K.at(where).x - mid.x, -rx * 0.86, rx * 0.86)
	var foot := mid + Vector2(x, -rx * 0.5 * sqrt(1.0 - (x / rx) * (x / rx)))
	var t: float = P._clock
	match word:
		"fire":
			S.patch("light", foot + Vector2(0, -130), Vector2(330, 175) * (0.7 + 0.3 * k), Color(1.0, 0.27, 0.12, 0.8 * k * (0.92 + 0.08 * sin(t * 11.0))), 0, foot.y + 1.0)
		"power":
			S.patch("light", foot + Vector2(0, -120), Vector2(260, 150), Color(0.9, 0.2, 0.2, 0.5 * k), 0, foot.y + 1.0)
		"frost":
			for i in 5:
				var u := (i - 2.0) * 0.5
				var h := (150.0 + 90.0 * K.hh(i, 3.0)) * k
				S.patch("soak", foot + Vector2(u * 190.0, 14.0 * u * u - h * 0.45), Vector2(74, h), Color("#9cc8f0", 0.62 * k), 0, foot.y + 1.0)
			S.patch("light", foot + Vector2(0, -40), Vector2(330, 200), Color(0.4, 0.66, 1.0, 0.45 * k), 0, foot.y + 2.0)
		"lightning":
			S.patch("light", foot + Vector2(0, -200), Vector2(560, 290), Color(0.66, 0.56, 1.0, k * (0.75 + 0.25 * K.hh(floorf(t * 15.0), 2.0))), 0, foot.y + 1.0)
		"poison":
			for i in 7:
				var u := (i - 3.0) * 0.33 + 0.2 * (K.hh(i, 9.0) - 0.5)
				var h := (90.0 + 130.0 * K.hh(i, 5.0)) * k
				S.patch("soak", foot + Vector2(u * 210.0, 12.0 * u * u - 150.0 + h * 0.5), Vector2(17.0 + 12.0 * K.hh(i, 6.0), h), Color("#4c7c1c", 0.85 * k), 0, foot.y + 1.0)
			S.patch("light", foot + Vector2(0, -50), Vector2(280, 180), Color(0.4, 0.75, 0.15, 0.4 * k), 0, foot.y + 2.0)


## How strongly a word he calls in the saddle is at work, `t` seconds into its move: [the word, strength]; [] none.
static func of_act(id: String, t: float) -> Array:
	match id:
		"flame": return ["fire", smoothstep(0.3, 1.0, t) * (1.0 - smoothstep(3.6, 4.6, t))]
		"power": return ["power", smoothstep(0.3, 0.8, t) * (1.0 - smoothstep(2.8, 3.4, t))]
		"frost": return ["frost", smoothstep(0.5, 1.5, t) * (1.0 - smoothstep(2.6, 3.4, t))]
		"lightning": return ["lightning", smoothstep(0.3, 0.6, t) * (1.0 - smoothstep(1.0, 1.7, t))]
		"poison": return ["poison", smoothstep(0.5, 1.4, t) * (1.0 - smoothstep(3.6, 4.6, t))]
	return []
