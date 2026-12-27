# Van Cat 3D

A furry, animated 3D mascot that looks back at you. There is no model file: the whole cat is built in code with three.js.

**[Live demo](https://ataliweb.github.io/van-kedisi-3d/)** · [Türkçe](README.md)

![Van cat in an emerald jacket](docs/on.png)

The character is a jeweller designed for Atalı Kuyumculuk, a jewellery shop in Samsun, Türkiye. Like many Van cats, it has one blue eye and one amber eye.

## Features

- **No model files.** Geometry and fabric textures are generated at startup. The only images are two logo files.
- **Volumetric fur.** Shell texturing, with all layers of a surface drawn in one instanced call.
- **Real gaze.** The eyes move first, then the head, then the body. When the pointer rests, the cat looks at the viewer.
- **Ten animations.** Idle, walk, run, jump, wave, cheer, dance, sad, wow and sleep. Ears, tail and mouth follow the mood.
- **Adapts to the device.** Phones get a lighter mesh, and quality drops automatically if the frame rate does.
- **Accessible.** Keyboard-operable buttons; the idle motion stops under `prefers-reduced-motion`.

The interface and code comments are in Turkish.

## Run it

The page loads logo files, so open it from a local server:

```bash
git clone https://github.com/ataliweb/van-kedisi-3d.git
cd van-kedisi-3d
npx serve .
```

There is nothing to install. three.js 0.149.0 is loaded from jsDelivr.

## Controls

Drag to rotate, scroll to zoom, and press `1`–`9` and `0` to play the animations.

For screenshots, `?pose=wave&t=1.1&yaw=0.4&zoom=0.8` freezes a pose. `?kademe=0` to `?kademe=3` picks a quality level, from highest to lowest.

## Customise

Edit the files in `src/`, then run `npm run build` to regenerate `script.js`.

| File | Contents |
|---|---|
| `src/1-sahne.js` | Renderer, lights, fabric textures, geometry helpers |
| `src/2-kedi.js` | The cat: fur, face, clothes, jewellery, rig |
| `src/3-hareket.js` | Animations, gaze, quality levels, controls |

- **Colours:** the materials at the top of `src/2-kedi.js`.
- **Logo:** replace the two files in `assets/` with white artwork on black.
- **New animation:** add an entry to `ANIMS` in `src/3-hareket.js`; its button is created for you.

## Known limits

- Tested in desktop Chromium and at an emulated phone size. Not yet tested in Safari, Firefox or on real phones.
- Tied to three.js 0.149. Newer versions need changes to colour handling and the shader patches.

## License

The code is [MIT](LICENSE) licensed. Parts of the scene, animation and control code are adapted from another MIT-licensed work; the copyright notice is in `LICENSE` and must be kept in copies.

The logos in `assets/` are trademarks of Atalı Kuyumculuk and are not covered by the license. Use your own logo in your project.
