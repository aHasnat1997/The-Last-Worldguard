"""Turns a song into the notes of every instrument.

Every song has four parts of eight bars, and then starts again:
rhythm, melody, a quiet part that grows, and the melody with everyone.
"""

import re
from dataclasses import dataclass

import numpy as np

from sounds import songs
from sounds.instruments import DRUMS

BARS = 32
BEATS = 4
PART = 8
RHYTHM, MELODY, QUIET, FINALE = range(4)
STRENGTH = {"X": 118, "x": 88, "o": 56}
POWER_KIT, ORCHESTRA_KIT = (DRUMS, 16), (DRUMS, 48)
# What each drum is played on, and its key.
DRUM_VOICES = {
    "taiko": ((0, 116), 48),
    "boom": ((8, 116), 40),
    "kick": (POWER_KIT, 36),
    "backbeat": (POWER_KIT, 40),
    "hat": (POWER_KIT, 42),
    "snare": (ORCHESTRA_KIT, 38),
    "field": (ORCHESTRA_KIT, 40),
    "shaker": ((DRUMS, 0), 70),
    "conga": ((DRUMS, 0), 63),
    "tambourine": ((DRUMS, 0), 54),
    "church": ((8, 14), 50),
}
# The key around which each instrument sounds best.
CENTERS = {
    songs.HORNS: 62, songs.TRUMPET: 69, songs.TROMBONE: 57, songs.BRASS: 62, songs.CELLO: 57,
    songs.VIOLIN: 76, songs.TREMOLO: 70, songs.STRINGS: 76, songs.PAN_FLUTE: 76, songs.SHAKUHACHI: 74,
    songs.SHENAI: 72, songs.FIDDLE: 74, songs.SOLO_VOICE: 69, songs.OOHS: 69, songs.OVERDRIVE: 66,
    songs.SAW: 69,
}


@dataclass
class Voice:
    """One instrument and everything it plays."""

    instrument: tuple
    group: str
    """drums, low, body or lead. Groups are balanced against each other."""
    level: float
    """Loudness next to the other instruments, in decibels."""
    pan: float
    notes: list


def read_step(song, text):
    """Finds the distance of a note such as `#7,` from the root, in semitones."""
    step = int(re.search(r"\d", text).group()) - 1
    return song.scale[step] + 12 * (text.count("'") - text.count(",")) + text.count("#")


def read_melody(song, text):
    """Reads a melody. Returns (start, length, semitones) with times in beats."""
    notes = []
    for bar, content in enumerate(text.split("|")):
        at = 0
        for token in content.split():
            name, length = token.split(":")
            if name != ".":
                notes.append((bar * BEATS + at / 2, int(length) / 2, read_step(song, name)))
            at += int(length)
        if at != 8:
            raise ValueError(f"Bar {bar + 1} has {at} eighths instead of 8: {content}")
    return notes


def read_chords(song, text):
    """Reads chords. Returns the three notes of each as semitones above the root."""
    chords = []
    for name in text.split():
        step = int(name[0]) - 1
        chord = [song.scale[(step + third) % 7] + 12 * ((step + third) // 7) for third in (0, 2, 4)]
        if name.endswith("#"):
            chord[1] += 1
        chords.append(chord)
    if len(chords) != PART:
        raise ValueError(f"Expected {PART} chords: {text}")
    return chords


def spread(chord, center):
    """Lays the notes of a chord close around a key, so changes sound smooth."""
    return sorted(note + 12 * round((center - note) / 12) for note in chord)


class Arranger:
    """Writes the notes of one song."""

    def __init__(self, song, seed):
        self.song = song
        self.random = np.random.default_rng(seed)
        self.chords = read_chords(song, song.chords)
        self.bridge_chords = read_chords(song, song.bridge_chords)
        self.voices = {}

    def add(self, name, instrument, group, level, pan, notes):
        """Gives notes to an instrument. Nobody plays exactly on time or equally loud."""
        voice = self.voices.setdefault(name, Voice(instrument, group, level + self.song.gains.get(name, 0), pan, []))
        for start, length, key, velocity in notes:
            late = self.random.normal(0, 0.008) if start > 0 else 0
            voice.notes.append((max(0, start + late), length, int(key), velocity * self.random.uniform(0.93, 1.04)))

    def get_chord(self, bar):
        """Finds the chord of a bar."""
        chords = self.bridge_chords if bar // PART == QUIET else self.chords
        return chords[bar % PART]

    def write_drums(self):
        """Drums: calm in the quiet part, with a run into every new part."""
        loud = {"taiko": 0, "boom": -1, "kick": 0, "backbeat": -2, "hat": -13, "snare": -5, "field": -4,
                "shaker": -14, "conga": -7, "tambourine": -13, "church": -6}
        pans = {"hat": 0.3, "shaker": -0.35, "conga": 0.3, "tambourine": 0.4, "snare": -0.1, "field": 0.1}
        for bar in range(BARS):
            part = bar // PART
            is_calm = part == QUIET or (self.song.is_calm_at_first and part < FINALE)
            patterns = self.song.calm_drums if is_calm else self.song.drums
            growth = 0.75 + 0.25 * (bar % PART) / PART if part == QUIET else 1
            is_fill = bar % PART == PART - 1
            for name, pattern in patterns.items():
                instrument, key = DRUM_VOICES[name]
                notes = []
                for step in range(16):
                    mark = pattern[(bar * 16 + step) % len(pattern)]
                    if mark == "." or (is_fill and step >= 8 and name in ("backbeat", "taiko")):
                        continue
                    deep = key - 4 if name == "taiko" and mark == "X" else key
                    notes.append((bar * BEATS + step / 4, 0.5, deep, STRENGTH[mark] * growth))
                self.add(name, instrument, "drums", loud[name], pans.get(name, 0), notes)
            if is_fill:
                self.write_fill(bar, is_big=part == QUIET)
        for part in range(4):
            if part != QUIET and not (self.song.is_calm_at_first and part == RHYTHM):
                self.add("crash", (DRUMS, 48), "drums", -8, -0.2, [(part * PART * BEATS, 4, 49, 105)])
        self.add("reverse", (0, 119), "drums", -9, 0.2, [((FINALE * PART - 1) * BEATS + 1, 3, 60, 100)])

    def write_fill(self, bar, is_big):
        """A run on the drums at the end of a part. The one before the finale is longer."""
        first = -16 if is_big else 8
        steps = range(first, 16)
        run = []
        for step in steps:
            growth = (step - first) / (16 - first)
            key = 55 - 3 * int(4 * growth)
            run.append((bar * BEATS + step / 4, 0.4, key, 58 + 60 * growth))
        self.add("fill", (0, 116), "drums", -2, 0.1, run)

    def write_low(self):
        """The bass, and the guitar on wild planets."""
        for bar in range(BARS):
            part = bar // PART
            root = self.song.root + self.get_chord(bar)[0]
            root -= 12 if root > 45 else 0
            if part == QUIET or (self.song.is_calm_at_first and part == RHYTHM):
                self.add("bass", self.song.bass_by, "low", 0, 0, [(bar * BEATS, 3.8, root, 78)])
                continue
            for step, mark in enumerate(self.song.bass):
                if mark != ".":
                    lift = 7 if mark == "1" else 0
                    loud = 108 if step % 4 == 0 else 90
                    self.add("bass", self.song.bass_by, "low", 0, 0, [(bar * BEATS + step / 4, 0.45, root + lift, loud)])
            for step, mark in enumerate(self.song.guitar):
                if mark != ".":
                    length = 0.42 if mark == "X" else 0.2
                    at = bar * BEATS + step / 4
                    chord = [(at, length, root + lift, STRENGTH[mark]) for lift in (0, 7, 12)]
                    self.add("guitar left", songs.DISTORTION, "low", -4, -0.75, chord)
                    self.add("guitar right", songs.DISTORTION, "low", -4, 0.75, chord)

    def write_figure(self):
        """The pattern that keeps running, doubled by short strings in the loud parts."""
        center = 48 if self.song.figure_by == songs.SAW_BASS else 64
        for bar in range(BARS):
            part = bar // PART
            low, middle, high = (self.song.root + note for note in self.get_chord(bar))
            shift = 12 * round((center - low) / 12)
            ladder = [low, middle, high, low + 12, middle + 12]
            soft = 0.72 if part == QUIET else 1
            for step, mark in enumerate(self.song.figure):
                if mark == ".":
                    continue
                at = bar * BEATS + step / 4
                loud = (104 if step % 4 == 0 else 82) * soft
                key = ladder[int(mark)] + shift
                self.add("figure", self.song.figure_by, "body", -1, 0.3, [(at, 0.24, key, loud)])
                if part in (MELODY, FINALE) and step % 2 == 0:
                    self.add("short strings", songs.STRINGS, "body", -3, -0.3, [(at, 0.3, key - 12, loud)])

    def write_pads(self):
        """Long chords, and brass that marks each change in the loud parts."""
        for bar in range(BARS):
            part = bar // PART
            chord = [self.song.root + note for note in self.get_chord(bar)]
            loud = {RHYTHM: 62, MELODY: 66, QUIET: 74, FINALE: 98}[part]
            wide = spread(chord, 60)
            self.add("pad", self.song.pad, "body", -1, 0, [(bar * BEATS, 3.95, key, loud) for key in wide])
            self.add("strings", songs.SLOW_STRINGS, "body", -3, 0, [(bar * BEATS, 3.95, key, loud) for key in spread(chord, 67)])
            is_marked = part == FINALE or (part == RHYTHM and bar % PART >= 4 and not self.song.is_calm_at_first)
            if is_marked:
                stab = [(bar * BEATS, 1.6, key, 104) for key in spread(chord, 55)]
                self.add("brass", songs.BRASS, "body", -3, -0.1, stab)

    def write_melody(self):
        """The melody, first by one instrument and at the end by all of them."""
        melody = read_melody(self.song, self.song.melody)
        bridge = read_melody(self.song, self.song.bridge)
        self.sing("lead", self.song.lead, melody, MELODY, 104, 0, 0)
        self.sing("soloist", self.song.soloist, bridge, QUIET, 88, -1, 0.1)
        self.sing("lead", self.song.lead, melody, FINALE, 116, 0, 0)
        self.sing("allies", self.song.allies, melody, FINALE, 108, -2, -0.25)
        self.sing("high strings", songs.STRINGS, melody, FINALE, 104, -4, 0.25)
        self.sing("high strings", songs.STRINGS, bridge, QUIET, 60, -4, 0.25)

    def sing(self, name, instrument, melody, part, loud, level, pan):
        """Lets an instrument play a melody in its best range."""
        middle = np.mean([key for _, _, key in melody]) + self.song.root
        shift = self.song.root + 12 * round((CENTERS[instrument] - middle) / 12)
        first = part * PART * BEATS
        notes = [
            (first + start, length * 0.97, key + shift, loud + (6 if start % 4 == 0 else 0))
            for start, length, key in melody
        ]
        self.add(name, instrument, "lead", level, pan, notes)

    def write(self):
        """Writes every part of the song."""
        self.write_drums()
        self.write_low()
        self.write_figure()
        self.write_pads()
        self.write_melody()
        return list(self.voices.values())


def find_clashes(song):
    """Lists long melody notes a semitone away from a note of their chord. They sound wrong."""
    clashes = []
    for label, text, names in (("melody", song.melody, song.chords), ("bridge", song.bridge, song.bridge_chords)):
        chords = read_chords(song, names)
        for start, length, key in read_melody(song, text):
            chord = {note % 12 for note in chords[int(start // BEATS)]}
            is_near = {(key + 1) % 12, (key - 1) % 12} & chord
            if key % 12 not in chord and is_near and length >= 1.5:
                clashes.append(f"{label} bar {int(start // BEATS) + 1}, beat {start % BEATS + 1:g}")
    return clashes
