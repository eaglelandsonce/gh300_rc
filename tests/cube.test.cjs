const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const three = require('three');

const source = fs.readFileSync(path.join(__dirname, '..', 'scripts.js'), 'utf8');

function createHarness() {
    let now = 0;
    let nextTimerId = 0;
    let randomSeed = 123456;
    const frames = [];
    const timers = new Map();
    const elements = new Map();

    function element(id) {
        if (!elements.has(id)) {
            const handlers = new Map();
            elements.set(id, {
                value: id === 'scramble-moves' ? '20' : '1',
                textContent: '',
                disabled: false,
                classList: { toggle() {} },
                appendChild() {},
                addEventListener(event, callback) { handlers.set(event, callback); },
                click() {
                    if (!this.disabled) handlers.get('click')();
                }
            });
        }
        return elements.get(id);
    }

    class Clock extends Date {
        static now() { return now; }
    }
    class Renderer {
        constructor() { this.shadowMap = {}; this.domElement = {}; }
        setSize() {}
        render() {}
    }
    const math = Object.create(Math);
    math.random = () => {
        randomSeed = (1664525 * randomSeed + 1013904223) >>> 0;
        return randomSeed / 2 ** 32;
    };
    const context = {
        THREE: { ...three, WebGLRenderer: Renderer },
        Date: Clock,
        Math: math,
        document: { getElementById: element, addEventListener() {} },
        window: { innerWidth: 1200, innerHeight: 800, addEventListener() {} },
        requestAnimationFrame(callback) { frames.push(callback); },
        setTimeout(callback) { timers.set(++nextTimerId, callback); return nextTimerId; },
        clearTimeout(id) { timers.delete(id); }
    };
    vm.createContext(context);
    vm.runInContext(source + '\nglobalThis.Solver = RubikCubeSolver;', context);
    // Keep the continuous render loop out of the deterministic animation queue.
    context.Solver.prototype.animate = function () {};
    const app = new context.Solver();
    app.cube.rotation.set(0.35, -0.51, 0.1);

    function finishTurn() {
        assert.ok(frames.length, 'a turn should schedule an animation frame');
        now += 500;
        frames.shift()();
    }
    function advanceTimer() {
        const entry = timers.entries().next().value;
        assert.ok(entry, 'playback should schedule a timer');
        timers.delete(entry[0]);
        entry[1]();
    }
    function finishPlayback() {
        let remaining = 1000;
        while ((frames.length || timers.size) && remaining-- > 0) {
            if (frames.length) finishTurn();
            else advanceTimer();
        }
        assert.ok(remaining > 0, 'playback should finish');
    }
    return { app, element, frames, timers, finishTurn, advanceTimer, finishPlayback };
}

function snapshot(app) {
    return app.cube.children.slice().sort((a, b) => a.userData.index - b.userData.index)
        .map(cubelet => ({
            position: cubelet.position.toArray(),
            orientation: cubelet.quaternion.clone()
        }));
}

function assertRestored(app, initial) {
    assert.equal(app.cube.children.length, 27);
    snapshot(app).forEach((actual, index) => {
        assert.deepEqual(actual.position, initial[index].position);
        assert.ok(Math.abs(actual.orientation.dot(initial[index].orientation)) > 1 - 1e-10);
    });
}

test('face turns retain all cubelets and their inverses restore positions and orientations', () => {
    for (const face of ['U', 'D', 'F', 'B', 'L', 'R']) {
        const { app, finishTurn } = createHarness();
        const initial = snapshot(app);
        assert.equal(app.getCubeletsForFace(face).length, 9);
        app.executeMove(face, () => {});
        assert.equal(app.cube.children.length, 19);
        finishTurn();
        assert.equal(app.cube.children.length, 27);
        for (const other of ['U', 'D', 'F', 'B', 'L', 'R']) {
            assert.equal(app.getCubeletsForFace(other).length, 9);
        }
        app.executeMove(face + "'", () => {});
        finishTurn();
        assertRestored(app, initial);
    }
});

test('front clockwise and half turns use standard notation', () => {
    const { app, finishTurn } = createHarness();
    const corner = app.cube.children.find(c => c.position.x === 1 && c.position.y === 1 && c.position.z === 1);
    app.executeMove('F', () => {});
    finishTurn();
    assert.deepEqual(corner.position.toArray(), [1, -1, 1]);
    app.executeMove('F2', () => {});
    finishTurn();
    assert.deepEqual(corner.position.toArray(), [-1, 1, 1]);
});

test('solving restores the cube after repeated scrambles and stepping backward', () => {
    const { app, element, finishTurn, finishPlayback } = createHarness();
    const initial = snapshot(app);
    element('scramble-btn').click();
    finishPlayback();
    element('scramble-btn').click();
    finishPlayback();
    element('step-prev-btn').click();
    finishTurn();
    element('solve-btn').click();
    finishPlayback();
    assertRestored(app, initial);
    assert.equal(app.appliedMoves.length, 0);
    element('step-prev-btn').click();
    finishTurn();
    element('solve-btn').click();
    finishPlayback();
    assertRestored(app, initial);
});

test('pausing and stepping interrupts automatic playback without losing moves', () => {
    const { app, element, frames, timers, finishTurn, finishPlayback } = createHarness();
    const initial = snapshot(app);
    element('scramble-btn').click();
    finishTurn();
    element('pause-btn').click();
    assert.equal(timers.size, 0);
    assert.equal(app.isPlaying, false);
    element('step-next-btn').click();
    finishTurn();
    assert.equal(app.currentMoveIndex, 1);
    assert.equal(frames.length, 0);
    element('solve-btn').click();
    finishPlayback();
    assertRestored(app, initial);
});

test('solve cancels a pending scramble timer and reset clears move history', () => {
    const { app, element, timers, finishTurn, finishPlayback } = createHarness();
    const initial = snapshot(app);
    element('scramble-btn').click();
    finishTurn();
    assert.equal(timers.size, 1);
    element('solve-btn').click();
    assert.equal(timers.size, 0);
    finishPlayback();
    assertRestored(app, initial);
    element('scramble-btn').click();
    finishPlayback();
    element('reset-btn').click();
    element('solve-btn').click();
    assert.equal(element('status').textContent, 'Already solved');
    assertRestored(app, initial);
});
