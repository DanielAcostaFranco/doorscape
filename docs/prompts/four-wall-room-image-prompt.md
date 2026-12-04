# Four-Wall Storybook Room Image Prompt

Replace `[THEME]` with the desired storybook theme before using this prompt.

```text
Create four separate standalone wall images for one cohesive [THEME] themed room.

The four images must clearly belong to the same room. Keep the same architecture,
materials, lighting, color palette, floor, ceiling height, wall trim, and illustration
style across all four images. Use the established DoorScape style: polished 2D
storybook cartoon art, bold black outlines, vivid colors, gentle painted texture,
whimsical hand-drawn details, and a straight-on wall view.

Image requirements:
- Generate exactly four separate images, never a collage, grid, or multi-panel image.
- Each image must be landscape and exactly 1672 x 941 pixels.
- Show the full wall and a visible floor strip in every image.
- Make one wall the entrance wall with one clearly recognizable door.
- Give the other three walls different room functions that fit [THEME].
- Keep the four walls visually consistent so they can be placed around one room.
- Use only one instance of objects that a real room would have once, unless the theme
  clearly requires repetition. Assign each signature object to one wall only.
- Do not duplicate beds, doors, large windows, spinning wheels, signature artifacts,
  special characters, or other focal props across the four images.
- Keep important objects fully inside the image and avoid cutting them off at the edges.
- Do not include readable text, logos, signatures, watermarks, or extra characters.

Theme planning:
- Wall 1: entrance wall with the single door and supporting [THEME] details.
- Wall 2: the main [THEME] feature wall, such as a window, magical artifact, or view.
- Wall 3: a practical activity area related to [THEME].
- Wall 4: a distinct resting, display, or storage area related to [THEME].
- Before generating, make a prop list and assign every one-of-a-kind object to exactly
  one wall so the four images read as views of one room.

Output and project placement:
- Save the four PNG files in:
  src/content/themes/jenna-theme/rooms/[theme-folder-name]/
- Use descriptive filenames:
  [theme-folder-name]-wall-1-entrance.png
  [theme-folder-name]-wall-2-[feature].png
  [theme-folder-name]-wall-3-[activity].png
  [theme-folder-name]-wall-4-[resting-or-display].png
- Verify that every final file is exactly 1672 x 941 pixels before finishing.
```

## Variables to replace

- `[THEME]`: the storybook theme, such as `Sleeping Beauty`.
- `[theme-folder-name]`: lowercase folder name with hyphens, such as `sleeping-beauty`.
- `[feature]`, `[activity]`, and `[resting-or-display]`: short descriptions of each wall.
