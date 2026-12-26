# How much of a painted figure is BLACK OUTLINE. usage: python3 -I outlines.py <cut-out.png> [more...]   (one dot = one dot; transparent ground)
#   line  = share of the figure's dots that are a thin dark line: darker than DARK, at most two dots thick, clearly lighter stuff on both sides
#   edge  = share of the figure's own border (inside the coloured edge of light) that is nearly black
import sys
import numpy as np
from PIL import Image
DARK=34; STEP=38
def count(im,rim=True):
    a=np.asarray(im.convert('RGBA')).astype(float); A=a[...,3]>60; r,g,b=a[...,0],a[...,1],a[...,2]
    L=0.3*r+0.59*g+0.11*b
    H,W=A.shape; P=4; A=np.pad(A,P); L=np.pad(L,P,constant_values=0); r,g,b=[np.pad(q,P) for q in(r,g,b)]
    er=lambda M:M&np.roll(M,1,0)&np.roll(M,-1,0)&np.roll(M,1,1)&np.roll(M,-1,1)
    if rim: # take the one-dot edge of light away: the outermost dots
        B=er(A)
    else: B=A
    n=B.sum(); dark=B&(L<DARK); line=np.zeros_like(B)
    for dy,dx in((0,1),(1,0),(1,1),(1,-1)):
        for w1,w2 in((1,1),(1,2),(2,1)):
            p=np.roll(np.roll(L,-w1*dy,0),-w1*dx,1); q=np.roll(np.roll(L,w2*dy,0),w2*dx,1)
            Pin=np.roll(np.roll(B,-w1*dy,0),-w1*dx,1); Qin=np.roll(np.roll(B,w2*dy,0),w2*dx,1)
            line|=dark&Pin&Qin&(p>L+STEP)&(q>L+STEP)
    edge=B&~er(B)
    return n,100*line.sum()/max(n,1),100*(edge&dark).sum()/max(edge.sum(),1),100*dark.sum()/max(n,1)
if __name__=='__main__':
    for f in sys.argv[1:]:
        n,l,e,d=count(Image.open(f)); print(f"{f.split('/')[-1]:34s} dots {int(n):6d}  line {l:5.1f}  edge {e:5.1f}  dark {d:5.1f}")
