"""Makes the music of the game: a song for the menus, one per planet, and two endings.

Usage: python3 apps/game/scripts/make-music.py [theme verdara ... won lost]
Songs are in sounds/songs.py. The music is played on recorded instruments and
belongs to this game; see sounds/instruments.py for where they come from.
Needs numpy, FluidSynth, ffmpeg and the sound set that comes with Minuet, or
another path to it in SOUNDFONT.
"""

import json
import sys
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path

import numpy as np

from sounds import arranger, dsp, songs
from sounds.instruments import play

OUTPUT = Path(__file__).resolve().parents[1] / "src" / "assets" / "music"
LENGTHS = OUTPUT / "lengths.json"
# Every song has this much of its own end before it and of its start after it.
# MP3 adds a little silence at both ends, so the game loops between the two.
MARGIN = 0.25
QUALITY = 5
LOUDNESS = -18
# How loud each group is, in decibels, and its tone.
GROUPS = {
    "drums": (-20, [(30, -30), (50, -13), (75, -6), (150, -1), (400, 0), (3000, 4), (12000, 5)]),
    "low": (-22, [(30, -30), (50, -12), (90, -4), (200, 1), (800, 3), (4000, 0)]),
    "body": (-19, [(60, -24), (180, -5), (400, -1), (2500, 1), (9000, 2)]),
    "lead": (-16.5, [(80, -24), (250, -1), (1500, 1), (4000, 1), (12000, 0)]),
}
ROOM_SHARES = {"drums": 0.16, "low": 0.05, "body": 0.3, "lead": 0.32}


def render(voice, tempo, count):
    """Plays one instrument. What rings on after the end is added to the start."""
    audio = play(voice.notes, voice.instrument, tempo)
    turns = int(np.ceil(len(audio) / count))
    audio = np.pad(audio, ((0, turns * count - len(audio)), (0, 0))).reshape(turns, count, 2).sum(axis=0)
    placed = audio.copy()
    placed[:, 0] *= min(1, 1 - voice.pan)
    placed[:, 1] *= min(1, 1 + voice.pan)
    return dsp.set_loudness(placed, voice.level - 20)


def mix(voices, tempo, count, room_length):
    """Plays all instruments and balances them."""
    with ThreadPoolExecutor(4) as pool:
        sounds = list(pool.map(lambda voice: render(voice, tempo, count), voices))
    room = dsp.make_room(room_length, 0.55)
    total = np.zeros((count, 2))
    for group, (loudness, tone) in GROUPS.items():
        members = [sound for voice, sound in zip(voices, sounds) if voice.group == group]
        if not members:
            continue
        audio = dsp.set_loudness(dsp.equalize(sum(members), tone), loudness)
        if group == "drums":
            audio = dsp.set_loudness(dsp.saturate(audio * 1.6, 1.4), loudness)
        total += dsp.add_room(audio, room, ROOM_SHARES[group], is_loop=True)
    return dsp.limit(dsp.set_loudness(total, LOUDNESS))


def make_song(name):
    """Makes one song that can be repeated forever. Returns its length in seconds."""
    song = songs.SONGS[name]
    for clash in arranger.find_clashes(song):
        print(f"{name}: a long note clashes with its chord in {clash}")
    count = dsp.seconds(arranger.BARS * arranger.BEATS * 60 / song.tempo)
    voices = arranger.Arranger(song, seed=len(name)).write()
    audio = mix(voices, song.tempo, count, song.room)
    margin = dsp.seconds(MARGIN)
    dsp.write_mp3(np.concatenate([audio[-margin:], audio, audio[:margin]]), OUTPUT / f"{name}.mp3", QUALITY)
    return count / dsp.RATE


ENDINGS = {
    # The first notes of the theme, but in a major key, up to a bright last chord.
    "won": {
        "scale": songs.MAJOR, "tempo": 104, "beats": 12,
        "melody": "1:1 1:1 1:2 5:4 | 6:2 5:1 6:1 7:4 | 1':8",
        "chords": [(0, 2, 1), (2, 2, 5), (4, 2, 4), (6, 2, 5), (8, 4, 1)],
        "drums": "X.xxX...X.......X.xxX...X.xxxxxxX...............",
        "lead": songs.TRUMPET, "allies": songs.HORNS,
    },
    # The same call, falling and alone.
    "lost": {
        "scale": songs.MINOR, "tempo": 72, "beats": 12,
        "melody": "5:3 4:1 3:4 | 2:3 3:1 1:4 | 1,:8",
        "chords": [(0, 4, 1), (4, 2, 4), (6, 2, 6), (8, 4, 1)],
        "drums": "X...............X...............X...............",
        "lead": songs.HORNS, "allies": songs.CELLO,
    },
}


def make_ending(name):
    """Makes the short music after a fight, which is played once."""
    plan = ENDINGS[name]
    song = songs.Song(
        tempo=plan["tempo"], root=38, scale=plan["scale"], chords="", melody="", bridge_chords="", bridge="",
        lead=plan["lead"], soloist=plan["allies"], figure="", figure_by=songs.STRINGS, bass="",
        bass_by=songs.CONTRABASS, drums={}, calm_drums={},
    )
    voice = arranger.Voice
    melody = arranger.read_melody(song, plan["melody"])
    sing = lambda key: [(start, length * 0.97, note + key, 112) for start, length, note in melody]
    chords = []
    for start, length, step in plan["chords"]:
        chord = [song.scale[(step - 1 + third) % 7] for third in (0, 2, 4)]
        chords += [(start, length * 0.98, key, 100) for key in arranger.spread([38 + note for note in chord], 60)]
        chords.append((start, length * 0.98, 38 + chord[0], 104))
    drums = [
        (step / 4, 0.5, 44, arranger.STRENGTH[mark]) for step, mark in enumerate(plan["drums"]) if mark != "."
    ]
    voices = [
        voice(plan["lead"], "lead", 0, 0, sing(62)),
        voice(plan["allies"], "lead", -2, -0.2, sing(50)),
        voice(songs.CHOIR, "body", 0, 0, chords),
        voice(songs.SLOW_STRINGS, "body", -1, 0, chords),
        voice((0, 116), "drums", 0, 0, drums),
        voice((8, 116), "drums", 0, 0, [note for note in drums if note[3] > 110]),
    ]
    if name == "won":
        voices.append(voice((128, 48), "drums", -7, 0, [(8, 4, 49, 110)]))
        voices.append(voice(songs.BRASS, "body", 0, 0, chords))
    # Silence after the last chord, in which the echo fades.
    count = dsp.seconds((plan["beats"] + 3) * 60 / plan["tempo"])
    dsp.write_mp3(dsp.fade_out(mix(voices, plan["tempo"], count, 3.2), 1.5), OUTPUT / f"{name}.mp3", QUALITY)


def make(name):
    """Makes one piece. Returns its name and, if it repeats, its length."""
    if name in ENDINGS:
        make_ending(name)
        return name, None
    return name, make_song(name)


def main():
    """Makes the pieces named on the command line, or all of them."""
    names = sys.argv[1:] or [*songs.SONGS, *ENDINGS]
    lengths = json.loads(LENGTHS.read_text()) if LENGTHS.exists() else {}
    with ProcessPoolExecutor(3) as pool:
        for name, length in pool.map(make, names):
            print(f"{name}: {(OUTPUT / f'{name}.mp3').stat().st_size / 1e6:.2f} MB")
            if length:
                lengths[name] = length
    LENGTHS.write_text(json.dumps({"margin": MARGIN, **lengths, "margin": MARGIN}, indent=2, sort_keys=True) + "\n")


if __name__ == "__main__":
    main()
