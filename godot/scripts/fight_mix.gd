## THE HERO'S STEPS UNDER A NEW FIGHT, for as long as it lasts: decibels, 0 for everyone else (hero.gd). Whatever else a fight lays lower or swaps for as
## long as it is on is its table in sfx.gd `mix`. Another boss's steps are one more line here.
extends RefCounted

const Stags := preload("res://scripts/stag_anew.gd")
const Chained := preload("res://scripts/chained_anew.gd")


static func steps_db(monsters) -> float:
	return Stags.steps_db(monsters) + Chained.steps_db(monsters)
