"""Meridian brand assets: builds every logo, emblem and launcher icon the five apps use from the owner's pictures.
  python3 tools/brand/make.py          (needs Pillow and numpy; writes brand/ and the app files listed below)

Sources (brand/source/):
  meridian-logo.webp   the full logo (M + Earth + orbital ring + MERIDIAN), with its own transparency
  bg-<app>.webp        the launcher icon source picture: core (sphere), chat (head), gaming (dragon),
                       parallel (infinity), nullcloud (cloud); the launcher icon is made from it

Two variants, each for its purpose:
  full logo            Core start reveal, About pages, website, presentations, large artwork
  emblem (M + Earth)   header / apps-drawer button, small UI; flat version for 28 px and below, light theme, notifications
Launcher icons: one per app, the subject of the app's background picture, same size and light on all five (adaptive icon +
legacy PNG; the themed-icon layer keeps the emblem)."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(R, 'brand', 'source')
OUT = os.path.join(R, 'brand', 'pack')     # the brand pack: generated, not kept in git (make.py rebuilds it)
CORE_RES = os.path.join(R, 'apps', 'core', 'android', 'core', 'src', 'main', 'res')
APPS = ['core', 'chat', 'gaming', 'parallel', 'nullcloud']
# square crop (x, y, size) of each background picture (934 x 1684), so its subject fills the launcher's safe circle;
# a box past the picture's edge is filled with the picture itself, blurred and darker
CROP = {'core': (-158, 125, 1250), 'chat': (-158, 0, 1250), 'gaming': (-108, 145, 1150),
        'parallel': (-188, 160, 1310), 'nullcloud': (-108, 145, 1150)}


def path(*p):
    f = os.path.join(*p); os.makedirs(os.path.dirname(f), exist_ok=True); return f


# ---------------------------------------------------------------- the full logo
def full_logo():
    a = Image.open(os.path.join(SRC, 'meridian-logo.webp')).convert('RGBA')
    bg = Image.new('RGBA', a.size, (0, 0, 0, 255))           # its see-through parts are space: they go black
    return Image.alpha_composite(bg, a).convert('RGB')


# ---------------------------------------------------------------- the emblem: M + Earth, cut out of the full logo
OX, OY, OX2, OY2 = 330, 150, 1210, 630                       # stops above the wordmark (its letters start at y 633)
M_POLY = [(268, 58), (440, 243), (610, 58), (835, 476), (740, 360), (690, 290), (640, 225), (597, 196), (560, 215),
          (500, 275), (440, 325), (380, 275), (320, 215), (283, 196), (240, 225), (190, 290), (140, 360), (45, 476)]


def emblem_band(full):
    crop = full.crop((OX, OY, OX2, OY2)); w, h = crop.size
    a = np.asarray(crop).astype(np.float32) / 255.0
    lum = a.max(axis=2)
    light = np.clip((lum - 0.10) / 0.35, 0, 1) ** 0.9        # everything that glows; dark space goes see-through
    yy, xx = np.mgrid[0:h, 0:w]
    earth = np.clip((513 - np.sqrt((xx - 440) ** 2 + (yy - 848) ** 2)) / 3.0, 0, 1)   # the Earth's disk stays solid
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon(M_POLY, fill=255)        # so does the metal of the M
    mbody = np.asarray(m.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255.0
    alpha = np.maximum.reduce([light, earth, mbody])
    alpha *= np.clip((h - 1 - yy) / 26.0, 0, 1) * np.clip(yy / 60.0, 0, 1) * np.clip(np.minimum(xx, w - 1 - xx) / 30.0, 0, 1)
    solid = np.maximum(earth, mbody)[..., None]
    glow = np.clip(a / np.maximum(alpha, 1e-3)[..., None], 0, 1)                     # glow keeps its light on any background
    rgb = solid * a + (1 - solid) * np.where(alpha[..., None] > 1e-3, glow, a)
    return Image.fromarray((np.dstack([rgb, alpha]) * 255).astype(np.uint8), 'RGBA')


def emblem_square(band):
    S = band.size[0]; sq = Image.new('RGBA', (S, S), (0, 0, 0, 0)); sq.paste(band, (0, S - band.size[1])); return sq


def emblem_wide(band):
    return band.crop((20, 0, band.size[0] - 20, band.size[1]))   # about 1.75 : 1, for the header


# ---------------------------------------------------------------- flat emblem (vector)
M_FLAT = 'M268 50 L440 236 L612 50 L840 478 L600 222 L440 352 L280 222 L40 478 Z'


def flat_svg(mono=False):
    if mono:
        return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="25 -125 830 830"><path fill="currentColor" d="' + M_FLAT + '"/>'
                '<path fill="none" stroke="currentColor" stroke-width="44" d="M126 478 A530 530 0 0 1 754 478"/></svg>\n')
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="25 -125 830 830">\n'
            '  <!-- Meridian emblem, flat: the M rising over the Earth\'s horizon, a sunrise where they meet -->\n'
            '  <defs><clipPath id="hz"><rect x="0" y="0" width="880" height="478"/></clipPath></defs>\n'
            '  <g clip-path="url(#hz)"><circle cx="440" cy="905" r="530" fill="#173f8f"/>'
            '<circle cx="440" cy="905" r="530" fill="none" stroke="#56adff" stroke-width="16"/></g>\n'
            '  <path fill="#eef3fb" d="' + M_FLAT + '"/>\n  <circle cx="440" cy="375" r="17" fill="#ffc35a"/>\n</svg>\n')


def vector_xml(size_dp, scale, tx, ty, comment):
    """White M + horizon arc as an Android vector (notification icon, themed-icon layer)."""
    return ('<?xml version="1.0" encoding="utf-8"?>\n<!-- ' + comment + ' -->\n'
            '<vector xmlns:android="http://schemas.android.com/apk/res/android"\n'
            '    android:width="%ddp" android:height="%ddp" android:viewportWidth="%d" android:viewportHeight="%d">\n' % (size_dp, size_dp, size_dp, size_dp) +
            '    <group android:scaleX="%.5f" android:scaleY="%.5f" android:translateX="%.3f" android:translateY="%.3f">\n' % (scale, scale, tx, ty) +
            '        <path android:fillColor="#FFFFFFFF" android:pathData="' + M_FLAT + '" />\n'
            '        <path android:strokeColor="#FFFFFFFF" android:strokeWidth="44" android:pathData="M126,478 A530,530 0 0,1 754,478" />\n'
            '    </group>\n</vector>\n')


def stat_icon():        # 24 dp, the emblem's 830-unit box fills it
    s = 24 / 830.0
    return vector_xml(24, s, -25 * s, 125 * s, 'Meridian emblem, flat and white: the notification icon (Android tints it)')


def mono_layer():       # 108 dp adaptive layer, the emblem inside the 66 dp safe circle
    s = 56 / 830.0
    return vector_xml(108, s, 54 - 440 * s, 54 - 264 * s, 'Meridian emblem, flat: the themed-icon layer (Android 13+)')


ADAPTIVE = ('<?xml version="1.0" encoding="utf-8"?>\n<!-- Meridian launcher icon: the subject of the app\'s background picture; the themed icon is the emblem -->\n'
            '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
            '    <background android:drawable="@drawable/ic_launcher_bg" />\n'
            '    <foreground android:drawable="@drawable/ic_launcher_fg" />\n'
            '    <monochrome android:drawable="@drawable/ic_launcher_mono" />\n'
            '</adaptive-icon>\n')

# ---------------------------------------------------------------- launcher icons
# Built at 1024 px for the 108 dp adaptive canvas. A launcher shows the middle 72 dp through its mask (circle, squircle,
# rounded square or teardrop); only the 66 dp circle in the middle is never cut. Each subject sits in that circle, the same
# size on all five icons; the pictures fill the full canvas, so every mask shape is filled.
N = 1024; DP = N / 108.0


def icon_bg(app):
    im = Image.open(os.path.join(SRC, 'bg-%s.webp' % app)).convert('RGB')
    x, y, s = CROP[app]
    ext = im.resize((s * 2, s * 2), Image.LANCZOS).filter(ImageFilter.GaussianBlur(s / 25))
    canvas = ImageEnhance.Brightness(ext).enhance(.45).crop((s // 2, s // 2, s // 2 + s, s // 2 + s))
    feather = Image.new('L', im.size, 255)
    if x < 0 or y < 0 or x + s > im.size[0] or y + s > im.size[1]:
        feather = Image.new('L', im.size, 0); ImageDraw.Draw(feather).rectangle((0, 0, im.size[0] - 1, im.size[1] - 1), fill=255)
        feather = feather.filter(ImageFilter.GaussianBlur(max(8, s // 40)))
    canvas.paste(im, (-x, -y), feather)
    a = np.asarray(canvas.resize((N, N), Image.LANCZOS)).astype(np.float32) / 255.0
    yy, xx = np.mgrid[0:N, 0:N] / DP
    rim = np.clip((np.sqrt((xx - 54) ** 2 + (yy - 54) ** 2) - 34) / 20.0, 0, 1) * 0.35   # the same light on every icon
    return Image.fromarray((np.clip(a * (1 - rim)[..., None], 0, 1) * 255).astype(np.uint8))


def icon_fg():
    return Image.new('RGBA', (N, N), (0, 0, 0, 0))            # the picture is the icon; the foreground layer stays empty


def icon_full(bg, fg):
    full = bg.convert('RGBA'); full.alpha_composite(fg); return full


def visible(full, size):
    c = round(18 * DP)                                        # the middle 72 of 108 dp: what a launcher shows
    return full.crop((c, c, N - c, N - c)).resize((size, size), Image.LANCZOS)


def mask(shape, size):
    m = Image.new('L', (size * 4, size * 4), 0); d = ImageDraw.Draw(m); S = size * 4
    if shape == 'circle': d.ellipse((0, 0, S - 1, S - 1), fill=255)
    elif shape == 'rounded': d.rounded_rectangle((0, 0, S - 1, S - 1), radius=round(S * .2), fill=255)
    elif shape == 'teardrop':
        d.ellipse((0, 0, S - 1, S - 1), fill=255); d.rectangle((S // 2, S // 2, S - 1, S - 1), fill=255)
    else:                                                     # squircle (Samsung One UI)
        yy, xx = np.mgrid[0:S, 0:S] / (S / 2.0) - 1
        m = Image.fromarray(((np.abs(xx) ** 4 + np.abs(yy) ** 4) <= 1).astype(np.uint8) * 255)
    return m.resize((size, size), Image.LANCZOS)


def masked(full, shape, size):
    v = visible(full, size).convert('RGBA'); out = Image.new('RGBA', (size, size), (0, 0, 0, 0)); out.paste(v, (0, 0), mask(shape, size)); return out


def mask_sheet(fulls):
    """brand/icons/check-masks.png: every icon under the four launcher masks at 48, 40, 32 and 28 px (shown 2x),
    plus a 192 px row with the 66 dp safe circle drawn, to check that nothing of the emblem is cut."""
    shapes = ['squircle', 'circle', 'rounded', 'teardrop']; sizes = [48, 40, 32, 28]
    cell = 2 * 48 + 8; W = 20 + len(fulls) * (len(sizes) * cell + 24); H = 230 + len(shapes) * (cell + 6)
    sheet = Image.new('RGB', (W, H), (20, 22, 30)); d = ImageDraw.Draw(sheet)
    for i, (app, full) in enumerate(fulls.items()):
        x0 = 20 + i * (len(sizes) * cell + 24)
        big = masked(full, 'circle', 192); sheet.paste(big, (x0, 14), big)
        ring = Image.new('RGBA', (192, 192), (0, 0, 0, 0)); r = 192 * 33 / 72.0
        ImageDraw.Draw(ring).ellipse((96 - r, 96 - r, 96 + r, 96 + r), outline=(255, 70, 70, 255), width=2); sheet.paste(ring, (x0, 14), ring)
        d.text((x0 + 200, 20), app, fill=(220, 225, 235))
        for j, sh in enumerate(shapes):
            y = 230 + j * (cell + 6)
            for k, sz in enumerate(sizes):
                ic = masked(full, sh, sz).resize((sz * 2, sz * 2), Image.NEAREST); sheet.paste(ic, (x0 + k * cell, y), ic)
    return sheet


def highlights(art):
    """The logo's light only (metal, rings, flares; the dark space see-through): the start reveal runs it over the logo."""
    a = np.asarray(art).astype(np.float32) / 255.0
    lum = a.max(axis=2)
    alpha = np.clip((lum - 0.42) / 0.3, 0, 1)
    rgb = np.clip(a * 0.35 + 0.72, 0, 1)                      # toward a cool white
    return Image.fromarray((np.dstack([rgb, alpha]) * 255).astype(np.uint8), 'RGBA')


def webp(img, f, q=88, **kw):
    img.save(path(f), 'WEBP', quality=q, method=6, **kw)


def write(f, text):
    open(path(f), 'w').write(text)


def main():
    full = full_logo()
    art = full.crop((96, 40, 1440, 936))                        # the logo with less empty space, 3 : 2
    band = emblem_band(full); square = emblem_square(band).resize((1024, 1024), Image.LANCZOS); wide = emblem_wide(band)
    wide_s = wide.resize((round(wide.size[0] * 144 / wide.size[1]), 144), Image.LANCZOS)
    fg = icon_fg()

    # brand pack: website, portfolio, presentations, documentation
    full.save(path(OUT, 'meridian-logo.png'))
    square.save(path(OUT, 'meridian-emblem.png')); wide.save(path(OUT, 'meridian-emblem-wide.png'))
    write(os.path.join(OUT, 'meridian-emblem-flat.svg'), flat_svg()); write(os.path.join(OUT, 'meridian-emblem-mono.svg'), flat_svg(True))

    icons, fulls = {}, {}
    for app in APPS:
        bg = icon_bg(app); full = fulls[app] = icon_full(bg, fg)
        visible(full, 1024).convert('RGB').save(path(OUT, 'icons', 'meridian-%s.png' % app))      # square, what a launcher shows
        bg.save(path(OUT, 'icons', 'adaptive', '%s-background.png' % app))                      # 108 dp layers, 1024 px
        icons[app] = masked(full, 'rounded', 256)
        res = CORE_RES if app == 'core' else os.path.join(R, 'apps', app, 'android', 'res')
        webp(bg.resize((432, 432), Image.LANCZOS), os.path.join(res, 'drawable-nodpi', 'ic_launcher_bg.webp'), q=90)
        webp(fg.resize((432, 432), Image.LANCZOS), os.path.join(res, 'drawable-nodpi', 'ic_launcher_fg.webp'), q=92)
        visible(full, 192).convert('RGB').save(path(res, 'drawable', 'ic_launcher.png'), optimize=True)   # only a fallback: Android 8+ uses the layers
        write(os.path.join(res, 'drawable-anydpi-v26', 'ic_launcher.xml'), ADAPTIVE)
        write(os.path.join(res, 'drawable', 'ic_launcher_mono.xml'), mono_layer())
    fg.save(path(OUT, 'icons', 'adaptive', 'foreground.png'))
    mask_sheet(fulls).save(path(OUT, 'icons', 'check-masks.png'))

    # the four web apps: header emblem, About logo, the apps drawer's icons
    base = os.path.join(R, 'shared', 'web', 'img')   # one copy; tools/assemble.py puts it into the four apps
    webp(art.resize((1200, 800), Image.LANCZOS), os.path.join(base, 'meridian-logo.webp'))
    webp(wide_s, os.path.join(base, 'meridian-emblem.webp'), q=92)
    for a in APPS: webp(icons[a].resize((128, 128), Image.LANCZOS), os.path.join(base, 'apps', a + '.webp'), q=86)

    # Core: the start reveal (3D menu), its own screens, notifications
    webp(art, os.path.join(R, 'apps', 'core', 'web', 'img', 'meridian-logo.webp'), q=90)
    webp(highlights(art), os.path.join(R, 'apps', 'core', 'web', 'img', 'meridian-logo-light.webp'), q=85)
    webp(art.resize((1200, 800), Image.LANCZOS), os.path.join(CORE_RES, 'drawable-nodpi', 'meridian_logo.webp'))
    webp(wide_s, os.path.join(CORE_RES, 'drawable-nodpi', 'meridian_emblem.webp'), q=92)
    write(os.path.join(CORE_RES, 'drawable', 'ic_stat_meridian.xml'), stat_icon())
    print('brand assets written')


if __name__ == '__main__':
    main()
