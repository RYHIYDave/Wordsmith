## THE MOTH PAINTED ANEW: HOW SHE MOVES (moth_anew_rig.gd is her body). Each move as long as today's (assets/act3/moth.json), its warning, its strike and
## the moment it lands where they were; what the body does in it is new: before each downbeat the trunk sinks, then all of it goes into the wing.
## A pose's numbers: x, y, z where her trunk is (dots; z over the floor); pitch how far she is reared (degrees over level), roll; wing the wings' height
## at the tip (degrees over level, about her own line), sweep how far forward, twist their hind edge up; curl her abdomen under her; head her face up;
## look how much she looks at him; tongue how far it is out; reach her legs let down; plant, plantf her feet (her forefeet) on the stones; eyes how far
## the eyes on her wings are open.
extends RefCounted

const REST := {"x": 0.0, "y": 0.0, "z": 238.0, "pitch": 32.0, "roll": 0.0, "wing": 56.0, "sweep": -2.0, "twist": 8.0, "curl": 24.0, "head": 0.0, "look": 1.0,
	"tongue": 0.12, "reach": 0.42, "plant": 0.0, "plantf": 0.0, "eyes": 0.0}
const DOWN := {"z": 122.0, "pitch": 17.0, "wing": 20.0, "sweep": 2.0, "twist": 4.0, "curl": -2.0, "reach": 1.0, "plant": 1.0, "plantf": 1.0}

## How far her wings' roots go before the tips in her blows, seconds (moth_anew_rig.gd LEAD in all else).
const LEADS := {"attack": 0.05, "dust": 0.05, "eyes": 0.05, "swarm": 0.05, "beat": 0.05, "land": 0.10, "die": 0.10}

const LOW := 26.0
## When each blow lands (assets/act3/moth.json, the same).
const HITS := {"attack": 1.0, "dust": 0.967, "eyes": 1.167, "swarm": 1.167, "beat": 1.067}

## [long, loop, keys: [t, numbers over the first key's]]
static var _moves := {}


static func _with(a: Dictionary, b: Dictionary) -> Dictionary:
	var o := a.duplicate()
	o.merge(b, true)
	return o


static func moves() -> Dictionary:
	if not _moves.is_empty():
		return _moves
	var P := _with(REST, DOWN)
	var R := REST
	# HER BEAT (2.4 s, over and over): the wings hang at the top; the trunk SINKS; the downbeat, and it heaves her up; the slow climb back
	_moves["idle"] = [2.4, true, [
		[0.0, _with(R, {})], [0.30, _with(R, {"wing": 61.0, "z": 229.0, "pitch": 30.0, "curl": 28.0, "twist": 10.0})],
		[0.52, _with(R, {"wing": 52.0, "z": 219.0, "pitch": 29.0, "curl": 31.0, "twist": 0.0})],
		[0.98, _with(R, {"wing": -36.0, "z": 247.0, "pitch": 36.0, "curl": 12.0, "sweep": 9.0, "twist": -18.0, "reach": 0.6})],
		[1.20, _with(R, {"wing": -41.0, "z": 256.0, "pitch": 36.0, "curl": 9.0, "sweep": 10.0, "twist": -6.0, "reach": 0.62})],
		[1.75, _with(R, {"wing": 8.0, "z": 252.0, "pitch": 34.0, "curl": 17.0, "sweep": 0.0, "twist": 24.0, "reach": 0.5})],
		[2.4, _with(R, {})]]]
	_moves["walk"] = _moves["idle"]
	# GHOST WING (2.1 s; it lands at 1.0): she hauls herself up and back till she stands on the air, wings laid together high behind her; then everything
	# falls forward into one downbeat
	var COCK := _with(R, {"x": -58.0, "z": 262.0, "pitch": 62.0, "wing": 88.0, "sweep": -26.0, "twist": 14.0, "curl": 62.0, "head": 8.0, "reach": 0.5})
	_moves["attack"] = [2.1, false, [
		[0.0, R], [0.20, _with(R, {"z": 212.0, "pitch": 26.0, "wing": 50.0, "curl": 34.0})], [0.52, COCK],
		[0.78, _with(COCK, {"x": -66.0, "z": 270.0, "pitch": 65.0, "wing": 91.0})], [0.90, _with(COCK, {"x": -68.0, "z": 271.0, "pitch": 66.0, "wing": 91.5})],
		[1.0, _with(R, {"x": 62.0, "z": 196.0, "pitch": 4.0, "wing": -55.0, "sweep": 34.0, "twist": -24.0, "curl": -18.0, "head": 10.0, "reach": 0.35})],
		[1.18, _with(R, {"x": 72.0, "z": 198.0, "pitch": 2.0, "wing": -58.0, "sweep": 36.0, "twist": -16.0, "curl": -26.0, "head": 12.0, "reach": 0.4})],
		[1.5, _with(R, {"x": 34.0, "z": 252.0, "pitch": 22.0, "wing": -22.0, "sweep": 14.0, "twist": 20.0, "curl": 4.0, "reach": 0.3})],
		[2.1, R]]]
	# THE HUSH (2.3 s; 0.967): over him with her wings spread level, all of her shaking; one wrench down
	var SH := _with(R, {"x": 22.0, "z": 250.0, "pitch": 14.0, "wing": 34.0, "sweep": 24.0, "twist": 2.0, "curl": 6.0, "reach": 0.4})
	var shake := []
	for i in 9:
		var s := 1.0 if i % 2 else -1.0
		shake.append([0.44 + 0.05 * i, _with(SH, {"wing": 34.0 + 5.0 * s, "roll": 4.0 * s, "twist": 2.0 - 9.0 * s, "z": 250.0 + 3.0 * s})])
	_moves["dust"] = [2.3, false, [[0.0, R], [0.22, _with(R, {"z": 216.0, "wing": 44.0, "pitch": 27.0})]] + shake + [
		[0.90, _with(SH, {"wing": 46.0, "z": 262.0, "pitch": 20.0})],
		[0.967, _with(SH, {"wing": -12.0, "z": 208.0, "pitch": 5.0, "sweep": 32.0, "twist": -26.0, "roll": -5.0, "curl": -14.0})],
		[1.10, _with(SH, {"wing": -20.0, "z": 214.0, "pitch": 6.0, "sweep": 32.0, "twist": 12.0, "roll": 4.0})],
		[1.26, _with(SH, {"wing": 2.0, "z": 230.0, "pitch": 14.0, "sweep": 24.0, "twist": -8.0, "roll": -2.0})], [2.3, R]]]
	# ECLIPSE (2.5 s; 1.167): she stands upright before the moon, wings wide and flat to him, and the eyes on them open; then they clap down on him
	var WIDE := _with(R, {"z": 262.0, "pitch": 76.0, "wing": 9.0, "sweep": 14.0, "twist": -4.0, "curl": 20.0, "head": -34.0, "reach": 0.75})
	_moves["eyes"] = [2.5, false, [
		[0.0, R], [0.24, _with(R, {"z": 214.0, "pitch": 24.0, "wing": 40.0})], [0.55, WIDE], [0.78, _with(WIDE, {"eyes": 0.55, "z": 268.0})],
		[1.06, _with(WIDE, {"eyes": 1.0, "z": 276.0, "x": -26.0, "pitch": 82.0, "wing": 3.0, "sweep": 8.0})],
		[1.167, _with(WIDE, {"eyes": 1.0, "x": 48.0, "z": 224.0, "pitch": 34.0, "wing": -28.0, "sweep": 48.0, "twist": -16.0, "curl": -8.0, "head": -4.0})],
		[1.45, _with(WIDE, {"eyes": 1.0, "x": 44.0, "z": 230.0, "pitch": 38.0, "wing": -34.0, "sweep": 44.0, "curl": -4.0, "head": -4.0})],
		[1.95, _with(R, {"eyes": 0.1, "z": 246.0, "pitch": 40.0, "wing": 20.0, "sweep": 8.0, "twist": 20.0})], [2.5, R]]]
	# PHANTOMS (2.5 s; 1.167): she draws her wings round herself till she is a shut cloak in the air; flung open, and three of her go out of it
	var CLOAK := _with(R, {"z": 236.0, "pitch": 62.0, "wing": -76.0, "sweep": 6.0, "twist": 10.0, "curl": 52.0, "head": -26.0, "reach": 0.0})
	_moves["swarm"] = [2.5, false, [
		[0.0, R], [0.25, _with(R, {"z": 228.0, "pitch": 38.0, "wing": -6.0, "sweep": 12.0, "curl": 42.0})], [0.58, CLOAK],
		[0.84, _with(CLOAK, {"z": 230.0, "curl": 58.0, "wing": -80.0})], [1.08, _with(CLOAK, {"z": 222.0, "curl": 62.0, "wing": -82.0})],
		[1.167, _with(R, {"x": -20.0, "z": 266.0, "pitch": 58.0, "wing": 42.0, "sweep": -26.0, "twist": -18.0, "curl": -26.0, "head": 14.0, "reach": 0.6})],
		[1.40, _with(R, {"x": -26.0, "z": 278.0, "pitch": 60.0, "wing": 56.0, "sweep": -32.0, "twist": -6.0, "curl": -32.0, "head": 14.0, "reach": 0.6})],
		[1.9, _with(R, {"z": 246.0, "pitch": 40.0, "wing": 62.0, "sweep": -10.0, "curl": 12.0})], [2.5, R]]]
	# SHE COMES DOWN (2.2 s; her feet touch at 1.25)
	_moves["land"] = [2.2, false, [
		[0.0, R], [0.45, _with(R, {"z": 262.0, "pitch": 46.0, "wing": 78.0, "reach": 0.7, "sweep": -8.0})],
		[0.88, _with(R, {"z": 186.0, "pitch": 40.0, "wing": -30.0, "sweep": 14.0, "twist": -20.0, "reach": 1.0, "curl": 10.0})],
		[1.02, _with(R, {"z": 170.0, "pitch": 34.0, "wing": -26.0, "reach": 1.0, "sweep": 12.0, "curl": 6.0})],
		[1.25, _with(P, {"z": 112.0, "pitch": 14.0, "wing": 44.0, "twist": 14.0})], [1.42, _with(P, {"z": 100.0, "pitch": 12.0, "wing": 30.0, "head": 8.0})],
		[1.8, _with(P, {"z": 126.0, "pitch": 18.0, "wing": 14.0})], [2.2, P]]]
	_moves["perch"] = [2.4, true, [
		[0.0, P], [0.5, _with(P, {"wing": 27.0, "z": 126.0})], [1.05, _with(P, {"wing": 40.0, "z": 129.0, "curl": 6.0, "twist": 10.0, "sweep": -2.0})],
		[1.5, _with(P, {"wing": 28.0, "z": 125.0, "twist": -4.0})], [2.0, _with(P, {"wing": 14.0, "z": 120.0, "twist": -2.0})], [2.4, P]]]
	# THE UNWRITING (2.3 s; 1.067): she rears off her forefeet, wings meeting high over her; every bit of her comes down with them on the stones
	var RAISED := _with(P, {"x": -34.0, "z": 176.0, "pitch": 58.0, "wing": 90.0, "sweep": -18.0, "twist": 14.0, "curl": 30.0, "plantf": 0.0, "head": 6.0, "tongue": 0.7})
	_moves["beat"] = [2.3, false, [
		[0.0, P], [0.22, _with(P, {"z": 100.0, "pitch": 10.0, "wing": 8.0})], [0.58, RAISED], [0.86, _with(RAISED, {"x": -40.0, "z": 184.0, "pitch": 62.0, "wing": 93.0})],
		[0.97, _with(RAISED, {"x": -36.0, "z": 182.0, "pitch": 61.0, "wing": 91.0})],
		[1.067, _with(P, {"x": 30.0, "z": 92.0, "pitch": 1.0, "wing": -13.0, "sweep": 26.0, "twist": -12.0, "curl": -18.0, "head": 14.0, "tongue": 1.0})],
		[1.25, _with(P, {"x": 26.0, "z": 98.0, "pitch": 3.0, "wing": -15.0, "sweep": 26.0, "twist": -4.0, "curl": -14.0, "head": 10.0, "tongue": 0.6})],
		[1.75, _with(P, {"z": 132.0, "pitch": 20.0, "wing": 4.0, "twist": 14.0})], [2.3, P]]]
	_moves["reel"] = [0.45, false, [[0.0, R], [0.09, _with(R, {"x": -26.0, "z": 246.0, "pitch": 48.0, "roll": 9.0, "wing": 74.0, "curl": -12.0, "head": 24.0, "reach": 0.5})], [0.45, R]]]
	_moves["perchReel"] = [0.45, false, [[0.0, P], [0.09, _with(P, {"x": -20.0, "z": 138.0, "pitch": 30.0, "roll": -7.0, "wing": 40.0, "head": 24.0})], [0.45, P]]]
	# HER DEATH (4.8 s): the scream; the wings go to bare ribs; the fur blows off; last, two black eyes (moth_anew.gd has what goes when)
	var CRY := _with(P, {"x": -20.0, "z": 180.0, "pitch": 60.0, "wing": 76.0, "sweep": -8.0, "curl": -40.0, "head": 34.0, "look": 0.1, "tongue": 1.0, "plantf": 0.0})
	_moves["die"] = [4.8, false, [
		[0.0, P], [0.14, _with(P, {"z": 134.0, "pitch": 26.0, "wing": 34.0, "roll": 6.0})], [0.55, CRY],
		[1.1, _with(CRY, {"z": 186.0, "pitch": 64.0, "wing": 82.0, "curl": -46.0})], [1.7, _with(CRY, {"z": 172.0, "pitch": 50.0, "wing": 52.0, "tongue": 0.8})],
		[2.5, _with(P, {"z": 104.0, "pitch": 12.0, "wing": 2.0, "curl": -8.0, "head": 0.0, "look": 0.6, "tongue": 0.15})],
		[3.1, _with(P, {"z": 92.0, "pitch": 7.0, "wing": -9.0, "curl": -4.0, "head": -4.0})], [4.8, _with(P, {"z": 90.0, "pitch": 6.0, "wing": -10.0, "curl": -4.0, "head": -6.0})]]]
	return _moves


static func long(move: String) -> float:
	return moves()[move][0]


static var _tracks := {}


## Its numbers at `t`: through its keys smoothly, held at a key where it turns back; straight and quickening through a strike.
static func at(move: String, t: float) -> Dictionary:
	var P := _at(move, t)
	# (in the air she hangs LOW lower than her keys say: her face is to be in the picture)
	P["z"] = float(P["z"]) - LOW * (1.0 - clampf(float(P["plant"]), 0.0, 1.0))
	return P


static func _at(move: String, t: float) -> Dictionary:
	var M: Array = moves()[move]
	var K: Array = M[2]
	if not _tracks.has(move):
		_tracks[move] = _slopes(K)
	var S: Array = _tracks[move]
	t = fposmod(t, M[0]) if M[1] else clampf(t, 0.0, M[0])
	var i := 0
	while i < K.size() - 2 and t > float(K[i + 1][0]):
		i += 1
	var h: float = float(K[i + 1][0]) - float(K[i][0])
	var u := clampf((t - float(K[i][0])) / h, 0.0, 1.0)
	var a := 2.0 * u * u * u - 3.0 * u * u + 1.0
	var b := (u * u * u - 2.0 * u * u + u) * h
	var c := 1.0 - a
	var d := (u * u * u - u * u) * h
	var p: Dictionary = K[i][1]
	var q: Dictionary = K[i + 1][1]
	var out := {}
	if absf(float(K[i + 1][0]) - float(HITS.get(move, -1.0))) < 0.002:
		# (a blow gathers speed all the way down, and is stopped by what it hits)
		var e := pow(u, 1.35)
		for k in p:
			out[k] = lerpf(p[k], q[k], e)
		return out
	for k in p:
		out[k] = a * float(p[k]) + b * float(S[i][k]) + c * float(q[k]) + d * float(S[i + 1][k])
	return out


static func _slopes(K: Array) -> Array:
	var out := []
	for i in K.size():
		var s := {}
		for k in K[i][1]:
			var m := 0.0
			if i > 0 and i < K.size() - 1:
				var h0: float = float(K[i][0]) - float(K[i - 1][0])
				var h1: float = float(K[i + 1][0]) - float(K[i][0])
				var d0: float = (float(K[i][1][k]) - float(K[i - 1][1][k])) / h0
				var d1: float = (float(K[i + 1][1][k]) - float(K[i][1][k])) / h1
				if d0 * d1 > 0.0:
					var w0 := 2.0 * h1 + h0
					var w1 := h1 + 2.0 * h0
					m = (w0 + w1) / (w0 / d0 + w1 / d1)
			s[k] = m
		out.append(s)
	return out


## From one of hers to another, `k` of the way (what she was in as a move begins and ends).
static func mixed(a: Dictionary, b: Dictionary, k: float) -> Dictionary:
	var o := {}
	# (what she was in may be a pose of her new fight, which has other parts: moth_fight_poses.gd; what it has not is as it will be)
	for q in b:
		o[q] = lerpf(float(a.get(q, b[q])), float(b[q]), k)
	return o
