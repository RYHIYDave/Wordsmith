# Audit: tonight's 53 class melds (build/class-melds): each sound() call in class_melds_rules.gd laid to the nearest meld named
# above it (within 80 lines). Approximate: a call shared by several melds is laid to one.
#   git show origin/build/class-melds:godot/scripts/class_melds_rules.gd > cmr.gd
#   git show origin/build/class-melds:godot/assets/words/class_melds.json > cm.json
#   python3 class_melds_sounds.py cmr.gd cm.json
import re, json, sys
src = open(sys.argv[1]).read().split('\n'); order = json.load(open(sys.argv[2]))['order']
hits = {}
for i, l in enumerate(src):
    m = re.search(r'sound\("([a-z_0-9]+)"', l)
    if not m or 'func sound' in l: continue
    for j in range(i, max(0, i - 80), -1):
        ids = [o for o in order if re.search(r'"%s"|\b%s\b' % (o, o), src[j])]
        if ids: hits.setdefault(ids[0], []).append(m.group(1)); break
print(f"{len([o for o in order if o in hits])} of {len(order)} class melds have a sound call near them")
for o in order: print(o, ', '.join(hits.get(o, [])) or '-- none')
