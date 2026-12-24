# Mochi · Fur playground

A furry creature rendered in the browser with WebGL2: up to 60,000 strands of fur, soft spring physics, and a glass-style control panel. Everything lives in one file, `index.html`, with no build step.

## What you can do

- Switch scenes: Studio, Sky, Desk and AR.
- In AR, open the camera to see Mochi in your room.
- Pick him up and carry him: drag with a finger or mouse, or pinch him between thumb and index finger in front of the camera.
- Tap anywhere to call him over, and scroll to bring him nearer or push him away.
- Change coat presets, fur length, density, curl, colours, light and wind in the panel. Hide the panel with the sliders button or the H key.

## Running it

Open `index.html` from any web server. The camera only works over https or on localhost.

Hand tracking uses MediaPipe Hand Landmarker, loaded from a CDN the first time the camera opens, so it needs an internet connection. The video is processed in the browser and is not sent anywhere.

# Wizard tower island

A low-poly 3D wizard's tower on a floating island, in `wizard-tower/`. A blocky dwarf with an axe walks laps around the tower, pausing at the door and the cauldron. He can also go inside: the door opens, and the tower slices away to show him in a small furnished room. He is scaled in code so that he and his axe always fit under the door. Drag to orbit, scroll or pinch to zoom, and use the buttons for night, spin, walk, a camera that follows the dwarf, sending him indoors, and reset. While following him with Walk off, Spin turns him on the spot.

- `wizard-tower/index.html`: the interactive scene. All geometry is built in code; three.js loads from a CDN, so it needs an internet connection.
- `wizard-tower/wizard-tower.glb`: the same model for Blender, Unity, Godot and other 3D tools. It uses vertex colours and has no textures or animation; the tower, room and door are separate parts, as are the dwarf's head, legs, left arm and axe, placed at their joints.
