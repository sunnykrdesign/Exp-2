"""Puts voices, effects and music onto The Night Santa Crashed, whose two videos are silent. Needs ffmpeg and python3 with numpy.
    python3 merge.py            writes the-night-santa-crashed-with-sound.mp4 and the-night-santa-crashed-vertical-with-sound.mp4
    python3 merge.py --check    only says which sound files are there, which are missing and which lines are too long for their place
    python3 merge.py --script   writes crash-script.md again after a change in crash.json
crash.json lists everything that is heard, when, and the name each new file must have in audio/crash/ (mp3, wav, m4a, ogg or flac).
What is missing is left out, so this can be run after every new file. The silent videos are never changed.
--story snowman does the same for The Snowman's Only Rule, with snowman.json and audio/snowman/ (the page of words is only for the first).
--audio <dir> looks for the new files somewhere else, --out <dir> writes somewhere else."""
import json, os, subprocess, sys, re, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); opt = lambda n, d: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
STORY = opt('--story', 'crash'); S, R = json.load(open(f'{HERE}/{STORY}.json', encoding='utf8')), 48000
NEW, OLD, OUT, NAME, L = opt('--audio', f'{HERE}/audio/{STORY}'), f'{HERE}/audio', opt('--out', HERE), S.get('name', 'the-night-santa-crashed'), S['length']
notes, db = [], lambda d: 10 ** (d / 20)

def ff(args, data=None): return subprocess.run(['ffmpeg', '-v', 'error', *args], input=data, capture_output=True, check=True)
def sound(b): return np.frombuffer(b, np.float32).reshape(-1, 2).copy()
def load(path, filt=None): return sound(ff(['-i', path, *(['-af', filt] if filt else []), '-ac', '2', '-ar', str(R), '-f', 'f32le', '-']).stdout)
def through(x, filt): return sound(ff(['-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', '-', '-af', filt, '-ar', str(R), '-f', 'f32le', '-'], x.astype(np.float32).tobytes()).stdout)
def find(name, folder=NEW): return next((f'{folder}/{name}.{e}' for e in ('mp3', 'wav', 'm4a', 'ogg', 'flac') if os.path.exists(f'{folder}/{name}.{e}')), None)
def fade(x, i=.01, o=.03):
    a, b = (min(int(q * R), len(x) // 2) for q in (i, o)); x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x
def lay(track, x, t):
    i = int(round(t * R)); n = min(len(x), len(track) - i)
    if n > 0: track[i:i + n] += x[:n]
def mean(x, n): c = np.concatenate([np.zeros(n // 2 + 1), np.cumsum(x, dtype=np.float64), np.full(n - n // 2 - 1, 0.)]); c[n // 2 + 1 + len(x):] = c[n // 2 + len(x)]; return np.maximum(0, (c[n:] - c[:-n])[:len(x)]) / n # moving average
def rms(x): return float(np.sqrt((x ** 2).mean())) + 1e-9
def level(x, d, win=.2): # the loudest fifth of a second gets this level, however loud the file came
    n = min(int(win * R), len(x)); e = mean((x ** 2).mean(1), n); return x * (db(d) / (np.sqrt(e.max()) + 1e-9))

# ---- voices ----
TAIL = .28 # the last word dies away in this time
def talk(x, step=.01): # which hundredths of a second are speech
    n = int(step * R); m = len(x) // n; e = np.sqrt((x[:m * n] ** 2).mean(1).reshape(m, n).mean(1)) + 1e-9; on = e > max(np.percentile(e, 95) * db(-32), db(-62)); return on, step
def spans(x, gap=.12): # stretches of speech, with pauses shorter than `gap` closed
    on, step = talk(x); out = []
    for i in np.flatnonzero(on):
        if out and (i - out[-1][1]) * step <= gap + step: out[-1][1] = i
        else: out.append([i, i])
    return [(a * step, (b + 1) * step) for a, b in out if (b - a) * step > .03]
def cut(x, texts): # one long take becomes single lines: of all the pauses, take those that give every line about the time its words need, and that are long
    sp = spans(x); n, m = len(texts), len(sp)
    if m < n: return None
    need = np.array([len(re.sub(r'[^A-Za-z]', '', t)) + 2.5 * len(re.findall(r'[.,!?…]+', t)) for t in texts], float); need *= sum(b - a for a, b in sp) / need.sum()
    cost = np.full((n + 1, m + 1), np.inf); back = np.zeros((n + 1, m + 1), int); cost[0, 0] = 0
    for i in range(1, n + 1):
        for j in range(i, m - (n - i) + 1):
            for k in range(i - 1, j):
                if cost[i - 1, k] == np.inf: continue
                said = sum(b - a for a, b in sp[k:j]); inner = max([sp[q + 1][0] - sp[q][1] for q in range(k, j - 1)], default=0); before = sp[k][0] - sp[k - 1][1] if k else 1
                c = cost[i - 1, k] + np.log((said + .12) / (need[i - 1] + .12)) ** 2 * 4 + max(0, inner - .35) * 2.5 - min(before, .9) * 1.6
                if c < cost[i, j]: cost[i, j] = c; back[i, j] = k
    ends, j = [], m
    for i in range(n, 0, -1): k = back[i, j]; ends.append((sp[k][0], sp[j - 1][1])); j = k
    return ends[::-1]
def voices():
    track, busy, seen = np.zeros((int(L * R), 2), np.float32), np.zeros(int(L * R), np.float32), []; parts = {}
    for who, v in S['voices'].items():
        mine = [l for l in S['lines'] if l['who'] == who]; take = find(v['file']) if 'file' in v else None
        if take:
            x = load(take); ends = cut(x, [l['say'] for l in mine])
            if ends is None: notes.append(f'{os.path.basename(take)}: heard fewer than {len(mine)} lines in it, so it is not used'); continue
            for l, (a, b), (c, _) in zip(mine, ends, ends[1:] + [(1e9, 0)]): t = min(TAIL, c - b - .05); parts[l['id']] = (x[max(0, int((a - .04) * R)):int((b + t) * R)], t, f'{os.path.basename(take)} {a:.2f}-{b:.2f}')
    for l in S['lines']:
        own = find('voice-' + l['id']) # a file for one line wins over the long take
        if own:
            x = load(own); sp = spans(x); parts[l['id']] = (x[max(0, int((sp[0][0] - .04) * R)):int((sp[-1][1] + TAIL) * R)] if sp else x, TAIL if sp else 0, os.path.basename(own))
        if l['id'] not in parts: seen.append((l, None, 0, 0)); continue
        x, tail, src = parts[l['id']]; room = l['until'] - l['at']; long = len(x) / R - tail; pace = min(1.22, max(1, long / room))
        x = fade(through(x, f'{f"atempo={pace:.4f}," if pace > 1.01 else ""}highpass=f=70,acompressor=threshold=0.06:ratio=2.5:attack=8:release=160'), .01, .15)
        e = np.abs(x).max(1); x *= db(-17) / rms(x[e > e.max() * .08]); lay(track, x, l['at']); i = int(l['at'] * R); busy[max(0, i - R // 10):i + len(x)] = 1; seen.append((l, src, long, pace))
        if long / pace > room + .15: notes.append(f"line {l['id']} is {long / pace - room:.1f} s too long for its place, even at the quickest pace: ask for a faster reading")
        elif pace > 1.12: notes.append(f"line {l['id']} is played {pace:.2f} times as fast to fit; a quicker reading would sound more natural")
    return np.tanh(track / .8) * .8, busy, seen

# ---- effects ----
def bells(t, n, gap, vol): # sleigh bells, made here: a cluster of small high rings for each shake
    rng, out = np.random.default_rng(int(t * 100)), np.zeros((int((n * gap + .4) * R), 2), np.float32)
    for q in range(n):
        u = np.arange(int(.3 * R)) / R; x = np.zeros((len(u), 2))
        for _ in range(14): f, d = rng.uniform(4200, 9800), rng.uniform(0, .02); x += (np.sin(6.2832 * f * u) * np.exp(-u * rng.uniform(16, 34)) * (u > d))[:, None] * rng.uniform(.3, 1, 2)
        lay(out, fade((x * vol * (1 if q % 2 == 0 else .55) / 14).astype(np.float32), .002, .03), q * gap)
    return out
def loop(x, n): # long enough, joined softly
    w = min(R, len(x) // 4); k = np.linspace(0, 1, w)[:, None]; out = x
    while len(out) < n: out = np.concatenate([out[:-w], out[-w:] * np.sqrt(1 - k) + x[:w] * np.sqrt(k), x[w:]])
    return out[:n].copy()
def effects():
    track, seen = np.zeros((int(L * R), 2), np.float32), []
    for e in S['effects']:
        if e.get('make') == 'bells':
            for t, *q in e['at']: lay(track, bells(t, *q), t)
            continue
        path = find(e['file']) if 'file' in e else find(e['have'], OLD) or find(e['have']); seen.append((e, path))
        if not path: continue
        x = load(path, e.get('filter'))
        if 'bed' in e: a, b = e['bed']; q = loop(x, int((b - a) * R)); lay(track, fade(q * (db(e['level']) / rms(q)), .8, 1.2), a); continue
        for i, (t, d, *part) in enumerate(e['at']):
            a, b = part or (0, 60); q = x[int(a * R):int(b * R)]; on = np.flatnonzero(np.abs(q).max(1) > np.abs(q).max() * .02); q = q[on[0]:] if len(on) else q # the sound starts exactly where the picture needs it
            if i % 3: g = np.arange(0, len(q) - 1, 1 + (.05 if i % 3 == 1 else -.05)); q = np.stack([np.interp(g, np.arange(len(q)), q[:, c]) for c in (0, 1)], 1) # never twice quite the same
            lay(track, fade(level(q, d), .003, .08 if part else .03).astype(np.float32), t)
    return track, seen

# ---- music ----
def music(busy):
    m = S['music']; path = find(m['file'])
    if path:
        x = load(path)
        if 'tail' in m and len(x) > (m['tail'][0] + 1) * R: # the last chord is drawn out, so that it ends with the picture
            t, k = m['tail']; i, w = int(t * R), int(.08 * R); q = through(x[i:], f'atempo={max(.5, 1 / k):.4f}'); g = np.linspace(0, 1, w)[:, None]; x = np.concatenate([x[:i], x[i:i + w] * (1 - g) + q[:w] * g, q[w:]])
    else: # until there is new music: the first film's, begun twice, so that its swell (20 s in) comes when Bram flies past the moon
        old = load(f'{OLD}/music.mp3'); a, mono, best = 21.2, old.mean(1), (-9, 0); w = R // 2; ref = mono[int(a * R):int(a * R) + w:8]
        for g in range(0, int(.7 * R), 48): q = mono[g:g + w:8]; best = max(best, (float(ref @ q / (np.linalg.norm(ref) * np.linalg.norm(q) + 1e-9)), g))
        i, g, w = int(a * R), best[1], int(.3 * R); k = np.linspace(0, 1, w)[:, None]; two = old[g:]; x = np.concatenate([old[:i], old[i:i + w] * np.sqrt(1 - k) + two[:w] * np.sqrt(k), two[w:]]); x = loop(x, int(L * R))
    out = np.zeros((int(L * R), 2), np.float32); x = x[:int(L * R)]; lay(out, fade(x * (db(m['level']) / rms(x)), .01, .8), 0)
    if path and 'shape' in m: t, d = zip(*m['shape']); out *= (10 ** (np.interp(np.arange(len(out)) / R, t, d) / 20))[:, None].astype(np.float32) # louder and softer by hand, in dB
    duck = mean(busy, 14400); lv = np.sqrt(mean((out ** 2).mean(1), R)) + 1e-6
    return (out * (1 + (np.minimum(.6, db(-29) / lv) - 1) * duck)[:, None]).astype(np.float32), path # about 12 dB under the voice while somebody speaks

def report(lines, fx, tune):
    have = lambda p: 'here   ' if p else 'MISSING'
    for l, src, long, pace in lines: print(f"{have(src)} voice {l['id']}  {l['at']:5.2f}-{l['until']:5.2f}  {l['say'][:52]:52}  {f'{long:.1f} s' + (f', played {pace:.2f} times as fast' if pace > 1.01 else '') + ', ' + src if src else ''}")
    for e, p in fx:
        if 'file' in e: print(f"{have(p)} {e['file']}  {e['what']}")
    print(f"{have(tune)} music" + ('' if tune else '  (the music of the first film is used until then)')); [print('NOTE', n) for n in notes]
def script(): # crash-script.md: the whole script in words, made from crash.json so that the two always agree
    V, LN, fx, m, dash = S['voices'], S['lines'], [e for e in S['effects'] if 'file' in e], S['music'], '\u2013'
    clock = lambda t: f'{int(t // 60)}:{t % 60:04.1f}'; span = lambda a, b: f'{clock(a)}{dash}{clock(b)}'; who = {'narrator': 'Narrator', 'santa': 'Santa', 'bram': 'Bram'}
    mine = [l for l in LN if l['who'] == 'narrator']; other = [l for l in LN if l['who'] != 'narrator']; n = V['narrator']; letters = sum(len(l['tts']) for l in LN); sec = sum(e['seconds'] for e in fx)
    say = lambda v: f"model `{v['model_id']}`, stability {v['stability']}, similarity {v['similarity_boost']}"
    names, starts = list(S['shots']), list(S['shots'].values()) + [L]; rows = []
    for i, k in enumerate(names):
        a, b = starts[i], starts[i + 1]; talk = '<br>'.join((f"{who[l['who']]}: " if l['who'] != 'narrator' else '') + l['say'] for l in LN if a - .06 <= l['at'] < b - .06)
        hear = dict.fromkeys(e['file'][3:] if 'file' in e else {'pop': 'pop' if 'filter' not in e else 'chime'}.get(e.get('have'), 'sleigh bells') for e in S['effects'] if 'bed' not in e for q in e['at'] if a - .04 <= q[0] < b - .04)
        rows.append(f"| {span(a, b)} | {S['seen'][k]} | {talk or '(nobody speaks)'} | {', '.join(hear) or dash} |")
    j = lambda x: json.dumps(x, ensure_ascii=False)
    return f'''# {S['title']}

A Christmas story in {L} seconds. The two videos are finished and silent: `{NAME}.mp4` (16:9) and `{NAME}-vertical.mp4` (9:16). The same two with sound end in `-with-sound.mp4`.
This page holds the story and everything ElevenLabs needs to give it a voice, sounds and music.

## The story

{S['story']}

**The twist:** {S['twist']}

**Hidden clues for the second time you watch it:** {S['clues']}

## How to add the sound

1. Connect ElevenLabs to Claude (the ElevenLabs MCP) and open this project.
2. Paste the request below. Claude makes the files and puts them in `wizard-tower/film/audio/crash/`.
3. The last step of the request joins everything with one command. It writes `{NAME}-with-sound.mp4` and `{NAME}-vertical-with-sound.mp4` and leaves the silent videos as they are:

```bash
python3 merge.py
```

You can run it after every new file. What is still missing is simply left out. To only see what is missing and which lines are too long:

```bash
python3 merge.py --check
```

### The request to paste

```text
Use the ElevenLabs tools to make the sound for "{S['title']}". The full script is in wizard-tower/film/crash-script.md. Follow it exactly.
1. Narrator: one text-to-speech request with the whole text block under "Narrator". Voice {n['name']}, voice ID {n['voice_id']}, model {n['model_id']}. Name the file narrator.mp3.
2. Santa and Bram: one request each, with the texts under "Santa and Bram". Find a fitting voice first.
3. Sound effects: one request for each row of the table under "Sound effects", with the length given there.
4. Music: one request with the prompt under "Music", instrumental, {m['length_ms'] // 1000} seconds. Name the file music.mp3.
Save every file in wizard-tower/film/audio/crash/ under the name given in the script. If a tool gives you a link instead of a file, download it there.
Start with the voices, then the effects, then the music. Tell me what the music will cost before you make it.
Then run "python3 merge.py" in wizard-tower/film and read what it says. If a line is too long for its place, make only that line again, a little faster, as voice-NN.mp3. Show me both videos.
```

## Narrator

{n['name']}, voice ID `{n['voice_id']}`, {say(n)}. One request, saved as `narrator.mp3`. The words in square brackets tell the voice how to speak; they are not read out.
You do not need to cut anything: `merge.py` finds the pauses and puts each line in its place.

```text
{(chr(10) + '[long pause]' + chr(10)).join(l['tts'] for l in mine)}
```

If one line does not sound right, make only that line again and save it as `voice-NN.mp3` with the number from this table. It then replaces the line in the long recording.

| No. | When | Words |
| --- | --- | --- |
{chr(10).join(f"| {l['id']} | {span(l['at'], l['until'])} | {l['say']} |" for l in mine)}

## Santa and Bram

| File | When | Voice | Text to send |
| --- | --- | --- | --- |
{chr(10).join(f"| `voice-{l['id']}.mp3` | {span(l['at'], l['until'])} | {who[l['who']]}: {V[l['who']]['name']}, {say(V[l['who']])} | {l['tts']} |" for l in other)}

Search the ElevenLabs voice library for these two. If you would rather not, let {n['name']} say both lines.

## Sound effects

{len(fx)} short sounds, {sec:.0f} seconds together. Several are used more than once.

| File | Seconds | Prompt | Used for |
| --- | --- | --- | --- |
{chr(10).join(f"| `{e['file']}.mp3` | {e['seconds']} | {e['prompt']} | {e['what']} |" for e in fx)}

These cost nothing, because they come from the earlier films or are made by `merge.py`: the pop when Santa comes out of the snow, the little chimes, the winter wind, the morning birds and the sleigh bells.

## Music

One piece, {m['length_ms'] // 1000} seconds, instrumental, saved as `music.mp3`. Until it is there, `merge.py` uses the music of the first film, so this can wait.

```text
{m['prompt']}
```

If your tool takes a composition plan, this one gives every part its exact length. It is for model `{m['model_id']}` and has not been tried yet:

```json
{{ "chunks": [
{("," + chr(10)).join('  ' + j(c) for c in m['plan']['chunks'])}
] }}
```

## Second by second

The words are already written on the picture, in both videos. If you change a line, change it in `crash.json` too and render the video again.

| Time | What we see | What we hear said | Sounds |
| --- | --- | --- | --- |
{chr(10).join(rows)}

`merge.py` keeps the music quiet while somebody speaks and sets the whole sound to {dash}14 LUFS, a usual loudness for online video. All times and loudness values are in `crash.json`. After a change there, `python3 merge.py --script` writes this page again.
'''
def main():
    if '--script' in sys.argv and STORY == 'crash': open(f'{HERE}/crash-script.md', 'w', encoding='utf8').write(script()); return print('wrote crash-script.md')
    voice, busy, lines = voices(); fx, used = effects(); fx *= (1 - (1 - db(-4)) * mean(busy, 14400))[:, None].astype(np.float32); tune, path = music(busy); report(lines, used, path)
    if '--check' in sys.argv: return
    os.makedirs(OUT, exist_ok=True); mix = voice + fx + tune; n = int(.4 * R); mix[-n:] *= np.linspace(1, 0, n)[:, None] ** 1.5; raw = mix.astype(np.float32).tobytes(); src = ['-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', '-']; aim = 'loudnorm=I=-14:TP=-1.5:LRA=11'
    seen = subprocess.run(['ffmpeg', '-hide_banner', *src, '-af', aim + ':print_format=json', '-f', 'null', '-'], input=raw, capture_output=True, check=True).stderr.decode(); q = json.loads(seen[seen.rindex('{'):seen.rindex('}') + 1]) # measured first, so that the loudness is set once and does not wander
    wav = f'{OUT}/{NAME}.wav'; ff(['-y', *src, '-af', f"{aim}:measured_I={q['input_i']}:measured_TP={q['input_tp']}:measured_LRA={q['input_lra']}:measured_thresh={q['input_thresh']}:offset={q['target_offset']}:linear=true,alimiter=limit=.82:attack=2:release=60:level=disabled,aresample={R}", wav], raw)
    for l, src_, long, pace in lines:
        if src_: i = int(l['at'] * R); j = i + int(long / pace * R); v = voice[i:j]; e = np.abs(v).max(1); d = 20 * np.log10(rms(v[e > e.max() * .08]) / rms((tune + fx)[i:j])); d < 7 and print(f"NOTE line {l['id']} is only {d:.0f} dB louder than what is under it")
    for tall in ('', '-vertical'):
        film = f'{HERE}/{NAME}{tall}.mp4'
        if os.path.exists(film): ff(['-y', '-i', film, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', f'{OUT}/{NAME}{tall}-with-sound.mp4']); print('wrote', f'{OUT}/{NAME}{tall}-with-sound.mp4')
    os.remove(wav)
if __name__ == '__main__': main()
