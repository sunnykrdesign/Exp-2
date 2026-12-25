"""Soundtrack: ElevenLabs narration, music and effects, cut to the film's timing. python3 mix.py out.wav [christmas]
The Christmas film has its own narration and music (music-christmas.mp3) and reuses the effects."""
import subprocess, sys, os, numpy as np
R, A, L = 48000, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'audio'), 30
def load(n, *f):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{A}/{n}.mp3', *f, '-ac', '2', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).copy()
def fade(x, i=.02, o=.03):
    a, b = int(i * R), int(o * R); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; return x
def lay(track, x, t):
    i = int(t * R); n = min(len(x), len(track) - i); track[i:i + n] += x[:n]
def rms(x): return np.sqrt((x ** 2).mean())
XMAS = 'christmas' in sys.argv
PACE = 1.05; VOICE = [(.12, 5, 1.5), (5.45, 9.55, 6.5), (10, 15.55, 10.75), (16.02, 17.2, 16.4), (17.45, 20.4, 17.52), (20.73, 22.45, 20.7), (22.9, 25.12, 22.95), (25.64, 28.75, 25.4)]  # as in film.js
if XMAS: PACE = 1; VOICE = [(.04, 5.35, 1.3), (5.45, 7.08, 7), (7.1, 8.36, 8.85), (8.38, 9.78, 10.35), (10.33, 12.86, 12.4), (13.4, 14.95, 15.25), (15.68, 16.6, 17.1), (17.74, 19.8, 18.7), (19.86, 21.5, 22.35), (21.95, 25.4, 24.3), (26.02, 27.11, 28)]  # as in christmas.js
voice = np.zeros((L * R, 2), np.float32)
speaking = np.zeros(L * R, np.float32)
for a, b, t in VOICE:  # the soft lines are lifted so every line sits at a similar level
    x = fade(load('voice-christmas' if XMAS else 'voice', '-af', f'atrim={a}:{b},asetpts=N/SR/TB,atempo={PACE},highpass=f=70,acompressor=threshold=0.06:ratio=2.5:attack=8:release=160'))
    e = np.abs(x).max(1); x *= 10 ** (-17 / 20) / rms(x[e > e.max() * .08]); lay(voice, x, t); speaking[int((t - .1) * R):int(t * R) + len(x)] = 1
voice = np.tanh(voice * 1.0 / .8) * .8
music = np.zeros_like(voice)
if XMAS:  # written for this story: it holds its breath, then blooms at 22.45 s as the tree lights up (its first .2 s is cut for that). The lonely middle was played loud, so it is held down and let go again as the lanterns come home
    m = fade(load('music-christmas')[int(.2 * R):], .03); t = np.arange(len(m)) / R; m *= (10 ** (np.interp(t, [0, 10.2, 10.45, 17.5, 21, 21.6, 26, 27.9, 29.5], [4, 4, -4, -4, -1, 3, 3, 2, 14]) / 20))[:, None]
else:
    # Music: the swell comes at 20 s but is wanted at 22.5 s, so repeat about 2.5 s of the opening, joined where the two sides match best
    m = load('music'); mono = m.mean(1); w = int(.5 * R); best = (-9,)
    for j in range(int(3.5 * R), int(9 * R), R // 100):
        ref = mono[j:j + w:8]
        for g in range(int(2.2 * R), int(2.8 * R), 24):
            q = mono[j - g:j - g + w:8]; c = float(ref @ q / (np.linalg.norm(ref) * np.linalg.norm(q) + 1e-9))
            if c > best[0]: best = (c, j, g)
    c, j, g = best; x = int(.06 * R); k = np.linspace(0, 1, x)[:, None]
    m = np.concatenate([m[:j], m[j:j + x] * np.cos(k * np.pi / 2) ** 2 + m[j - g:j - g + x] * np.sin(k * np.pi / 2) ** 2, m[j - g + x:]])
    print(f'music: join at {j / R:.2f}s, {g / R:.2f}s repeated, match {c:.2f}')
lay(music, m, 0)
duck = np.convolve(speaking, np.ones(14400) / 14400, 'same')
lvl = np.sqrt(np.convolve((music ** 2).mean(1), np.ones(R) / R, 'same')) + 1e-6
under = np.minimum(.6, 10 ** (-29 / 20) / lvl)  # while Bram's story is being told, hold the music about 12 dB under the voice
if XMAS: under *= 10 ** (np.interp(np.arange(L * R) / R, [22.3, 22.5, 23.6, 24.2], [0, 3, 3, 0]) / 20)  # let the bloom through
music *= (10 ** (-1 / 20) * (1 + (under - 1) * duck))[:, None]
amb = load('amb', *(['-af', 'lowpass=f=700,lowpass=f=700,highpass=f=90'] if XMAS else []))[:L * R]  # muffled, it is winter wind and water instead of birdsong
amb = amb; amb = np.pad(amb, ((0, L * R - len(amb)), (0, 0))) * (10 ** (-33 / 20) / rms(amb))
fx = np.zeros_like(voice);
if XMAS:
    def bells(t, n, gap, vol):  # sleigh bells, made here: a cluster of small high rings for each shake
        rng = np.random.default_rng(int(t * 100))
        for q in range(n):
            u = np.arange(int(.3 * R)) / R; x = np.zeros((len(u), 2))
            for _ in range(14): f = rng.uniform(4200, 9800); d = rng.uniform(0, .02); x += (np.sin(6.2832 * f * u) * np.exp(-u * rng.uniform(16, 34)) * (u > d))[:, None] * rng.uniform(.3, 1, 2)
            lay(fx, fade((x * vol * (1 if q % 2 == 0 else .55) / 14).astype(np.float32), .002, .03), t + q * gap)
    chime = lambda rate, vol: fade(load('pop', '-af', f'atrim=1.0:2.4,asetpts=N/SR/TB,asetrate={int(48000 * rate)},aresample=48000,highpass=f=900'), .01, .3) * vol
    bells(.15, 6, .2, .3); bells(22.5, 8, .2, .3); bells(27.7, 8, .2, .26)
    for t, rate in ((7.5, 1.0), (9.2, 1.12), (10.75, 1.26), (25.6, 1.0)): lay(fx, chime(rate, 2.2), t)
    lay(fx, fade(load('pop')) * 1.5, 21.95)
else:
    lay(fx, fade(load('water')) * 1.3, 13.4); lay(fx, fade(load('water', '-af', 'atrim=0.45:1.6,asetpts=N/SR/TB')) * .8, 14.95); lay(fx, fade(load('pop')) * 1.5, 21.95)
mix = voice + music + amb + fx; n = int(.6 * R); mix[-n:] *= np.linspace(1, 0, n)[:, None] ** 1.5
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=192000,alimiter=limit=0.8:attack=2:release=60:level=0,aresample=48000', sys.argv[1]], input=mix.astype(np.float32).tobytes(), check=True)
for a, b, t in VOICE:
    i, j = int(t * R), int((t + (b - a) / PACE) * R); v, q = voice[i:j], music[i:j]
    print(f'{t:5.2f}s  voice over music: {20 * np.log10(rms(v[np.abs(v).max(1) > .02]) / rms(q)):.0f} dB')
