## THE MOTH'S NEW FIGHT (moth_fight.gd): how her body goes through each move. The numbers of a pose are moth_anew_moves.gd's; besides them here:
##   wf, wh [height, sweep, twist, bend] her fore and hind wings by their own word, `wk` how much of it; tilt: all of her turned over; leg_k how far her
##   legs unfold. A key: [t, what differs from the first, how it is come to: 0 softly, 1 gathering speed and stopped (a blow), 2 quick at first].
extends RefCounted

const BASE := {"x": 0.0, "y": 0.0, "z": 200.0, "pitch": 30.0, "roll": 0.0, "wing": 48.0, "sweep": -2.0, "twist": 8.0, "curl": 22.0, "head": 0.0, "look": 1.0,
	"tongue": 0.12, "reach": 0.5, "plant": 0.0, "plantf": 0.0, "eyes": 0.0, "flap": 1.0, "wk": 0.0, "wf": Vector4(20, 9, 10, 0), "wh": Vector4(16, -26, 10, 0),
	"tilt": Vector3.ZERO, "leg_k": 1.0}
const DOWN := {"z": 118.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}

const MOVES := {
	"hover": [[0.0, {}]],
	"fly": [[0.0, {"pitch": 16.0, "reach": 0.35, "curl": 6.0, "wing": 30.0, "flap": 1.5}]],
	# THE FORELEG: up and back with it, all of her after it
	"stab": [[0.0, {}], [0.30, {"z": 224.0, "x": -26.0, "pitch": 44.0, "wing": 70.0, "sweep": -16.0, "flap": 0.0, "head": -8.0}], [0.40, {"z": 228.0, "x": -30.0, "pitch": 46.0, "wing": 74.0, "sweep": -18.0, "flap": 0.0, "head": -8.0}],
		[0.55, {"z": 168.0, "x": 34.0, "pitch": 8.0, "wing": -8.0, "sweep": 10.0, "flap": 0.0, "curl": 2.0, "head": 4.0}, 1], [0.68, {"z": 164.0, "x": 36.0, "pitch": 8.0, "wing": -14.0, "sweep": 10.0, "flap": 0.0, "curl": 0.0}],
		[1.0, {}, 0]],
	# THE PASS: low, one wing hanging
	"pass": [[0.0, {"z": 110.0, "pitch": 0.0, "wing": 5.0, "sweep": -8.0, "twist": 12.0, "curl": 2.0, "reach": 1.0, "flap": 0.0, "roll": 9.0, "head": -4.0}]],
	# SIX LEGS: over him, all of them drawn up
	"over": [[0.0, {}], [0.5, {"z": 330.0, "pitch": 34.0, "wing": 70.0, "reach": 0.2, "curl": 40.0, "flap": 0.4}], [0.75, {"z": 326.0, "pitch": 24.0, "wing": 78.0, "reach": 0.1, "flap": 0.0}],
		[0.98, {"z": 206.0, "pitch": 26.0, "wing": 30.0, "reach": 0.5, "flap": 0.0}, 1], [1.1, {"z": 210.0, "pitch": 28.0, "wing": 40.0, "flap": 0.5}]],
	"stuck": [[0.0, {"z": 176.0, "x": 20.0, "pitch": 14.0, "wing": 10.0, "flap": 0.0}], [0.3, {"z": 206.0, "x": -40.0, "pitch": 52.0, "wing": 74.0, "sweep": -18.0, "flap": 0.0}, 2]],
	# THE CLAP: upright on the parapet, open; two walls that close
	"cling": [[0.0, {"z": 112.0, "pitch": 72.0, "head": -30.0, "flap": 0.0, "wk": 1.0, "wf": Vector4(30, 16, 8, 0), "wh": Vector4(24, -22, 8, 0)}],
		[0.34, {"z": 116.0, "pitch": 76.0, "head": -30.0, "flap": 0.0, "wk": 1.0, "wf": Vector4(-6, 20, 4, 0), "wh": Vector4(-6, -24, 4, 0)}],
		[0.80, {"z": 122.0, "x": -8.0, "pitch": 80.0, "head": -34.0, "flap": 0.0, "wk": 1.0, "wf": Vector4(16, 22, 2, 8), "wh": Vector4(12, -22, 2, 8)}],
		[0.95, {"z": 124.0, "x": -12.0, "pitch": 82.0, "head": -34.0, "flap": 0.0, "wk": 1.0, "wf": Vector4(20, 22, 2, 10), "wh": Vector4(15, -22, 2, 10)}],
		[1.16, {"z": 104.0, "x": 26.0, "pitch": 60.0, "head": -30.0, "flap": 0.0, "wk": 1.0, "wf": Vector4(-100, 0, 0, -9), "wh": Vector4(-98, -34, 0, -8)}, 1],
		[1.34, {"z": 100.0, "x": 28.0, "pitch": 57.0, "head": -30.0, "flap": 0.0, "wk": 1.0, "wf": Vector4(-101, 0, 0, -6), "wh": Vector4(-99, -34, 0, -6)}],
		[1.95, {"z": 106.0, "x": 20.0, "pitch": 62.0, "head": -26.0, "flap": 0.0, "wk": 1.0, "wf": Vector4(-74, 0, 0, -6), "wh": Vector4(-72, -34, 0, -6)}],
		[2.4, {"z": 118.0, "pitch": 66.0, "head": -26.0, "flap": 0.0, "wk": 1.0, "wf": Vector4(20, 12, 8, 0), "wh": Vector4(14, -24, 8, 0)}]],
	# THE FLAME: at the glass
	"claw": [[0.0, {"z": 176.0, "pitch": 50.0, "wing": 62.0, "head": -18.0, "reach": 0.7, "flap": 0.5}], [0.4, {"z": 168.0, "pitch": 58.0, "wing": 56.0, "head": -20.0, "reach": 0.8, "flap": 0.7}]],
	# she burns, and goes over and over
	"catch": [[0.0, {"z": 172.0, "pitch": 56.0, "wing": 40.0, "flap": 0.4}], [0.16, {"z": 200.0, "x": -40.0, "pitch": 74.0, "roll": -16.0, "wing": 60.0, "head": 30.0, "look": 0.2, "flap": 0.0}, 2], [0.34, {"z": 214.0, "x": -46.0, "pitch": 60.0, "roll": 24.0, "wing": 30.0, "head": 26.0, "look": 0.1, "flap": 2.0}],
		[0.55, {"z": 170.0, "pitch": 20.0, "roll": -10.0, "wing": 34.0, "look": 0.1, "flap": 1.0, "tilt": Vector3(-40, 0, 0)}]],
	"tumble": [[0.0, {"z": 150.0, "pitch": 6.0, "wing": 24.0, "sweep": -20.0, "look": 0.0, "reach": 0.9, "curl": 40.0, "flap": 0.6, "tilt": Vector3(-40, 0, 0)}], [0.7, {"z": 104.0, "pitch": 6.0, "wing": 30.0, "sweep": -26.0, "look": 0.0, "reach": 0.8, "curl": 44.0, "flap": 0.6, "tilt": Vector3(-360, 6, 0)}, 2],
		[1.45, {"z": 92.0, "pitch": 4.0, "wing": 14.0, "sweep": -14.0, "look": 0.0, "reach": 0.9, "curl": 34.0, "flap": 0.3, "tilt": Vector3(-540, 0, 0)}, 2]],
	# on her back, all six in the air; then over with a heave
	"dazed": [[0.0, {"z": 90.0, "pitch": 4.0, "wing": 2.0, "sweep": -10.0, "look": 0.0, "reach": 0.75, "curl": 30.0, "flap": 0.0, "tilt": Vector3(180, 0, 0)}], [1.5, {"z": 90.0, "pitch": 4.0, "wing": 4.0, "sweep": -10.0, "look": 0.0, "reach": 0.6, "curl": 38.0, "flap": 0.0, "tilt": Vector3(180, 0, 0)}],
		[1.85, {"z": 150.0, "pitch": 14.0, "wing": 40.0, "look": 0.3, "reach": 0.8, "flap": 0.6, "tilt": Vector3(60, 0, 0)}, 2], [2.2, {"z": 190.0, "wing": 50.0}]],
	# she comes down for good
	"drop": [[0.0, {"z": 200.0, "flap": 0.6}], [0.35, {"z": 230.0, "pitch": 44.0, "wing": 78.0, "flap": 0.0}], [0.70, {"z": 96.0, "pitch": 6.0, "wing": 40.0, "twist": 14.0, "reach": 1.0, "flap": 0.0}, 1], [0.85, {"z": 86.0, "pitch": 6.0, "wing": 26.0, "sweep": -10.0, "reach": 1.0, "flap": 0.0, "head": 10.0}],
		[1.5, {"z": 118.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}]],
	# --- ACT 2: on six legs, her wings a cloak
	"prowl": [[0.0, {"z": 118.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}]],
	"gstab": [[0.0, {"z": 118.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}], [0.28, {"z": 158.0, "pitch": 40.0, "wing": 20.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": -30.0, "head": -8.0}], [0.40, {"z": 162.0, "pitch": 42.0, "wing": 22.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": -34.0, "head": -8.0}], [0.55, {"z": 92.0, "pitch": 2.0, "wing": 4.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": 34.0}, 1], [0.66, {"z": 92.0, "pitch": 2.0, "wing": 4.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": 36.0}], [0.92, {"z": 118.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}]],
	"coil": [[0.0, {"z": 118.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}], [0.45, {"z": 108.0, "pitch": 26.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": -26.0, "head": -6.0}], [0.68, {"z": 106.0, "pitch": 28.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": -32.0, "head": -6.0}], [0.80, {"z": 88.0, "pitch": -6.0, "wing": 12.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": 30.0}, 1], [1.05, {"z": 90.0, "pitch": -4.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": 28.0}], [1.45, {"z": 118.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}]],
	"reel": [[0.0, {"z": 92.0, "pitch": -2.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": 24.0}], [0.3, {"z": 136.0, "pitch": 26.0, "wing": 16.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": -20.0}], [1.1, {"z": 150.0, "pitch": 34.0, "wing": 20.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": -26.0}]],
	"shake": [[0.0, {"z": 118.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}], [0.12, {"z": 118.0, "pitch": 14.0, "wing": 26.0, "sweep": 0.0, "twist": 8.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "head": 12.0}], [0.8, {"z": 118.0, "pitch": 14.0, "wing": 30.0, "sweep": 0.0, "twist": 8.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "head": 14.0}], [0.95, {"z": 118.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}]],
	"lurk": [[0.0, {"z": 104.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}]],
	"burstout": [[0.0, {"z": 104.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}], [0.22, {"z": 150.0, "pitch": 36.0, "wing": 30.0, "sweep": -20.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": -20.0}], [0.40, {"z": 100.0, "pitch": 4.0, "wing": 34.0, "sweep": 0.0, "twist": 8.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": 44.0}, 1], [0.55, {"z": 100.0, "pitch": 4.0, "wing": 26.0, "sweep": -10.0, "twist": 10.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "x": 44.0}], [0.8, {"z": 118.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}]],
	"drink": [[0.0, {"z": 118.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}], [0.4, {"z": 126.0, "pitch": 22.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": 6.0, "reach": 1.0, "flap": 0.0}], [2.0, {"z": 132.0, "pitch": 26.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": 16.0, "reach": 1.0, "flap": 0.0}], [2.3, {"z": 150.0, "pitch": 44.0, "wing": 50.0, "sweep": -10.0, "twist": 8.0, "curl": 30.0, "reach": 1.0, "flap": 0.0, "head": 20.0}]],
	"dazzled": [[0.0, {"z": 150.0, "pitch": 44.0, "wing": 50.0, "sweep": -10.0, "twist": 26.0, "curl": 30.0, "reach": 1.0, "flap": 0.0}], [0.2, {"z": 98.0, "pitch": -4.0, "wing": -4.0, "sweep": -20.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "head": 24.0, "look": 0.1}, 2], [1.1, {"z": 94.0, "pitch": -2.0, "wing": 0.0, "sweep": -26.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0, "head": 20.0, "look": 0.1}], [1.5, {"z": 118.0, "pitch": 14.0, "wing": 8.0, "sweep": -44.0, "twist": 26.0, "curl": -2.0, "reach": 1.0, "flap": 0.0}]],
	# --- the silk, and what comes out of it
	"spin": [[0.0, {"flap": 1.0}], [0.5, {"z": 230.0, "pitch": 44.0, "curl": 40.0, "flap": 1.2}]],
	"burst": [[0.0, {"z": 190.0, "pitch": 60.0, "flap": 0.0, "wk": 1.0, "wf": Vector4(-82, 0, 0, -6), "wh": Vector4(-80, -34, 0, -6), "head": -20.0}], [0.18, {"z": 210.0, "pitch": 74.0, "flap": 0.0, "wk": 1.0, "wf": Vector4(22, 30, 4, 10), "wh": Vector4(16, -14, 4, 8), "head": -20.0}, 2],
		[1.2, {"z": 214.0, "pitch": 70.0, "flap": 0.0, "wk": 1.0, "wf": Vector4(10, 34, 4, 0), "wh": Vector4(6, -14, 4, 0), "head": -20.0}], [1.6, {}]],
	# --- ACT 3
	"swarm": [[0.0, {"z": 176.0, "pitch": 10.0, "wing": 30.0, "reach": 0.5, "curl": 4.0, "flap": 1.0, "eyes": 0.4}]],
	"eyes": [[0.0, {"flap": 0.6}], [0.7, {"z": 150.0, "pitch": 80.0, "head": -34.0, "reach": 0.6, "flap": 0.0, "wk": 1.0, "wf": Vector4(-30, 20, 4, 0), "wh": Vector4(-26, -20, 4, 0)}],
		[1.15, {"z": 146.0, "pitch": 82.0, "head": -34.0, "reach": 0.6, "flap": 0.0, "wk": 1.0, "wf": Vector4(-34, 20, 4, 0), "wh": Vector4(-30, -20, 4, 0), "eyes": 0.08}],
		[1.35, {"z": 158.0, "pitch": 86.0, "head": -36.0, "reach": 0.8, "flap": 0.0, "wk": 1.0, "wf": Vector4(4, 24, 0, 4), "wh": Vector4(2, -20, 0, 4), "eyes": 1.0}, 2],
		[4.1, {"z": 160.0, "pitch": 86.0, "head": -36.0, "reach": 0.8, "flap": 0.0, "wk": 1.0, "wf": Vector4(0, 24, 0, 2), "wh": Vector4(0, -20, 0, 2), "eyes": 1.0}], [4.5, {"eyes": 0.3}]],
	"dive": [[0.0, {"z": 170.0, "pitch": 70.0, "wing": 80.0, "eyes": 1.0, "flap": 0.0}], [0.25, {"z": 210.0, "pitch": 40.0, "wing": 80.0, "eyes": 1.0, "flap": 0.0}], [0.6, {"z": 126.0, "pitch": -10.0, "wing": 60.0, "sweep": -30.0, "eyes": 1.0, "flap": 0.0, "reach": 1.0}, 1], [1.1, {"z": 180.0, "eyes": 0.4}]],
	# --- HER END: into the flame
	"last": [[0.0, {"flap": 1.4, "eyes": 0.5}], [0.9, {"z": 160.0, "pitch": 40.0, "wing": 60.0, "flap": 0.6, "eyes": 0.6}], [1.15, {"z": 134.0, "pitch": 44.0, "wing": 66.0, "reach": 1.0, "flap": 0.0, "eyes": 0.8}], [1.9, {"z": 130.0, "pitch": 42.0, "wing": 30.0, "sweep": 4.0, "reach": 1.0, "flap": 0.0, "eyes": 0.4}],
		[3.4, {"z": 116.0, "pitch": 20.0, "wing": 14.0, "reach": 1.0, "flap": 0.0}], [4.6, {"z": 92.0, "pitch": 7.0, "wing": -9.0, "reach": 1.0, "flap": 0.0, "head": -4.0}]],
}
static var _full := {}


static func long(move: String) -> float:
	return float((MOVES[move] as Array).back()[0])


static func at(move: String, t: float) -> Dictionary:
	if not _full.has(move):
		var a := []
		for k in MOVES[move]:
			var d := BASE.duplicate()
			d.merge(k[1], true)
			a.append([float(k[0]), d, int(k[2]) if k.size() > 2 else 0])
		_full[move] = a
	var K: Array = _full[move]
	if K.size() == 1 or t <= K[0][0]:
		return K[0][1]
	if t >= K.back()[0]:
		return K.back()[1]
	var i := 0
	while t > K[i + 1][0]:
		i += 1
	var u: float = (t - K[i][0]) / (K[i + 1][0] - K[i][0])
	match K[i + 1][2]:
		0: u = u * u * (3.0 - 2.0 * u)
		1: u = pow(u, 1.7)
		2: u = 1.0 - pow(1.0 - u, 2.2)
	return mixed(K[i][1], K[i + 1][1], u)


static func mixed(a: Dictionary, b: Dictionary, k: float) -> Dictionary:
	var o := {}
	for q in b:
		o[q] = lerp(a.get(q, b[q]), b[q], k)
	return o


## Her wings' height, sweep and twist alone (the wave that runs out along them asks for them eighteen times a picture).
static func wings_of(P: Dictionary, phase: float) -> Dictionary:
	# (her beat: down in a third of it, and slowly up)
	var f := fposmod(phase, 1.0)
	var d := f / 0.36 if f < 0.36 else 1.0 - (f - 0.36) / 0.64
	d = d * d * (3.0 - 2.0 * d)
	var a: float = P["flap"]
	return {"wing": float(P["wing"]) + a * (14.0 - 64.0 * d), "sweep": float(P["sweep"]) + a * 9.0 * d, "twist": float(P["twist"]) + a * (-20.0 if f < 0.36 else 14.0) * sin(PI * (f / 0.36 if f < 0.36 else (f - 0.36) / 0.64))}
