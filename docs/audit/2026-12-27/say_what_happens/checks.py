"""The older checks that compare a line: the new line in them too (apply.py). [file, before, after]"""
C = [
 ["main.gd", 'said_tab == "Your first word goes on an attack" and _inv._note == "Your first word goes on an attack"', 'said_tab == "Set your first word on an attack first" and _inv._note.begins_with("Set your first word on an attack ")'],
 ["main.gd", '_inv._note == "Already there"', '_inv._note == "The attack already has the word POWER on this side"'],
 ["main.gd", '_inv.place_problem(0, "front", 0, "power") == "Already there"', '_inv.place_problem(0, "front", 0, "power") == "The attack already has the word POWER on this side"'],
 ["main.gd", 'third == "It already has what this word gives"', 'third.contains("already carries the modifier that LIGHTNING adds")'],
 ["main.gd", 'p3 == "That piece is full"', 'p3.contains("has no room for another modifier")'],
 ["main.gd", '== "A unique piece takes no word"', '== "Unique gear cannot be imbued with a rune"'],
 ["main.gd", '== "A sealed door. It wants %s." % sw_name', '== "A sealed door. Hit the door with an attack that carries the word %s to open the door." % sw_name'],
 ["check_itemwords.gd", 'r1 == "Nothing on it to share between two" and r2 == "A unique piece will not split" and r3 == "No room in your bag for the second piece"', 'r1 == "Gear needs at least two modifiers to split" and r2 == "Unique gear cannot be split" and r3.begins_with("Your bag is full: the second ")'],
 ["check_melds.gd", 'said["lightning"] == "No spare word"', 'said["lightning"] == "You have no spare rune of the word LIGHTNING"'],
 ["check_melds.gd", 'said["scald"] == "A melded word melds no further" and said["power2"] == "Rank II is the top, for now"', 'said["scald"] == "A melded word cannot be melded again" and said["power2"] == "Rank II is the highest rank for now"'],
 ["check_words610.gd", 'why in ["Already there", "No free socket"]', 'why.begins_with("The attack already has the word ") or why == "No free word slot on this side of the attack"'],
 ["check_words610.gd", 'over == "Already there" and note == "Already there"', 'over.begins_with("The attack already has the word ") and note == over'],
 ["check_tap_words.gd", '"Click to set it. It can be taken out again."', '"Click to set the word %s. A set word can be taken out again."'],
 ["check_tap_words.gd", '"Click to choose this."', '"Click to choose the %s."'],
 ["check_unique_texts.gd", '"Chests drop more loot."', '"Every chest drops {keys.more|n} more item."'],
]
