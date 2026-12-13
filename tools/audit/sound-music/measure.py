#!/usr/bin/env python3
"""Audit: measure audio files. One TSV line each: file, codec, rate, channels, seconds, mean dB (RMS of the whole file, as
ffmpeg volumedetect reports it), active mean dB (RMS of only the parts above -50 dBFS), peak dB, samples at or over 0.999
(clipped), head silence s (before the first sample over -50 dBFS), tail dB (peak of the last 20 ms: high means cut off).
usage: measure.py file... > out.tsv"""
import sys, subprocess, json, numpy as np
def probe(f):
    j = json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','a:0','-show_entries',
        'stream=codec_name,sample_rate,channels:format=duration','-of','json',f]))
    s = j['streams'][0]; return s['codec_name'], int(s['sample_rate']), int(s['channels']), float(j['format']['duration'])
def decode(f, rate):
    raw = subprocess.check_output(['ffmpeg','-v','error','-i',f,'-f','f32le','-acodec','pcm_f32le','-'])
    return np.frombuffer(raw, dtype=np.float32)
def db(x): return 20*np.log10(max(x,1e-9))
print('\t'.join(['file','codec','rate','ch','secs','mean_db','active_db','peak_db','clipped','head_s','tail_db']))
for f in sys.argv[1:]:
    c, r, ch, d = probe(f)
    x = decode(f, r).reshape(-1, ch)
    m = np.abs(x).max(axis=1)
    rms = np.sqrt(np.mean(x.astype(np.float64)**2))
    thr = 10**(-50/20)
    act = m > thr
    # active RMS over 10 ms blocks that are above the gate
    blk = int(r*0.01); n = len(x)//blk
    if n:
        b = (x[:n*blk].astype(np.float64)**2).reshape(n, blk*ch).mean(axis=1)
        g = b > thr**2
        arms = np.sqrt(b[g].mean()) if g.any() else 0
    else: arms = rms
    first = np.argmax(act) / r if act.any() else d
    tail = m[-int(r*0.02):].max() if len(m) else 0
    clipped = int((np.abs(x) >= 0.999).sum())
    print('\t'.join([f, c, str(r), str(ch), '%.3f'%d, '%.1f'%db(rms), '%.1f'%db(arms), '%.1f'%db(m.max()), str(clipped), '%.3f'%first, '%.1f'%db(tail)]))
    sys.stdout.flush()
