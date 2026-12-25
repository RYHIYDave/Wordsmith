# THE CENSOR'S ENTRANCE, ITS OWN SOUNDS, MADE FROM THE GAME'S FILES ALONE (godot/scripts/boss_cines/censor.gd): python3 tools/censor_whispers.py
#   censor_whisper_a, _b, _c   the books' voices, one layer to each line he strikes out: the bosses' spoken lines with the voice taken out of
#                              them and only the breath left (each moment's own colour kept, its pitch made noise), many laid over each other, 8 s round
#   censor_scratch             the brush's dry scratch on the page: a long scrape with its low part taken off, in short strokes, 2 s round
# Run again, the same files.
import glob
import subprocess
import numpy as np

RATE = 32000
OUT = 'godot/assets/sound/'
rng = np.random.default_rng(15)


def read(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def write(name, x):
    assert np.isfinite(x).all() and np.abs(x).max() > 0, name
    x = x / np.abs(x).max() * 0.7
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', '3', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact',
                    f'{OUT}{name}.ogg'], input=x.astype(np.float32).tobytes(), check=True)


def breath(x):
    n, hop = 1024, 256
    x = np.nan_to_num(x)
    w = np.hanning(n)
    out = np.zeros(len(x) + n)
    f = np.fft.rfftfreq(n, 1 / RATE)
    # (a whisper has little below 500 and much above 2,000)
    tilt = np.clip((f - 250) / 900, 0, 1) * (1 + f / 2600)
    box = np.ones(9) / 9
    for i in range(0, len(x) - n, hop):
        mag = np.convolve(np.abs(np.fft.rfft(x[i:i + n] * w)), box, 'same') * tilt
        out[i:i + n] += np.fft.irfft(mag * np.exp(2j * np.pi * rng.random(len(mag))), n) * w
    return out / (np.sqrt(np.mean(out ** 2)) + 1e-9)


def layer(files, many, long=8.0):
    size = int(long * RATE)
    out = np.zeros(size)
    for k in range(many):
        b = breath(read(files[k % len(files)]))
        b = np.interp(np.arange(0, len(b), 1.0 + 0.05 * (k % 5 - 2)), np.arange(len(b)), b)[:size]
        at = int((k + rng.random()) * size / many)
        out[(at + np.arange(len(b))) % size] += b * (0.5 + 0.5 * rng.random())
    return out


# (every spoken line long enough to be one: some of the files are blanks that hold a place)
V = [p for p in sorted(glob.glob('godot/assets/voices/*_*.ogg')) if len(read(p)) > 0.7 * RATE and np.abs(read(p)).max() > 0.05]
write('censor_whisper_a', layer(V[::3], 26))
write('censor_whisper_b', layer(V[1::3], 13))
write('censor_whisper_c', layer(V[2::9], 5))

x = np.nan_to_num(np.concatenate([read(OUT + 'colossus_slide_1.mp3'), read(OUT + 'colossus_tentacle_scrape_1.mp3')]))
n = 2 * RATE
F = np.fft.rfft(x)
f = np.fft.rfftfreq(len(x), 1 / RATE)
x = np.fft.irfft(F * np.clip((f - 1500) / 1500, 0, 1) ** 1.5 * np.clip((9500 - f) / 3000, 0, 1), len(x))[RATE // 2:RATE // 2 + n]
env = np.convolve(np.abs(x), np.ones(800) / 800, 'same')
x = x / (env + env.mean() * 0.15)
t = np.arange(n) / RATE
hair = np.interp(t * 55, np.arange(112), np.r_[(r := rng.random(110)), r[:2]])
fade = np.minimum(1, np.minimum(t, 2 - t) / 0.03)
write('censor_scratch', x * (0.25 + 0.75 * hair ** 1.5) * (0.75 + 0.25 * np.sin(2 * np.pi * t)) * fade)
