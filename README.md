# Penalty Master

A 3D penalty shootout made with HTML, CSS, JavaScript, and Three.js. The player aims by touching or pointing at the goal, sets shot power, and presses **Shoot**. Then AI goalkeeper Umar takes a turn, and the player aims and presses **Dive to Save**. The shootout runs for five rounds and uses sudden death if the score is tied.

## Run it in VS Code

1. Open this folder in VS Code.
2. Start a local web server, such as the Live Server extension.
3. Open `index.html` through that server. The game downloads Three.js from jsDelivr, so an internet connection is needed.

## Players and commentary

The player, AI shooter, and goalkeeper use textured 3D human footballer models from Innerscene. The standing and kicking models are CC0 assets: [standing player](https://www.innerscene.com/tools/library/3d-parts/soccer-player-standing-3d-person-team-sports-f55b1b4f) and [kicking player](https://www.innerscene.com/tools/library/3d-parts/soccer-player-kicking-3d-person-team-sports-bc15ef89). The game changes their kit colors and swaps between the provided static poses; the source models do not include a full animation rig.

Shootout captions use Kashmiri in Perso-Arabic script. Spoken commentary is enabled only if the browser/device has a Kashmiri (`ks`) speech voice installed. If it does not, captions remain on and the game says that Kashmiri audio is unavailable. Browser speech voices vary by device and may need to be installed in the operating system.

The stadium crowd sound is generated in the browser as ambient noise and cheering pulses; it is not a recording of a crowd. The sound button turns it off.
