"""Shaping sound with numpy: filters, rooms, loudness and files.

Everything works on arrays of shape (samples, 2). Loops are treated as a circle,
so what rings on at the end is heard again at the start and no seam appears.
"""

import subprocess
from pathlib import Path

import numpy as np

RATE = 44100


def seconds(length):
    """Counts the samples in a length of time."""
    return int(round(length * RATE))


def stereo(mono, pan=0.0):
    """Places a single channel between left (-1) and right (1)."""
    angle = (pan + 1) * np.pi / 4
    return np.stack([mono * np.cos(angle), mono * np.sin(angle)], axis=1) * np.sqrt(2)


def equalize(audio, points):
    """Raises or lowers pitches. `points` are (hertz, decibels), in between is a smooth line."""
    frequencies = np.maximum(np.fft.rfftfreq(len(audio), 1 / RATE), 1)
    hertz, decibels = zip(*points)
    gain = 10 ** (np.interp(np.log(frequencies), np.log(hertz), decibels) / 20)
    return np.fft.irfft(np.fft.rfft(audio, axis=0) * gain[:, None], len(audio), axis=0)


def make_room(length, brightness, seed=1):
    """Makes the echo of a room: noise that fades, high pitches faster than low ones."""
    random = np.random.default_rng(seed)
    count = seconds(length)
    time = np.arange(count) / RATE
    room = np.zeros((count, 2))
    for low, high, share in ((120, 500, 1.0), (500, 2000, 0.85), (2000, 9000, brightness)):
        noise = random.standard_normal((count, 2))
        band = equalize(noise, [(low / 2, -60), (low, 0), (high, 0), (high * 2, -60)])
        room += band * np.exp(-6.9 * time / (length * share))[:, None]
    room[: seconds(0.012)] *= np.linspace(0, 1, seconds(0.012))[:, None]
    return room / np.sqrt((room**2).sum(axis=0).mean())


def add_room(audio, room, amount, is_loop=False):
    """Adds the echo of a room."""
    size = len(audio) if is_loop else len(audio) + len(room)
    echo = np.fft.irfft(
        np.fft.rfft(audio, size, axis=0) * np.fft.rfft(room, size, axis=0), size, axis=0
    )
    result = echo * amount
    result[: len(audio)] += audio
    return result


def saturate(audio, drive):
    """Rounds off the peaks, which makes a sound fuller and louder."""
    return np.tanh(audio * drive) / np.tanh(drive)


def limit(audio, start=0.6, end=0.93):
    """Bends only the highest peaks, so that none is cut off. Everything below `start` stays as it is."""
    over = np.maximum(np.abs(audio) - start, 0)
    rest = end - start
    return np.where(over > 0, np.sign(audio) * (start + rest * np.tanh(over / rest)), audio)


def get_loudness(audio):
    """Measures the loudness of the parts that can be heard, in decibels.

    High pitches count more than deep ones, as they do for the ear.
    """
    size = 4096
    count = max(1, len(audio) // size)
    blocks = np.resize(audio, (count * size, 2)).reshape(count, size, 2)
    hertz = np.maximum(np.fft.rfftfreq(size, 1 / RATE), 1)
    weight = 10 ** (np.interp(np.log(hertz), np.log([40, 120, 1000, 3000, 12000]), [-20, -3, 0, 3, 2]) / 10)
    spectrum = np.abs(np.fft.rfft(blocks, axis=1)) ** 2
    power = 2 * (spectrum * weight[:, None]).sum(axis=1).mean(axis=1) / size**2
    loud = power[power > power.max() / 100]
    return 10 * np.log10(loud.mean() + 1e-12)


def set_loudness(audio, decibels):
    """Makes a sound exactly this loud."""
    return audio * 10 ** ((decibels - get_loudness(audio)) / 20)


def fade_out(audio, length):
    """Lets the end of a sound fade to nothing."""
    count = min(len(audio), seconds(length))
    audio = audio.copy()
    audio[-count:] *= np.linspace(1, 0, count)[:, None] ** 2
    return audio


def write_mp3(audio, path, quality):
    """Writes a file that every browser can play. A lower `quality` number is better."""
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    data = np.clip(audio, -1, 1).astype("<f4")
    is_mono = np.allclose(data[:, 0], data[:, 1], atol=1e-4)
    data = data[:, :1] if is_mono else data
    channels = "1" if is_mono else "2"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", channels, "-i", "-",
         "-c:a", "libmp3lame", "-q:a", str(quality), "-map_metadata", "-1", str(path)],
        input=data.tobytes(), check=True,
    )
