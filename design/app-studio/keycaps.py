"""Bake the three studio silicone key sets in orthographic view, under the knob rig's upper-left softbox."""
from pathlib import Path
import sys

import numpy as np
from PIL import Image


def rounded_distance(x, y, width, height, radius):
    dx, dy = np.abs(x) - width + radius, np.abs(y) - height + radius
    return np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) + np.minimum(np.maximum(dx, dy), 0) - radius


def bake(dest):
    y, x = np.mgrid[-1:1:320j, -1.25:1.25:400j]
    edge = -rounded_distance(x, y, 1.23, .97, .21)
    shoulder = np.clip(edge / .18, 0, 1)
    cup = np.exp(-1.7 * ((x / 1.05) ** 2 + (y / .80) ** 2))
    height = .18 * np.sin(shoulder * np.pi / 2) - .14 * cup
    dy, dx = np.gradient(height, 2 / 319, 2.5 / 399)
    normal = np.sqrt(1 + dx * dx + dy * dy)
    # The left/top shoulder catches the softbox; the far lip and lower skirt fall into shadow.
    diffuse = (.81 + .35 * dx + .48 * dy) / normal
    specular = np.clip((.98 + .16 * dx + .22 * dy) / normal, 0, 1) ** 35
    grain = np.random.default_rng(94).normal(0, 2.8, x.shape)
    strip = rounded_distance(x, y + .04, .61, .115, .094)
    window = np.clip(.5 - strip / .012, 0, 1)
    halo = np.exp(-np.maximum(strip, 0) * 3.6)
    alpha = np.uint8(255 * np.clip(edge / .009 + .5, 0, 1))
    palettes = {
        'lab': ([221, 221, 211], [255, 85, 0]),
        'stage': ([73, 79, 78], [0, 210, 160]),
        'vintage': ([178, 151, 117], [196, 106, 40]),
    }
    for skin, (base, led) in palettes.items():
        base, led = np.array(base), np.array(led)
        face = base * (.39 + .71 * diffuse[..., None]) + (9 * specular + grain)[..., None]
        seam = np.exp(-((strip - .013) / .026) ** 2)
        for active in (False, True):
            rgb = face.copy()
            if active:
                # Transmission through the centre differs from the opaque moulded shoulder.
                mix = (.34 + .60 * halo + .18 * cup) * np.sqrt(shoulder)
                mix = np.clip(mix, 0, .96)[..., None]
                rgb = rgb * (1 - mix) + led * mix + (16 * halo + .4 * grain)[..., None]
                lens = led * .43 + 255 * .57
                if skin == 'vintage':
                    # The tan silicone absorbs amber. Lift the transmitted light inside the dish.
                    rgb += np.array([76, 42, 6]) * ((.55 * cup + .65 * halo) * shoulder)[..., None]
                    lens = np.array([255, 223, 156])
            else:
                lens = base * .81
            lens_light = 9 * np.exp(-((y + .085) / .08)**2) - 6 * np.tanh((y + .04) / .08)
            rgb = rgb * (1 - window[..., None]) + (lens + (lens_light + .65 * grain)[..., None]) * window[..., None]
            rgb -= (seam * (9 if active else 13))[..., None]
            rgba = np.dstack((np.uint8(np.clip(rgb, 0, 255)), alpha))
            Image.fromarray(rgba).resize((160, 128), Image.Resampling.LANCZOS).save(
                dest / f"keycap-{skin}-{'on' if active else 'off'}.webp", quality=95, method=6)


if __name__ == '__main__':
    bake(Path(sys.argv[1]))
