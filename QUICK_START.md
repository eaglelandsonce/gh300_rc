# Quick Start Guide - 3D Rubik Cube Solver

## 🚀 Get Started in 30 Seconds

### Step 1: Open the Application
Simply open `index.html` in your web browser. That's it! No installation needed.

**Supported Browsers:**
- Chrome/Edge (90+)
- Firefox (88+)
- Safari (14+)
- Any WebGL-capable browser

### Step 2: Interact with the Cube

#### Mouse Controls
- **Drag** to rotate the cube in 3D space
- It's smooth, intuitive, and responds in real-time

#### Try These First
1. **Scramble** - Click the "Scramble" button to randomize the cube
2. **Solve** - Click the "Solve" button to watch it solve automatically
3. **Reset** - Click the "Reset" button to start over

### Step 3: Explore Features

#### Playback Controls
- **Pause** - Stop the current animation
- **Step →** / **← Step** - Move frame-by-frame
- **Auto Play** - Automatically play through all moves

#### Customize
- **Animation Speed** - Drag the slider to slow down or speed up
- **Scramble Moves** - Change how many random moves to apply

## 📊 What's Happening

When you click **Scramble**:
1. 20 random legal moves are generated
2. Each move is animated smoothly
3. Status shows the current progress
4. After scrambling, you can step through or auto-solve

When you click **Solve**:
1. The recorded moves are reversed and inverted
2. Each move is animated with rotation
3. The cube gradually solves itself
4. The cube returns to its initial state

## 💡 Pro Tips

1. **Adjust Speed While Playing** - Slider changes work in real-time
2. **Study Individual Moves** - Use Step to see each rotation clearly
3. **Rotate Before Scrambling** - Drag the cube to see all angles
4. **Reset Anytime** - Start fresh without reloading the page
5. **Different Scramble Counts** - Try 5 for easy, 50 for challenging

## 🎯 Understanding the Colors

Standard Rubik Cube colors:
- **White** - Top face
- **Yellow** - Bottom face
- **Red** - Front face
- **Orange** - Back face
- **Blue** - Left face
- **Green** - Right face

## 📝 Move Notation

You'll see moves like: `U`, `R'`, `F2`

- **Letter** = Which face to turn (U=Up, D=Down, F=Front, B=Back, L=Left, R=Right)
- **' (prime)** = Rotate counterclockwise instead of clockwise
- **2** = Double turn (180 degrees)

Example: `U R' F2` means:
1. Turn Up face clockwise
2. Turn Right face counterclockwise
3. Turn Front face 180 degrees

## ❓ Troubleshooting

**"The cube isn't showing"**
- Refresh the page
- Make sure your browser supports WebGL
- Check browser console (F12) for any errors

**"Controls feel slow/fast"**
- Adjust the Animation Speed slider
- Slower = more time to watch each move
- Faster = snappier animations

**"I want to rotate manually"**
- Currently, only algorithmic scrambling is supported
- You can use the mouse to rotate the entire cube freely
- The solving/scrambling buttons automate the moves

## 🔧 Technical Details

**Files Included:**
- `index.html` - The interface (open this!)
- `style.css` - Beautiful styling
- `scripts.js` - All the Three.js magic

**No Installation Required:**
- Three.js loads from CDN
- Everything runs in your browser
- No dependencies to install

**Performance:**
- Smooth 60 FPS rendering
- Runs on any modern computer
- Also works on tablets and phones

## 🎓 Learning Path

1. **Beginner** - Just watch and explore
2. **Intermediate** - Study the moves step-by-step
3. **Advanced** - Understand the solving algorithm
4. **Expert** - Read the code and modify it

## 📚 Next Steps

- Read `PROJECT_README.md` for detailed documentation
- Read `IMPLEMENTATION_SUMMARY.md` for technical details
- Explore the code in `scripts.js`
- Customize colors, speeds, or behavior to your liking

## 🎮 Have Fun!

That's all there is to it. Grab the cube, scramble it, solve it, and enjoy!

**Questions?** Check the Instructions panel inside the app or read the full documentation.

---

**Ready to explore?** Open `index.html` now! 🧊
