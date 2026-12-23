import sys,wave,numpy as np
print(f"{'sound':26} {'sec':>5} {'centroid':>8} {'>3k':>5} {'<250':>5} {'ring':>5} {'ticks/s':>7}")
rows=[]
for p in sys.argv[1:]:
    w=wave.open(p); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768
    if len(x)<2048: continue
    N=1024;H=128;n=(len(x)-N)//H
    if n<4: continue
    fr=np.lib.stride_tricks.as_strided(x,(n,N),(x.strides[0]*H,x.strides[0]))*np.hanning(N); m=np.abs(np.fft.rfft(fr,axis=1)); f=np.fft.rfftfreq(N,1/sr); P=m**2; T=P.sum(0); e=P.sum(1)
    cen=(T*f).sum()/T.sum()
    # ring: how much of the energy above 800 Hz stands in few narrow lines
    b=T[f>800]; ring=np.sort(b)[-6:].sum()/b.sum()
    lm=np.log1p(100*m); fl=np.maximum(0,lm[1:]-lm[:-1]).sum(1); med=np.array([np.median(fl[max(0,i-60):i+60]) for i in range(len(fl))]); on=[i for i in range(2,len(fl)-2) if fl[i]>med[i]*1.6+8 and fl[i]==fl[i-2:i+3].max()]
    rows.append((p.split('/')[-1][2:-4],len(x)/sr,cen,T[f>3000].sum()/T.sum(),T[f<250].sum()/T.sum(),ring,len(on)/(len(x)/sr)))
for r in sorted(rows,key=lambda r:-r[2]): print(f"{r[0]:26} {r[1]:5.2f} {r[2]:8.0f} {r[3]:5.2f} {r[4]:5.2f} {r[5]:5.2f} {r[6]:7.1f}")
