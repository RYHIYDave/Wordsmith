## THE LAUNCH AUDIT (13 Dec 2026, report branch audit/balance): every talent of every tree as the game shows it (talents.gd tree),
## one line each, to <shots>/audit_talents.tsv: class, id, name, path, big, text. --only=audit_talents --shots=<dir>
extends RefCounted

const Talents := preload("res://scripts/talents.gd")


func run(main, hero, d: String) -> void:
	var rows: Array = ["class\tid\tname\tpath\tbig\tworks\tfrom\ttext"]
	for c in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]:
		var t: Dictionary = Talents.tree(c)
		for x in t.get("talents", []):
			rows.append("%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s" % [c, x.get("id"), x.get("name"), x.get("path"), x.get("big"), x.get("works"), ",".join(x.get("from", [])), str(x.get("text")).replace("\n", " ")])
	var fa := FileAccess.open("%s/audit_talents.tsv" % d, FileAccess.WRITE)
	fa.store_string("\n".join(rows) + "\n")
	fa.close()
	print("AUDITTALENTS %d rows" % (rows.size() - 1))
