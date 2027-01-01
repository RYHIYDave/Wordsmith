## THE BRAWLER FIGHTS IN THE MANNER OF MUAY THAI (the owner's picks, 30 Dec 2026: “Muay Thai would be very cool IF it looked sick”): with his new figure (first/first.gd ON and his file there,
## assets/first/brawler/brawler.json). What changes in the rules, and nothing else does (shares, times and counts are his old ones):
##   THE TAP IS FOUR: the punch, the rising elbow, the falling elbow, and the spinning elbow as its last; what was "the third" of a tap is its last (Finisher, the talents).
##   THE HOLD IS THREE: the low kick, the roundhouse, the spinning heel kick. A tap straight after a kick is the spinning elbow, as it was.
##   NO LEAP: the uppercut, the side kick and the knee are struck from the floor. NOBODY IS MOVED by a blow unless a talent's text says so (Wall Slam, Viper Jab with Poison Stance, the Cannon Kick,
##     Kick Flurry, The Full Set, the uppercut).
##   A BLOW REACHES AS FAR AS IT IS DRAWN: how far he is carried and how far its point gets come out of the sculpt (tools/first/brawler_lists.ts `more.rules`).
##   FIST FLURRY: let go, everything stops for a beat, then the uppercut.
extends RefCounted

const First := preload("res://scripts/first/first.gd")
const TAP := ["jab", "cross", "hook", "elbow"]
const HOLD := ["roundkick", "push", "spinkick"]
## (its front touches whom it is drawn to touch: the fist's own breadth, tiles, off what the rules add by themselves for two bodies)
const BREADTH := 0.15
## THE SIDE KICK goes through everybody in its line and strikes nobody behind him, where the leap it takes the place of struck all round: so much harder (its share was 1.5) that it is worth as much on a
## crowd (twelve round him and before him: check_brawler.gd) and more on one.
const SIDE := 2.3
## What the forces of his blows are like now: [shape, how wide (degrees), from which picture (null: as the blow lands)]
const FORCE := {"jab": ["cone", 36], "cross": ["cone", 50], "hook": ["cone", 50], "elbow": ["crescent", 110], "roundkick": ["crescent", 90], "push": ["crescent", 110], "spinkick": ["crescent", 200],
	"uppercut": ["cone", 50], "spinkickClose": ["cone", 50], "knee": ["cone", 50]}
## (the last blow of Fist Flurry: so long after everything has stopped, seconds: picture 13 of its list)
const STOPS := 13.0 / 30.0

const MOVES := {
	"vpunch": "TAP: a combo of 4 hits. 1st: Punch, 120% damage. 2nd: Rising Elbow, 200% damage. 3rd: Falling Elbow, 220% damage. 4th: Spinning Elbow, 240% damage. A TAP right after a kick: Spinning Elbow.",
	"vkick": "HOLD: kicks in a combo of 3 hits. 1st: Low Kick, 200% damage. 2nd: Roundhouse, 160% damage. 3rd: Spinning Heel Kick, 300% damage.",
}
const NAMES := {"vleapkick": "Side Kick", "vjumpknee": "Knee Strike"}
## His talents' cards that spoke of the third punch, of a leap or of a kick that is another now.
const TEXT := {
	"vstiffjab": "The first punch of a combo interrupts the enemy's attack. Does not affect Bosses.",
	"vviperjab": "The first punch of a combo deals 60% of attack damage as poison damage over 4 seconds. With Poison Stance, your hits knock Poisoned enemies back up to 1m, and a Poisoned enemy you knock into another enemy passes on 50% of the Poison.",
	"vflurry": "The last punch of a combo is three very fast blows, for 72%, 120% and 132% damage. (Uppercut or Flurry, not both.)",
	"vuppercut": "The last punch of a combo is the Uppercut, 360% damage: the Uppercut throws the enemy into the air. (Uppercut or Flurry, not both.)",
	"vleapkick": "The last kick of a combo is the Side Kick, 460% damage: you storm 2m forward and drive your heel through every enemy ahead. (Side Kick or Knee Strike, not both.)",
	"vjumpknee": "The last kick of a combo is the Knee Strike, 480% damage, the heaviest kick you have. (Side Kick or Knee Strike, not both.)",
	"vknockdown": "The last punch of a combo staggers enemies: the enemy's attack is broken off and the enemy is held for 0.5 seconds. 50% reduced duration on Elites. Does not affect Bosses.",
	"vlauncher": "The last blow of Fist Flurry throws every enemy hit into the air, as the Uppercut does. Hits on enemies in the air deal 100% more damage.",
	"vfirestarter": "Your first hit after a Jump is the last of a combo.",
	"vmomentum": "The last blow of Fist Flurry makes your next hit the last of a combo.",
	"vstoke": "The last hit of a combo, on landing, reduces Fist Flurry's cooldown by 1 second.",
	"vhangtime": "Nothing can hurt you from the moment your Uppercut, Side Kick or Knee Strike lands until you stand again, for up to 0.5 seconds.",
	"vfullset": "Fist Flurry straight after the last hit of a combo: the last blow deals 200% more damage and throws enemies back 3m.",
	"vfirestance": "The last hit of a combo leaves Burning Ground for 3 seconds. (Fire, Lightning or Poison Stance: pick a single stance.)",
	"vthunderknee": "The last kick of a combo arcs lightning to the 3 nearest enemies within 3.5m of each enemy hit, for 50% of attack damage and Stagger. With Lightning Stance, an enemy your lightning kills arcs the lightning on to the next enemy, up to 4 times.",
	"vcannonkick": "Your Roundhouse (the second kick of a combo) sends the enemy flying like a cannonball: every enemy on the way takes 60% of attack damage and is knocked aside.",
	"vwallslam": "Your kicks knock enemies back up to 1m. An enemy your kick drives into a wall or another enemy is Staggered. Does not affect Bosses.",
	"bigkicks": "Fist Flurry becomes Kick Flurry: 5 kicks per second for 16% damage each, in a wider arc, that knock enemies back. The last kick is an axe kick for 150% damage within 1.5m.",
}
const FLURRY := "Swipe and hold: 8 punches per second for up to 3 seconds, each hitting every enemy up to 1.6m ahead for 10% of your TAP's damage. Let go, or time runs out: your fists stop for 0.4 seconds, then an uppercut for 150% that throws the enemy into the air. You push forward as you punch."


static func on() -> bool:
	return First.ON and First._file("brawler") != null


## His talents' cards and names laid on his tree as it is made (talents.gd _brawler2).
static func lay(t: Dictionary) -> void:
	if not on():
		return
	for x in t["talents"]:
		if TEXT.has(x["id"]):
			x["text"] = TEXT[x["id"]]
		if NAMES.has(x["id"]):
			x["name"] = NAMES[x["id"]]


## His numbers (assets/heroes/veteran.json as loaded, `V`), made into these: a copy; his old ones stay as they are.
static func made_of(V: Dictionary) -> Dictionary:
	var out: Dictionary = V.duplicate(true)
	var rules: Dictionary = First._file("brawler").d["more"]["rules"]
	for id in rules:
		var P: Array = rules[id]["place"]
		if not out["rules"].has(id):
			continue
		var r: Dictionary = out["rules"][id]
		r["long"] = P.size() - 1
		r["carry"] = [P[-1], 0]
		if id == "spinkickClose":
			r["share"] = SIDE
		r["air"] = null
		# (Hang Time: from the picture it goes off in, half a second)
		if id in ["uppercut", "spinkickClose", "knee"]:
			r["safe"] = [int(r["strike"]["from"]), int(r["strike"]["from"]) + 15]
		var f: Dictionary = r["force"]
		f["shape"] = FORCE[id][0]
		f["deg"] = FORCE[id][1]
		f["dir"] = 0
		f["reach"] = float(rules[id]["reach"]) - BREADTH
		f["long"] = mini(int(f["long"]), 3) if id != "spinkick" else 4
		f.erase("from")
		out["moves"][id]["place"] = P.map(func(x): return [x, 0.0])
		out["moves"][id]["lift"] = []
	# (none of them pushes: `drives` in brawler.gd says when a talent does)
	for k in out["react"]:
		if out["react"][k].has("back"):
			out["react"][k]["drive"] = out["react"][k]["back"]
			out["react"][k].erase("back")
	return out
