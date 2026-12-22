"""Synthesise the kit's five sound effects (pure numpy, no samples, free to use).
Usage: python make_sfx.py <out_dir>    -> pop, tick, type, whoosh, shutter (.wav, 44.1 kHz mono)
They already ship in templates/assets; run this only to change them."""
import sys, wave
import numpy as np

out, SR = sys.argv[1], 44100
rng = np.random.default_rng(3)
T = lambda d: np.arange(int(SR * d)) / SR


def band(x, lo, hi):
    f = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(f * np.exp(-((np.maximum(lo - fr, 0) + np.maximum(fr - hi, 0)) / (0.25 * lo)) ** 2), len(x))


def save(name, x, peak=0.8):
    x = x / np.abs(x).max() * peak
    n = 60; x[-n:] *= np.linspace(1, 0, n)
    with wave.open(f"{out}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


t = T(0.12); save("pop", np.sin(2 * np.pi * np.cumsum(180 + 420 * np.exp(-t * 60)) / SR) * np.exp(-t * 38) + 0.15 * rng.normal(size=t.size) * np.exp(-t * 300))
t = T(0.06); save("tick", band(rng.normal(size=t.size), 2200, 6000) * np.exp(-t * 160) + 0.3 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 120))
t = T(0.30); x = np.zeros(t.size)
for k in range(4):  # four soft key presses
    i = int(SR * (0.005 + 0.07 * k + rng.random() * 0.01)); u = T(0.05)
    x[i:i + u.size] += (band(rng.normal(size=u.size), 900, 3800) + 0.6 * np.sin(2 * np.pi * 220 * u)) * np.exp(-u * 130) * (0.7 + 0.3 * rng.random())
save("type", x)
t = T(0.55); env = np.sin(np.pi * np.clip(t / 0.55, 0, 1)) ** 2.2; n = rng.normal(size=t.size); p = t / 0.55
save("whoosh", (band(n, 250, 900) * (1 - p) + band(n, 700, 2600) * p) * env, 0.7)
t = T(0.16); x = np.zeros(t.size)
for at, g in ((0.0, 1.0), (0.07, 0.75)):
    i = int(SR * at); u = T(0.05); x[i:i + u.size] += g * band(rng.normal(size=u.size), 1200, 7000) * np.exp(-u * 110)
save("shutter", x)
print("pop tick type whoosh shutter ->", out)
