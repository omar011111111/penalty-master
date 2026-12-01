# Penalty Master

A single-screen 3D penalty shootout made with HTML, CSS, JavaScript, and Three.js.

## Play

- Touch a spot on the goal to aim, adjust shot power, then press **Shoot**.
- You take five penalties first. Umar then takes five, and you touch the goal to choose where to dive before pressing **Dive to Save**.
- If the scores are tied after both sets, sudden death continues until one side wins.
- Open the gear button to choose **Easy** or **Tough**. The choice is saved on this device.
- Use the sound button to toggle stadium ambience and commentary.

## Run it in VS Code

Open this folder in VS Code, start a local web server such as Live Server, and open `index.html`. The game loads Three.js from jsDelivr and the display fonts from Google Fonts, so an internet connection is needed.

## Players and audio

The player, AI shooter, and goalkeeper use textured 3D human footballer models from Innerscene: [standing player](https://www.innerscene.com/tools/library/3d-parts/soccer-player-standing-3d-person-team-sports-f55b1b4f) and [kicking player](https://www.innerscene.com/tools/library/3d-parts/soccer-player-kicking-3d-person-team-sports-bc15ef89). Their source models provide static poses rather than a full animation rig.

Commentary is audio-only. It speaks only through a Kashmiri (`ks`) voice installed in the browser or operating system; it will not substitute an English voice. Device speech voices vary. Crowd ambience is generated in the browser.
