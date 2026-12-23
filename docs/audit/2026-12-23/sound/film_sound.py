# how busy, how bright, how loud a film's sound is: onsets a second, spectral centroid, share above 3 kHz, quiet share
import sys,wave,numpy as np
print(f"{'film':10} {'sec':>5} {'onsets/s':>8} {'centroid':>8} {'>3kHz':>6} {'<250Hz':>6} {'quiet':>6} {'rms dB':>7}")
for p in sys.argv[1:]:
    w=wave.open(p); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768
    N=1024;H=256; n=(len(x)-N)//H; win=np.hanning(N)
    fr=np.lib.stride_tricks.as_strided(x,(n,N),(x.strides[0]*H,x.strides[0]))*win
    m=np.abs(np.fft.rfft(fr,axis=1)); f=np.fft.rfftfreq(N,1/sr); P=m**2
    e=P.sum(1)+1e-9; cen=(P*f).sum(1)/e; loud=e>np.percentile(e,95)*1e-3
    lm=np.log1p(100*m); fl=np.maximum(0,lm[1:]-lm[:-1]).sum(1); k=43; med=np.array([np.median(fl[max(0,i-k):i+k]) for i in range(len(fl))])
    on=[i for i in range(2,len(fl)-2) if fl[i]>med[i]*1.8+15 and fl[i]==fl[i-2:i+3].max()]
    o=[];
    for i in on:
        if not o or (i-o[-1])*H/sr>0.06:o.append(i)
    print(f"{p.split('/')[-1][:-4]:10} {len(x)/sr:5.1f} {len(o)/(len(x)/sr):8.2f} {np.average(cen[loud],weights=e[loud]):8.0f} {(P[:,f>3000].sum()/P.sum()):6.3f} {(P[:,f<250].sum()/P.sum()):6.3f} {(~loud).mean():6.2f} {10*np.log10((x**2).mean()+1e-12):7.1f}")
