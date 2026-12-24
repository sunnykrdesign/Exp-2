"""Soundtrack: ElevenLabs narration, music and effects, cut to the film's timing. python3 mix.py out.wav"""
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
PACE = 1.05; VOICE = [(.12, 5, 1.5), (5.45, 9.55, 6.5), (10, 15.55, 10.75), (16.02, 17.2, 16.4), (17.45, 20.4, 17.52), (20.73, 22.45, 20.7), (22.9, 25.12, 22.95), (25.64, 28.75, 25.4)]  # as in film.js
voice = np.zeros((L * R, 2), np.float32)
speaking = np.zeros(L * R, np.float32)
for a, b, t in VOICE:  # the soft lines are lifted so every line sits at a similar level
    x = fade(load('voice', '-af', f'atrim={a}:{b},asetpts=N/SR/TB,atempo={PACE},highpass=f=70,acompressor=threshold=0.06:ratio=2.5:attack=8:release=160'))
    e = np.abs(x).max(1); x *= 10 ** (-17 / 20) / rms(x[e > e.max() * .08]); lay(voice, x, t); speaking[int((t - .1) * R):int(t * R) + len(x)] = 1
voice = np.tanh(voice * 1.0 / .8) * .8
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
music = np.zeros_like(voice); lay(music, m, 0)
duck = np.convolve(speaking, np.ones(14400) / 14400, 'same')
lvl = np.sqrt(np.convolve((music ** 2).mean(1), np.ones(R) / R, 'same')) + 1e-6
under = np.minimum(.6, 10 ** (-29 / 20) / lvl)  # while Bram's story is being told, hold the music about 12 dB under the voice
music *= (10 ** (-1 / 20) * (1 + (under - 1) * duck))[:, None]
amb = load('amb')[:L * R]; amb = np.pad(amb, ((0, L * R - len(amb)), (0, 0))) * (10 ** (-33 / 20) / rms(amb))
fx = np.zeros_like(voice); lay(fx, fade(load('water')) * 1.3, 13.4); lay(fx, fade(load('water', '-af', 'atrim=0.45:1.6,asetpts=N/SR/TB')) * .8, 14.95); lay(fx, fade(load('pop')) * 1.5, 21.95)
mix = voice + music + amb + fx; n = int(.6 * R); mix[-n:] *= np.linspace(1, 0, n)[:, None] ** 1.5
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000', sys.argv[1]], input=mix.astype(np.float32).tobytes(), check=True)
for a, b, t in VOICE:
    i, j = int(t * R), int((t + (b - a) / PACE) * R); v, q = voice[i:j], music[i:j]
    print(f'{t:5.2f}s  voice over music: {20 * np.log10(rms(v[np.abs(v).max(1) > .02]) / rms(q)):.0f} dB')
