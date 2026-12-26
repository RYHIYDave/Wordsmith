# How light a film of a fight is: python3 -I dark.py <film.mp4>
# "middle" = the middle value of the picture's middle; aim: middle 76 to 127, brightest tenth over 102 to 186, under 40: 1 to 27 of 100.
import subprocess,sys,numpy as np
f=sys.argv[1]
d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
W,H=317,146
a=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'fps=0.5,scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
n=len(a)//(W*H*3); a=np.frombuffer(a[:n*W*H*3],np.uint8).reshape(n,H,W,3).astype(float)
L=a@np.array([.299,.587,.114]); c=L[:,int(.12*H):int(.84*H),int(.12*W):int(.88*W)]
med=np.median(c,axis=(1,2)); dark=(c<40).mean(axis=(1,2)); p90=np.percentile(c,90,axis=(1,2)); mid=c[:,c.shape[1]//4:3*c.shape[1]//4,c.shape[2]//4:3*c.shape[2]//4]; m2=np.median(mid,axis=(1,2))
print(f"{f.split('/')[-1][:34]:36s} {d:5.0f}s  middle {np.median(m2):4.0f} (worst tenth {np.percentile(m2,10):3.0f})  whole {np.median(med):4.0f}  under 40: {100*np.median(dark):3.0f}% (worst {100*np.percentile(dark,90):3.0f}%)  brightest tenth over {np.median(p90):4.0f}")
