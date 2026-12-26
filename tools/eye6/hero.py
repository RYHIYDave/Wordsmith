import json,sys; from PIL import Image
d=json.load(open('godot/assets/heroes/warrior-anew.json')); sh=[Image.open('godot/assets/heroes/'+f).convert('RGBA') for f in d['sheets']]
def fr(i): f=d['frames'][i]; return sh[f[0]].crop((f[1],f[2],f[1]+f[3],f[2]+f[4]))
if __name__=='__main__':
    o=Image.new('RGBA',(20*90,6*90),(40,40,60,255)); i0=round(2505*100/160)
    for k in range(120): c=fr(int(sys.argv[1])+k*int(sys.argv[2])); o.paste(c,((k%20)*90,(k//20)*90),c)
    o.save('her2.png')
