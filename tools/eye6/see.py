import sys; from ink import *; from PIL import Image; import pack
E=np.array([float(q) for q in sys.argv[2].split(',')]) if sys.argv[2]!='-' else None; T=table(HEAD); ims=[]
for f in sys.argv[3:]:
    z=pack.cut(dict(np.load(f'raw/{f}.npz')),-.25+.25); z['al']&=True; k,q=paint(z); im=np.full((480,960,3),(37,33,66),np.uint8); p=show(k,q,z['box'],E if (np.isfinite(z['eye']).all() and E is not None) else None,T); x0,y0=int(480+z['box'][0]),int(380+z['box'][1]); im[max(0,y0):y0+p.shape[0],x0:x0+p.shape[1]]=p[max(0,-y0):480-y0 if y0<0 else None][:480-max(0,y0)]; ims.append(im)
n=min(2,len(ims)); o=np.zeros((480*((len(ims)+n-1)//n),960*n,3),np.uint8)
for i,m in enumerate(ims): o[i//n*480:i//n*480+480,i%n*960:i%n*960+960]=m
Image.fromarray(o).save(sys.argv[1])
