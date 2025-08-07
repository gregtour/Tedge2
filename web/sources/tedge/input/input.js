// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// module:GameInput
// after:($Logger,$3D)
// include:($Event)
// exports:($Input)
// }

class GameInput
{
    constructor ()
    {
        // @if[CAREFUL]
        if ($Input)
        {
            $Logger.error("Oh no, creating duplicate singleton module for GameInput.");
        }
        // @endif

        $Input = this;

        $Input.firstGestureCallback = null;

        $Input.MOUSE_SENSITIVITY = 0.5;
        $Input.KEYBOARD_HISTORY_LEN = 10;

        $Input.pointerLockedRequested = false;
        $Input.pointerLockEnabled = false;

        $Input.CONSTANTS = 
        {
            // touch controls
            V_JOYSTICK: "joystick",
            V_BUTTON1: "button1",
            V_BUTTON2: "button2",

            // mouse buttons
            M_LEFT: 0,
            M_MIDDLE: 1,
            M_RIGHT: 2,

            // direction arrows
            K_UP: 38,
            K_LEFT: 37,
            K_DOWN: 40,
            K_RIGHT: 39,

            // control keys
            K_ENTER: 13,
            K_SPACE: 32,
            K_BACKSPACE: 8,
            K_DEL: 46,
            K_SHIFT: 16,
            K_CTRL: 17,
            K_LSHIFT: 160,
            K_RSHIFT: 161,

            // numerical
            K_0: 48,
            K_1: 49,
            K_2: 50,
            K_3: 51,
            K_4: 52,
            K_5: 53,
            K_6: 54,
            K_7: 55,
            K_8: 56,
            K_9: 57,

            // alphabetic
            K_A: 65,
            K_B: 66,
            K_C: 67,
            K_D: 68,
            K_E: 69,
            K_F: 70,
            K_G: 71,
            K_H: 72,
            K_I: 73,
            K_J: 74,
            K_K: 75,
            K_L: 76,
            K_M: 77,
            K_N: 78,
            K_O: 79,
            K_P: 80,
            K_Q: 81,
            K_R: 82,
            K_S: 83,
            K_T: 84,
            K_U: 85,
            K_V: 86,
            K_W: 87,
            K_X: 88,
            K_Y: 89,
            K_Z: 90
        };

        $Input.touchRegions = { };
        $Input.namedTouchRegions = [];

        $Input.mouseState = 
        {
            x: 0.0, y: 0.0,
            dx: 0.0, dy: 0.0,
            buttonsHit: {},
            buttonsReleased: {},
            buttonsHeld: {}
        };

        $Input.keyboardState =
        {
            keysHit: {},
            keysReleased: {},
            keysHeld: {},
            keyHistory: []
        };

        /* keyCombos[comboName]: [keySequence] */
        $Input.keyCombos = {};

        // @verbatim
        // Konami is a registered trademark of Konami Holdings Corporation.
        // Team Duck is not affiliated with Konami Holdings Corporation in any way.
        // The "Konami Code" is a reference to the 1987 NES game "Contra" and
        // is used only as a subtle homage/easter-egg for retro-game players.
        // @end
        $Input.registerCombo("KONAMI_CODE", 
            [$Input.CONSTANTS.K_UP, $Input.CONSTANTS.K_UP, 
            $Input.CONSTANTS.K_DOWN, $Input.CONSTANTS.K_DOWN, 
            $Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_RIGHT, 
            $Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_RIGHT, 
            $Input.CONSTANTS.K_B, $Input.CONSTANTS.K_A]
        );

        //let root = $3D.rootElement;
        $Input.root = $3D.canvas; // $3D.rootElement; // document;

        window.onkeydown = $Input._onKeyDown;
        window.onkeyup = $Input._onKeyUp;
        $Input.root.onmousedown = $Input._onMouseDown;
        $Input.root.onmouseup = $Input._onMouseUp;
        $Input.root.onmousemove = $Input._onMouseMove;
        $Input.root.onmouseout = $Input._onMouseOut;
        $Input.root.ontouchstart = $Input._onTouchStart;
        $Input.root.ontouchend = $Input._onTouchEnd;
        $Input.root.ontouchcancel = $Input._onTouchCancel;
        $Input.root.ontouchmove = $Input._onTouchMove;

        $Input.root.ongesturestart = $Input._onPrevent;
        $Input.root.ongesturechange = $Input._onPrevent;
        $Input.root.ongestureend = $Input._onPrevent;
        $Input.root.ondragstart = function () { return false; };
    }

    // @private
    _onPrevent(_event)
    {
        if (!_event) _event = window.event;
        _event.preventDefault();
    }

    // @private
    _onKeyDown(_event)
    {
        if (!_event) _event = window.event;
        let keyCode = _event.keyCode;

        $Input.keyboardState.keysHeld[keyCode] = true;
        $Input.keyboardState.keysHit[keyCode] = true;

        //_event.preventDefault();
    }

    // @private
    _onKeyUp(_event)
    {
        if (!_event) _event = window.event;
        let keyCode = _event.keyCode;

        $Input.keyboardState.keysHeld[keyCode] = false;
        $Input.keyboardState.keysReleased[keyCode] = true;

        $Input.keyboardState.keyHistory.push(keyCode);
        if ($Input.keyboardState.keyHistory.length > $Input.KEYBOARD_HISTORY_LEN) 
        {
            $Input.keyboardState.keyHistory.splice(0, 1);
        }

        //_event.preventDefault();
    }

    // @private
    _onMouseDown(_event)
    {
        if (!_event) _event = window.event;
        let mouseCode = _event.button;

        //$Input.root.focus();

        if ($Input.firstGestureCallback) {
            $Input.firstGestureCallback();
            $Input.firstGestureCallback = null;
        }

        $Input.mouseState.buttonsHeld[mouseCode] = true;
        $Input.mouseState.buttonsHit[mouseCode] = true;

        //_event.preventDefault();
    }

    // @private
    _onMouseUp(_event)
    {
        if (!_event) _event = window.event;
        let mouseCode = _event.button;

        $Input.mouseState.buttonsHeld[mouseCode] = false;
        $Input.mouseState.buttonsReleased[mouseCode] = true;

        //$Event.dispatch("CLICK", [$Input.mouseState.x, $Input.mouseState.y]);

        if (mouseCode === $Input.CONSTANTS.M_RIGHT)
        {
            _event.preventDefault();
        }
    }

    // @private
    _onMouseMove(_event)
    {
        if (!_event) _event = window.event;

        $Input.mouseState.x = (_event.clientX || 0);
        $Input.mouseState.y = (_event.clientY || 0);
        $Input.mouseState.dx = (_event.movementX || 0) * $Input.MOUSE_SENSITIVITY;
        $Input.mouseState.dy = (_event.movementY || 0) * $Input.MOUSE_SENSITIVITY;

        _event.preventDefault();
    }

    // @private
    _onMouseOut(_event)
    {
        if (!_event) _event = window.event;

        if ($3D && _event.originalTarget === $3D.canvas)
        {
            $Input.mouseState.buttonsHeld = {};
        }
    }

    // @private
    _onTouchStart(_event)
    {
        if (!_event) _event = window.event;

        //$Input.root.focus();

        if ($Input.firstGestureCallback) {
            $Input.firstGestureCallback();
            $Input.firstGestureCallback = null;
        }

        for (let touch of _event.touches)
        {
            let tx = touch.clientX;
            let ty = touch.clientY;
            let tid = touch.identifier;

            for (let regionName of $Input.namedTouchRegions)
            {
                let region = $Input.touchRegions[regionName];

                if ($Input._isTouchInRegion(region, tx, ty))
                {
                    // @if[CAREFUL]
                    if ($Logger.VERBOSE) {
                        $Logger.info("Touch '" + tid + "' started in region '" + regionName + "'.");
                    }
                    // @endif
                    let coord = $Input._toRegionCoord(region, tx, ty);
                    region.state.push({
                        id: tid,
                        x: coord[0],
                        y: coord[1]
                    });
                    region.hit = true;
                }
            }
        }
    }

    // @private
    _onTouchMove(_event)
    {
        if (!_event) _event = window.event;

        for (let touch of _event.changedTouches)
        {
            let tx = touch.clientX;
            let ty = touch.clientY;
            let tid = touch.identifier;

            for (let regionName of $Input.namedTouchRegions)
            {
                let region = $Input.touchRegions[regionName];
                let index = $Input._regionTrackingTouch(region, tid);

                if (index >= 0) 
                {
                    // @if[CAREFUL]
                    if ($Logger.VERBOSE) {
                        $Logger.info("Touch '" + tid + "' moved in region '" + regionName + "'.");
                    }
                    // @endif

                    let coord = $Input._toRegionCoord(region, tx, ty);
                    let record = region.state[index];
                    record.dx = coord[0] - record.x;
                    record.dy = coord[0] - record.y;
                    record.x = coord[0];
                    record.y = coord[1];
                }
            }
        }

        _event.preventDefault();
    }

    // @private
    _onTouchEnd(_event)
    {
        if (!_event) _event = window.event;

        for (let touch of _event.changedTouches)
        {
            //let tx = touch.clientX;
            //let ty = touch.clientY;
            let tid = touch.identifier;

            for (let regionName of $Input.namedTouchRegions)
            {
                let region = $Input.touchRegions[regionName];
                let index = $Input._regionTrackingTouch(region, tid);

                if (index >= 0)
                {
                    // @if[CAREFUL]
                    if ($Logger.VERBOSE) {
                        $Logger.info("Touch '" + tid + "' ended in region '" + regionName + "'.");
                    }
                    // @endif

                    region.state.splice(index, 1);

                    region.released = true;
                }
            }
        }

        if (_event.touches && _event.touches.length === 0)
        {
            $Input._clearAllTouches();
        }
    }

    // @private
    _onTouchCancel(_event)
    {
        $Input._onTouchEnd(_event);
    }

    tick()
    {
        // clear per-frame input variables
        $Input.keyboardState.keysHit = {};
        $Input.keyboardState.keysReleased = {};
        $Input.mouseState.buttonsHit = {};
        $Input.mouseState.buttonsReleased = {};
        $Input.mouseState.dx = 0.0;
        $Input.mouseState.dy = 0.0;

        // touch update
        for (let regionName of $Input.namedTouchRegions)
        {
            let region = $Input.touchRegions[regionName];
            region.hit = false;
            region.released = false;
            region.pos[0] = 0;
            region.pos[1] = 0;
            region.motion[0] = 0;
            region.motion[1] = 0;
            if (region.state.length > 0) {
                region.held = true;
                for (let state of region.state) {
                    if (!isNaN(state.x) && !isNaN(state.y)) {
                        region.pos[0] = state.x;
                        region.pos[1] = state.y;
                    }
                    if (!isNaN(state.dx) && !isNaN(state.dy)) {
                        region.motion[0] = state.dx;
                        region.motion[1] = state.dy;
                    }
                }
            } else {
                region.held = false;
            }
        }
    }

    _regionTrackingTouch(region, tid)
    {
        for (let i = 0; i < region.state.length; i++) 
        {
            if (region.state[i].id === tid) {
                return i;
            }
        }

        return -1;
    }

    _toRegionCoord(region, tx, ty)
    {
        let x = 2.0 * (tx - region.cx) / region.w;
        let y = 2.0 * (ty - region.cy) / region.h;
        if (x > 1.0) x = 1.0;
        if (x < -1.0) x = -1.0;
        if (y > 1.0) y = 1.0;
        if (y < -1.0) y = -1.0;

        return [x, y];
    }

    _isTouchInRegion(region, tx, ty)
    {
        let d_x = 2.0 * (tx - region.cx);
        let d_y = 2.0 * (ty - region.cy);

        return (Math.abs(d_x) <= region.w && Math.abs(d_y) <= region.h);
    }

    _clearAllTouches()
    {
        for (let regionName of $Input.namedTouchRegions)
        {
            let region = $Input.touchRegions[regionName];
            if (region.state.length)
            {
                region.state.splice(0, region.state.length);
            }
        }
    }

    addTouchRegion(name, cx, cy, w, h)
    {
        cx = cx || 0;
        cy = cy || 0;
        w = w || 1;
        h = h || 1;
        if ($Input.namedTouchRegions.indexOf(name) < 0) {
            $Input.touchRegions[name] = {
                hit: false,
                held: false,
                released: false,
                pos: [0, 0],
                motion: [0, 0],
                state: []
            };
            $Input.namedTouchRegions.push(name);
        }
        $Input.moveTouchRegion(name, cx, cy, w, h);
    }

    moveTouchRegion(name, cx, cy, w, h)
    {
        let region = $Input.getTouchRegion(name);
        region.cx = cx;
        region.cy = cy;
        region.w = w;
        region.h = h;
    }

    getTouchRegion(name)
    {
        return $Input.touchRegions[name] || {};
    }

    touchRegionHeld(name)
    {
        let region = $Input.getTouchRegion(name);
        return region.held || false;
    }

    touchRegionHit(name)
    {
        let region = $Input.getTouchRegion(name);
        return region.hit || false;
    }

    touchRegionReleased(name)
    {
        let region = $Input.getTouchRegion(name);
        return region.released || false;
    }

    touchRegionPosition(name)
    {
        let pos = [0.0, 0.0];
        let region = $Input.getTouchRegion(name);
        if (region.pos) {
            pos[0] = region.pos[0];
            pos[1] = region.pos[1];
        }
        return pos;
    }

    touchRegionMovement(name)
    {
        let motion = [0.0, 0.0];
        let region = $Input.getTouchRegion(name);
        if (region.motion) {
            motion[0] = region.motion[0];
            motion[1] = region.motion[1];
        }
        return motion;
    }

    mousePosition()
    {
        return [$Input.mouseState.x, $Input.mouseState.y];
    }

    mouseMovement()
    {
        return [$Input.mouseState.dx, $Input.mouseState.dy];
    }

    mouseHeld(button)
    {
        return $Input.mouseState.buttonsHeld[button] || false;
    }

    mousePressed(button)
    {
        return $Input.mouseState.buttonsHit[button] || false;
    }

    mouseReleased(button)
    {
        return $Input.mouseState.buttonsReleased[button] || false;
    }

    keyHeld(key)
    {
        return $Input.keyboardState.keysHeld[key] || false;
    }

    keysHeld(listOfKeys)
    {
        for (let key of listOfKeys)
        {
            if ($Input.keyHeld(key))
            {
                return true;
            }
        }

        return false;
    }

    chordHeld(listOfKeys)
    {
        if (listOfKeys && listOfKeys.length)
        {
            let result = true;

            for (let key of listOfKeys)
            {
                result = result && $Input.keyHeld(key);
            }

            return result;
        }
        // @if[CAREFUL]
        else
        {
            $Logger.error("Checking empty key chord.");
        }
        // @endif
    }

    keyHit(key)
    {
        return $Input.keyboardState.keysHit[key] || false;
    }

    keysHit(listOfKeys)
    {
        for (let key of listOfKeys)
        {
            if ($Input.keyHit(key)) 
            {
                return true;
            }
        }

        return false;
    }

    keyReleased(key)
    {
        return $Input.keyboardState.keysReleased[key] || false;
    }

    keysReleased(listOfKeys)
    {
        for (let key of listOfKeys)
        {
            if ($Input.keyReleased(key))
            {
                return true;
            }
        }
        return false;
    }

    registerCombo(comboName, comboSequence)
    {
        $Input.keyCombos[comboName] = comboSequence;
    }

    comboEntered(comboName)
    {
        let sequence = comboSequence;
        if (sequence) 
        {
            let keyHistory = $Input.keyboardState.keyHistory;
            keyHistory = keyHistory.slice(keyHistory.length - sequence.length);

            if (keyHistory.length !== sequence.length) 
            {
                return false;
            }

            for (let idx = 0; idx < sequence.length; idx++)
            {
                if (sequence[idx] !== keyHistory[idx])
                {
                    return false;
                }
            }

            return true;
        }
        // @if[CAREFUL]
        else
        {
            $Logger.error("Unknown key combo " + comboName);
            return false;
        }
        // @endif
    }

    hookFirstGesture(callback)
    {
        $Input.firstGestureCallback = callback;
    }

    deviceSupportsTouch()
    {
        return window.ontouchstart !== undefined;
    }
}

//new GameInput();

// @end
