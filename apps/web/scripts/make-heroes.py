"""Prepares the heroes for the website, out of the pictures in packages/characters.

wins: the winning action of each hero, on one sheet.
powers: one drawing for each of the four powers.
fight: the drawings of two heroes that the website's fight needs, on one sheet.

Usage: python3 apps/web/scripts/make-heroes.py wins powers fight
Without names it makes everything. Needs Pillow.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops

WEB = Path(__file__).resolve().parents[1]
HEROES = WEB.parents[1] / "packages" / "characters" / "src" / "heroes"
OUTPUT = WEB / "src" / "assets"
IDS = "orun gorath chhaya kankal raktima himani timir aurelia kallista vesper".split()
WIN_POSES = [f"win_{number}" for number in range(8)]
WIN_WIDTH = 1500
# A drawing is cut off when this share of its upper edge is more solid than this.
CUT_ALPHA = 60
CUT_SHARE = 0.09
FADE = 46
POWERS = {"shot": "shot", "rush": "ram_hit", "rising": "rise_cut", "super": "burst"}
# The heroes of the fight, and everything they do in it.
FIGHTERS = ("himani", "kankal")
FIGHT_POSES = (
    "idle walk walk_far stance dash guard flinch flinch_hard recoil cross_load cross_hit cross_end "
    "high_load high_turn high_kick high_end shot_load shot leap burst_load burst_leap burst_dive burst "
    "charge kneel thrown tumble crash lying slam_end win_0 win_2 win_4 win_7"
).split()
FIGHT_EFFECTS = ("projectile", "impact", "ultimate")
FIGHT_WIDTH = 4096
GAP = 4


def read_sheet(hero, kind):
    sheet = Image.open(HEROES / hero / "assets" / f"{kind}.webp").convert("RGBA")
    return sheet, json.loads((HEROES / hero / f"{kind}.json").read_text())


def cut_out(sheet, place):
    return sheet.crop((place["x"], place["y"], place["x"] + place["width"], place["y"] + place["height"]))


def make_powers(hero):
    sheet, places = read_sheet(hero, "frames")
    for power, pose in POWERS.items():
        path = OUTPUT / "powers" / f"{hero}-{power}.webp"
        path.parent.mkdir(parents=True, exist_ok=True)
        cut_out(sheet, places[pose]).save(path, quality=84, method=6)
    print("powers", hero)


def make_fight(hero):
    pieces = []
    for kind, names in (("frames", FIGHT_POSES), ("effects", FIGHT_EFFECTS)):
        sheet, places = read_sheet(hero, kind)
        pieces += [(name, cut_out(sheet, places[name]), places[name]) for name in names]
    save_sheet(pieces, FIGHT_WIDTH, OUTPUT / "fight" / f"{hero}.webp")


def soften_cut(picture):
    """Some lights reach the upper edge of their drawing and end there in a straight line. They fade out instead."""
    alpha = picture.getchannel("A")
    touching = sum(alpha.crop((0, 1, picture.width, 2)).histogram()[CUT_ALPHA:])
    if touching < picture.width * CUT_SHARE:
        return picture
    fade = Image.linear_gradient("L").resize((picture.width, FADE))
    cover = Image.new("L", picture.size, 255)
    cover.paste(fade, (0, 0))
    picture.putalpha(ImageChops.multiply(alpha, cover))
    return picture


def make_win(hero):
    sheet, places = read_sheet(hero, "frames")
    pieces = [(name, soften_cut(cut_out(sheet, places[name])), places[name]) for name in WIN_POSES]
    save_sheet(pieces, WIN_WIDTH, OUTPUT / "wins" / f"{hero}.webp")


def save_sheet(pieces, width, path):
    """Packs the drawings in rows, the highest first, and writes down where each one is."""
    pieces = sorted(pieces, key=lambda piece: -piece[1].height)
    spots, x, y, row = {}, 0, 0, 0
    for name, picture, _ in pieces:
        if x + picture.width > width:
            x, y, row = 0, y + row + GAP, 0
        spots[name] = (x, y)
        x, row = x + picture.width + GAP, max(row, picture.height)
    packed = Image.new("RGBA", (width, y + row))
    table = {}
    for name, picture, place in pieces:
        packed.paste(picture, spots[name])
        table[name] = {**place, "x": spots[name][0], "y": spots[name][1]}
    path.parent.mkdir(parents=True, exist_ok=True)
    packed.save(path, quality=82, method=6)
    sheet = {"width": packed.width, "height": packed.height, "frames": table}
    path.with_suffix(".json").write_text(json.dumps(sheet, indent=1) + "\n")
    print(path.parent.name, path.stem, packed.size, path.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    wanted = sys.argv[1:] or ["wins", "powers", "fight"]
    for hero in IDS:
        if "wins" in wanted:
            make_win(hero)
        if "powers" in wanted:
            make_powers(hero)
    if "fight" in wanted:
        for hero in FIGHTERS:
            make_fight(hero)
