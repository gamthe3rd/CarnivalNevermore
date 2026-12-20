# Carnival Nevermore

**Geert Alexander Moes of GAM Productions** · Game design and direction · Playable alpha 0.6

![Carnival Nevermore title screen](docs/title.png)

Kage and Mio went out for ramen and ended up trapped in a carnival where the exit leads straight back to the ticket booth. To get out, they need medals from five attractions. A sixth game unlocks through exploration.

This portfolio build pairs a 16-bit-style overworld with six arcade games. It runs offline in a desktop browser or in a C# Windows host. The story contains strong language.

## Try it locally

With Node.js installed, run this command at the repository root.

```sh
node build.cjs
```

Open `outputs/CarnivalNevermore06.html` in a desktop browser. The build embeds the artwork and game scripts into one file. No web server or npm install is required to play.

Choose **Start story** and use **Enter** to advance dialogue. Move with **WASD** or the arrow keys, **Shift** to sprint, **E** to interact and **M** to find an attraction. **Esc** pauses and **F** toggles fullscreen. Progress saves locally.

![Exploring Twilight Midway](docs/midway.png)

## Engineering highlights

| System | Implementation |
| --- | --- |
| [Pocket Demons](src/hell.js) | A 240 Hz simulation with extra substeps for fast impacts models rolling, sliding, cushion rebounds and spin. The [AI opponent](src/dealer.js) evaluates candidate shots on copies of the live table. |
| [Bumper Hockey](src/drive.js) | Fixed-step collisions, boost knockback, elemental stuns and timed tournament rounds. |
| [Midway Marksman](src/cove.js) | Four moving lanes, armored targets, score multipliers and three escalating rounds. |
| [Hellstrike Bowling](src/lanes.js) | Cannon rigid bodies simulate the pin deck and ball impacts. |
| [Mini Golf and Echo Vault](src/arcade.js) | Timed obstacles and a memory challenge share the same medal and reward system. |
| [Twilight Midway](src/world.js) | Character movement, landmark interactions, local saves and state shared across attractions. |

| Pocket Demons | Bumper Hockey |
| --- | --- |
| ![Pool spell reels](docs/pool.png) | ![Lightning stun in bumper hockey](docs/hockey.png) |

![Midway Marksman pirate shooting gallery](docs/gallery.png)

## Windows build

Run `./windows/build.ps1` from PowerShell on 64-bit Windows with Node.js, the .NET Framework 4.8 compiler and the Edge WebView2 Runtime installed. The script creates `outputs/CarnivalNevermore06.exe`. The [host](windows/Host.cs) handles local content, fullscreen and exit requests. The executable is unsigned.

## Test the game

With Node.js and npm installed, run the following in order.

```sh
npm install
npx playwright-core install chromium
npm test
```

The [browser tests](tests) exercise park navigation, hockey timing, pool fouls and opponent simulations, gallery scoring and progression. Tests use isolated browser contexts. On Windows, running the executable with `--test` checks startup, fullscreen and window restoration using a separate test profile.

## Project notes

This snapshot covers the Twilight Midway chapter. Audio includes environmental sounds and gameplay cues. The background soundtrack is omitted. Difficulty and controller feel are still being tuned.

Project design and direction by **Geert Alexander Moes of GAM Productions**. Development used AI assistance for implementation and artwork. Third-party components retain their own terms. See the [Cannon license](vendor/Cannon-LICENSE.txt), [WebView2 license](windows/LICENSE.txt) and [notices](windows/NOTICE.txt).

