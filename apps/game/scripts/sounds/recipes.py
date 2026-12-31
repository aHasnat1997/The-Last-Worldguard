"""The action sounds. Each one is built from layers, like in a film.

A good punch is a short crack, a full slap and a deep push at the same moment.
Layers are made here from noise and tones, or played on recorded drums.
"""

import numpy as np

from sounds.dsp import RATE, add_room, equalize, fade_out, make_room, saturate, seconds, stereo
from sounds.instruments import DRUMS, play

SMALL_ROOM, HALL = make_room(0.5, 0.5, seed=2), make_room(2.2, 0.4, seed=3)


class Workshop:
    """Makes layers. Each variant has its own seed, so no two sound the same."""

    def __init__(self, seed):
        self.random = np.random.default_rng(seed)
        self.shift = 2 ** (self.random.uniform(-1.2, 1.2) / 12)

    def tone(self, start, end, length, fall=5.0, bend=4.0):
        """A round tone whose pitch drops quickly and which then fades. The body of every hit."""
        time = np.arange(seconds(length)) / RATE
        share = time / length
        pitch = (end + (start - end) * np.exp(-bend * 3 * share)) * self.shift
        wave = np.sin(2 * np.pi * np.cumsum(pitch) / RATE)
        # The rounded wave gets overtones, which small speakers can play.
        return stereo(np.tanh(wave * 2.2) * np.exp(-fall * share) * np.minimum(1, time / 0.0015))

    def noise(self, low, high, length, fall=5.0, attack=0.001):
        """Noise between two pitches that starts at once and fades."""
        count = seconds(length)
        time = np.arange(count) / RATE
        noise = self.random.standard_normal((count, 2))
        band = equalize(noise, [(low / 2.5, -50), (low * self.shift, 0), (high * self.shift, 0), (high * 2.5, -50)])
        # Without its rare peaks, noise is dense enough to be heard next to a deep tone.
        band = saturate(band / band.std() * 0.8, 1.5)
        return band * (np.exp(-fall * time / length) * np.minimum(1, time / attack))[:, None]

    def whoosh(self, pitches, length, width=0.55, peak=0.55, sharpness=2.2):
        """Air that is cut. The pitch follows `pitches` and the loudness swells up to `peak`."""
        size, hop = 1024, 256
        count = seconds(length)
        noise = self.random.standard_normal((count + size * 2, 2))
        window = np.hanning(size + 1)[:-1]
        frequencies = np.maximum(np.fft.rfftfreq(size, 1 / RATE), 20)
        result = np.zeros_like(noise)
        for start in range(0, count + size, hop):
            share = min(1, start / count)
            center = np.exp(np.interp(share, np.linspace(0, 1, len(pitches)), np.log(pitches))) * self.shift
            shape = np.exp(-(np.log(frequencies / center) ** 2) / (2 * width**2))
            piece = np.fft.rfft(noise[start : start + size] * window[:, None], axis=0)
            result[start : start + size] += np.fft.irfft(piece * shape[:, None], size, axis=0) * window[:, None]
        result = result[size // 2 : size // 2 + count]
        share = np.arange(count) / count
        rise = np.clip(share / peak, 0, 1) ** sharpness
        fall = np.clip((1 - share) / (1 - peak), 0, 1) ** sharpness
        result *= np.minimum(rise, fall)[:, None]
        return result / np.abs(result).max()

    def ring(self, pitches, length, falls):
        """Something hard that rings, such as metal, stone or ice."""
        time = np.arange(seconds(length)) / RATE
        result = np.zeros((len(time), 2))
        for pitch, fall in zip(pitches, falls):
            phase = self.random.uniform(0, 2 * np.pi)
            wave = np.sin(2 * np.pi * pitch * self.shift * self.random.uniform(0.99, 1.01) * time + phase)
            result += stereo(wave * np.exp(-fall * time), self.random.uniform(-0.5, 0.5))
        return result * np.minimum(1, time / 0.001)[:, None] / len(pitches)

    def crumbs(self, low, high, length, count, size=0.02, late=1.6):
        """Many little pieces: falling stones, breaking ice or crackling fire."""
        result = np.zeros((seconds(length), 2))
        for _ in range(count):
            at = int(self.random.random() ** late * (len(result) - seconds(size) - 1))
            pitch = np.exp(self.random.uniform(np.log(low), np.log(high)))
            piece = self.noise(pitch, pitch * 1.4, size * self.random.uniform(0.5, 1), 6)
            loud = self.random.uniform(0.2, 1) * (1 - 0.7 * at / len(result))
            sides = np.array([1 + (pan := self.random.uniform(-0.8, 0.8)), 1 - pan])
            result[at : at + len(piece)] += piece * loud * sides
        return result

    def spark(self, length, pitch=90, peak=0.1):
        """Electricity: a harsh buzz that jumps around and breaks up."""
        count = seconds(length)
        time = np.arange(count) / RATE
        steps = max(2, int(length * 90))
        corners = np.linspace(0, count, steps)
        wander = np.interp(np.arange(count), corners, self.random.uniform(0.6, 1.9, steps))
        breaks = np.interp(np.arange(count), corners, self.random.random(steps) ** 1.7)
        phase = np.cumsum(pitch * self.shift * wander) / RATE
        buzz = (phase % 1) * 2 - 1
        hiss = self.random.standard_normal(count) * (np.abs(buzz) > 0.75)
        share = time / length
        shape = np.minimum(1, share / peak) * np.exp(-3.2 * np.maximum(0, share - peak))
        sound = equalize(stereo((buzz * 0.6 + hiss) * breaks * shape), [(150, -30), (700, -4), (2500, 0), (7000, 0), (15000, -18)])
        return sound / np.abs(sound).max()

    def fire(self, length, peak=0.25):
        """Burning air: a deep rush that flickers, with crackles."""
        count = seconds(length)
        rush = self.whoosh((220, 700, 380, 160), length, width=0.8, peak=peak, sharpness=1.4)
        corners = np.linspace(0, count, max(3, int(length * 38)))
        flicker = np.interp(np.arange(count), corners, self.random.uniform(0.45, 1, len(corners)))
        return saturate(rush * flicker[:, None] * 2, 1.5) + self.crumbs(1500, 6000, length, int(length * 45), 0.012, 1.1) * 0.35

    def crystal(self, length, notes=7, rise=True):
        """Ice that forms or bursts: bright bells one after another."""
        result = np.zeros((seconds(length), 2))
        pitches = np.geomspace(1500, 5200, notes) if rise else np.geomspace(4800, 1300, notes)
        for index, pitch in enumerate(pitches):
            at = seconds(length * 0.45 * index / notes)
            piece = self.ring([pitch, pitch * 2.76, pitch * 5.4], length - at / RATE, [14, 22, 30])
            result[at : at + len(piece)] += piece[: len(result) - at]
        return result / np.abs(result).max()

    def drum(self, instrument, key, length, velocity=120):
        """One beat on a recorded drum."""
        sound = play([(0, 0.6, key + int(self.random.integers(-1, 2)) * (instrument[0] != DRUMS), velocity)], instrument, 60, length)
        # The recording starts a moment late, and a hit must be exact.
        first = int(np.argmax(np.abs(sound).max(axis=1) > np.abs(sound).max() * 0.05))
        sound = np.roll(sound, -first, axis=0)
        sound[len(sound) - first :] = 0
        return sound / np.abs(sound).max()


def layer(length, *layers):
    """Puts layers together, each given as (sound, loudness) or (sound, loudness, start).

    Every layer fades to nothing, because one that just stops makes a click.
    """
    result = np.zeros((seconds(length), 2))
    for sound, loud, *start in layers:
        first = seconds(start[0]) if start else 0
        piece = sound[: max(0, len(result) - first)]
        piece = fade_out(piece, len(piece) / RATE * 0.4)
        result[first : first + len(piece)] += piece * loud
    return result


def color(audio, points):
    """Changes the tone of a sound that is not a loop. The silence keeps its start away from its end."""
    space = 4096
    return equalize(np.pad(audio, ((space, space), (0, 0))), points)[space:-space]


def finish(audio, drive=1.6, room=None, amount=0.12, peak=0.95):
    """Makes the layers into one sound: glued, placed in a room and as loud as allowed."""
    audio = color(audio, [(40, -5), (90, -4), (250, 0), (900, 3), (3500, 5), (10000, 3)])
    audio = saturate(audio / np.abs(audio).max(), drive)
    if room is not None:
        audio = add_room(audio, room, amount)
    audio = color(audio, [(22, -40), (35, 0), (15000, 0), (19000, -20)])
    audio = fade_out(audio, min(0.3, len(audio) / RATE / 3))
    audio /= np.abs(audio).max()
    heard = np.nonzero(np.abs(audio).max(axis=1) > 0.002)[0]
    return audio[: heard[-1] + 1] * peak


TAIKO, CONCERT_DRUM, KIT, ORCHESTRA = (0, 116), (8, 116), (DRUMS, 16), (DRUMS, 48)


def hit_light(w):
    """A quick punch: crack and slap."""
    return finish(layer(0.24, (w.noise(2500, 7000, 0.02, 5), 0.7), (w.noise(700, 2600, 0.09, 6), 0.9),
                        (w.tone(260, 85, 0.16, 5), 1.0)), 2.4, SMALL_ROOM, 0.05)


def hit_heavy(w):
    """A blow with the whole body behind it."""
    return finish(layer(0.5, (w.noise(2000, 8000, 0.03, 5), 0.8), (w.noise(350, 1900, 0.17, 6), 1.0),
                        (w.tone(210, 52, 0.36, 5), 1.3), (w.drum(TAIKO, 45, 0.45), 0.6),
                        (w.crumbs(900, 3500, 0.35, 10), 0.25, 0.04)), 2.8, SMALL_ROOM, 0.08)


def hit_power(w):
    """The impact of a power: a small explosion."""
    return finish(layer(1.0, (w.noise(1500, 9000, 0.05, 5), 0.8), (w.noise(180, 1500, 0.4, 6), 1.0),
                        (w.tone(170, 38, 0.8, 5), 1.5), (w.drum(CONCERT_DRUM, 38, 0.9), 0.7),
                        (w.crumbs(600, 3500, 0.7, 26), 0.35, 0.05)), 3.0, HALL, 0.05)


def hit_super(w):
    """The impact of a super move: everything shakes."""
    return finish(layer(1.9, (w.noise(1200, 9000, 0.08, 5), 0.9), (w.noise(90, 1200, 0.9, 6), 1.0),
                        (w.tone(150, 30, 1.5, 4.5), 1.7), (w.drum(CONCERT_DRUM, 36, 1.7), 0.8),
                        (w.drum(ORCHESTRA, 49, 1.8), 0.35), (w.crumbs(400, 3000, 1.4, 60), 0.4, 0.08)), 3.2, HALL, 0.08)


def guard(w):
    """A blocked hit: hard and short, clearly not a hit on the body."""
    return finish(layer(0.42, (w.noise(2500, 9000, 0.018, 5), 0.8), (w.tone(330, 150, 0.12, 6), 0.8),
                        (w.ring([640, 1130, 1790, 2870, 4100], 0.36, [16, 20, 24, 30, 38]), 1.5)), 1.8, SMALL_ROOM, 0.07)


def swing_light(w):
    """An arm through the air."""
    return finish(w.whoosh((700, 2600, 1300), 0.15, peak=0.5), 1.1, peak=0.8)


def swing_heavy(w):
    """A big blow through the air."""
    return finish(layer(0.3, (w.whoosh((300, 1500, 500), 0.28, 0.65, 0.55), 1), (w.whoosh((1200, 4500, 1800), 0.24, 0.4), 0.4)), 1.2, peak=0.85)


def jump(w):
    """Feet leave the ground and cloth moves."""
    return finish(layer(0.26, (w.noise(150, 700, 0.06, 5), 0.6), (w.whoosh((400, 1500), 0.24, peak=0.35), 0.8)), 1.2, peak=0.7)


def land(w):
    """Feet meet the ground."""
    return finish(layer(0.28, (w.tone(130, 55, 0.14, 5), 1), (w.noise(200, 1100, 0.1, 6), 0.7),
                        (w.crumbs(1200, 4000, 0.22, 12), 0.25)), 1.6, SMALL_ROOM, 0.05, peak=0.8)


def dash(w):
    """A sudden rush forwards."""
    return finish(layer(0.34, (w.whoosh((350, 2200, 700), 0.32, peak=0.3), 1), (w.noise(250, 1500, 0.08, 5), 0.5)), 1.3, peak=0.8)


def floor(w):
    """A body hits the ground."""
    return finish(layer(0.8, (w.tone(140, 40, 0.5, 5), 1.4), (w.noise(120, 900, 0.22, 6), 1),
                        (w.drum(TAIKO, 41, 0.7), 0.7), (w.crumbs(500, 3000, 0.6, 28), 0.35, 0.04)), 2.4, SMALL_ROOM, 0.12)


def knockout(w):
    """The last hit of a round, which rings on."""
    choir = play([(0, 2.2, key, 120) for key in (38, 45, 50, 53)], (0, 52), 60, 3)
    return finish(layer(3.0, (w.noise(1200, 9000, 0.1, 5), 0.9), (w.noise(60, 900, 1.5, 6), 0.9),
                        (w.tone(160, 27, 2.4, 4), 1.8), (w.drum(CONCERT_DRUM, 34, 2.5), 0.9),
                        (w.drum(ORCHESTRA, 49, 2.9), 0.45), (choir / np.abs(choir).max(), 0.35, 0.02),
                        (w.crumbs(400, 2600, 1.6, 50), 0.3, 0.1)), 2.8, HALL, 0.1)


def round_start(w):
    """Two slow drums while the round is announced."""
    beat = w.drum(TAIKO, 43, 1.4)
    return finish(layer(1.6, (beat, 0.8), (w.tone(90, 40, 0.7, 5), 0.7), (beat, 1, 0.45), (w.tone(90, 38, 0.9, 5), 0.9, 0.45)), 1.8, HALL, 0.1, 0.85)


def fight(w):
    """The start signal: a gong-like clash."""
    gong = w.ring([98, 147, 233, 311, 452, 617, 811, 1190], 2.4, [1.6, 1.8, 2.2, 2.6, 3, 3.6, 4.4, 6])
    return finish(layer(2.4, (gong, 2.6), (w.drum(CONCERT_DRUM, 38, 1.6), 0.9), (w.drum(ORCHESTRA, 49, 2.3), 0.4),
                        (w.noise(1500, 7000, 0.05, 5), 0.5)), 2.0, HALL, 0.08, 0.9)


def bell(w):
    """The end of a round."""
    strike = w.ring([392, 784, 1181, 1580, 2350, 3140], 2.0, [1.8, 2.4, 3.2, 4, 6, 8])
    return finish(layer(2.6, (strike, 1), (w.noise(3000, 8000, 0.015, 5), 0.25), (strike, 0.9, 0.32)), 1.2, HALL, 0.06, 0.7)


def super_start(w):
    """Time stops and power gathers."""
    count = seconds(0.62)
    time = np.arange(count) / RATE
    rising = np.sin(2 * np.pi * np.cumsum(np.geomspace(70, 620, count)) / RATE + 2.5 * np.sin(2 * np.pi * 47 * time))
    rising = stereo(rising * (time / time[-1]) ** 1.6)
    choir = play([(0, 0.55, key, 124) for key in (50, 57, 62, 65)], (0, 52), 60, 1.2)
    return finish(layer(1.2, (w.tone(120, 34, 0.9, 4), 1.1), (w.whoosh((300, 1200, 6000), 0.62, 0.7, 0.92), 1),
                        (rising, 0.55), (choir / np.abs(choir).max(), 0.5)), 1.8, HALL, 0.08, 0.9)


def fire_charge(w):
    """Flames gather in the hands."""
    return finish(layer(0.45, (w.fire(0.42, 0.75), 1), (w.tone(60, 130, 0.4, 1.5), 0.4)), 1.5, peak=0.75)


def fire_shot(w):
    """A ball of fire leaves."""
    return finish(layer(0.95, (w.fire(0.9, 0.08), 1.2), (w.tone(210, 50, 0.4, 5), 1)), 2.2, HALL, 0.04, 0.9)


def fire_burst(w):
    """Fire hits."""
    return finish(layer(1.1, (w.fire(1.0, 0.04), 1.2), (w.noise(300, 3000, 0.25, 6), 0.7), (w.tone(130, 40, 0.6, 5), 0.8)), 2.4, HALL, 0.06, 0.9)


def fire_super(w):
    """A storm of fire."""
    return finish(layer(2.0, (w.fire(1.9, 0.15), 1.4), (w.fire(1.4, 0.1), 0.8, 0.12), (w.tone(150, 32, 1.5, 4), 1.4)), 2.6, HALL, 0.08)


def ice_charge(w):
    """Frost forms in the air."""
    return finish(layer(0.5, (w.crystal(0.48, 9), 0.8), (w.whoosh((2500, 7000), 0.4, 0.5, 0.8), 0.35)), 1.2, peak=0.65)


def ice_shot(w):
    """A spear of ice leaves."""
    return finish(layer(0.8, (w.whoosh((5500, 2500, 900), 0.5, 0.45, 0.12), 0.9), (w.crystal(0.75, 5, rise=False), 0.6),
                        (w.tone(300, 70, 0.25, 5), 0.8)), 1.8, HALL, 0.05, 0.85)


def ice_burst(w):
    """Ice breaks into pieces."""
    return finish(layer(1.1, (w.noise(2500, 9000, 0.07, 5), 1), (w.crumbs(2200, 8000, 0.9, 70, 0.018, 2.2), 0.8),
                        (w.crystal(1.0, 8, rise=False), 0.5), (w.tone(180, 55, 0.3, 5), 0.9)), 2.0, HALL, 0.06, 0.9)


def ice_super(w):
    """A wall of ice crashes forwards."""
    return finish(layer(2.0, (w.noise(80, 900, 1.3, 5, 0.05), 0.9), (w.crumbs(1500, 7500, 1.7, 130, 0.025, 1.4), 0.9),
                        (w.crystal(1.8, 12, rise=False), 0.5), (w.tone(140, 32, 1.4, 4), 1.4),
                        (w.whoosh((900, 5000, 1200), 1.0, 0.6, 0.3), 0.6)), 2.4, HALL, 0.1)


def storm_charge(w):
    """Sparks gather."""
    return finish(layer(0.42, (w.spark(0.4, 110, 0.7), 1), (w.whoosh((1500, 6000), 0.36, 0.4, 0.85), 0.35)), 1.4, peak=0.65)


def storm_shot(w):
    """A bolt leaves."""
    return finish(layer(0.75, (w.spark(0.55, 150, 0.02), 1.1), (w.noise(2500, 9000, 0.05, 5), 0.9), (w.tone(700, 60, 0.35, 6, 8), 0.9)), 2.2, HALL, 0.05, 0.9)


def storm_burst(w):
    """Lightning hits, with a short thunder."""
    return finish(layer(1.2, (w.noise(1800, 10000, 0.09, 5), 1.1), (w.spark(0.6, 80, 0.01), 0.8), (w.noise(60, 500, 1.0, 5, 0.01), 0.9),
                        (w.tone(140, 38, 0.7, 5), 0.9)), 2.6, HALL, 0.08, 0.9)


def storm_super(w):
    """A beam of lightning that lasts almost a second."""
    count = seconds(1.05)
    hum = sum(stereo(np.sin(2 * np.pi * 55 * part * np.arange(count) / RATE) / part) for part in (1, 2, 3, 5, 8))
    shape = np.minimum(1, np.arange(count) / seconds(0.03)) * np.minimum(1, (count - np.arange(count)) / seconds(0.2))
    return finish(layer(2.0, (w.spark(1.1, 120, 0.85), 1.1), (w.spark(1.0, 210, 0.7), 0.6), (hum * shape[:, None], 0.5),
                        (w.noise(1800, 10000, 0.1, 5), 0.9), (w.noise(50, 450, 1.8, 4, 0.01), 0.9), (w.tone(150, 30, 1.6, 4), 1.2)), 2.4, HALL, 0.09)


def menu_move(w):
    """The selection moves: a tiny wooden tick."""
    return finish(layer(0.07, (w.ring([1150, 2420], 0.06, [90, 130]), 1), (w.noise(2000, 6000, 0.008, 5), 0.3)), 1.1, peak=0.4)


def menu_accept(w):
    """Something is chosen: a small drum with a bright edge."""
    return finish(layer(0.4, (w.drum(TAIKO, 60, 0.35), 0.8), (w.ring([880, 1320, 2640], 0.36, [12, 14, 22]), 0.8)), 1.3, SMALL_ROOM, 0.06, 0.6)


def menu_back(w):
    """Going back: the same, but lower and softer."""
    return finish(layer(0.3, (w.drum(TAIKO, 53, 0.28), 0.8), (w.ring([587, 880], 0.26, [16, 20]), 0.6)), 1.3, SMALL_ROOM, 0.05, 0.5)


def menu_denied(w):
    """Not possible: a dull double knock."""
    knock = w.tone(170, 110, 0.08, 5)
    return finish(layer(0.24, (knock, 1), (knock, 0.9, 0.1), (w.noise(300, 900, 0.04, 5), 0.4)), 1.4, SMALL_ROOM, 0.04, 0.5)


# Each sound and how many variants it has. Sounds that are heard often need more.
RECIPES = {
    "hit-light": (hit_light, 5), "hit-heavy": (hit_heavy, 5), "hit-power": (hit_power, 3), "hit-super": (hit_super, 2),
    "guard": (guard, 4), "swing-light": (swing_light, 4), "swing-heavy": (swing_heavy, 4),
    "jump": (jump, 2), "land": (land, 3), "dash": (dash, 2), "floor": (floor, 3),
    "knockout": (knockout, 1), "round-start": (round_start, 1), "fight": (fight, 1), "bell": (bell, 1),
    "super-start": (super_start, 1),
    "fire-charge": (fire_charge, 2), "fire-shot": (fire_shot, 2), "fire-burst": (fire_burst, 2), "fire-super": (fire_super, 1),
    "ice-charge": (ice_charge, 2), "ice-shot": (ice_shot, 2), "ice-burst": (ice_burst, 2), "ice-super": (ice_super, 1),
    "storm-charge": (storm_charge, 2), "storm-shot": (storm_shot, 2), "storm-burst": (storm_burst, 2), "storm-super": (storm_super, 1),
    "menu-move": (menu_move, 2), "menu-accept": (menu_accept, 1), "menu-back": (menu_back, 1), "menu-denied": (menu_denied, 1),
}
