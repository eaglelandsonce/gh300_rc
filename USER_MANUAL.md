# 3D Rubik Cube: User Manual

## Getting started

1. Open [index.html](./index.html) in a browser with WebGL enabled.
2. Allow an internet connection to load Three.js from the CDN.
3. Drag the mouse over the scene to change your view of the cube.
4. Click **Scramble**, wait for the moves to finish, then click **Solve**.

No installation is required to use the app. Alternatively, start a local
server from the project folder with `python3 -m http.server 8000` and open
`http://localhost:8000/`. In Codespaces, open the forwarded port from the
**Ports** tab.

## Controls

| Control | What it does |
| --- | --- |
| **Scramble** | Starts a sequence of random face turns. |
| **Solve** | Reverses the turns performed since the last reset. |
| **Reset** | Returns to the original solved cube and clears move history. |
| **Pause** | Pauses or resumes automatic playback. The current face turn finishes first. |
| **← Step** | Pauses playback and undoes the last move in the current sequence. |
| **Step →** | Pauses playback and performs the next move in the current sequence. |
| **Auto Play** | Resumes the current sequence; while playing, it acts as Pause. |

Scramble, Solve, Reset, and stepping commands are ignored while a face is
turning. If a click has no effect, wait for the turn to finish and try again.
Stepping is available only when there is a move in that direction.

## Settings and status

- **Animation Speed**: Choose from `0.1x` to `2x`. Changes affect subsequent
  turns and playback delays.
- **Scramble Moves**: Enter a whole number from 5 to 50 before clicking
  **Scramble**. The default is 20.
- **Status**: Shows whether the app is ready, scrambling, solving, or has
  completed the current sequence. **Complete** means the sequence ended; it
  does not necessarily mean the cube is solved.
- **Total Moves**: The number of moves in the current scramble or solve
  sequence.
- **Current Move**: The current move in cube notation, or `-` before the
  first move.

## Move notation

The letters identify a face: **U** (up), **D** (down), **F** (front), **B**
(back), **L** (left), and **R** (right). Turns are described looking directly
at the named face:

- `R`: clockwise quarter-turn.
- `R'`: counterclockwise quarter-turn.
- `R2`: half-turn.

## How solving works

The app records completed face turns and solves by reversing that recorded
sequence. This works after multiple scrambles or after stepping backward. It
is not a layer-by-layer or Kociemba solver and cannot solve an independently
entered cube state. Manual face turns and importing a cube state are not
currently available.

## Troubleshooting

- **The cube does not appear:** Check the internet connection and reload the
  page. Ensure your browser supports WebGL and that it is enabled.
- **A button does nothing:** Wait for the current face turn to finish. A
  disabled step button indicates there is no move available in that direction.
- **The scramble length is rejected:** Enter a whole number from 5 to 50.
- **The app still shows old behavior:** Refresh the browser page to load the
  latest files. Refreshing also resets the cube and its recorded moves.
