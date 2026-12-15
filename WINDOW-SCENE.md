# Window scene

The Vite app renders the window and desk together inside one React Three Fiber canvas. Zustand holds scroll progress, environment overrides and animation preferences. The previous outdoor scene combined a displaced plane, instanced cones, solid tree crowns and a procedural sky. Fixed frame dimensions cropped the casements on phones. Automatic winter weather always enabled snow.

## Artwork

| Local file | Dimensions | Use |
| --- | --- | --- |
| public/window/meadow.jpg | 1672 × 941 JPEG | Generated reconstruction of the second screenshot's exterior, expanded to widescreen. Also used during loading. |
| public/window/geranium.png | 600 × 424 transparent PNG | Generated painted cutout on the sill. |

No additional downloads or credentials are needed. To use the exact painting, replace meadow.jpg with a clean landscape without window frames or phone controls. Prefer a 16:9 source at least 1920 × 1080 with the horizon about 63% down. The camera crops the sides on portrait displays.

## Implementation map

- src/scene/SceneRoot.tsx and src/scene/CameraRig.tsx handle lighting and bounded pointer motion.
- src/scene/WindowView.tsx builds the frame, sill, glass and open leaves. The first screenshot guides the proportions and materials.
- src/scene/window/Curtain.tsx animates linen folds. The initial folds also render when motion is paused.
- src/scene/window/painterlyTextures.ts provides cached wood and linen maps.
- src/scene/window/CountrysideLandscape.tsx places the painting beyond the particles. A shader adjusts color for time, season and weather.
- src/scene/window/SkyAndClouds.tsx draws separate birds, stars and moon. Clouds and grass are part of the still painting.
- src/scene/WeatherParticles.tsx seeds precipitation and leaf positions consistently.
- src/config/environment.ts and src/store/usePortfolioStore.ts start with sunny afternoon light. Cycle time to Auto for the visitor's local preset. Snow is a manual choice.
- src/components/HudControls.tsx, src/config/portfolio.ts and src/index.css control the collapsed settings, greeting and responsive layout.

## Next pass

Review the desk lighting and camera path on physical touch devices. Separate sky and foliage artwork would allow cloud drift and grass movement while keeping the horizon fixed. Dedicated night and snow paintings would provide more detail than the current color changes.
