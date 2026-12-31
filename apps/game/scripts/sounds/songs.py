"""The music of the game, one song per planet and one for the menus.

Melodies are written as steps of the song's scale with a length in eighths:
`5:3` is the fifth step for three eighths. `'` is an octave higher, `,` an octave
lower, `#` raises by a semitone and `.` is a rest. `|` separates bars. Chords are
the step they stand on; `5#` is the chord that pulls back home in a minor key.

Rhythms have one character per sixteenth: `X` loud, `x` normal, `o` soft.
"""

from dataclasses import dataclass, field

MAJOR = (0, 2, 4, 5, 7, 9, 11)
MINOR = (0, 2, 3, 5, 7, 8, 10)
DORIAN = (0, 2, 3, 5, 7, 9, 10)
PHRYGIAN = (0, 1, 3, 5, 7, 8, 10)
DESERT = (0, 1, 4, 5, 7, 8, 10)

# Instruments as (bank, program) of the sound set.
CELESTE, BELLS, MARIMBA, TUBULAR = (0, 8), (0, 9), (0, 12), (0, 14)
HARPSICHORD, ORGAN, SITAR, KALIMBA = (0, 6), (0, 19), (0, 104), (0, 108)
OVERDRIVE, DISTORTION, SYNTH_BASS, SAW_BASS = (0, 29), (0, 30), (0, 38), (12, 38)
VIOLIN, CELLO, CONTRABASS, TREMOLO = (0, 40), (0, 42), (0, 43), (0, 44)
PIZZICATO, HARP, STRINGS, SLOW_STRINGS = (0, 45), (0, 46), (0, 48), (0, 49)
CHOIR, OOHS, SOLO_VOICE = (0, 52), (0, 53), (0, 85)
TRUMPET, TROMBONE, HORNS, BRASS = (0, 56), (0, 57), (0, 60), (0, 61)
PAN_FLUTE, SHAKUHACHI, SHENAI, FIDDLE = (0, 75), (0, 77), (0, 111), (0, 110)
SAW, SPACE_PAD, GLASS_PAD, DULCIMER = (0, 81), (0, 91), (0, 92), (0, 15)


@dataclass(frozen=True)
class Song:
    """Everything that makes one piece of music different from another."""

    tempo: float
    root: int
    """The deepest note of the scale, as a MIDI key around 36 to 45."""
    scale: tuple
    chords: str
    melody: str
    bridge_chords: str
    bridge: str
    lead: tuple
    """Plays the melody."""
    soloist: tuple
    """Plays the quiet part in the middle."""
    figure: str
    """A pattern of sixteenths that never stops. Digits are notes of the chord, from low to high."""
    figure_by: tuple
    bass: str
    bass_by: tuple
    drums: dict
    calm_drums: dict
    pad: tuple = CHOIR
    allies: tuple = HORNS
    """Join the melody when it returns."""
    guitar: str = ""
    """Rhythm of the electric guitar, for the wildest planets."""
    is_calm_at_first: bool = False
    """Starts without the war drums, for music that nobody fights to."""
    room: float = 2.2
    """How long the echo is, in seconds."""
    gains: dict = field(default_factory=dict)
    """Louder or softer parts, in decibels."""


# Rhythms shared by several songs. Every pattern is one or two bars long.
WAR = {
    "taiko": "X..x..x.X..x..x.X..x..x.X.x.x.xx",
    "boom": "X.......x.......X.......x...x...",
    "snare": "....X.......X.......X.......X.oo",
    "shaker": "x.o.x.o.x.o.x.o.",
}
MARCH = {
    "taiko": "X...x.x.X...x...X...x.x.X.x.x.x.",
    "boom": "X.......X.......X.......X.......",
    "field": "X.oox.ooX.ooxoxoX.oox.ooX.xxxoxx",
}
ROCK = {
    "kick": "X.x...x.X.x...x.X.x...x.X.xx..x.",
    "backbeat": "....X.......X.......X.......X..o",
    "hat": "x.o.x.o.x.o.x.o.",
    "taiko": "X.....x...x.....X.....x...x.x.x.",
}
HEARTBEAT = {"boom": "X..x............X..x............", "taiko": "........o.o.............o.o.o.oo"}

SONGS = {
    # The game itself: a horn call over slow drums, first alone, then everyone.
    "theme": Song(
        tempo=92, root=38, scale=MINOR,
        chords="1 6 3 7 1 6 4 5#",
        melody="1:3 5:1 5:4 | 6:3 5:1 3:4 | 3:3 5:1 7:4 | 7:3 4:1 2:4 | "
        "1':3 7:1 5:4 | 6:4 1':4 | 6:3 5:1 4:4 | 5:4 #7:4",
        bridge_chords="6 7 1 3 4 6 5# 5#",
        bridge="3:4 6:4 | 4:4 7:4 | 5:8 | 7:4 5:4 | 6:4 4:4 | 1':4 6:4 | 5:8 | #7:8",
        lead=HORNS, soloist=CELLO, allies=TRUMPET,
        figure="0.2.1.2.0.2.1.2.", figure_by=STRINGS,
        bass="0.......0.......", bass_by=CONTRABASS,
        drums={"taiko": "X.....x.X.......X.....x.X...x.xx", "boom": "X.......x.......X.......x......."},
        calm_drums=HEARTBEAT, is_calm_at_first=True, room=3.4,
    ),
    # Jungle: wooden bars, flute and hand drums.
    "verdara": Song(
        tempo=126, root=38, scale=DORIAN,
        chords="1 1 7 4 1 1 7 1",
        melody="1:2 2:1 3:1 5:4 | 6:2 5:1 3:1 5:4 | 4:3 5:1 4:2 2:2 | 1':3 7:1 6:4 | "
        "5:2 6:1 7:1 1':4 | 7:2 5:1 3:1 5:4 | 4:2 3:1 2:1 4:2 7,:2 | 1:6 .:2",
        bridge_chords="3 7 4 1 3 7 4 5",
        bridge="5:4 3:4 | 4:4 2:4 | 6:4 4:2 6:2 | 5:8 | 7:4 5:4 | 4:4 2:4 | 6:4 1':4 | 2':8",
        lead=PAN_FLUTE, soloist=SHAKUHACHI,
        figure="0.12.10.2.31.20.", figure_by=MARIMBA,
        bass="0..0..0.0..0..1.", bass_by=CONTRABASS,
        drums={**WAR, "conga": "x.ox.xo.x.ox.xoo"},
        calm_drums={"conga": "x.ox.xo.x.ox.xoo", "boom": "X...............", "shaker": "o.o.o.o."},
    ),
    # Lava: a heavy guitar riff and low brass.
    "agnis": Song(
        tempo=150, root=36, scale=PHRYGIAN,
        chords="1 1 2 1 1 7 2 1",
        melody="1:3 1:1 2:2 1:2 | 5:3 4:1 3:2 1:2 | 2:3 4:1 6:4 | 5:6 .:2 | "
        "1':3 7:1 5:2 3:2 | 4:3 2:1 7,:4 | 2:2 4:2 6:2 4:2 | 1:6 .:2",
        bridge_chords="6 7 1 1 6 7 2 2",
        bridge="1':4 6:4 | 7:4 4:4 | 5:8 | 3:4 1:4 | 6:4 1':4 | 7:4 2':4 | 2':4 6:4 | 4:8",
        lead=BRASS, soloist=TROMBONE, allies=TROMBONE,
        figure="0.0.2.0.1.0.2.1.", figure_by=STRINGS,
        bass="0.00.0000.00.000", bass_by=SAW_BASS,
        drums=ROCK, calm_drums=HEARTBEAT, guitar="X.xx.xX.x.xx.xx.",
    ),
    # Moon: a violin in the night, with harp and choir.
    "noctis": Song(
        tempo=132, root=45, scale=MINOR,
        chords="1 6 4 5# 1 6 5# 1",
        melody="5:3 6:1 5:2 3:2 | 3:2 4:2 3:2 1:2 | 4:3 5:1 6:2 4:2 | 5:4 #7:4 | "
        "1':3 2':1 3':2 1':2 | 6:3 5:1 3:2 1:2 | 2:2 #7,:2 2:2 5:2 | 1:6 .:2",
        bridge_chords="3 7 4 5# 6 3 4 5#",
        bridge="5:4 3:4 | 4:4 2:4 | 6:4 4:4 | 5:8 | 1':4 6:4 | 5:4 3:4 | 4:4 6:4 | #7:8",
        lead=VIOLIN, soloist=SOLO_VOICE, allies=STRINGS,
        figure="0.1.2.3.4.3.2.1.", figure_by=HARP,
        bass="0..0..0.0..0..0.", bass_by=PIZZICATO,
        drums=WAR, calm_drums=HEARTBEAT, room=3.0,
    ),
    # Desert: a shenai over plucked strings and frame drums.
    "kharun": Song(
        tempo=128, root=40, scale=DESERT,
        chords="1 1 2 1 1 7 2 1",
        melody="1:2 2:1 3:1 5:4 | 6:1 5:1 4:1 3:1 5:4 | 4:3 5:1 6:2 4:2 | 3:1 2:1 1:6 | "
        "5:2 6:1 5:1 1':4 | 7:2 6:1 5:1 4:4 | 4:1 3:1 2:2 6,:2 2:2 | 1:6 .:2",
        bridge_chords="4 4 1 1 7 2 1 1",
        bridge="6:4 4:4 | 1':4 6:4 | 5:8 | 3:4 5:4 | 4:4 2:4 | 6:4 4:4 | 5:4 3:4 | 1':8",
        lead=SHENAI, soloist=FIDDLE, allies=STRINGS,
        figure="0.12.12.0.12.121", figure_by=SITAR,
        bass="0..0..0.0...0.0.", bass_by=CONTRABASS,
        drums={
            "taiko": "X..x..X.x..x..x.X..x..X.x.xxx.x.",
            "conga": "x.oxo.xox.oxo.xo",
            "tambourine": "..x...x...x...x.",
            "boom": "X.......X.......",
        },
        calm_drums={"conga": "x..o..x.o...x...", "tambourine": "....x.......x...", "boom": "X..............."},
    ),
    # Blood: a dark dance for harpsichord and strings.
    "raktis": Song(
        tempo=146, root=43, scale=MINOR,
        chords="1 5# 1 6 4 1 5# 1",
        melody="1:2 3:2 5:2 3:2 | 2:3 #7,:1 5:4 | 3:2 5:2 1':2 5:2 | 6:4 3:4 | "
        "4:2 6:2 1':2 6:2 | 5:3 4:1 3:2 1:2 | 2:2 5:2 #7:2 2':2 | 1':6 .:2",
        bridge_chords="6 3 7 1 4 1 5# 5#",
        bridge="3:4 6:4 | 5:4 7:4 | 4:4 2:4 | 3:8 | 6:4 4:4 | 5:4 3:4 | 2:4 5:4 | #7:8",
        lead=TREMOLO, soloist=CELLO, allies=TRUMPET, pad=CHOIR,
        figure="0121321201213212", figure_by=HARPSICHORD,
        bass="0...0.0.0...0.0.", bass_by=CELLO,
        drums=WAR, calm_drums=HEARTBEAT, room=2.8,
    ),
    # Ice: wide and slow, with bells like icicles.
    "himara": Song(
        tempo=120, root=35, scale=MINOR,
        chords="1 6 3 7 1 6 7 1",
        melody="5:6 4:1 3:1 | 3:6 1:2 | 5:3 7:1 5:4 | 4:6 2:2 | "
        "1':6 7:1 5:1 | 6:4 3:4 | 4:3 3:1 2:4 | 1:6 .:2",
        bridge_chords="4 1 6 7 4 3 6 5",
        bridge="6:8 | 5:4 3:4 | 1':4 6:4 | 7:8 | 6:4 4:4 | 5:4 7:4 | 3':4 1':4 | 2':8",
        lead=HORNS, soloist=SHAKUHACHI, allies=STRINGS, pad=OOHS,
        figure="3.1.2.1.4.1.2.1.", figure_by=CELESTE,
        bass="0.....0.0.......", bass_by=CONTRABASS,
        drums={
            "taiko": "X.....x...x.X...X.....x.x.x.X.xx",
            "boom": "X...............X.......x.......",
            "snare": "........X...............X.......",
            "shaker": "o.o.x.o.o.o.x.o.",
        },
        calm_drums=HEARTBEAT, room=3.6,
    ),
    # Eclipse: machines and choir, very low.
    "umbra": Song(
        tempo=140, root=37, scale=PHRYGIAN,
        chords="1 1 2 7 1 6 2 1",
        melody="1:6 2:2 | 1:4 5,:4 | 2:6 4:2 | 2:4 7,:4 | 5:6 6:2 | 3:4 1:4 | 4:3 3:1 2:4 | 1:6 .:2",
        bridge_chords="6 2 7 1 6 4 2 2",
        bridge="3:8 | 4:4 2:4 | 4:4 7:4 | 5:8 | 6:4 3:4 | 4:4 6:4 | 2':8 | 6:8",
        lead=HORNS, soloist=SOLO_VOICE, allies=SAW,
        figure="0.0.1.0.2.0.1.0.", figure_by=SAW_BASS,
        bass="0.....0...0.....", bass_by=SYNTH_BASS,
        drums={
            "kick": "X.....x...x.....X.....x...x...x.",
            "backbeat": "........X...............X.....oo",
            "hat": "o.x.o.x.o.x.o.x.",
            "taiko": "X.......x...x...X.......x...x.x.",
        },
        calm_drums=HEARTBEAT, pad=CHOIR, room=3.0,
    ),
    # Sky: a bright and noble march.
    "celestia": Song(
        tempo=138, root=38, scale=MAJOR,
        chords="1 5 6 4 1 5 4 1",
        melody="1:3 1:1 3:2 5:2 | 5:3 4:1 2:4 | 3:3 2:1 1:2 6,:2 | 4:3 5:1 6:4 | "
        "5:3 5:1 1':2 3':2 | 2':3 1':1 7:4 | 6:2 4:2 1':2 6:2 | 1':6 .:2",
        bridge_chords="6 4 1 5 6 4 5 5",
        bridge="3:4 1:4 | 4:4 6:4 | 5:8 | 7:4 5:4 | 1':4 3':4 | 1':4 6:4 | 7:8 | 2':8",
        lead=TRUMPET, soloist=OOHS, allies=HORNS,
        figure="0.21.2.10.21.2.3", figure_by=STRINGS,
        bass="0...0...0...0.0.", bass_by=CONTRABASS,
        drums=MARCH, calm_drums={"boom": "X.......x.......", "field": "o.......o.....oo"}, room=2.8,
    ),
    # Storm: the fastest one, guitar and racing strings.
    "vajra": Song(
        tempo=160, root=42, scale=MINOR,
        chords="1 7 6 7 1 3 7 1",
        melody="1:1 1:1 3:1 4:1 5:2 3:2 | 4:2 2:2 7,:2 2:2 | 1:1 3:1 6:2 5:2 3:2 | 4:2 5:1 4:1 2:4 | "
        "5:1 5:1 7:1 1':1 1':2 5:2 | 7:2 5:2 3:2 5:2 | 4:1 5:1 4:1 2:1 7:2 2':2 | 1':6 .:2",
        bridge_chords="6 7 1 1 4 3 7 5",
        bridge="3:4 6:4 | 4:4 7:4 | 5:8 | 1':4 5:4 | 6:4 1':4 | 7:4 5:4 | 2':4 7:4 | 2':8",
        lead=OVERDRIVE, soloist=VIOLIN, allies=BRASS,
        figure="0102010301020132", figure_by=STRINGS,
        bass="0.0.0.0.0.0.0.0.", bass_by=SAW_BASS,
        drums=ROCK, calm_drums=HEARTBEAT, guitar="X.x.X.x.X.xxX.x.",
    ),
    # Church: organ, bells and a hymn.
    "sanctum": Song(
        tempo=130, root=38, scale=MINOR,
        chords="1 4 5# 1 6 4 5# 1",
        melody="5:4 3:2 5:2 | 4:4 6:4 | 5:2 4:1 2:1 #7,:4 | 1:4 5:4 | "
        "1':4 6:2 1':2 | 6:3 5:1 4:4 | 2:2 5:2 #7:4 | 1':6 .:2",
        bridge_chords="3 7 6 4 1 6 5# 5#",
        bridge="7:4 5:4 | 4:4 2:4 | 3:4 1:4 | 4:8 | 5:4 1':4 | 6:4 3:4 | 5:8 | #7:8",
        lead=TROMBONE, soloist=OOHS, allies=TRUMPET,
        figure="0121012103210121", figure_by=ORGAN,
        bass="0.......0...0...", bass_by=CONTRABASS,
        drums=MARCH, calm_drums={**HEARTBEAT, "church": "X..............."}, room=3.8,
    ),
}
