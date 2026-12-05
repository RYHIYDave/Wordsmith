## A QUIVER WITH A BOW (5 Dec 2026, his question: “Can you equip a quiver with a bow?”): a bow takes both hands, but a quiver
## still fits beside it (items.ts: "two-handed, but a quiver still fits"; canPair). `--only=quiver`.
extends RefCounted

var M
var L
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("QUIVER %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _find(kind: String, hands := -1) -> Dictionary:
	for d in range(10, 21):
		var f = JSON.parse_string(FileAccess.get_file_as_string(L.DIR + "/depth/%d.json" % d))
		if f == null:
			continue
		for q in f:
			if not (f[q] is Array):
				continue
			for it in f[q]:
				if it is Dictionary and str(it.get("kind", "")) == kind and (hands < 0 or int(it.get("hands", 1)) == hands):
					return (it as Dictionary).duplicate(true)
	return {}


func run(main, _hero, _out: String) -> void:
	M = main
	await M.go_to("town", "gate")
	await M._wait(0.5)
	L = M.loot
	var bow := _find("Bow")
	var quiver := _find("Quiver")
	var shield := _find("Shield")
	var big := _find("Greatsword", 2)
	_line(not bow.is_empty() and not quiver.is_empty() and not shield.is_empty() and not big.is_empty(), "a bow, a quiver, a shield and a greatsword found in the drops")
	var was_bag: Array = L.bag.duplicate()
	var was_main = L.gear["mainhand"]
	var was_off = L.gear["offhand"]
	# 2: a bow worn, then a quiver: the quiver goes on
	L.gear["mainhand"] = null
	L.gear["offhand"] = null
	L.bag = [bow.duplicate(true)]
	L.equip_from_bag(0)
	L.bag = [quiver.duplicate(true)]
	L.equip_from_bag(0)
	_line(L.gear["mainhand"] != null and str(L.gear["mainhand"]["kind"]) == "Bow" and L.gear["offhand"] != null and str(L.gear["offhand"]["kind"]) == "Quiver" and L.bag.is_empty(), "a bow worn, then a quiver: both worn")
	# 3: a quiver worn, then a bow: the quiver stays on
	L.gear["mainhand"] = null
	L.gear["offhand"] = quiver.duplicate(true)
	L.bag = [bow.duplicate(true)]
	L.equip_from_bag(0)
	_line(L.gear["offhand"] != null and str(L.gear["offhand"]["kind"]) == "Quiver" and L.bag.is_empty(), "a quiver worn, then a bow: the quiver stays on")
	# 4: a bow and a shield: the shield still refused
	L.bag = [shield.duplicate(true)]
	L.equip_from_bag(0)
	_line(str(L.gear["offhand"]["kind"]) == "Quiver" and L.bag.size() == 1, "a bow worn, a shield: refused, the quiver kept")
	# 5: a greatsword sends the quiver to the bag, and refuses it after
	L.bag = [big.duplicate(true)]
	L.equip_from_bag(0)
	var sent: bool = L.gear["offhand"] == null and L.bag.size() == 2
	L.bag = L.bag.filter(func(it): return str(it["kind"]) == "Quiver")
	L.equip_from_bag(0)
	_line(sent and L.gear["offhand"] == null and L.bag.size() == 1, "a greatsword sends the quiver to the bag, and a quiver is refused with it")
	L.gear["mainhand"] = was_main
	L.gear["offhand"] = was_off
	L.bag = was_bag
	L.derive()
	print("QUIVER: %d checks, %d wrong %s" % [n, bad.size(), bad])
