# RingRing desktop

Two parts:
- server/   a tiny Node server that links friends together (needs to be online)
- desktop/  the Windows app everyone installs

## 1. Run the server
Easiest for testing with friends (from your own PC):
    cd server && npm install && node server.js
    then, in another window:  cloudflared tunnel --url http://localhost:8080
    (install cloudflared from cloudflare.com). It prints https://something.trycloudflare.com
    Use wss://something.trycloudflare.com as the server address in the app.

Always-on option: deploy the server/ folder to a host such as Render or Railway
(start command: node server.js). Use wss://your-app-url as the server address.
Free hosts may forget accounts on restart unless you give them a disk.

## 2. Get the app (.exe) without installing anything
Upload this whole folder to a GitHub repository (keep .github). Open the Actions tab,
run "Build Windows app", then download "RingRing-windows" (a portable .exe).
Send the .exe to your friends. Or run it from source: cd desktop && npm install && npm start

## 3. Use it
Everyone opens the app, enters the SAME server address and a name.
Add each other by name (both must add each other). Online friends show a green dot.
Press Call: your friend's window jumps to the front, flashes in the taskbar, shows a
notification, and shows the answer menu. Their choice happens on both screens.
Keep the app open (or minimised) to receive calls.

Notes: calls are peer-to-peer WebRTC with a free Google STUN server. A few strict
networks need a TURN relay to connect. Your account is tied to a secret token stored
on your PC, so nobody else can take your name.
