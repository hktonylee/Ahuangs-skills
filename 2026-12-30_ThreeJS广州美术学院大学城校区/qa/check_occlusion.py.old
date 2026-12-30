"""Check the wet-road pixels beside the back wheel on fixed camera plates.

The control on each build has screen-space occlusion disabled. Coordinates
are in the original 1120 x 700 captures. JPEG compression introduces small
differences near edges. Keep the masks clear of the tyre and its contact.
"""
from pathlib import Path
from json import dumps
from PIL import Image, ImageChops, ImageStat

root = Path(__file__).resolve().parents[1]
rects = {"left": (675, 450, 699, 521), "right": (765, 452, 795, 528)}
report = {"regions": rects, "metric": "mean absolute green-channel difference from no-AO control"}
controls = []
for directory, key in (("before", "intermediate"), ("shots", "final")):
    def read(name):
        with Image.open(root / directory / name) as image:
            assert image.size == (1120, 700)
            return image.getchannel("G")

    controls.append(read("occlusion-off.jpg"))
    error = ImageChops.difference(controls[-1], read("occlusion.jpg"))
    report[key] = {side: round(ImageStat.Stat(error.crop(rect)).mean[0], 4)
                   for side, rect in rects.items()}
    assert ImageStat.Stat(error).mean[0] > .1, "AO must still be active elsewhere"
for side in rects:
    assert ImageChops.difference(*controls).crop(rects[side]).getbbox() is None
    assert report["final"][side] < 1
    assert report["intermediate"][side] > 5
text = dumps(report, indent=2)
print(text)
(root / "qa/occlusion.json").write_text(text + "\n")

