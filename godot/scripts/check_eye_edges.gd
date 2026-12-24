## (checks) NOTHING THROUGH AN EDGE: every arm and tongue of the Drowned Eye's fight, in every frame of every move, against his stone: `--only=eyeedges
## --eyefight=1`. His limbs' own points are bent as eye_feast_limb.gdshader bends them; a dot of him counts that lies IN the stone: under its top, inside its
## four edges, where it has not been bitten away. (His painted pictures are asked the same by tools/bake_eye_feast.ts --edges.) Its last line is the number: 0.
extends RefCounted

const Feast := preload("res://scripts/act1/eye_feast.gd")
const Show := preload("res://scripts/act1/eye_feast_draw.gd")
const N := 33
## (a dot may press so far into the stone it lies on, lengths: less than one dot of the picture)
const LIES := 1.5


## How many of `L`'s dots lie in the stone, of how many; `f` the fight, for what is gone of it.
static func in_stone(L, f) -> int:
	var bad := 0
	for i in N - 1:
		var a: Vector4 = L.J[i]
		var b: Vector4 = L.J[i + 1]
		for q in 3:
			var k := q / 3.0
			var c := a.lerp(b, k)
			var w := (Vector3(b.x, b.y, b.z) - Vector3(a.x, a.y, a.z)).normalized()
			var d: Vector3 = (L.under[i] as Vector3).lerp(L.under[i + 1], k)
			d = (d - w * d.dot(w)).normalized()
			var x := w.cross(d)
			for e in 12:
				var g := e * TAU / 12.0
				var p := Vector3(c.x, c.y, c.z) + (d * cos(g) + x * sin(g)) * c.w
				# (it lies on its flat: eye_feast_limb.gdshader `rests`)
				if absf(p.x) < 319.0 and absf(p.z) < 206.0 and p.y < 0.0:
					p.y = rests(p.y, c.y)
				if p.y < -LIES and p.y > -58.0 and absf(p.x) < 318.0 and absf(p.z) < 205.0 and f.holds_stone(Vector2(p.x / Show.UNIT + 8.5, p.z / Show.UNIT + 5.5), 0.0):
					bad += 1
	return bad


## Where a dot of a limb that lies on the stone is, whose middle is `mid` high: pressed flat by the stone, never into it. (A limb whose middle is under the
## stone's top does not lie on it: it goes through it, and is told.)
static func rests(y: float, mid: float) -> float:
	return maxf(y, 0.0) if mid > 0.0 else y


func run(main, hero, dir: String) -> void:
	var C = load("res://scripts/check_eye_feast.gd").new()
	C.M = main
	C.h = hero
	C.dir = dir
	await C._set_up()
	hero.max_life = 1e6
	hero.life = 1e6
	hero.unhurt = true
	await C._to_stone()
	var f = C.fight()
	while f == null or f.mode == "idle":
		await main.get_tree().process_frame
		f = C.fight()
	var all := 0
	for round_ in [[], [3], [1, 4]]:
		f.bites.clear()
		for i in round_:
			f.bites.append(i)
		C.b.h2._tiles(C.S, f)
		for q in [["arm", 4, 7], ["arm", 13, 4], ["arm", 8.5, 9], ["arm", 2, 3], ["eye", 6, 5], ["eye", 12, 8], ["rake", 5, 6], ["rake", 13, 7]]:
			f.ph = 2
			f.last_great = {}
			f.mv = {}
			var stand: Vector2 = f.whole(Vector2(q[1], q[2]), 0.6)
			var ev: Array = []
			f.start(q[0], stand, ev)
			if q[0] == "arm" and round_.size() == 1:
				f.mv["end"] = 3.1
				f.mv["sweeps"] = true
			C.b.h2._handle(C.b, C.S, ev)
			var worst := 0
			var at_ := 0.0
			var frames := 0
			while not f.mv.is_empty() and frames < 330 and f.mode == "fight":
				hero.world = Feast.F.stone_to_world(C.S, stand.x, stand.y)
				await main.get_tree().process_frame
				frames += 1
				var n := 0
				for k in Show.G.get("limbs", {}):
					var L = Show.G["limbs"][k]
					if L.used == Show.G["frame"]:
						n += in_stone(L, f)
				all += n
				if n > worst:
					worst = n
					at_ = float(f.mv.get("t", 0.0))
			print("EYEEDGES bitten %s, %s to %s: %d frames, most of him in the stone %d at %.2f s" % [round_, q[0], stand.snapped(Vector2(0.1, 0.1)), frames, worst, at_])
	print("EYEEDGES %d dots of his arms and his tongue in the stone, 24 moves" % all)
