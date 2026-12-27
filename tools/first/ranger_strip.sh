#!/bin/bash
# A shot of his as black shapes, picture by picture, two rows: tools/first/ranger_strip.sh <out.png> <tap1|tap2|tap3> [sides]
T=$(mktemp -d); npx tsx tools/first/ranger_shapes.ts $T/a.png $2 ${3:-side,frontL} 1 0,1,2,3,4,5,6,7 && npx tsx tools/first/ranger_shapes.ts $T/b.png $2 ${3:-side,frontL} 1 8,9,10,11,12,14,16,18
python3 -W ignore -c "
from PIL import Image
a=Image.open('$T/a.png').convert('RGB');b=Image.open('$T/b.png').convert('RGB');c=Image.new('RGB',(a.width,a.height*2));c.paste(a,(0,0));c.paste(b,(0,a.height));c.save('$1')"
