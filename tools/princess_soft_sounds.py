# The sounds the Princess's fight still borrows, and the hero's own in it, darkened as docs/audit/2026-12-24/sounds/princess/HOW.md says (on the branch of the sounds): each a file under a
# name of its own, at the pitch and the loudness it is played at, all above 3500 Hz (the crit 5000) taken off:  python3 tools/princess_soft_sounds.py
import subprocess
D = 'godot/assets/sound/'
#        name: [borrowed takes, dB, pitch, low-pass Hz]
T = {'pswan_neck': (['owl_ruffle_1'], -15, .9, 3500), 'pswan_dart': (['gust_1', 'gust_2'], -2, .85, 3500), 'pswan_rear': (['swan_aggro_1'], -14, .68, 3500), 'pswan_burst': (['f11_pigeons_1'], 1, .78, 3500),
     'pswan_off': (['f11_pigeons_2'], -3, .85, 3500), 'pswan_struck': (['owl_ruffle_1'], -10, 1, 3500), 'pswan_swing': (['gust_2'], -1, .62, 3500), 'pswan_fall': (['heavyKick_1'], -5, .8, 3500),
     'pswan_hush': (['reap_spirit_1'], -8, .75, 3500), 'pswan_heads': (['owl_ruffle_1'], -10, .7, 3500), 'pswan_rise': (['foe_lunge_1'], 2, .75, 3500),
     'soft_power': (['power_1', 'power_2'], 0, 1, 3500), 'soft_whirl': (['whirl_1', 'whirl_2'], 0, 1, 3500), 'soft_crit': (['crit_1', 'crit_2'], 0, 1, 5000)}
for n, (takes, db, p, hz) in T.items():
    for i, f in enumerate(takes, 1):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}{f}.mp3', '-af', f'aresample=48000,asetrate={round(48000 * p)},aresample=48000,lowpass=f={hz},lowpass=f={hz},volume={db}dB,alimiter=limit=0.95:level=0', '-ac', '1', '-b:a', '128k', '-map_metadata', '-1', f'{D}{n}_{i}.mp3'], check=True)
    print(n, len(takes))
