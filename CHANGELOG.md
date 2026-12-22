# Changelog

## 1.0.2 (2026-12-21)

- PC1 (Tianchi) corrected on both sides. In 1.0.0 and 1.0.1 it lay on the nipple, 0.75 mm from ST17; it is now 23.3 mm from ST17, on its lateral side. Reported in [#1](https://github.com/Elwyn921/Acu361/issues/1).
- LI20 (Yingxiang): the two side labels were swapped. `LI20_L` is now the point on the body's left and `LI20_R` the one on its right, as for every other point. The two positions are the same as before.
- `data/meridians.json`: the pericardium lines run through the corrected PC1, and each large intestine line ends at LI20 on its own side instead of crossing the philtrum. The other 12 meridians are unchanged.
- No other point changed. The files in `data/body/` are the same as in 1.0.1.
- Website: the English and Chinese pages are now separate, and the Chinese edition has a page with pictures and coordinates for each of the 361 acupoints and 14 meridians.
- Website: acupoints under the shorts are drawn straight over their true position. GV2, GV1 and the points over the sacrum used to appear up to 16 mm to the side. This was a display fault; the coordinates were right.
- Website: on phones the four view buttons show their labels; they were blank before.

## 1.0.1 (2026-11-24)

- Documentation: states how the points were located (point-by-point consensus of a panel of seven acupuncturists) and retitles the dataset accordingly.
- No coordinate changed. The version fields and the annotation note in the data files were updated.

## 1.0.0 (2026-11-22)

First public release.

- `data/points.json`, `data/points.csv`: 361 WHO 2008 point codes, 670 points (309 bilateral codes x 2 + 52 midline codes) on the Z-Anatomy male standing body, with the nearest bone and the distance to it.
- `data/meridians.json`: surface lines of the 14 meridians on the skin (66 segments).
- `data/rulers.json`: 27 proportional bone (skeletal) measurements of WHO 2008 with 31 instances on the body and 19 derived landmarks.
- `data/body/*.glb`: seven anatomical layers of the Z-Anatomy body (2,812 objects).
- `data/manifest.json`, `schema/`, `scripts/validate.py`.
