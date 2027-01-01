"""Plays notes on recorded instruments with FluidSynth.

The instruments are GeneralUser GS by S. Christian Collins, whose license allows
its use in any music, private or commercial. The game only contains the finished
recordings, never the instruments themselves.
"""

import os
import struct
import subprocess
import tempfile
from pathlib import Path

import numpy as np

from sounds.dsp import RATE

SOUNDFONT = os.environ.get("SOUNDFONT", "/usr/share/minuet/soundfonts/GeneralUser-v1.47.sf2")
TICKS = 480
DRUMS = 128


def _number(value):
    """Writes a number the way MIDI files do, seven bits at a time."""
    data = [value & 0x7F]
    while value := value >> 7:
        data.append(value & 0x7F | 0x80)
    return bytes(reversed(data))


def _make_midi(notes, instrument, tempo):
    """Makes a MIDI file with one instrument."""
    bank, program = instrument
    channel = 9 if bank == DRUMS else 0
    setup = [] if bank == DRUMS else [bytes([0xB0, 0, bank])]
    setup += [bytes([0xC0 | channel, program]), bytes([0xB0 | channel, 91, 0]), bytes([0xB0 | channel, 93, 0])]
    events = [(0, 0, message) for message in setup]
    for start, length, key, velocity in notes:
        velocity = int(np.clip(velocity, 1, 127))
        first = max(0, round(start * TICKS))
        events.append((first, 2, bytes([0x90 | channel, key, velocity])))
        events.append((max(first + 1, round((start + length) * TICKS)), 1, bytes([0x80 | channel, key, 0])))
    events.sort(key=lambda event: event[:2])
    track = b"\0\xff\x51\x03" + round(60_000_000 / tempo).to_bytes(3, "big")
    now = 0
    for at, _, message in events:
        track += _number(at - now) + message
        now = at
    track += b"\0\xff\x2f\0"
    header = b"MThd" + struct.pack(">IHHH", 6, 0, 1, TICKS)
    return header + b"MTrk" + struct.pack(">I", len(track)) + track


def play(notes, instrument, tempo=60.0, length=None):
    """Plays notes given as (start, length, key, velocity) in beats.

    `instrument` is (bank, program). Returns stereo samples, `length` seconds long.
    """
    with tempfile.TemporaryDirectory() as folder:
        score, sound = Path(folder, "score.mid"), Path(folder, "sound.raw")
        score.write_bytes(_make_midi(notes, instrument, tempo))
        subprocess.run(
            ["fluidsynth", "-ni", "-q", "-g", "0.4", "-r", str(RATE), "-R", "0", "-C", "0",
             "-T", "raw", "-O", "float", "-F", str(sound), SOUNDFONT, str(score)],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        audio = np.fromfile(sound, "<f4").reshape(-1, 2).astype(float)
    if length is None:
        return audio
    count = round(length * RATE)
    return np.pad(audio, ((0, max(0, count - len(audio))), (0, 0)))[:count]
