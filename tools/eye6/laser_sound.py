# THE SOUND OF HIS PINK LASER, made out of sounds the game has already (nothing bought, nothing generated elsewhere): python laser_sound.py <out.wav>
# The old eye's gaze and the queen's beam, drawn down and laid over themselves without a seam; a rumble under them; a blow as it bursts out; as it ends it sputters, thrice, as the picture does
# (eye_feast_draw.gd _burns). 3.6 s and what comes after.
import sys,subprocess,wave,numpy as np
D='/home/user/Wordsmith/godot/assets/sound/'; R=44100; g=np.random.default_rng(7)
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',D+f,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def at(x,rate): i=np.arange(0,len(x)-2,rate); k=i.astype(int); return x[k]+(x[k+1]-x[k])*(i-k)
def low(x,f): S=np.fft.rfft(x); F=np.fft.rfftfreq(len(x),1/R); return np.fft.irfft(S/np.sqrt(1+(F/f)**4),len(x))
def high(x,f): return x-low(x,f)
N=int(4.4*R); t=np.arange(N)/R; out=np.zeros(N)
def lay(x,a,b,gain,rate,rise=0.):   # (grains of it, .34 s long, each from another place of its steady part, half over the last)
    y=x[int(a*R):int(b*R)]; y=y/np.sqrt((y**2).mean()); G=int(.34*R); w=np.sin(np.pi*np.arange(G)/G)**1; o=np.zeros(N+G)
    for i in range(0,N,G//2):
        r=rate*(1+rise*min(1,i/R/3.6)); s=at(y[g.integers(0,max(1,len(y)-int(G*r)-4)):],r)[:G]; o[i:i+len(s)]+=s*w[:len(s)]
    return o[:N]*gain
body=lay(rd('colossus_gaze_beam_2.mp3'),.25,1.0,.055,.60,.10)+lay(rd('gqueen_beam_1.mp3'),.10,1.15,.115,.74,.10)+lay(rd('beamHum_1.mp3'),1.2,1.95,.030,.5,.12)
n=low(g.standard_normal(N),170); n/=n.std(); ph=2*np.pi*np.cumsum(46+7*np.minimum(1,t/3.6))/R
under=.15*np.tanh(1.8*np.sin(ph)+.9*np.sin(2*ph+.4))*(.8+.2*np.sin(2*np.pi*8.5*t))+.075*n*(.7+.3*np.sin(2*np.pi*5.1*t+1))
e=np.interp(t,[0,.02,.12,.5,3.55,3.6,3.66,3.67,3.70,3.71,3.75,3.76,3.82,3.83,3.90,4.4],[0,1.25,1.15,.92,1.05,1,.7,.05,.05,.5,.45,.03,.03,.24,0,0])
out=(body+under)*e
b=at(rd('eyf_strike_1.mp3'),.72); out[:len(b)]+=b*.75; b=at(rd('fire_2.mp3'),.8); out[:len(b)]+=b*.45
b=at(rd('fire_1.mp3'),.7); i=int(3.62*R); out[i:i+len(b)]+=b[:N-i]*.32
out=np.tanh(out*1.6)/1.6; out=high(out,32); out*=.80/np.abs(out).max(); print('rms %.3f'%np.sqrt((out[:int(3.6*R)]**2).mean()))
w=wave.open(sys.argv[1],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
