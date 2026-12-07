#!/usr/bin/env python3
"""Generate original 48s stereo practice beds for Soundcheck Lab. No third-party stems."""
from __future__ import annotations
import math, os, struct, subprocess, tempfile, wave
from pathlib import Path
import numpy as np

SR = 44100
DUR = 48.0
N = int(SR * DUR)
OUT = Path("/workspace/ear-build/samples")

def fade(x, ms=12):
    n = int(SR * ms / 1000)
    if n <= 0 or len(x) < 2 * n:
        return x
    env = np.ones(len(x), dtype=np.float64)
    env[:n] *= np.linspace(0, 1, n)
    env[-n:] *= np.linspace(1, 0, n)
    return x * env

def one_pole_lp(x, hz):
    a = math.exp(-2 * math.pi * hz / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = a * acc + (1 - a) * v
        y[i] = acc
    return y

def one_pole_hp(x, hz):
    return x - one_pole_lp(x, hz)

def env_exp(n, attack=0.003, decay=0.2):
    t = np.arange(n) / SR
    a = 1 - np.exp(-t / max(attack, 1e-4))
    d = np.exp(-t / max(decay, 1e-4))
    return a * d

def midi_hz(m):
    return 440.0 * (2 ** ((m - 69) / 12))

def osc_sin(n, freq, phase=0.0):
    t = np.arange(n) / SR
    return np.sin(2 * math.pi * freq * t + phase)

def osc_saw(n, freq):
    # band-limited-ish via few harmonics
    t = np.arange(n) / SR
    y = np.zeros(n, dtype=np.float64)
    hmax = max(1, int(min(30, (SR * 0.42) / freq)))
    for h in range(1, hmax + 1):
        y += np.sin(2 * math.pi * freq * h * t) / h
    return y * (2 / math.pi)

def place(dest, src, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= dest.shape[1] or i + len(src) <= 0:
        return
    a, b = 0, len(src)
    if i < 0:
        a = -i
        i = 0
    if i + (b - a) > dest.shape[1]:
        b = a + (dest.shape[1] - i)
    sl = src[a:b] * gain
    l, r = math.sqrt((1 - pan) / 2) * math.sqrt(2), math.sqrt((1 + pan) / 2) * math.sqrt(2)
    # constant power: pan -1..1
    gL = math.cos((pan + 1) * math.pi / 4)
    gR = math.sin((pan + 1) * math.pi / 4)
    dest[0, i:i + (b - a)] += sl * gL
    dest[1, i:i + (b - a)] += sl * gR

def kick(rng):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    freq = 140 * np.exp(-t * 18) + 38
    phase = 2 * np.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t * 6.5)
    click = one_pole_hp(rng.standard_normal(n), 2000) * np.exp(-t * 80) * 0.35
    return fade(body * 0.95 + click, 2)

def snare(rng):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    tone = osc_sin(n, 190) * np.exp(-t * 14) * 0.35
    noise = one_pole_hp(rng.standard_normal(n), 800) * np.exp(-t * 11)
    return fade(tone + noise * 0.7, 2)

def hat(rng, open_=False):
    n = int((0.28 if open_ else 0.08) * SR)
    t = np.arange(n) / SR
    noise = one_pole_hp(rng.standard_normal(n), 6000)
    decay = 8 if open_ else 45
    return fade(noise * np.exp(-t * decay), 1)

def tom(rng, midi=50):
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    f0 = midi_hz(midi)
    freq = f0 * np.exp(-t * 4) + f0 * 0.15
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return fade(np.sin(phase) * np.exp(-t * 7), 3)

def bass_note(midi, length, vel=0.8):
    n = int(length * SR)
    y = osc_saw(n, midi_hz(midi))
    y = one_pole_lp(y, 700 + midi * 4)
    y *= env_exp(n, 0.008, length * 0.55) * vel
    # slight 2nd harmonic
    y += osc_sin(n, midi_hz(midi) * 2) * 0.12 * np.exp(-np.arange(n) / SR * 8)
    return fade(y, 8)

def keys_chord(midis, length, vel=0.5):
    n = int(length * SR)
    y = np.zeros(n)
    t = np.arange(n) / SR
    for m in midis:
        # simple electric-piano: sine + bell inharmonic
        y += osc_sin(n, midi_hz(m)) * np.exp(-t * 1.8)
        y += osc_sin(n, midi_hz(m) * 2.003) * 0.25 * np.exp(-t * 3.2)
        y += osc_sin(n, midi_hz(m) * 4.07) * 0.08 * np.exp(-t * 8)
    y *= vel / max(1, len(midis) ** 0.6)
    return fade(y, 10)

def pad_chord(midis, length, vel=0.25):
    n = int(length * SR)
    y = np.zeros(n)
    t = np.arange(n) / SR
    for i, m in enumerate(midis):
        det = 1 + (i - 1) * 0.0015
        y += osc_sin(n, midi_hz(m) * det)
        y += osc_sin(n, midi_hz(m) * 2 * det) * 0.2
    env = np.minimum(t / 0.2, 1.0) * np.minimum((length - t) / 0.35, 1.0)
    return fade(y * env * vel / max(1, len(midis) ** 0.6), 20)

# 100 BPM, 4/4 — 48s = 80 beats = 20 bars
BPM = 100
BEAT = 60.0 / BPM
BAR = 4 * BEAT  # 2.4s

# Progression, 4-bar groups (I – vi – IV – V in C): C Am F G
PROGRESSION = [
    [48, 52, 55, 60],  # C3 E G C
    [45, 48, 52, 57],  # A2 C E A
    [41, 45, 48, 53],  # F2 A C F
    [43, 47, 50, 55],  # G2 B D G
]
BASS_ROOTS = [36, 33, 29, 31]  # C2 A1 F1 G1

def groove_drums(stereo, rng, kind="mix"):
    # 20 bars
    for bar in range(20):
        t0 = bar * BAR
        variation = bar >= 16
        fill = bar in (7, 15, 19)
        for beat in range(4):
            t = t0 + beat * BEAT
            # kick on 1 and 3, plus 4+ in later bars
            if beat in (0, 2) or (bar % 4 == 3 and beat == 3 and not fill):
                place(stereo, kick(rng), t, gain=0.95 if kind != "keys" else 0.35)
            if beat in (1, 3) and not fill:
                place(stereo, snare(rng), t, gain=0.7 if kind != "keys" else 0.25, pan=0.05)
            # hats 8ths
            for sub in (0, 0.5):
                open_ = (beat == 3 and sub == 0.5 and bar % 2 == 1)
                place(stereo, hat(rng, open_), t + sub * BEAT, gain=0.18 if not open_ else 0.22, pan=0.25)
        if fill:
            # last two beats toms / snare
            for i, off in enumerate((0.0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75)):
                midi = 50 - (i % 4) * 3
                src = snare(rng) if i % 2 == 0 else tom(rng, midi)
                place(stereo, src, t0 + 2 * BEAT + off * BEAT, gain=0.45 + 0.05 * i, pan=-0.3 + 0.1 * (i % 5))

def bass_line(stereo, rng, heavy=False):
    for bar in range(20):
        root = BASS_ROOTS[bar % 4]
        t0 = bar * BAR
        # root, root, fifth, walk
        notes = [root, root, root + 7, root + (5 if bar % 4 != 3 else 7)]
        durs = [BEAT, BEAT, BEAT, BEAT]
        if bar % 4 == 2:
            notes = [root, root + 3, root + 7, root + 8]
        if bar in (7, 15, 19):
            notes = [root, root + 2, root + 3, root + 5]
        acc = 0.0
        for m, d in zip(notes, durs):
            vel = 0.85 if heavy else 0.7
            vel *= 0.92 + 0.08 * rng.random()
            place(stereo, bass_note(m, d * 0.96, vel), t0 + acc, gain=0.9 if heavy else 0.7, pan=-0.05)
            acc += d

def keys_line(stereo, rng, featured=False):
    for bar in range(20):
        chord = PROGRESSION[bar % 4]
        t0 = bar * BAR
        vel = 0.55 if featured else 0.32
        # hold chord, stab on 3 in some bars
        place(stereo, keys_chord(chord, BAR * 0.95, vel), t0, gain=1.0, pan=-0.15)
        if featured:
            place(stereo, pad_chord([n + 12 for n in chord[:3]], BAR, vel * 0.5), t0, gain=0.8, pan=0.2)
        if bar % 2 == 1:
            place(stereo, keys_chord([chord[1] + 12, chord[2] + 12], BEAT * 0.8, vel * 0.7), t0 + 2 * BEAT, gain=0.8, pan=0.18)
        # little top melody every 4 bars
        if bar % 4 == 3 and featured:
            for i, m in enumerate([chord[2] + 12, chord[3] + 12, chord[2] + 12, chord[1] + 12]):
                place(stereo, keys_chord([m], BEAT * 0.7, 0.45), t0 + i * BEAT, gain=0.7, pan=0.1)

def normalize(stereo, peak=0.89):
    m = np.max(np.abs(stereo)) or 1.0
    stereo *= peak / m
    return stereo

def write_wav(path, stereo):
    pcm = np.clip(stereo, -1, 1)
    data = (pcm * 32767.0).astype(np.int16).T.tobytes()  # interleaved L,R
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data)

def encode(wav, mp3):
    # two-pass loudnorm to -23 LUFS, -3 dBTP
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(wav),
        "-af", "loudnorm=I=-23:TP=-3:LRA=9:print_format=summary",
        "-ar", "44100", "-ac", "2", "-b:a", "128k",
        str(mp3),
    ]
    subprocess.check_call(cmd)

def render(name, kind):
    rng = np.random.default_rng(20261208 + {"mix": 1, "drums": 2, "keys": 3}[kind])
    stereo = np.zeros((2, N), dtype=np.float64)
    if kind in ("mix", "drums"):
        groove_drums(stereo, rng, kind)
    if kind in ("mix", "keys") or kind == "mix":
        pass
    if kind in ("mix",):
        bass_line(stereo, rng, heavy=False)
        keys_line(stereo, rng, featured=False)
    if kind == "drums":
        # a little room tone / low rumble so it isn't dry clicks only
        rumble = one_pole_lp(rng.standard_normal(N) * 0.04, 80)
        stereo += rumble
    if kind == "keys":
        keys_line(stereo, rng, featured=True)
        bass_line(stereo, rng, heavy=False)
        # light hat pulse so loop region is easy to feel
        for bar in range(20):
            for beat in range(4):
                place(stereo, hat(rng, False), bar * BAR + beat * BEAT, gain=0.08, pan=0.3)
    # edge fades (30ms) so loops of the whole file are clean; phrase loops are handled in-app
    stereo = normalize(stereo)
    nfade = int(0.03 * SR)
    ramp = np.linspace(0, 1, nfade)
    stereo[:, :nfade] *= ramp
    stereo[:, -nfade:] *= ramp[::-1]
    wav = Path(tempfile.gettempdir()) / f"{name}.wav"
    mp3 = OUT / f"{name}.mp3"
    write_wav(wav, stereo)
    encode(wav, mp3)
    wav.unlink(missing_ok=True)
    size = mp3.stat().st_size
    print(f"wrote {mp3} ({size} bytes, {DUR:.0f}s)")

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    render("long-mix", "mix")
    render("long-drums", "drums")
    render("long-keys", "keys")

if __name__ == "__main__":
    main()
