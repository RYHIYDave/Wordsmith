# The signs of every move of the Censor's that strikes a place, side by side (HELPERS.md 41): out of the pictures of --only=censoranew --what=signs.
#   python3 tools/censor_signs_sheet.py <dir of the light ones> <dir of the dark ones> <out.jpg>
# A row a move: at a quarter, at half, at nine tenths of its warning, and as it strikes; each as the phone shows it, half as large; the middle one once more beside them, whole size.
import os, subprocess, sys
light, dark, out = sys.argv[1:]
ROWS = [('light_stroke', 'The stroke, by day'), ('dark_stroke', 'The stroke, in the dark'), ('light_cross', 'The cross, its second stroke'), ('light_take', 'He takes your word (the brush points, then the thread)'),
        ('light_hush', 'The hush: grey everywhere but behind the busts'), ('light_shaft', 'The light struck out: the strip under the shaft'), ('dark_out', 'Out of the dark, split in two'), ('dark_flood', 'The flood: everywhere but where light lies')]
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
a, f, n, rows = [], '', 0, []
for r, (name, says) in enumerate(ROWS):
    d = light if name.startswith('light') else dark
    cells = []
    for w, when in (('25', 'a quarter'), ('50', 'half its warning'), ('92', 'the last moment'), ('struck', 'it strikes')):
        p = f'{d}/{name}_{w}.png'
        if not os.path.exists(p):
            sys.exit('missing ' + p)
        a += ['-i', p]
        text = (says.replace(':', ' -') + ' - ' if w == '25' else '') + when
        f += f"[{n}:v]scale=844:-1,pad=844:ih+26:0:26:color=0x14161c,drawtext=fontfile={FONT}:text='{text}':x=6:y=6:fontsize=15:fontcolor=0xf0e6c8[c{n}];"
        cells.append(f'[c{n}]')
        n += 1
    f += ''.join(cells) + f'hstack=4[r{r}];'
    rows.append(f'[r{r}]')
f += ''.join(rows) + f'vstack={len(rows)}'
subprocess.run(['ffmpeg', '-y', '-v', 'error', *a, '-filter_complex', f, '-frames:v', '1', '-q:v', '3', out], check=True)
