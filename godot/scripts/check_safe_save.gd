## CHECKS: THE SAVE WRITTEN SAFELY (save.gd write, read; the launch audit), `--only=safesave --shots=<dir>`: a line a case (OK or
## WRONG), every case run twice. No save; a good save (and one written as the game wrote them before); a save cut short at
## several lengths, with the save before it in BAK and without; a file of rubbish; `v` 2; the file beside it left by a write
## killed in its first steps and by one killed between its last two; BAK alone; the write failing. A file that cannot be read is
## never removed nor written over: moved aside whole. And how long a write takes, as it was and now.
extends RefCounted

const Save := preload("res://scripts/save.gd")

var M
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SAFESAVE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## Every file of the save's gone (the check's own, in its own user folder).
func _clear() -> void:
	for p in [Save.PATH, Save.NEW, Save.BAK]:
		if DirAccess.dir_exists_absolute(p):
			DirAccess.remove_absolute(p)
		elif FileAccess.file_exists(p):
			DirAccess.remove_absolute(p)
	for f in _asides():
		DirAccess.remove_absolute("user://" + f)
	Save.put_aside = []
	Save._good_save = false
	Save._good_bak = false


func _asides() -> Array:
	var out: Array = []
	for f in DirAccess.get_files_at("user://"):
		if f.begins_with("wordsmith_save.json") and f.contains(".unread-"):
			out.append(f)
	out.sort()
	return out


## A file written as it stands, as a stopped write or a hand would leave it.
func _put(path: String, text: String) -> void:
	var f := FileAccess.open(path, FileAccess.WRITE)
	f.store_string(text)
	f.close()


func _text(path: String) -> String:
	return FileAccess.get_file_as_string(path) if FileAccess.file_exists(path) else ""


## A save of this game, `tag` to tell one from another.
func _save(tag: String) -> String:
	var d := {"v": Save.V, "run": Save.run_of(M), "meta": Save.meta_of(M)}
	d["meta"]["checkTag"] = tag
	return JSON.stringify(d)


func _tag(d: Dictionary) -> String:
	return str(d.get("meta", {}).get("checkTag", ""))


## The files there now, as a line.
func _files() -> String:
	var out: Array = []
	for p in [[Save.PATH, "save"], [Save.NEW, "new"], [Save.BAK, "bak"]]:
		if FileAccess.file_exists(p[0]):
			out.append(p[1])
	out.append("%d aside" % _asides().size())
	return ", ".join(PackedStringArray(out))


func run(main, _hero, _out: String) -> void:
	M = main
	for round in 2:
		print("SAFESAVE round %d" % (round + 1))
		await _cases()
	_names()
	_chars()
	if M._arg("fulldisk") == "1":
		await _full_disk()
	_timing()
	_clear()
	print("SAFESAVE: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: " + str(bad)])


func _cases() -> void:
	var A := _save("A")
	var B := _save("B")
	# --- no save
	_clear()
	var d := Save.read()
	_line(d.is_empty() and Save.found == "" and _asides().is_empty(), "no save: nothing read, nothing moved (%s)" % _files())
	# --- a good save, written as it is now
	_clear()
	var ok := Save.write_text(A)
	d = Save.read()
	_line(ok and _tag(d) == "A" and Save.found == "save" and not FileAccess.file_exists(Save.NEW) and _text(Save.PATH) == A, "a good save written and read back whole; nothing left beside it (%s)" % _files())
	ok = Save.write_text(B)
	d = Save.read()
	_line(ok and _tag(d) == "B" and _text(Save.BAK) == A and not FileAccess.file_exists(Save.NEW), "written again: the new one read, the one before kept in BAK (%s)" % _files())
	# --- a save as the game wrote them before (straight into the save): read exactly as before
	_clear()
	_put(Save.PATH, A)
	d = Save.read()
	var same: bool = JSON.stringify(d) == JSON.stringify(JSON.parse_string(A))
	_line(same and Save.found == "save" and _asides().is_empty(), "a save as written before today: read exactly as before, nothing moved")
	# --- cut short, at several lengths: with the save before in BAK, and alone
	var cuts := [1, 2, 10, A.length() / 4, A.length() / 2, A.length() - 2, A.length() - 1]
	var wrong: Array = []
	for c in cuts:
		_clear()
		_put(Save.BAK, A)
		var cut := B.substr(0, c)
		_put(Save.PATH, cut)
		d = Save.read()
		var as_: Array = _asides()
		if _tag(d) != "A" or Save.found != "bak" or as_.size() != 1 or _text("user://" + as_[0]) != cut or FileAccess.file_exists(Save.PATH):
			wrong.append(c)
		# (the next write: the cut one still aside, untouched)
		Save.write_text(B)
		if _text("user://" + as_[0]) != cut or _tag(Save.read()) != "B":
			wrong.append("%d then" % c)
	_line(wrong.is_empty(), "a save cut short at %s of %d characters, the one before in BAK: BAK read; the cut one moved aside whole, never written over by the next write%s" % [str(cuts), B.length(), "" if wrong.is_empty() else " (not: %s)" % [wrong]])
	wrong = []
	for c in cuts:
		_clear()
		var cut := B.substr(0, c)
		_put(Save.PATH, cut)
		d = Save.read()
		var as_: Array = _asides()
		Save.write_text(A)
		if not d.is_empty() or as_.size() != 1 or _text("user://" + as_[0]) != cut or _tag(Save.read()) != "A":
			wrong.append(c)
	_line(wrong.is_empty(), "a save cut short with nothing before it: nothing read (a new game, as with no save); the cut one moved aside and kept through the next write%s" % ("" if wrong.is_empty() else " (not: %s)" % [wrong]))
	# --- rubbish
	_clear()
	var junk := "\u0000\u0001 not a save at all }{ " + "x".repeat(300)
	_put(Save.PATH, junk)
	d = Save.read()
	var as1: Array = _asides()
	_line(d.is_empty() and as1.size() == 1 and _text("user://" + as1[0]) == junk, "a file of rubbish: nothing read; moved aside whole as %s" % [as1])
	# --- `v` 2
	_clear()
	var dv: Dictionary = JSON.parse_string(A)
	dv["v"] = 2
	var v2 := JSON.stringify(dv)
	_put(Save.PATH, v2)
	d = Save.read()
	var as2: Array = _asides()
	Save.write_text(B)
	_line(v2 != A and d.is_empty() and as2.size() == 1 and _text("user://" + as2[0]) == v2, "a save of version 2: not read; moved aside whole and kept through the next write (%s)" % _files())
	# --- beside it, a write killed in its first steps (NEW cut short): the save as it was
	_clear()
	Save.write_text(A)
	_put(Save.NEW, B.substr(0, B.length() / 3))
	d = Save.read()
	_line(_tag(d) == "A" and Save.found == "save" and _asides().is_empty(), "a write killed while NEW was being written: the save as it was read; NEW not moved aside (never a save)")
	ok = Save.write_text(B)
	_line(ok and _tag(Save.read()) == "B" and not FileAccess.file_exists(Save.NEW), "  and the next write goes through, over that NEW")
	# --- killed between its last two steps: the save moved to BAK, NEW whole, no save
	_clear()
	_put(Save.BAK, A)
	_put(Save.NEW, B)
	d = Save.read()
	_line(_tag(d) == "B" and Save.found == "new" and _text(Save.PATH) == B and not FileAccess.file_exists(Save.NEW) and _text(Save.BAK) == A, "a write killed between moving the save to BAK and NEW into its place: NEW read (the newest) and put in place (%s)" % _files())
	# --- killed between 2 and 3 (NEW whole, the save as it was): the save as it was read
	_clear()
	_put(Save.PATH, A)
	_put(Save.NEW, B)
	d = Save.read()
	_line(_tag(d) == "A" and Save.found == "save", "a write killed after NEW was whole, before the save was moved: the save as it was read")
	# --- BAK alone
	_clear()
	_put(Save.BAK, A)
	d = Save.read()
	_line(_tag(d) == "A" and Save.found == "bak" and _asides().is_empty(), "BAK alone: read")
	ok = Save.write_text(B)
	_line(ok and _tag(Save.read()) == "B" and _text(Save.BAK) == A, "  and the next write: the save written, BAK kept till a write moves the save there (%s)" % _files())
	# --- the write failing (NEW cannot be made: a folder in its place)
	_clear()
	Save.write_text(A)
	DirAccess.make_dir_absolute(Save.NEW)
	ok = Save.write_text(B)
	d = Save.read()
	_line(not ok and _tag(d) == "A" and _text(Save.PATH) == A, "the write failing: false given, the save as it was")
	DirAccess.remove_absolute(Save.NEW)
	await M.get_tree().process_frame


## How long a write takes, as it was (straight into the save) and now.
func _timing() -> void:
	_clear()
	var text := JSON.stringify({"v": Save.V, "run": Save.run_of(M), "meta": Save.meta_of(M)})
	var reps := 40
	var t0 := Time.get_ticks_usec()
	for i in reps:
		var f := FileAccess.open(Save.PATH, FileAccess.WRITE)
		f.store_string(text)
		f.close()
	var was := float(Time.get_ticks_usec() - t0) / reps / 1000.0
	_clear()
	t0 = Time.get_ticks_usec()
	for i in reps:
		Save.write_text(text)
	var now := float(Time.get_ticks_usec() - t0) / reps / 1000.0
	# (the first write after a read checks the save before moving it: the slowest)
	Save._good_save = false
	Save._good_bak = false
	t0 = Time.get_ticks_usec()
	Save.write_text(text)
	var first := float(Time.get_ticks_usec() - t0) / 1000.0
	_line(now < 50.0, "a write of this save (%d characters): as it was %.2f ms, now %.2f ms (the first after a read %.2f ms); the game writes every 5 s in play, and as it changes place" % [text.length(), was, now, first])


## Every string the game's own files hold (each name it can save is among them: words, melds, uniques, item bases, quests, places,
## lines), gathered.
func _strings(v, out: Dictionary) -> void:
	if v is String:
		out[v] = true
	elif v is Array:
		for x in v:
			_strings(x, out)
	elif v is Dictionary:
		for k in v:
			if k is String:
				out[k] = true
			_strings(v[k], out)


func _json_files(dir: String, out: Array) -> void:
	for f in DirAccess.get_files_at(dir):
		if f.ends_with(".json"):
			out.append(dir.path_join(f))
	for d in DirAccess.get_directories_at(dir):
		_json_files(dir.path_join(d), out)


## A save holding every name the game can save, and characters beyond plain letters: written, and read back the same.
func _names() -> void:
	var files: Array = []
	_json_files("res://assets", files)
	var all := {}
	for f in files:
		_strings(JSON.parse_string(FileAccess.get_file_as_string(f)), all)
	_strings(preload("res://scripts/words.gd").data(), all)
	var extra := ["’", "“", "”", "é", "—", "Ä", "ñ", "…", "½", "×", "→", "★"]
	var names: Array = all.keys() + extra
	var odd := {}
	for t in names:
		for c in t:
			if c.unicode_at(0) > 126:
				odd[c] = true
	_clear()
	var d := {"v": Save.V, "run": Save.run_of(M), "meta": Save.meta_of(M)}
	d["meta"]["checkNames"] = names
	var text := JSON.stringify(d)
	var ok := Save.write_text(text)
	var back := Save.read()
	var same: bool = ok and back.get("meta", {}).get("checkNames", []) == names
	_line(same, "a save holding every string of the game's %d files and its words (%d strings, %d characters beyond plain ASCII: %s), and ’ “ ” é —: written (%s), read back the same (%s)" % [files.size(), names.size(), odd.size(), "".join(PackedStringArray(odd.keys().slice(0, 40))), ok, same])
	_clear()


## Characters no name of the game's holds, tried one by one: whether a save holding each is written (for the dispatcher to know).
func _chars() -> void:
	var tried := {"NUL": char(0), "a lone surrogate": char(0xD800), "line separator": char(0x2028), "emoji": char(0x1F600), "BOM": char(0xFEFF), "tab": "\t", "a backslash and quote": "\\\""}
	var res: Array = []
	for k in tried:
		_clear()
		var text := JSON.stringify({"v": Save.V, "run": null, "meta": {"x": "a" + tried[k] + "b"}})
		var ok := Save.write_text(text)
		var back := Save.read()
		res.append("%s %s" % [k, "written and read back" if ok and str(back.get("meta", {}).get("x", "")) == "a" + tried[k] + "b" else ("written, read back DIFFERENT" if ok else "NOT WRITTEN")])
	print("SAFESAVE INFO characters beyond the game's: %s" % ", ".join(PackedStringArray(res)))
	_clear()


## A FULL DISK (the runner mounts a small disk as the app's folder, `--fulldisk=1`): the save written while there is room; the disk
## filled up to a few pages; a bigger save tried: NEW cannot be written whole, false given, the save before untouched.
func _full_disk() -> void:
	_clear()
	var A := _save("A")
	var ok_a := Save.write_text(A)
	# (the disk filled: 4 KB at a time until no more goes)
	var fill := "user://filler.bin"
	var chunk := PackedByteArray()
	chunk.resize(4096)
	chunk.fill(120)
	var f := FileAccess.open(fill, FileAccess.WRITE)
	var put := 0
	for i in 100000:
		f.store_buffer(chunk)
		f.flush()
		if f.get_error() != OK or f.get_length() < put + 4096:
			break
		put += 4096
	f.close()
	# (room left for 8 KB: a bigger save cut short in NEW)
	DirAccess.remove_absolute(fill)
	f = FileAccess.open(fill, FileAccess.WRITE)
	var keep := maxi(0, put - 8192)
	var b := PackedByteArray()
	b.resize(keep)
	f.store_buffer(b)
	f.close()
	var big := {"v": Save.V, "run": Save.run_of(M), "meta": Save.meta_of(M)}
	big["meta"]["checkTag"] = "B"
	big["meta"]["pad"] = "x".repeat(40000)
	var B := JSON.stringify(big)
	var ok_b := Save.write_text(B)
	var new_len := FileAccess.get_file_as_string(Save.NEW).length() if FileAccess.file_exists(Save.NEW) else -1
	var d := Save.read()
	_line(ok_a and put > 0 and not ok_b and new_len < B.length() and _tag(d) == "A" and _text(Save.PATH) == A,
		"a full disk (%d KB filled, 8 KB left): a %d-character save cut short in NEW (%d written), false given; the save before untouched and read" % [put / 1024, B.length(), new_len])
	# (room again: the next write goes through, over the cut NEW)
	DirAccess.remove_absolute(fill)
	var ok_c := Save.write_text(B)
	_line(ok_c and _tag(Save.read()) == "B", "  room again: the next write goes through, over the cut NEW")
	_clear()
