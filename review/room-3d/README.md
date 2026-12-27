The lamp room on the Studio page.

`scene.glsl` is the room: shapes, materials and light. `render.mjs` follows the rays and writes the raw light. `tone.py` and `save.py` develop it into the pictures in `public/room`.

    node render.mjs 3300 90 0 N      night, about eight minutes on an M4 Pro
    node render.mjs 3300 40 1 D      day
    python3 save.py

For a quick look, use a width of 1100 and 40 passes. `render.mjs` needs playwright-core, and the Python files need numpy, OpenCV and Pillow. None of them are part of the site.
