## THE RIFT'S FIGURES (tools/godot_bake_rift_figs.py; assets/rift/<name>.json, <name>_sheets.json.gz): the game's own monsters drawn
## again as ink on paper. Their sheets are one byte a dot, a tone each; the shader here colours it. Read and unpacked off the game's
## thread (`fetch`), made pictures a sheet a frame (`step`), and let go with this (nothing else holds them).
extends RefCounted

const BakedFigure := preload("res://scripts/baked_figure.gd")
const DIR := "res://assets/rift"
const SHADER := """shader_type canvas_item;
// (THE GUARDIAN COMING THROUGH ITS TEAR: what of it is still behind the page is seen only through the tear: its middle and half its
// size on the screen, and which way it comes)
uniform vec4 gate = vec4(0.0);
uniform float way = 0.0;
// (THE CROWD ROUND HIM: where he stands on the screen; the paper of those near him darkens to a cold wash, the more the nearer)
uniform vec2 him = vec2(-99999.0);
varying vec2 at;
varying float wash;
void vertex() {
	at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	vec2 q = (MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xy - him;
	wash = 1.0 - smoothstep(0.7, 3.4, length(q * vec2(1.0, 2.0)) / 45.25);
}
void fragment() {
	int t = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec4 c = vec4(0.0);
	if (t == 1) c = vec4(0.043, 0.039, 0.078, 1.0);
	else if (t == 2) c = vec4(0.172, 0.18, 0.282, 1.0);
	else if (t == 3) c = vec4(0.69, 0.753, 0.855, 1.0);
	else if (t == 4) c = vec4(0.98, 0.976, 0.957, 1.0);
	else if (t == 5) c = vec4(1.0, 0.2, 0.17, 1.0);
	if (t >= 3 && t <= 4) {
		float w = floor(wash * 5.0 + 0.5) / 5.0;
		c.rgb = mix(c.rgb, t == 4 ? vec3(0.44, 0.50, 0.63) : vec3(0.27, 0.31, 0.44), w);
	}
	if (way != 0.0) {
		vec2 q = (at - gate.xy) / gate.zw;
		if (q.x * way < 0.35 && dot(q, q) > 1.0) c.a = 0.0;
	}
	COLOR = c;
}
"""

static var _shader: Shader = null
## name -> BakedFigure, each once whole
var figs := {}
var _raw := {}      # name -> [sizes, bytes]
var _jobs: Array = []
var _left: Array = []  # [name, sheet, offset]
var _names: Array = []
var _mat: ShaderMaterial = null


static func material() -> ShaderMaterial:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = SHADER
	var m := ShaderMaterial.new()
	m.shader = _shader
	return m


## One material for all of them.
func mat() -> ShaderMaterial:
	if _mat == null:
		_mat = material()
	return _mat


func fetch(names: Array) -> void:
	for n in names:
		if _names.has(n):
			continue
		_names.append(n)
		_raw[n] = null
		_jobs.append(WorkerThreadPool.add_task(_unpack.bind(n)))


func _unpack(name: String) -> void:
	var b := FileAccess.get_file_as_bytes("%s/%s_sheets.json.gz" % [DIR, name])
	var raw := b.decompress(b.decode_u32(b.size() - 4), FileAccess.COMPRESSION_GZIP)
	_done.call_deferred(name, raw)


func _done(name: String, raw: PackedByteArray) -> void:
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [DIR, name]))
	# (made as one fetched when it is wanted: it asks for no files; its sheets are set here)
	var f := BakedFigure.new(DIR, name, {name: data["lists"]}, true)
	f.fetched = true
	_raw[name] = [f, raw]
	var off := 0
	for i in data["sizes"].size():
		var w := int(data["sizes"][i][0])
		var h := int(data["sizes"][i][1])
		_left.append([name, i, off, w, h, i == data["sizes"].size() - 1])
		off += w * h


## (each frame) One sheet made a picture. Whether all asked for are whole.
func step() -> bool:
	if not _left.is_empty():
		var q: Array = _left.pop_front()
		var f = _raw[q[0]][0]
		var part: PackedByteArray = (_raw[q[0]][1] as PackedByteArray).slice(q[2], q[2] + q[3] * q[4])
		f.sheets[q[1]] = ImageTexture.create_from_image(Image.create_from_data(q[3], q[4], false, Image.FORMAT_R8, part))
		if q[5]:
			figs[q[0]] = f
			_raw[q[0]] = null
	return whole()


func whole() -> bool:
	return not _names.is_empty() and figs.size() == _names.size()


## Every job done, so that none outlives this.
func let_go() -> void:
	for j in _jobs:
		WorkerThreadPool.wait_for_task_completion(j)
	_jobs = []
	_left = []
	figs = {}
