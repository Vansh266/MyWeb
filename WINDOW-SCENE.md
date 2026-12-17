# From clouds to the desk

## Architecture and reference study

The Repomix snapshot predates the painted meadow, curtain module and responsive desk. The live project already used Vite, React, Three.js, React Three Fiber, Drei and Zustand. App measures native document scroll, CameraRig owns the camera, and SceneRoot renders a single shared world. The scene and keyboard controls use the same store. The diary and paper reader are native HTML dialogs.

I inspected the [live reference](https://clevir.li/) and the [public repository](https://github.com/mohitvirli/mohitvirli.github.io). Its [cloud component](https://github.com/mohitvirli/mohitvirli.github.io/blob/master/app/components/models/Cloud.tsx) groups seeded Drei clouds with different volumes, positions, speeds and near fades. Its [scroll wrapper](https://github.com/mohitvirli/mohitvirli.github.io/blob/master/app/components/common/ScrollWrapper.tsx) maps Drei scroll ranges onto pitch, height and depth, damps motion per frame, and suspends movement during portal interaction. Its [store](https://github.com/mohitvirli/mohitvirli.github.io/blob/master/app/stores/scrollStore.ts) shares the normalized offset. GitHub reported no license and I found no license file in the tree. No reference code or assets were imported.

This implementation adapts depth staging, separate progress ranges and damping. It independently implements native scrolling, a forward flight followed by a pullback, original illustrated cloud planes, the room and clock interactions. The intro uses seven banks on desktop and six in portrait, plus one distant drifting layer. The banks move apart at different rates before crossing the eye and remain out of view during the pullback. A shared alpha texture keeps the geometry inexpensive. The distant meadow stays fixed in world space and blends between two paintings in linear light.

| Scroll | Movement |
| --- | --- |
| 0–31% | Move from z −2 to −6.6 through slowly drifting clouds |
| 31–40% | Hold the countryside view |
| 40–56% | Pull back to z 0.95 through the physical window |
| 56–65% | Hold the window and greeting |
| 65–86% | Tilt toward the desk |
| 86–100% | Explore objects. Only interaction opens the diary |

Reduced motion at load starts at the window and removes smoothing and wind. Skip to desk jumps directly. The diary has a separate damped focus target, and open dialogs lock document scrolling. The cover rotates in 3D. Chapter changes use an HTML page animation with keyboard, previous, next and contents controls. Contact details now end About Me. The example contact destinations in the supplied project still need verification before publication.

## Desk layout

Coordinates are local to the responsive desk group in x, y, z order. The old lamp was at (−.98, 0, −.34), the clock at (.93, 0, −.38) with yaw −.38 and scale 1, and notes at (.88, 0, .36). The former compact positions were (−.32, 0, −.64), (.29, 0, −.61) and (.07, 0, .91), respectively. The lamp inherits the former clock transform including compact scale .9. The new clock faces the visitor.

| Object | Desktop | Compact |
| --- | --- | --- |
| Diary | (0, 0, .2) | (0, 0, .18) |
| Clock | (0, 0, −.59) | (−.065, 0, −.44) |
| Lamp | (.93, 0, −.38) | (.29, 0, −.61) |
| Sketches | (−1.66, 0, −.41) | (−.595, 0, −.58) |

The sketch x coordinate also follows the left edge as aspect changes. Select the stack or Notes to see the complete drawing. Change placement in src/config/deskLayout.ts.

Auto uses the device clock. Morning begins at 05, afternoon at 11, evening at 17 and night at 20 local hours. The entire clock is a generous target for its AM/PM switch. AM selects a 9 PM preview and PM selects a 9 AM preview, retaining local minutes. The settings panel also offers 2 PM and 6 PM previews. Auto restores local time. An early AM visitor may already see a night sky, and an afternoon visitor may already see daylight. The lamp initializes on at night and remains independent thereafter.

## Asset manifest

All listed files are available locally. Dimensions are width × height. Generated art is project artwork, with no third-party repository license relied upon. Verify rights to uploaded references before public deployment.

| Path or origin | Format and alpha | Purpose | Source and status |
| --- | --- | --- | --- |
| public/window/cloud.png | 960×640 PNG alpha | Near and distant clouds | Generated for this update, in use |
| public/window/ivy.png | 600×400 PNG alpha | Hanging foliage | Generated for this update, in use |
| public/window/night.jpg | 1672×941 JPEG opaque | Moonlit countryside | Generated from the existing meadow, in use |
| public/window/meadow.jpg | 1672×941 JPEG opaque | Daytime landscape | Existing generated reference adaptation, in use |
| public/window/geranium.png | 600×424 PNG alpha | Sill flowers | Existing generated art, in use |
| public/desk/ideas.jpg | 768×1024 JPEG opaque | Physical notes and enlarged sketch | Supplied Project Ideas image, development use pending rights confirmation |
| public/desk/cover.jpg | 768×1024 JPEG opaque | Journal cover | Existing generated art, in use |
| painterlyTextures.ts | 256×256 wood and 128×128 fabric, opaque canvas | Oak and linen | Local procedural materials, in use |
| DeskClock.tsx | 768×256 opaque canvas | Digital face | Local dynamic drawing, in use |
| DeskScene.tsx and DeskLamp.tsx | Geometry and matte materials | Tabletop and LED lamp | Local code, no external model needed |

The older public/desk/wood.jpg is retained but unused. Snow accumulation and autumn canopy artwork are optional future additions. Match the meadow's registration and dimensions for each variant. Current seasons use tint, ivy and particles. Permanent background clouds and grass are painted into the scene.

## File map

- New timeline, transforms and local clock logic live in src/config/cameraTimeline.ts, src/config/deskLayout.ts and src/store/useDeskTime.ts.
- New scene components are src/scene/CloudIntro.tsx, src/scene/RoomLighting.tsx and src/scene/window/Ivy.tsx.
- Updated src/App.tsx, src/index.css, src/components/HudControls.tsx, src/components/DiaryReaderOverlay.tsx and src/components/ItemInspectorModal.tsx handle scrolling, controls, chapters and inspection.
- Updated src/config/environment.ts, src/config/portfolio.ts and src/store/usePortfolioStore.ts handle presets, diary data and overrides.
- Updated src/scene/CameraRig.tsx, SceneRoot.tsx, WindowView.tsx, WeatherParticles.tsx, DeskScene.tsx and deskLayout.ts manage the shared environment.
- Updated src/scene/window/CountrysideLandscape.tsx, Curtain.tsx, SkyAndClouds.tsx and painterlyTextures.ts implement the illustrated window.
- Updated src/scene/items/DeskClock.tsx, DeskLamp.tsx and DeskItemRegistry.tsx implement the digital clock, lamp and responsive placement.

## Checks and limits

TypeScript and Vite build, Oxlint and git diff --check passed. Vite reports a large bundle. The project has no automated test script. Browser checks used 1440×810, 820×1024, 390×844 and 320×640 frames. Checked opening, traversal, meadow, window, desk, reverse navigation, skip, AM/PM, Auto, independent lamp operation, rain, paper inspection, diary keyboard navigation and the final About Me page. The compact clock was nudged slightly left and forward following the narrow screen check. Physical touch devices, reduced-motion OS settings, screen readers, WebGL failure and sustained GPU performance were not tested.
