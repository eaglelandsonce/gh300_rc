/**
 * 3D Rubik Cube Solver using Three.js
 * Animates legal face turns and solves by reversing the moves performed since reset.
 */

// ==================== SCENE SETUP ====================

class RubikCubeSolver {
    constructor() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0a);
        
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 0, 8);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        document.getElementById('canvas-container').appendChild(this.renderer.domElement);
        
        // moveHistory is the current playback sequence; appliedMoves tracks actual
        // completed turns, even across scrambles, pauses, and backward steps.
        this.cube = null;
        this.state = this.getInitialState();
        this.moveHistory = [];
        this.appliedMoves = [];
        this.currentMoveIndex = -1;
        this.isAnimating = false;
        this.isPlaying = false;
        this.animationSpeed = 1.0;
        this.playTimer = null;
        
        // Mouse controls
        this.mouse = new THREE.Vector2();
        this.raycaster = new THREE.Raycaster();
        this.isDragging = false;
        this.previousMousePosition = { x: 0, y: 0 };
        this.cameraRotation = { x: 0, y: 0 };
        
        this.init();
    }
    
    init() {
        this.setupLighting();
        this.createCube();
        this.setupMouseControls();
        this.setupUIControls();
        this.animate();
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        
        // Directional light 1
        const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight1.position.set(5, 10, 7);
        directionalLight1.castShadow = true;
        directionalLight1.shadow.mapSize.width = 2048;
        directionalLight1.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight1);
        
        // Directional light 2
        const directionalLight2 = new THREE.DirectionalLight(0x88ccff, 0.4);
        directionalLight2.position.set(-5, -5, 10);
        this.scene.add(directionalLight2);
        
        // Point light
        const pointLight = new THREE.PointLight(0xff88ff, 0.3);
        pointLight.position.set(0, 0, 10);
        this.scene.add(pointLight);
    }
    
    getInitialState() {
        // Simplified face arrays; adjacent stickers are not updated by face turns,
        // so these arrays are not a complete representation of a scrambled cube.
        // 0:White, 1:Yellow, 2:Red, 3:Orange, 4:Blue, 5:Green
        const state = {
            U: [0, 0, 0, 0, 0, 0, 0, 0, 0], // Top (White)
            D: [1, 1, 1, 1, 1, 1, 1, 1, 1], // Bottom (Yellow)
            F: [2, 2, 2, 2, 2, 2, 2, 2, 2], // Front (Red)
            B: [3, 3, 3, 3, 3, 3, 3, 3, 3], // Back (Orange)
            L: [4, 4, 4, 4, 4, 4, 4, 4, 4], // Left (Blue)
            R: [5, 5, 5, 5, 5, 5, 5, 5, 5]  // Right (Green)
        };
        return state;
    }
    
    createCube() {
        if (this.cube) {
            this.scene.remove(this.cube);
        }
        
        this.cube = new THREE.Group();
        const colors = {
            0: 0xffffff, // White
            1: 0xffff00, // Yellow
            2: 0xff0000, // Red
            3: 0xff9900, // Orange
            4: 0x0000ff, // Blue
            5: 0x00ff00  // Green
        };
        
        // Integer coordinates identify the layer to which each cubelet belongs.
        const positions = [];
        for (let x = -1; x <= 1; x++) {
            for (let y = -1; y <= 1; y++) {
                for (let z = -1; z <= 1; z++) {
                    positions.push({ x, y, z });
                }
            }
        }
        
        positions.forEach((pos, index) => {
            const cubelet = this.createCubelet(pos, colors);
            cubelet.userData = { 
                position: pos, 
                index,
                originalPosition: { ...pos }
            };
            this.cube.add(cubelet);
        });
        
        this.scene.add(this.cube);
    }
    
    createCubelet(position, colors) {
        const group = new THREE.Group();
        const geometry = new THREE.BoxGeometry(0.9, 0.9, 0.9);
        
        // BoxGeometry material order is +X, -X, +Y, -Y, +Z, -Z.
        const materials = [];
        for (let i = 0; i < 6; i++) {
            let colorValue = 0x222222; // Dark gray for internal faces
            
            if (position.x === 1 && i === 0) colorValue = colors[5]; // Right
            if (position.x === -1 && i === 1) colorValue = colors[4]; // Left
            if (position.y === 1 && i === 2) colorValue = colors[0]; // Top
            if (position.y === -1 && i === 3) colorValue = colors[1]; // Bottom
            if (position.z === 1 && i === 4) colorValue = colors[2]; // Front
            if (position.z === -1 && i === 5) colorValue = colors[3]; // Back
            
            materials.push(new THREE.MeshStandardMaterial({
                color: colorValue,
                metalness: 0.3,
                roughness: 0.5,
                emissive: colorValue,
                emissiveIntensity: 0.1
            }));
        }
        
        const mesh = new THREE.Mesh(geometry, materials);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        
        // Add edges
        const edges = new THREE.EdgesGeometry(geometry);
        const lines = new THREE.LineSegments(
            edges,
            new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 })
        );
        mesh.add(lines);
        
        group.position.set(position.x, position.y, position.z);
        group.add(mesh);
        
        return group;
    }
    
    setupMouseControls() {
        document.addEventListener('mousemove', (e) => {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
            
            if (this.isDragging) {
                const deltaX = e.clientX - this.previousMousePosition.x;
                const deltaY = e.clientY - this.previousMousePosition.y;
                
                this.cameraRotation.y += deltaX * 0.01;
                this.cameraRotation.x += deltaY * 0.01;
                
                this.cameraRotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.cameraRotation.x));
                
                // Orbit the camera around the origin using spherical coordinates.
                const radius = 8;
                this.camera.position.x = radius * Math.sin(this.cameraRotation.y) * Math.cos(this.cameraRotation.x);
                this.camera.position.y = radius * Math.sin(this.cameraRotation.x);
                this.camera.position.z = radius * Math.cos(this.cameraRotation.y) * Math.cos(this.cameraRotation.x);
                
                this.camera.lookAt(0, 0, 0);
            }
            
            this.previousMousePosition = { x: e.clientX, y: e.clientY };
        });
        
        document.addEventListener('mousedown', () => {
            this.isDragging = true;
        });
        
        document.addEventListener('mouseup', () => {
            this.isDragging = false;
        });
    }
    
    setupUIControls() {
        document.getElementById('scramble-btn').addEventListener('click', () => this.scramble());
        document.getElementById('solve-btn').addEventListener('click', () => this.solve());
        document.getElementById('reset-btn').addEventListener('click', () => this.reset());
        document.getElementById('pause-btn').addEventListener('click', () => this.togglePause());
        document.getElementById('step-prev-btn').addEventListener('click', () => this.stepPrevious());
        document.getElementById('step-next-btn').addEventListener('click', () => this.stepNext());
        document.getElementById('auto-play-btn').addEventListener('click', () => this.toggleAutoPlay());
        document.getElementById('speed-slider').addEventListener('input', (e) => {
            this.animationSpeed = parseFloat(e.target.value);
            document.getElementById('speed-value').textContent = e.target.value + 'x';
        });
    }
    
    scramble() {
        if (this.isAnimating) return;
        
        const moveCount = Number(document.getElementById('scramble-moves').value);
        if (!Number.isInteger(moveCount) || moveCount < 5 || moveCount > 50) {
            this.updateStatus('Enter a scramble length from 5 to 50');
            return;
        }
        clearTimeout(this.playTimer);
        this.moveHistory = [];
        this.currentMoveIndex = -1;
        
        // A prime denotes a counterclockwise turn; 2 denotes a half-turn.
        const moves = ['U', 'D', 'F', 'B', 'L', 'R'];
        const modifiers = ['', "'", '2'];
        
        for (let i = 0; i < moveCount; i++) {
            const move = moves[Math.floor(Math.random() * moves.length)];
            const modifier = modifiers[Math.floor(Math.random() * modifiers.length)];
            this.moveHistory.push(move + modifier);
        }
        
        this.updateStatus('Scrambling...');
        this.isPlaying = true;
        this.updateInfo();
        this.updateButtonStates();
        this.playNextMove();
    }
    
    solve() {
        if (this.isAnimating) return;

        clearTimeout(this.playTimer);
        this.isPlaying = false;
        this.moveHistory = this.generateSolverMoves();
        this.currentMoveIndex = -1;
        this.updateInfo();
        if (this.moveHistory.length === 0) {
            this.updateStatus('Already solved');
            this.updateButtonStates();
            return;
        }

        this.updateStatus('Solving...');
        this.isPlaying = true;
        this.updateButtonStates();
        this.playNextMove();
    }
    
    generateSolverMoves() {
        // Undo completed turns in reverse order. This does not solve an
        // independently supplied cube state or use a layer-by-layer algorithm.
        return this.appliedMoves.slice().reverse().map(move => this.inverseMove(move));
    }

    inverseMove(move) {
        return move.endsWith('2') ? move :
            move.endsWith("'") ? move.slice(0, -1) : move + "'";
    }
    
    playNextMove() {
        if (this.currentMoveIndex >= this.moveHistory.length - 1) {
            this.isPlaying = false;
            this.updateStatus('Complete');
            this.updateButtonStates();
            return;
        }
        
        this.currentMoveIndex++;
        const move = this.moveHistory[this.currentMoveIndex];
        this.updateInfo();
        this.updateButtonStates();
        
        this.executeMove(move, () => {
            if (this.isPlaying) {
                // The delay separates moves; checking isPlaying also prevents a
                // paused sequence from continuing when the timer fires.
                this.playTimer = setTimeout(() => {
                    this.playTimer = null;
                    if (this.isPlaying) this.playNextMove();
                }, 500 / this.animationSpeed);
            } else {
                this.updateButtonStates();
            }
        });
    }
    
    executeMove(move, callback) {
        this.isAnimating = true;
        
        const baseMove = move.replace("'", "").replace("2", "");
        let rotations = 1;
        if (move.includes("'")) rotations = -1;
        if (move.includes("2")) rotations = 2;
        
        this.animateMove(baseMove, rotations, () => {
            // Adjacent inverse turns cancel, including a half-turn followed by itself.
            if (this.appliedMoves[this.appliedMoves.length - 1] === this.inverseMove(move)) {
                this.appliedMoves.pop();
            } else {
                this.appliedMoves.push(move);
            }
            if (callback) callback();
        });
    }
    
    animateMove(face, rotations, callback) {
        const duration = 400 / this.animationSpeed;
        const startTime = Date.now();
        const rotationAxis = this.getRotationAxis(face);
        const rotationDirection = this.getRotationDirection(face);
        const anglePerRotation = Math.PI / 2;
        const totalAngle = anglePerRotation * rotations * rotationDirection;
        
        const cubeletsToRotate = this.getCubeletsForFace(face);
        // A temporary pivot rotates only the selected nine cubelets about the cube center.
        const tempGroup = new THREE.Group();
        this.cube.add(tempGroup);
        cubeletsToRotate.forEach(cubelet => {
            tempGroup.add(cubelet);
        });
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            tempGroup.rotation[rotationAxis] = progress * totalAngle;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                tempGroup.rotation[rotationAxis] = totalAngle;
                this.cube.updateMatrixWorld(true);
                cubeletsToRotate.forEach(cubelet => {
                    // attach preserves orientation and position when removing the pivot.
                    this.cube.attach(cubelet);
                    // Snap to the integer grid to avoid drift and keep layer selection exact.
                    cubelet.position.set(
                        Math.round(cubelet.position.x) || 0,
                        Math.round(cubelet.position.y) || 0,
                        Math.round(cubelet.position.z) || 0
                    );
                    cubelet.userData.position = {
                        x: cubelet.position.x,
                        y: cubelet.position.y,
                        z: cubelet.position.z
                    };
                });
                this.cube.remove(tempGroup);

                this.applyMoveMechanically(face, (rotations + 4) % 4);
                this.isAnimating = false;
                this.updateInfo();
                if (callback) callback();
            }
        };
        
        animate();
    }
    
    getCubeletsForFace(face) {
        const cubelets = this.cube.children.filter(child => child.userData.position);
        
        switch(face) {
            case 'U': return cubelets.filter(c => c.userData.position.y === 1);
            case 'D': return cubelets.filter(c => c.userData.position.y === -1);
            case 'F': return cubelets.filter(c => c.userData.position.z === 1);
            case 'B': return cubelets.filter(c => c.userData.position.z === -1);
            case 'L': return cubelets.filter(c => c.userData.position.x === -1);
            case 'R': return cubelets.filter(c => c.userData.position.x === 1);
            default: return [];
        }
    }
    
    getRotationDirection(face) {
        // Opposite faces use opposite signs for clockwise turns viewed from outside.
        const directions = {
            'U': -1, 'D': 1,
            'F': -1, 'B': 1,
            'L': 1, 'R': -1
        };
        return directions[face] || 1;
    }
    
    getRotationAxis(face) {
        const axes = {
            'U': 'y', 'D': 'y',
            'F': 'z', 'B': 'z',
            'L': 'x', 'R': 'x'
        };
        return axes[face] || 'z';
    }
    
    applyMoveMechanically(face, rotations) {
        // Only the face's own array is rotated; adjacent face strips are not tracked.
        for (let i = 0; i < rotations; i++) {
            this.rotateFace(face);
        }
    }
    
    rotateFace(face) {
        // Rotate the stickers on the given face
        const faceState = this.state[face];
        [faceState[0], faceState[1], faceState[2], faceState[5], faceState[8], faceState[7], faceState[6], faceState[3]] =
        [faceState[6], faceState[3], faceState[0], faceState[1], faceState[2], faceState[5], faceState[8], faceState[7]];
    }
    
    stepNext() {
        if (this.isAnimating || this.currentMoveIndex >= this.moveHistory.length - 1) return;
        this.isPlaying = false;
        clearTimeout(this.playTimer);
        this.playNextMove();
    }
    
    stepPrevious() {
        if (this.isAnimating || this.currentMoveIndex < 0) return;
        this.isPlaying = false;
        clearTimeout(this.playTimer);
        const move = this.moveHistory[this.currentMoveIndex];
        // Physically undo the last playback move before moving the cursor back.
        this.executeMove(this.inverseMove(move), () => {
            this.currentMoveIndex--;
            this.updateInfo();
            this.updateButtonStates();
        });
    }
    
    toggleAutoPlay() {
        this.togglePause();
    }
    
    togglePause() {
        // Pause takes effect after the current turn; it does not freeze mid-animation.
        this.isPlaying = !this.isPlaying;
        clearTimeout(this.playTimer);
        if (this.isPlaying && !this.isAnimating && this.currentMoveIndex < this.moveHistory.length - 1) {
            this.playNextMove();
        }
        this.updateButtonStates();
    }
    
    reset() {
        if (this.isAnimating) return;
        
        clearTimeout(this.playTimer);
        this.state = this.getInitialState();
        this.moveHistory = [];
        this.appliedMoves = [];
        this.currentMoveIndex = -1;
        this.isPlaying = false;
        
        this.createCube();
        this.updateStatus('Ready');
        this.updateInfo();
        this.updateButtonStates();
    }
    
    updateStatus(status) {
        document.getElementById('status').textContent = status;
    }
    
    updateInfo() {
        document.getElementById('total-moves').textContent = this.moveHistory.length;
        document.getElementById('current-move').textContent = this.currentMoveIndex >= 0 ? this.moveHistory[this.currentMoveIndex] : '-';
    }
    
    updateButtonStates() {
        const hasHistory = this.moveHistory.length > 0;
        const isComplete = this.currentMoveIndex >= this.moveHistory.length - 1;
        
        document.getElementById('pause-btn').disabled = !hasHistory || isComplete;
        document.getElementById('step-next-btn').disabled = !hasHistory || isComplete;
        document.getElementById('step-prev-btn').disabled = this.currentMoveIndex < 0;
        document.getElementById('auto-play-btn').textContent = this.isPlaying ? 'Pause' : 'Auto Play';
        document.getElementById('auto-play-btn').classList.toggle('btn-primary', this.isPlaying);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        // Add slight rotation for visual appeal when idle
        if (!this.isDragging && !this.isAnimating) {
            this.cube.rotation.x += 0.0002;
            this.cube.rotation.y += 0.0003;
        }
        
        this.renderer.render(this.scene, this.camera);
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
}

// ==================== INITIALIZATION ====================

let rubikSolver;

window.addEventListener('DOMContentLoaded', () => {
    rubikSolver = new RubikCubeSolver();
});
