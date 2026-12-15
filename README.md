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
