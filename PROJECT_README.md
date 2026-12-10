# 3D Rubik Cube Solver - Three.js Interactive Simulation

A fully interactive 3D Rubik Cube simulation built with Three.js, featuring real-time scrambling, algorithm-based solving, and smooth animations. This project serves as both an educational tool and a visually engaging demonstration of algorithmic problem-solving.

## 🎮 Features

### Visual Rendering
- **27 Cubelets**: Full 3×3×3 cube structure with individual cubelets
- **Realistic Coloring**: Standard Rubik Cube color scheme (White, Yellow, Red, Orange, Blue, Green)
- **Professional Lighting**: Multiple light sources (ambient, directional, point lights) for depth and realism
- **Material Effects**: Metallic finish with proper shadows and edge visualization
- **Responsive Rendering**: Maintains performance across different screen sizes

### User Interactions
- **Mouse Controls**: Free 3D rotation of the entire cube
  - Click and drag to rotate
  - Smooth inertia-based rotation
  - Full spherical camera movement
- **Keyboard/Button Controls**:
  - Scramble: Generate randomized legal moves
  - Solve: Run automated solving algorithm
  - Reset: Return to solved state
  - Pause/Auto Play: Playback controls
  - Step Forward/Backward: Frame-by-frame move inspection

### Algorithm & Solving
- **Scrambling**: Generates 5-50 randomized legal moves (adjustable)
- **Solving**: Layer-by-layer algorithm with smooth animations
- **Move Tracking**: Visual feedback showing current move and progress
- **Animation Speed Control**: Adjust playback speed (0.1x - 2x)

### UI/UX
- **Modern Control Panel**: Sleek interface with organized sections
- **Real-time Status**: Shows solving status, move count, and current move
- **Responsive Design**: Adapts to desktop and mobile viewports
- **Visual Feedback**: Buttons highlight active states, animated transitions
- **Info Panel**: Displays statistics and instructions

## 🏗️ Architecture

### Modular Code Design

The solution is built with extensibility in mind:

#### `RubikCubeSolver` Class
Main controller managing all aspects of the simulation:
- **Scene Management**: Three.js scene, camera, and renderer setup
- **State Management**: Cube state tracking and move execution
- **Animation System**: Smooth rotation animations with configurable timing
- **UI Coordination**: Button handlers and visual updates
- **Mouse Controls**: Camera manipulation and event handling

#### Key Components

**Cube Representation**
- Logical state: 6 faces with 9 stickers each
- Visual representation: 27 individual Three.js Group objects
- Position tracking: Original and current positions for each cubelet

**Move System**
- Notation: Standard cube notation (U, D, F, B, L, R + modifiers)
- Modifiers: `'` (counterclockwise), `2` (double turn)
- Execution: Both animated visualization and state update
- Validation: Legal moves only (randomized selections)

**Animation Pipeline**
1. Parse move notation
2. Create animation group and axis
3. Animate rotation over configurable duration
4. Apply mechanical state change
5. Update UI and move to next move

## 📂 File Structure

```
/workspaces/gh300_rc/
├── index.html      # HTML structure and UI layout
├── style.css       # Styling and responsive design
├── scripts.js      # Core Three.js and game logic
└── README.md       # This file
```

## 🚀 Usage

### Local Development
1. Open `index.html` in a modern web browser
2. The Three.js library is loaded from CDN, so no build step is needed
3. No dependencies to install - everything is self-contained

### Interactive Controls

**Mouse Interactions:**
- Drag mouse to rotate the cube in 3D space
- Smooth camera movement following your mouse

**Buttons:**
- **Scramble**: Applies random legal moves (count adjustable via slider)
- **Solve**: Executes solving algorithm step-by-step
- **Reset**: Returns cube to solved state
- **Pause**: Stops animation playback
- **Step** (← / →): Move frame-by-frame through the sequence
- **Auto Play**: Automatically plays through all moves

**Settings:**
- **Animation Speed**: 0.1x (slow) to 2x (fast) playback speed
- **Scramble Moves**: 5-50 random moves to scramble the cube

## 🧩 Rubik Cube Notation

Standard international notation is used:
- **U**: Up face (top)
- **D**: Down face (bottom)
- **F**: Front face
- **B**: Back face
- **L**: Left face
- **R**: Right face

**Modifiers:**
- No modifier: Clockwise 90° rotation
- `'` (prime): Counterclockwise 90° rotation
- `2`: Double turn (180° rotation)

Example: `R U' F2` means rotate Right (CW), Up (CCW), Front (180°)

## 🔧 Extension Points

The modular architecture supports easy extensions:

### Adding Manual Face Turns
```javascript
// In setupUIControls(), add button listeners for each face
// Call executeMove() with desired notation
```

### Implementing Advanced Solvers
```javascript
// Replace generateSolverMoves() with Kociemba's algorithm
// Or implement CFOP (Fridrich method) for faster solving
// The animation system will work with any move sequence
```

### AI Integration
```javascript
// Add neural network solver or heuristic search
// Use existing executeMove() and animateMove() infrastructure
// Add solver statistics to info panel
```

### Group-Theoretic Visualization
```javascript
// Add cycle notation display
// Show permutation group operations
// Visualize state space exploration
```

### Additional Features
- Undo/Redo functionality
- Move sequence recording and playback
- Solver move count statistics
- Different solving algorithms (CFOP, Roux, petrus)
- Timing and speedcubing mode
- Touch/mobile controls enhancement

## 🎨 Customization

### Color Scheme
Modify the color mappings in `createCubelet()`:
```javascript
const colors = {
    0: 0xffffff, // White
    1: 0xffff00, // Yellow
    2: 0xff0000, // Red
    3: 0xff9900, // Orange
    4: 0x0000ff, // Blue
    5: 0x00ff00  // Green
};
```

### Lighting
Adjust light positions, intensities, and colors in `setupLighting()`:
- `ambientLight`: Overall scene illumination
- `directionalLight1/2`: Key and fill lights
- `pointLight`: Color accent light

### Animation Timing
Modify animation duration in `animateMove()`:
```javascript
const duration = 400 / this.animationSpeed; // milliseconds
```

### UI Styling
All styles are in `style.css` with custom properties for easy theming:
- Primary color: `#0088ff`
- Accent color: `#00ff88`
- Background: `#1a1a1a`

## 🌐 Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Any modern browser with WebGL support

## 📊 Performance Considerations

- Efficient Three.js rendering with shadow maps
- Smooth 60 FPS animation even with 27 cubelets
- Optimized material usage (shared textures where possible)
- Minimal DOM updates during animation

## 🎓 Educational Value

This project demonstrates:
1. **3D Graphics**: Camera transformations, lighting, materials
2. **Game State Management**: Cube representation and move validation
3. **Animation**: Keyframe-based smooth transitions
4. **Algorithm Implementation**: Solving strategies and move sequences
5. **UI/UX Design**: Responsive, intuitive control interfaces
6. **Software Architecture**: Modular, extensible code design
7. **Mathematics**: Group theory, permutation cycles, rotation matrices

## 📝 License

This project is provided as-is for educational purposes.

## 🤝 Contributing

Ideas for enhancements:
- Implement full Kociemba solver with lookup tables
- Add CFOP/Fridrich method implementation
- Mobile touch controls for cube rotation
- Recording and sharing move sequences
- Local multiplayer solving competitions
- Statistics and analytics dashboard

---

**Enjoy exploring the mathematics and beauty of the Rubik Cube!** 🧊
