// }

// 
// Team Duck Game Engine v2.0
// Copyright (C) 2025
// 


/* Global Singleton Module Declarations */

// 
var $Blob;
// 

var $Logger;
var $Event;
var $Cache;
var $Noise;
var $Input;
var $Net;
var $Audio;
var $3D;
var $Collision;
var $Physics;

// 
var $Bench;
var $Profiler;
// 

var DEFAULT = undefined;

// 

// }

function openScene(sceneName)
{
    const sceneMap = {
        "menu": CyberArenaMenuScene,
        "loading": PersistentLoadingScene,
        "framebuffer": FramebufferDemoScene,
        "tri": SpinningTriangleScene,
        "quad": SpinningQuadScene,
        "chess": ChessScene,
        "cube": SpinningCubeScene,
        "grid": StaticCubeScene,
        "city": CityScene,
        "tank": TankPreviewScene,
        "labs": TeamDuckLabsScene,
        "mesh": MeshPreviewScene,
        "texture": TextureViewerScene,
        "terrain": TerrainDemoScene,
        "cloth": ClothDemoScene,
        "arena": TankArenaScene,
        "music": MusicTestScene,
        "sfx": SoundEffectsTestScene,
        "sdf": SDFDemoScene,
        "sdf-mesh": SDFMeshScene,
        "sdf-mesh-2": SDFMeshScene2,
        "rope-bridge": RopeBridgeScene,
        "temple": TempleScene,
        "water": WaterScene,
    };

    let targetScene = sceneMap[sceneName];
    if (targetScene) {
        $3D.loadScene(targetScene);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class Concert
{
    constructor()
    {
        this.time = -0.5;
        this.instrumentSongs = [];
        this.loop = true;
        this.playing = false;
    }

    clear()
    {
        this.stop();
        this.instrumentSongs = [];
    }

    addSongInstrument(song, instrument)
    {
        this.instrumentSongs.push({
            instrument: instrument,
            song: song,
            marker: 0
        })
    }

    play() 
    {
        this.playing = true;
    }

    pause()
    {
        this.playing = false;
    }

    stop() 
    {
        this.pause();
        this.time = -0.5;

        for (let i = 0; i < this.instrumentSongs.length; i++)
        {
            this.instrumentSongs[i].instrument.stop();
            this.instrumentSongs[i].marker = 0;
        }
    }

    update(dt)
    {
        const queueTime = 0.050;

        if (this.playing) 
        {
            let allEnded = true;
            this.time += dt;
            for (let i = 0; i < this.instrumentSongs.length; i++)
            {

                let marker = this.instrumentSongs[i].marker;
                let song = this.instrumentSongs[i].song;
                let instrument = this.instrumentSongs[i].instrument;

                if (marker < song.length) 
                {
                    allEnded = false;
                    if ((this.time + queueTime) >= song[marker].time)
                    {
                        let time = song[marker].time - this.time;
                        if (time < 0.0) time = 0.0;

                        if (song[marker].freq.length > 0) 
                        {
                            if (instrument.polyphonic) {
                                instrument.playNotes(song[marker].freq, time);
                            } else {
                                instrument.playNote(song[marker].freq[0], time);
                            }
                        }

                        this.instrumentSongs[i].marker++;
                    }
                }
            }
            if (allEnded)
            {
                if (this.loop) 
                {
                    this.time = 0.0;
                    for (let i = 0; i < this.instrumentSongs.length; i++)
                    {
                        this.instrumentSongs[i].marker = 0;
                    }
                }
                else
                {
                    this.playing = false;
                }
            }
        }
    }
}

// 

// }

class Song
{
    constructor(bpm, timeSignature, key) 
    {
        this.song = [];
        this.bpm = bpm || 120;
        this.key = key || new MusicKey("C", "Major");
        this.curTimeSignature = timeSignature || 4;
        this.curTimestep = 0;
        this.curBeat = 0;
        this.curMeasure = 0;
        this.curRepeatMarker = 0;
        this.repeatMarkers = [];
        this.prevValue = Song.WHOLE_NOTE;
    }

    compose() 
    {
        this.song = [];
        this.curTimestep = 0;
        this.curBeat = 0;
        this.curMeasure = 0;
        this.curRepeatMarker = 0;
        this.prevValue = Song.WHOLE_NOTE;
        return this;
    }

    key(note, majorMinorP) 
    {
        this.measure();
        this.key = new MusicKey(note || "C", majorMinorP || "Major");
        return this;
    }

    tempo(bpm) 
    {
        this.measure();
        this.bpm = bpm;
        this.curBeat = 0;
        return this;
    }

    signature(timeSignature) 
    {
        this.measure();
        this.curBeat = 0;
        this.curTimeSignature = timeSignature || 4;
        return this;
    }

    measure() 
    {
        let measureBeats = (this.curBeat % this.curTimeSignature)
        let fill = (this.curTimeSignature - measureBeats) % this.curTimeSignature;
        if (fill) 
        {
            this.addRest(fill);
        }
        this.curMeasure = Math.floor(this.curBeat / this.curTimeSignature);
        return this;
    }

    repeatBegin() 
    {
        this.measure();
        this.curRepeatMarker = this.song.length;
        this.repeatMarkers.push(this.curRepeatMarker);
        return this;
    }

    repeat(times) 
    {
        let timesM1 = (times || 2) - 1;

        this.measure();

        let repeatEnd = this.song.length;
        this.curRepeatMarker = 0;
        if (this.repeatMarkers.length) 
        {
            this.curRepeatMarker = this.repeatMarkers.pop();
        }

        while (timesM1--) 
        {
            for (let i = this.curRepeatMarker; i < repeatEnd; i++) 
            {
                let repeatedElement = this.song[i];
                this.song.push({
                    time: this.curTimestep,
                    value: repeatedElement.value,
                    freq: repeatedElement.freq,
                    name: repeatedElement.name
                })
                this.addRest(repeatedElement.value, true);
            }
            this.measure();
        }

        this.curRepeatMarker = this.song.length;

        return this;
    }

    sixteenth(note) 
    {
        return this.addNote(Song.SIXTEENTH_NOTE, note);
    }

    eighth(note)
    {    
        return this.addNote(Song.EIGHTH_NOTE, note);
    }

    quarter(note)
    {
        return this.addNote(Song.QUARTER_NOTE, note);
    }

    half(note)
    {
        return this.addNote(Song.HALF_NOTE, note);
    }

    whole(note)
    {
        return this.addNote(Song.WHOLE_NOTE, note);
    }

    dotted() 
    {
        return this.addRest(0.5 * this.prevValue);
    }

    addRest(value, skipElement)
    {
        if (value && value > 0)
        {
            if (!skipElement)
            {
                this.song.push({
                    time: this.curTimestep,
                    value: value,
                    freq: []
                });
            }

            this.prevValue = value;
            this.curBeat = (this.curBeat + value); // % this.curTimeSignature;
            this.curTimestep += value * 60.0 / this.bpm;
        }
        this.curMeasure = Math.floor(this.curBeat / this.curTimeSignature);
        return this;
    }

    addNote(value, noteRestOrChord) 
    {
        let element = 
        {
            name: undefined,
            time: this.curTimestep,
            value: value,
            freq: []
        };

        this.prevValue = value;
        this.curBeat = (this.curBeat + value) // % this.curTimeSignature;
        this.curMeasure = Math.floor(this.curBeat / this.curTimeSignature);
        this.curTimestep += value * 60.0 / this.bpm;

        if (typeof noteRestOrChord !== "object")
        {
            noteRestOrChord = [noteRestOrChord];
        }

        for (let noteOctave of noteRestOrChord)
        {
            let freq = null;
            if (typeof noteOctave === "number") 
            {
                let scaleIndex = noteOctave;
                freq = this.key.getScaleFreq(scaleIndex);
            }
            else
            {
                if (typeof noteOctave !== "string") 
                {
                    throw "Error!";
                }
                else if (noteOctave.toLowerCase() === "rest")
                {
                    // rest
                }
                else
                {
                    let note = noteOctave.substring(0, noteOctave.length - 1);
                    let octave = noteOctave.substring(noteOctave.length - 1);

                    if (isNaN(octave)) 
                    {
                        note = noteOctave;
                        octave = undefined;
                    }
                    else
                    {
                        octave = parseInt(octave);
                    }

                    element.name = note;
                    freq = MusicKey.getNoteFreq(note, octave);
                }
            }

            if (freq !== null) 
            {
                element.freq.push(freq);
            }
        }

        //if (element.freq.length > 0)
        //{
        this.song.push(element);
        //}

        return this;
    }

    fine()
    {
        this.measure();
        this.song.push({
            time: this.curTimestep,
            freq: [],
            value: 0
        })
        return this.song;
    }
}

Song.SIXTEENTH_NOTE = (4/16);
Song.EIGHTH_NOTE = (4/8);
Song.QUARTER_NOTE = (4/4);
Song.HALF_NOTE = (4/2);
Song.WHOLE_NOTE = (4/1);

// 

// }

class MusicKey
{
    constructor(note, scale)
    {
        this.root = note;
        this.scale = MusicKey.SCALES[(scale || "Major").toLowerCase()];
    }

    getScaleFreq(index)
    {
        let scaleLen = this.scale.length;
        let octave = 4 + MusicKey.NOTE_MAP[this.root].o;
        let semitone = MusicKey.NOTE_MAP[this.root].s;
        while (index < 0) {
            octave--;
            index += scaleLen;
        }
        while (index >= scaleLen) {
            octave++;
            index -= scaleLen;
        }
        semitone += this.scale[index];
        return MusicKey.getSemitoneFreq(semitone + 12 * octave);
    }

    static getNoteFreq(note, octave)
    {
        octave = octave || 4;
        let lookup = MusicKey.NOTE_MAP[note];
        if (lookup) 
        {
            return MusicKey.getSemitoneFreq(lookup.s + 12 * (lookup.o + octave));
        }
        return MusicKey.A4;
    }

    static getSemitoneFreq(semitone)
    {
        //const octave = (semitone/12) | 0;
        //const semitone = (semitone) % 12;
        return MusicKey.C4 * Math.pow(2.000, (semitone - 48)/12.000);
    }
}
MusicKey.C4 = 261.626;
MusicKey.A4 = 440.000;
MusicKey.STARTING_OCTAVE = 4;
MusicKey.STARTING_NOTE = "C";
MusicKey.NOTE_MAP = {
    "A": {s: 9, o:-1},
    "A#": {s: 10, o:-1}, "Bb": {s: 10, o:-1},
    "B": {s: 11, o:-1}, "Cb": {s: 11, o:-1},
    "B#": {s: 0, o: 0}, "C": {s: 0, o: 0},
    "C#": {s: 1, o: 0}, "Db": {s: 1, o: 0},
    "D": {s: 2, o: 0},
    "D#": {s: 3, o: 0}, "Eb": {s: 3, o: 0},
    "E": {s: 4, o: 0},
    "E#": {s: 5, o: 0}, "F": {s: 5, o: 0},
    "F#": {s: 6, o: 0}, "Gb": {s: 6, o: 0},
    "G": {s: 7, o: 0},
    "G#": {s: 8, o: 0}, "Ab": {s: 8, o: 0}
}
MusicKey.SCALES = {
    "major": [0, 2, 4, 5, 7, 9, 11],
    "minor": [0, 2, 3, 5, 7, 8, 10],
    "pentatonic": [0, 2, 4, 7, 9]
}

// 

// }

class MusicInstrument
{
    constructor(profile, envelope)
    {
        this.rootNote = 440;
        this.profile = [];
        this.envelope = {};
        if (profile) {
            this.setTimbre(profile, envelope);
        }
    }

    setTimbre(profile, envelope)
    {
        this.stop();

        this.profile = [];
        for (let e of profile) 
        {
            let entry = {
                type: e.type || $Audio.CONSTANTS.SINE,
                freq: e.freq || 440,
                freqExp: e.freqExp || e.freq || 440,
                vol: e.vol || 0.25,
                buffer: e.buffer || null,
                node: null
            };

            if (entry.type === $Audio.CONSTANTS.BUFFER) 
            {
                entry.node = $Audio.createBufferSource(entry.buffer, entry.vol);
            } 
            else 
            {
                entry.node = $Audio.createOscillator(
                    entry.freq,
                    entry.vol,
                    entry.type
                );
            }

            this.profile.push(entry);
        }

        this.envelope.attackVol = envelope.attackVol || 0.8;
        this.envelope.attackTime = envelope.attackTime || 5;
        this.envelope.decayVol = envelope.sustainVol || 0.5;
        this.envelope.decayTime = this.envelope.attackTime + (envelope.decayTime || 10);
        this.envelope.sustainVol = envelope.sustainVol || 0.5;
        this.envelope.sustainTime = this.envelope.decayTime + (envelope.sustainTime || 100);
        // this.envelope.releaseVol = 0.0;
        this.envelope.releaseTime = this.envelope.sustainTime + (envelope.releaseTime || 50);
    }

    playNote(note, futureTime)
    {
        futureTime = futureTime || 0.0;
        let envelope = this.envelope;
        for (let p of this.profile)
        {
            let f = note * (p.freq / this.rootNote);
            let fexp = note * (p.freqExp / this.rootNote);
            if (p.type === $Audio.CONSTANTS.BUFFER)
            {
                $Audio.startBufferSource(p.node, 1.0, futureTime);
            }
            else
            {
                $Audio.startOscillator(p.node, f, futureTime);
                $Audio.rampOscillatorFreq(p.node, f, futureTime);
                //$Audio.rampOscillatorFreq(p.node, f, futureTime + 0.005);
                //$Audio.updateOscillator(p.node, f, 0.0, futureTime);
                //$Audio.rampOscillatorFreq(p.node, f, futureTime + 0.001 * envelope.attackTime);
                //$Audio.rampOscillatorFreq(p.node, fexp, futureTime + 0.001 * envelope.decayTime);
                $Audio.rampOscillatorFreq(p.node, fexp, futureTime + 0.001 * envelope.sustainTime);
                //$Audio.rampOscillatorFreq(p.node, fexp, futureTime + 0.001 * envelope.releaseTime);
                //$Audio.rampOscillatorFreq(p.node, f, futureTime + 0.001 * envelope.releaseTime + 0.010);
            }

            $Audio.rampNodeVolume(p.node, p.vol * envelope.attackVol, futureTime + 0.001 * envelope.attackTime);
            $Audio.rampNodeVolume(p.node, p.vol * envelope.sustainVol, futureTime + 0.001 * envelope.decayTime);
            $Audio.rampNodeVolume(p.node, p.vol * envelope.sustainVol, futureTime + 0.001 * envelope.sustainTime);
            $Audio.rampNodeVolume(p.node, 0.0001, futureTime + 0.001 * envelope.releaseTime);
        }
    }

    stop()
    {
        for (let p of this.profile)
        {
            if (p && p.osc >= 0) {
                $Audio.stopNode(p.node);
            }
        }
    }
}

// 

// }

class EventEmitter
{
    constructor(name)
    {
        this.name = name || this.constructor.name;
        this.listeners = [];
    }

    addListener(eventListener)
    {
        // 
        if (this.listeners.indexOf(eventListener) >= 0)
        {
            $Logger.warn("Warning - adding duplicate handler to event emitter for " + this.name);
            return;
        }
        // 

        this.listeners.push(eventListener);
    }

    listen(eventListener)
    {
        this.addListener(eventListener);
    }

    fire(eventPayload)
    {
        for (let listener of this.listeners)
        {
            listener(eventPayload);
        }

        // 
        if (this.listeners.length === 0)
        {
            if ($Logger.VERBOSE)
            {
                $Logger.info("Unhandled event for " + this.name);
            }
        }
        // 
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class GameLogger 
{
    constructor()
    {
        // 
        if ($Logger)
        {
            $Logger.error("Oh no, creating duplicate singleton module for GameLogger.");
        }
        // 

        $Logger = this;

        // 
    }

    alert(text)
    {
        console.error("Alert: " + text);
        alert(text);

        // 
        if (parent) 
        {
            parent.postMessage({mtype: "log", args: ["Info: " + text]});
        }
        // 
    }

    info(text)
    {
        $Logger.log(text);
    }

    log(text) 
    {
        console.log(text);

        // 
        if (parent) 
        {
            parent.postMessage({mtype: "log", args: ["Info: " + text]});
        }
        // 
    }

    warn(text) 
    {
        console.warn(text);

        // 
        if (parent) 
        {
            parent.postMessage({mtype: "log", args: ["Warning: " + text]});
        }
        // 
    }

    error(text)
    {
        console.error(text);

        // 
        if (parent) 
        {
            parent.postMessage({mtype: "log", args: ["Error: " + text]});
        }
        // 
    }
}

new GameLogger();

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class SignalNoise
{
    constructor()
    {
        // 
        if ($Noise)
        {
            $Logger.error("Oh no, creating duplicate singleton module for SignalNoise.");
        }
        // 

        $Noise = this;

        $Noise.mask = 0x7FFFFFFF;
        $Noise.primes = [3285823, 1082801, 35053];
        $Noise.coprimes = [8209897, 190918681, 413434303];

        $Noise.setSeed(0);
    }

    setSeed(seed)
    {
        $Noise.index = 1;
        $Noise.seed = (seed || 0) & $Noise.mask;
        $Noise.accumulator = $Noise.coprimes[2];
    }

    randbits()
    {
        let result = (
            $Noise.index * $Noise.coprimes[1] + 
            $Noise.accumulator * $Noise.primes[1] +
            $Noise.seed * $Noise.primes[2]
        ) & $Noise.mask;
        $Noise.index += 1;
        $Noise.accumulator = result;
        return result;
    }

    random(optScale)
    {
        let scale = optScale || 1.0;
        let result = $Noise.randbits();
        result = scale * (result % $Noise.primes[0]) / $Noise.primes[0];
        return result;
    }

    // random int between [a,b]
    randint(a, b)
    {
        let diff = (b-a+1);
        let result = (a + $Noise.random(diff)) | 0;
        return result;
    }

    // 
    perlinSampler(n, m, s)
    {
        let vectors = [];

        for (let i = 0; i <= m; i++) 
        {
            for (let j = 0; j <= n; j++) 
            {
                let gridVec = v3newXYZ(
                    $Noise.randint(-500, 500) + 0.5, 
                    $Noise.randint(-500, 500) + 0.5,
                    $Noise.randint(-500, 500) + 0.5
                );
                v3norm(gridVec);
                vectors.push(gridVec);
            }
        }

        let products = [];
        for (let i = 0; i < m; i++)
        {
            for (let j = 0; j < n; j++)
            {
                let localvec = vectors[i * n + j];
                let hneighbor = vectors[i * n + j + 1];
                let vneighbor = vectors[i * n + j + n];
                let product = 0.5 * (v3dot(localvec, hneighbor) * v3dot(localvec, vneighbor)) + 0.5;
                products.push(product);
            }
        }

        vectors = null;

        return function (x, y) {
            while (x < 0) x += n;
            while (y < 0) y += m;
            let x0 = x | 0;
            let y0 = y | 0;
            let dx = (x - x0); let idx = 1.0 - dx;
            let dy = (y - y0); let idy = 1.0 - dy;
            x0 = x0 % n;
            y0 = y0 % m;
            let x1 = (x0 + 1) % n;
            let y1 = (y0 + 1) % m;
            let p1 = products[y0 * n + x0];
            let p2 = products[y0 * n + x1];
            let p3 = products[y1 * n + x0];
            let p4 = products[y1 * n + x1];
            return s * (p1 * idx * idy + p2 * dx * idy + p3 * idx * dy + p4 * dx * dy);
        }
    }
    // 
}

new SignalNoise();

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class StreamingAsset
{
    constructor(name)
    {
        this.name = name || this.constructor.name;
        this.isReady = false;
    }

    ready()
    {
        if (!this.isReady)
        {
            this.isReady = true;
        }
    }

    getProgress()
    {
        return (this.isReady ? 1.0 : 0.0);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class WorkbenchClient
{
    constructor()
    {
        // 
        if ($Bench)
        {
            $Logger.error("Oh no, creating duplicate singleton module for WorkbenchClient.");
        }
        // 

        $Bench = this;

        window.addEventListener("message", $Bench.messageHandler);
    }

    messageHandler(messageEvent)
    {
        let message = messageEvent.data;

        if (!(message && typeof message.mtype === "string")) 
        {
            $Logger.log("invalid message " + JSON.stringify(messageEvent));
            return;
        }
        else if (message.mtype === "alert") 
        {
            $Logger.alert(message.args[0]);
        }
        else if (message.mtype === "scene") 
        {
            $Bench.selectScene(message.args[0]);
        }
        else if (message.mtype === "bake")
        {
            $Bench.startBake();
        }
        else if (message.mtype === "subscene")
        {
            $Bench.selectSubscene(message.args[0]);
        }
    }

    selectScene(sceneName)
    {
        $Logger.log("Switching to scene " + sceneName);
        openScene(sceneName);
    }

    selectSubscene(subsceneName)
    {
        if ($3D && $3D.scene && $3D.scene.subscene) {
            $3D.scene.subscene(subsceneName);
        }
    }

    provideSubscenes(subsceneList)
    {
        parent.postMessage({"mtype": "subscene", args: subsceneList})
    }

    sendButtons()
    {
        // parent.postMessage({mtype: "log", args: ["Info: " + text]});
    }

    inspect(object)
    {
        parent.postMessage({"mtype": "inspect", args: [object]});
    }

    startBake()
    {
        $3D.scene.bake(true);
    }

    // 
    exportScene(sceneJSON)
    {
        $Logger.info("Creating blob for download.");
        let jsonStr = JSON.stringify(sceneJSON);
        /* window[var] */ $Blob = 
            new Blob([jsonStr], {type: "octet/stream"});
        $Bench.triggerDownload('$Blob');
    }
    // 

    triggerDownload(exposedBlobVarName)
    {
        parent.postMessage({"mtype": "download", args: [exposedBlobVarName]});
    }
}

new WorkbenchClient();

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class GameProfiler
{
    constructor()
    {
        // 
        if ($Profiler)
        {
            $Logger.error("Oh no, creating duplicate singleton module for GameProfiler.");
        }
        // 

        $Profiler = this;

        $Profiler.callstack = [];
        $Profiler.samples = {};
    }

    addModule(mod)
    {
        //debugger;
        if (mod === $Logger) 
        {
            $Logger.info("Cannot profile logger.");
            return;
        }
        for (let key of Object.getOwnPropertyNames(mod.constructor.prototype))
        {
            let element = mod[key];
            if (typeof element === "function" && key !== "constructor")
            {
                if (element.profiled) 
                {
                    $Logger.info("Function is already profiled.");
                }
                else
                {
                    mod[key] = $Profiler.createStub(mod, element);
                }
            }
        }
        /*
        for (let key in mod)
        {
            let element = mod[key];
            if (typeof element === "function")
            {
                if (element.profiled) 
                {
                    $Logger.info("Function is already profiled.");
                }
                else
                {
                    mod[key] = $Profiler.createStub(mod, element);
                }
            }
        }
        */
    }

    createStub(mod, func)
    {
        let modName = mod.constructor.name;
        let funcName = func.name;
        let profileKey = modName + ":" + funcName;

        $Logger.info("Creating profiler stub for " + profileKey);

        $Profiler.samples[profileKey] = 
        {
            count: 0,
            time: 0.0
        };

        let stub = function ()
        {
            let st = performance.now();
            let result = func.apply(this, arguments);
            let et = performance.now();

            $Profiler.samples[profileKey].count++;
            $Profiler.samples[profileKey].time += (et - st);
            return result;
        };
        return stub;
    }
}
new GameProfiler();

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class HyperMesh
{
    constructor()
    {
        this.octree_dim = HyperMesh.OCTREE_DIM;
        this.min = v3new();
        this.max = v3new();
        this.size = v3new();
        this.tree = null;
        this.vertexData = [];
        this.triangles = [];
        this.vertexCount = 0;
        this.triangleCount = 0;
        this.sources = 0;
    }

    static seal(hyperMesh)
    {
        let incomplete_edges = hyperMesh.findUnmatchedEdges();
        let edge_loops = HyperMesh.groupEdgeLoops(incomplete_edges);
        hyperMesh.matchAndStitchOpposingEdgeLoops(edge_loops);
        let final_missing_edges = hyperMesh.findUnmatchedEdges();
        return (final_missing_edges.length === 0);
    }

    vertex(pos, normal, uv)
    {
        return {
            pos: pos,
            normal: normal,
            uv: uv,
            tris: [],
            edges: [],
            extraNormals: [],
            source: this.sources,
            hyper: {}
        }
    }

    addTriStich(v1, v2, v3)
    {
        let tri1 = this.triangles.length;
        this.triangles.push([v1, v2, v3]);

        this.updateVertexTriangleEdges(tri1);
    }

    addQuadStitch(v1, v2, v3, v4)
    {
        let tri1 = this.triangles.length;
        this.triangles.push([v2, v1, v3]);
        let tri2 = this.triangles.length;
        this.triangles.push([v4, v3, v1]);

        this.updateVertexTriangleEdges(tri1);
        this.updateVertexTriangleEdges(tri2);
    }

    resurface()
    {
        this.triangles = [];
        this.triangleCount = 0;
        this.surfaceGeneration();
    }

    surfaceGeneration()
    {
        // Geometric constraints:
        // |E| == 2
        // |F:E| == 3
        // |V:F| >= 3
        // |V:N * V:N| >= 0
        // |F:V| > CCW

        /*
        Algorithm:
            0. Add E_0 from two closest orphan points [or goto 6]
            1. Find an Edge with < 2 triangles. [or goto 0.]
            2. Pick a direction D: V1->V2 or V2->V1 that is unsatisfied.
            3. Find the closest non-linear, coplanar vertex V3 with CCW winding.
            4. Add triangle T* and add edges E1, E2, E3.
            5. Goto 1.
            6. Done.
        */

        let unsatisfied_e = new SortedTupleList();
        let satisfied_e = new SortedTupleList();

        let skippedEdges = 0;

        for (let i = 0; i < this.vertexCount; i++) {
            this.vertexData[i].hyper.touched = false;
        }

        let d_ = v3new();
        let e_ = v3new();
        let w_ = v3new();
        let z_ = v3new();
        let n_ = v3new();
        let b_ = v3new();

        let maxIterations = 5000;

        while (maxIterations--)
        {
            // Steps 0. 1. 2.
            let searchEdge = null;
            if (unsatisfied_e.length() > 0) 
            {
                // find incomplete edge [e]
                searchEdge = unsatisfied_e.pop();
            } else {
                let minPairI = null; 
                let minPairJ = null;
                let minPairDist2 = 0.0;
                for (let i = 0; i < this.vertexCount; i++) {
                    // find unused vertex [i]
                    if (this.vertexData[i].hyper.touched) continue;
                    for (let j = i+1; j < this.vertexCount; j++)
                    {
                        // find unused vertex [j]
                        if (this.vertexData[j].hyper.touched) continue;

                        // make sure they are coplanar
                        let coplanality = v3dot(this.vertexData[i].normal, this.vertexData[j].normal);

                        if (coplanality < 0.10) continue;

                        // find the closest [i, j] pair
                        v3eqSub(d_, this.vertexData[i].pos, this.vertexData[j].pos);
                        let d2 = v3len2(d_);
                        if (minPairI === null || d2 < minPairDist2) 
                        {
                            minPairI = i;
                            minPairJ = j;
                            minPairDist2 = d2;
                        }
                    }
                }
                if (minPairI !== null) 
                {
                    searchEdge = [minPairI, minPairJ];
                }
            }

            // nothing left to trivially do ...
            if (searchEdge === null) 
            {
                break;
            }

            // 3. Find the closest non-linear, coplanar vertex V3 with CCW winding.
            let v1i = searchEdge[0];
            let v2i = searchEdge[1];
            let v3i = null;

            // find v3
            let v1pos = this.vertexData[v1i].pos;
            let v1normal = this.vertexData[v1i].normal;
            let v2pos = this.vertexData[v2i].pos;
            let v2normal = this.vertexData[v2i].normal;

            v3eqSub(e_, v2pos, v1pos);
            let edgeLen = v3norm(e_);
            v3eqAdd(n_, v1normal, v2normal);
            v3norm(n_);
            v3eqAdd(b_, v1pos, v2pos);
            v3scale(b_, 0.5);

            //v3eqCross(z_, v1normal, e_);
            //v3norm(z_);
            v3eqCross(z_, n_, e_);
            v3norm(z_);

            let closest = null;
            let closestDist = 0.0;

            const COLINEAR_FACTOR = 0.94;
            const COPLANAR_FACTOR = -0.01;
            const WINDING_FACTOR = 0.33;
            const extent = 1.5 * edgeLen;
            const extentSqr = extent * extent;

            let queryResult = 
                this.tree.queryExtent(b_, v3newXYZ(extent, extent, extent));

            //for (let i = 0; i < this.vertexCount; i++)
            for (let z of queryResult)
            {
                if (z === v1i) continue;
                if (z === v2i) continue;

                let v3pos = this.vertexData[z].pos;
                let v3normal = this.vertexData[z].normal;

                // coplanar test
                //if (v3dot(v3normal, v1normal) < COPLANAR_FACTOR) continue;
                //if (v3dot(v3normal, v2normal) < COPLANAR_FACTOR) continue;
                if (v3dot(v3normal, n_) < COPLANAR_FACTOR) continue;

                //v3eqSub(w_, v3pos, v1pos);
                v3eqSub(w_, v3pos, b_);
                v3norm(w_);

                // colinear test
                if (Math.abs(v3dot(e_, w_)) >= COLINEAR_FACTOR) continue;

                // winding test
                if (v3dot(z_, w_) <= WINDING_FACTOR) continue;

                v3eqSub(d_, v3pos, b_);
                let dist2 = v3len2(d_);

                if (dist2 > extentSqr) continue;

                if (closest === null || dist2 < closestDist) 
                {
                    closest = z;
                    closestDist = dist2;
                }
            }

            if (closest !== null) {
                v3i = closest;
                // 4. Add triangle T* and add edges E1, E2, E3.
                this.addTriStich(v1i, v2i, v3i);
                this._updateSatisfiedUnsatisfiedEdges(
                    unsatisfied_e, satisfied_e, [v1i, v2i, v3i]
                );
            }
            else {
                this.vertexData[v1i].hyper.touched = true;
                this.vertexData[v2i].hyper.touched = true;
                satisfied_e.add([v1i, v2i]);
                //debugger;
                skippedEdges++;
            }
        }

        if (maxIterations === 0) {
            $Logger.info("Compute exhausted or infinite loop...");
        }

        if (skippedEdges > 0) {
            $Logger.info("Couldn't find a vertex for " + skippedEdges + " edge(s).");
        }

        this.triangleCount = this.triangles.length;
        $Logger.info("Surface construction algorithm complete. Constructed " + this.triangleCount + " triangles.");
    }

    _updateSatisfiedUnsatisfiedEdges(unsatisfied_e, satisfied_e, tri)
    {
        let v1i = tri[0];
        let v2i = tri[1];
        let v3i = tri[2];
        satisfied_e.addAll([[v1i, v2i], [v2i, v3i], [v3i, v1i]]);

        // conditional add unsatisfied
        let add_unsatisfied = [[v2i, v1i], [v3i, v2i], [v1i, v3i]];
        for (let to_add of add_unsatisfied) {
            if (!satisfied_e.contains(to_add)) {
                unsatisfied_e.add(to_add);                
            }
        }

        // touch verts
        this.vertexData[v1i].hyper.touched = true;
        this.vertexData[v2i].hyper.touched = true;
        this.vertexData[v3i].hyper.touched = true;
    }

    findUnmatchedEdges()
    {
        let unmatchedEdges = [];

        for (let vi = 0; vi < this.vertexCount; vi++)
        {
            let vertex = this.vertexData[vi];

            for (let nb = 0; nb < vertex.edges.length; nb++)
            {
                let ni = vertex.edges[nb];
                let neighborVertex = this.vertexData[ni];

                if (neighborVertex.edges.indexOf(vi) < 0) 
                {
                    unmatchedEdges.push([vi, ni]);
                }
            }
        }

        $Logger.info("Found " + unmatchedEdges.length + " unmatchedEdges.");

        return unmatchedEdges;
    }

    matchAndStitchOpposingEdgeLoops(edgeLoops)
    {
        edgeLoops = edgeLoops.slice();

        while (edgeLoops.length > 1)
        {
            let curLoop = edgeLoops.shift();
            let curSource = this.vertexData[curLoop[0][0]].source;

            let closestLoop = null;
            let closestLoopMetric = 0.0;

            for (let j = 0; j < edgeLoops.length; j++)
            {
                let checkLoop = edgeLoops[j];
                let checkLoopSource = this.vertexData[checkLoop[0][0]].source;

                if (curSource === checkLoopSource) continue;

                let loopMetric = this.getLoopMetric(curLoop, edgeLoops[j]);
                if (closestLoop === null || loopMetric < closestLoopMetric)
                {
                    closestLoop = j;
                    closestLoopMetric = loopMetric;
                }
            }

            if (closestLoop !== null) {
                this.stitchEdgeLoops(curLoop, edgeLoops[closestLoop]);
            }

            edgeLoops.splice(closestLoop, 1);
        }
    }

    getLoopMetric(loop_a, loop_b)
    {
        let sumMetric = 0.0;

        let d1_ = v3new();
        let d2_ = v3new();

        for (let i = 0; i < loop_a.length; i++)
        {
            let minMetric = null;

            let a0i = loop_a[i][0];
            let a1i = loop_a[i][1];
            let a0p = this.vertexData[a0i].pos;
            let a1p = this.vertexData[a1i].pos;

            for (let j = 0; j < loop_b.length; j++)
            {
                let b0i = loop_b[j][0];
                let b1i = loop_b[j][1];
                let b0p = this.vertexData[b0i].pos;
                let b1p = this.vertexData[b1i].pos;

                v3eqSub(d1_, a0p, b1p);
                v3eqSub(d2_, a1p, b0p);

                let d1 = v3len2(d1_);
                let d2 = v3len2(d2_);

                let localMetric = d1 + d2 + d1 * d2;

                if (minMetric === null || localMetric < minMetric) {
                    minMetric = localMetric;
                }
            }

            sumMetric += minMetric;
        }

        return sumMetric;
    }

    stitchEdgeLoops(loop_a, loop_b)
    {
        let d1_ = v3new();
        let d2_ = v3new();

        let prevIndex = null;
        let startIndex = null;

        for (let i = 0; i < loop_a.length; i++)
        {
            let minMetric = 0.0;
            let minIndex = null;

            let a0i = loop_a[i][0];
            let a1i = loop_a[i][1];
            let a0p = this.vertexData[a0i].pos;
            let a1p = this.vertexData[a1i].pos;

            for (let j = 0; j < loop_b.length; j++)
            {
                let b0i = loop_b[j][0];
                let b1i = loop_b[j][1];
                let b0p = this.vertexData[b0i].pos;
                let b1p = this.vertexData[b1i].pos;

                v3eqSub(d1_, a0p, b1p);
                v3eqSub(d2_, a1p, b0p);

                let d1 = v3len2(d1_);
                let d2 = v3len2(d2_)

                let localMetric = d1 + d2 + d1 * d2;

                if (minIndex === null || localMetric < minMetric) {
                    minIndex = j;
                    minMetric = localMetric;
                }
            }

            let b0i = loop_b[minIndex][0];
            let b1i = loop_b[minIndex][1];

            if (startIndex === null) {
                startIndex = minIndex;
            }

            if (minIndex === prevIndex)
            {
                this.addTriStich(a1i, a0i, b0i);
            }
            else if (prevIndex === null || 
                     prevIndex === (minIndex + 1) % loop_b.length)
            {
                this.addQuadStitch(a0i, a1i, b0i, b1i);
            }
            else
            {
                for (let gap = (prevIndex - 1 + loop_b.length) % loop_b.length; 
                     gap !== minIndex; 
                     gap = (gap - 1 + loop_b.length) % loop_b.length)
                {
                    let g0i = loop_b[gap][0];
                    let g1i = loop_b[gap][1];
                    this.addTriStich(g1i, g0i, a0i);
                }

                this.addQuadStitch(a0i, a1i, b0i, b1i);
            }

            prevIndex = minIndex;
        }

        let z1i = loop_a[loop_a.length - 1][1];
        for (let gap = (prevIndex - 1 + loop_b.length) % loop_b.length; 
             gap !== startIndex; 
             gap = (gap - 1 + loop_b.length) % loop_b.length)
        {
            let g0i = loop_b[gap][0];
            let g1i = loop_b[gap][1];
            this.addTriStich(g1i, g0i, z1i);
        }
    }

    static groupEdgeLoops(edgeList)
    {
        edgeList = edgeList.slice();

        let edgeLoops = [];

        while (edgeList.length > 0)
        {
            let loop = [];

            let start = edgeList.shift();
            let endVertex = start[0];
            let searchVertex = start[1];
            loop.push(start);

            for (let index = 0; edgeList.length > 0 && index < edgeList.length; index++)
            {
                if (searchVertex === endVertex) 
                {
                    break;
                }

                let checkEdge = edgeList[index];

                if (checkEdge[0] === searchVertex) 
                {
                    searchVertex = checkEdge[1];
                    edgeList.splice(index, 1);
                    loop.push(checkEdge);
                    index = -1;
                }
            }

            edgeLoops.push(loop);
        }

        $Logger.info("Found " + edgeLoops.length + " edge loops.");

        return edgeLoops;
    }

    addPointVertexData(vertices, normals, uvs, minResolution)
    {
        this.sources++;
        if (this.tree === null) {
            Octree.findBounds(vertices, this.min, this.max);
            v3eqSub(this.size, this.max, this.min);
            this.tree = new Octree(this.min, this.max, this.octree_dim, this.octree_dim, this.octree_dim);
        }

        let numInVertices = (vertices.length / 3) |0;

        let d_ = v3new();

        for (let vi = 0; vi < numInVertices; vi++)
        {
            const vi3 = (3 * vi) | 0;
            const vi2 = (2 * vi) | 0;

            let pos = v3new();
            let normal = v3new();
            let uv = [0.0, 0.0];

            v3setVA(pos, vertices, vi3);
            v3setVA(normal, normals, vi3);
            uv[0] = uvs[vi2]; uv[1] = uvs[vi2+1];

            let search = this.tree.queryExtent(pos, Octree.EPSILON3);
            let found = false;
            let vdi = -1;

            for (let result of search)
            {
                v3setV(d_, this.vertexData[result].pos);
                v3sub(d_, pos);
                if (v3len2(d_) < minResolution) {
                    found = true;
                    vdi = result;
                }
            }

            if (!found) {
                vdi = this.vertexData.length;
                this.vertexData.push(this.vertex(pos, normal, uv));
                this.tree.put(pos, vdi);
            }
        }

        this.vertexCount = this.vertexData.length;

        $Logger.info("Added " + this.vertexCount + " unique points from point cloud.");
    }

    addTriangleVertexData(vertices, normals, uvs)
    {
        this.sources++;
        if (this.tree === null) {
            Octree.findBounds(vertices, this.min, this.max);
            v3eqSub(this.size, this.max, this.min);
            this.tree = new Octree(this.min, this.max, this.octree_dim, this.octree_dim, this.octree_dim);
        }

        let numInVertices = (vertices.length / 3) |0;
        let numInTriangles = (numInVertices / 3) | 0;

        let d_ = v3new();

        for (let ti = 0; ti < numInTriangles; ti++)
        {
            let tri = [-1, -1, -1];
            for (let tvi = 0; tvi < 3; tvi++) 
            {
                const vi = (3 * ti + tvi) | 0;
                const vi3 = (3 * vi) | 0;
                const vi2 = (2 * vi) | 0;

                let pos = v3new();
                let normal = v3new();
                let uv = [0.0, 0.0];

                v3setVA(pos, vertices, vi3);
                v3setVA(normal, normals, vi3);
                uv[0] = uvs[vi2]; uv[1] = uvs[vi2+1];

                let search = this.tree.queryExtent(pos, Octree.EPSILON3);
                let found = false;
                let vdi = -1;

                for (let result of search)
                {
                    v3setV(d_, this.vertexData[result].pos);
                    v3sub(d_, pos);
                    if (v3len2(d_) < HyperMesh.EPSILON2) {
                        found = true;
                        vdi = result;
                    }
                }

                if (!found) 
                {
                    vdi = this.vertexData.length;
                    this.vertexData.push(this.vertex(pos, normal, uv));
                    this.tree.put(pos, vdi);
                }
                else
                {
                    v3setV(d_, this.vertexData[vdi].normal);
                    v3sub(d_, normal);
                    if (v3len2(d_) > HyperMesh.EPSILON) {
                        this.vertexData[vdi].extraNormals.push(normal);
                    }
                }

                tri[tvi] = vdi;
            }
            let triIndex = this.triangles.length;
            this.triangles.push(tri);
            this.updateVertexTriangleEdges(triIndex)
        }

        this.vertexCount = this.vertexData.length;
        this.triangleCount = this.triangles.length;
    }

    updateVertexTriangleEdges(triIndex)
    {
        let tri = this.triangles[triIndex];
        for (let t = 0; t < 3; t++) {
            let v = tri[t]; let v_1 = tri[(t+1)%3];
            if (this.vertexData[v].tris.indexOf(triIndex) < 0) {
                this.vertexData[v].tris.push(triIndex);
            }
            if (this.vertexData[v].edges.indexOf(v_1) < 0) {
                this.vertexData[v].edges.push(v_1);
            }
        }
    }

    static addMesh(hyperMesh, mesh)
    {
        if (mesh.geometry.indices && mesh.geometry.indices.length > 0) 
        {
            mesh.deindex();
        }

        let vertices = mesh.geometry.vertices;
        let normals = mesh.geometry.normals || new Float32Array(numVertices * 3);
        let uvs = mesh.geometry.uvs || new Float32Array(numVertices * 2);

        hyperMesh.addTriangleVertexData(vertices, normals, uvs);

        return hyperMesh;
    }

    static fromMesh(mesh)
    {
        if (mesh.geometry.indices && mesh.geometry.indices.length > 0) 
        {
            mesh.deindex();
        }

        let numVertices = (mesh.geometry.vertices.length / 3) | 0;
        let vertices = mesh.geometry.vertices;
        let normals = mesh.geometry.normals || new Float32Array(numVertices * 3);
        let uvs = mesh.geometry.uvs || new Float32Array(numVertices * 2);

        let hyperMesh = new HyperMesh();

        hyperMesh.addTriangleVertexData(vertices, normals, uvs);

        $Logger.info("Built hyper mesh from mesh with " + hyperMesh.vertexCount + " vertices and " + hyperMesh.triangleCount + " triangles.");

        return hyperMesh;
    }

    static fromPointCloud(vertices, normals, uvs, minimumResolution)
    {
        let minResolution = minimumResolution || HyperMesh.POINT_CLOUD_EPSILON;

        let numVertices = (vertices.length / 3) | 0;
        let _vertices = vertices;
        let _normals = normals || new Float32Array(numVertices * 3);
        let _uvs = uvs || new Float32Array(numVertices * 2);
        
        let hyperMesh = new HyperMesh();

        hyperMesh.addPointVertexData(_vertices, _normals, _uvs, minResolution);

        return hyperMesh;
    }

    static toMesh(hyperMesh, indexed)
    {
        let result = new DevMesh("HyperMeshResult");

        let _this = hyperMesh;

        if (indexed) {
            $Logger.info("Building indexed mesh from hyper mesh.");

            for (let i = 0; i < _this.vertexData.length; i++) {
                let data = _this.vertexData[i];
                result.geometry.vertices.push(data.pos[0], data.pos[1], data.pos[2]);
                result.geometry.normals.push(data.normal[0], data.normal[1], data.normal[2]);
                result.geometry.uvs.push(data.uv[0], data.uv[1]);
            }
            for (let j = 0; j < _this.triangles.length; j++) {
                let tri = _this.triangles[j];
                result.geometry.indices.push(tri[0], tri[1], tri[2]);
            }
        } 
        else 
        {
            $Logger.info("Building un-indexed mesh from hyper mesh.");

            for (let j = 0; j < _this.triangles.length; j++)
            {
                let tri = _this.triangles[j];
                for (let i = 0; i < 3; i++)
                {
                    let data = _this.vertexData[tri[i]];
                    result.geometry.vertices.push(data.pos[0], data.pos[1], data.pos[2]);
                    result.geometry.normals.push(data.normal[0], data.normal[1], data.normal[2]);
                    result.geometry.uvs.push(data.uv[0], data.uv[1]);
                }
            }
        }

        return result;
    }
}
HyperMesh.OCTREE_DIM = 4;
HyperMesh.POINT_CLOUD_EPSILON = 1e-3;
HyperMesh.EPSILON  = 1e-3;
HyperMesh.EPSILON2 = 1e-6;
HyperMesh.MAX_VERTEX = 32767;

// 

// }

class ExperimentalMeshTools
{
    static concat(/* mesh_a, mesh_b, ... */)
    {
        let union = new DevMesh("MeshToolsConcatUnion");
        union.geometry.vertices = [];
        union.geometry.normals = [];
        union.geometry.uvs = [];
        for (let mesh of arguments) {
            union.geometry.vertices = union.geometry.vertices.concat(mesh.geometry.vertices)
            union.geometry.normals = union.geometry.normals.concat(mesh.geometry.normals)
            union.geometry.uvs = union.geometry.uvs.concat(mesh.geometry.uvs)
        }
        return union;
    }

    static concatIndexed(/* mesh_a, mesh_b, ... */)
    {
        let union = new DevMesh("MeshToolsConcatUnion");
        union.geometry.vertices = [];
        union.geometry.normals = [];
        union.geometry.uvs = [];
        union.geometry.indices = [];
        let vertexOffset = 0;
        for (let mesh of arguments) {
            union.geometry.vertices = union.geometry.vertices.concat(mesh.geometry.vertices)
            union.geometry.normals = union.geometry.normals.concat(mesh.geometry.normals)
            union.geometry.uvs = union.geometry.uvs.concat(mesh.geometry.uvs)

            for (let i = 0; i < mesh.geometry.indices.length; i++) {
                union.geometry.indices.push(mesh.geometry.indices[i] + vertexOffset)
            }

            vertexOffset = (union.geometry.vertices.length / 3) | 0;
        }
        return union;
    }

    static stitch(mesh_a, mesh_b, indexed)
    {
        let hypermesh = HyperMesh.fromMesh(mesh_a);
        HyperMesh.addMesh(hypermesh, mesh_b);

        let success = HyperMesh.seal(hypermesh);

        if (success) {
            $Logger.info("Successfully sealed mesh!");
        } else {
            $Logger.info("Could not fully seal meshes.");
        }

        let remesh = HyperMesh.toMesh(hypermesh, indexed);

        return remesh;
    }

    static stitch_old1(mesh_a, mesh_b)
    {
        // let union = MeshTools.concat(mesh_a, mesh_b);

        let hypermesh_a = HyperMesh.fromMesh(mesh_a);
        let hypermesh_b = HyperMesh.fromMesh(mesh_b);

        let incomplete_edges_a = hypermesh_a.findUnmatchedEdges();
        let incomplete_edges_b = hypermesh_b.findUnmatchedEdges();

        let loops_a = HyperMesh.groupEdgeLoops(incomplete_edges_a);
        let loops_b = HyperMesh.groupEdgeLoops(incomplete_edges_b);

        let remesh_a = HyperMesh.toMesh(hypermesh_a, true);
        let remesh_b = HyperMesh.toMesh(hypermesh_b, true);
        ////let remesh_c = HyperMesh.toMesh(hypermesh_c);
        let union = MeshTools.concatIndexed(remesh_a, remesh_b /*, remesh_c*/);

        return union;
    }
/*
    static _findBareEdges(mesh)
    {
        let edgeStore = new MeshEdgeStore(mesh);

        let numVerts = (mesh.geometry.vertices.length / 3) | 0;
        for (let vi = 0; vi < numVerts; vi += 3)
        {
            edgeStore.addEdge(vi, vi+1);
            edgeStore.addEdge(vi+1, vi+2);
            edgeStore.addEdge(vi+2, vi);
        }

        return edgeStore;
    }

    static _marryEdges(edges_a, edges_b)
    {
        let result = new DevMesh("EdgeMatching");

        edges_a.marryEdgeLoops(edges_b, result);

        return result;
    }
*/
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class SDFOperator
{
    constructor(a, b, op, k) {
        this.a = a;
        this.b = b;
        this.op = op;
        this.k = k;
    }

    setSmoothing(k) {
        this.k = k;
    }

    apply(point) {
        let d1 = this.a.apply(point);
        let d2 = this.b.apply(point);
        return this.op(d1, d2, this.k);
    }
}

class SDF
{
    static raymarch(sdf, point, ray, maxIterations, maxDepth, epsilon)
    {
        let iteration = isNaN(maxIterations) ? SDF.maxIterations : maxIterations;
        const far = isNaN(maxDepth) ? SDF.maxDepth : maxDepth;
        const e = isNaN(epsilon) ? SDF.epsilon : epsilon;
        const farSquared = far * far;

        v3norm(ray);

        while (iteration--)
        {
            let dist = sdf.apply(point);
            if (isNaN(dist)) {
                return null;
            }

            if (Math.abs(dist) < e) {
                return point;
            }
            v3addScaled(point, ray, dist);
            if (v3len2(point) > far) {
                return null;
            }
        }

        return null;
        //return point;
    }

    static normal(sdf, point, epsilon)
    {
        const e = isNaN(epsilon) ? SDF.epsilon : epsilon;
        v3setXYZ(SDF.n_00, point[0]+e, point[1], point[2]);
        v3setXYZ(SDF.n_01, point[0]-e, point[1], point[2]);
        v3setXYZ(SDF.n_10, point[0], point[1]+e, point[2]);
        v3setXYZ(SDF.n_11, point[0], point[1]-e, point[2]);
        v3setXYZ(SDF.n_20, point[0], point[1], point[2]+e);
        v3setXYZ(SDF.n_21, point[0], point[1], point[2]-e);
        SDF.n_result[0] = sdf.apply(SDF.n_00) - sdf.apply(SDF.n_01);
        SDF.n_result[1] = sdf.apply(SDF.n_10) - sdf.apply(SDF.n_11);
        SDF.n_result[2] = sdf.apply(SDF.n_20) - sdf.apply(SDF.n_21);
        v3norm(SDF.n_result);
        return SDF.n_result;
    }

    static union(sdf_a, sdf_b) {
        return new SDFOperator(sdf_a, sdf_b, function (d1, d2) {
            return Math.min(d1, d2);
        }, 0.0);
    }

    static intersect(sdf_a, sdf_b) {
        return new SDFOperator(sdf_a, sdf_b, function (d1, d2) {
            return Math.max(d1, d2);
        }, 0.0);
    }

    static subtract(sdf_a, sdf_b) {
        return new SDFOperator(sdf_a, sdf_b, function (d1, d2) {
            return Math.max(d1, -d2);
        }, 0.0);
    }

    static smoothUnion(sdf_a, sdf_b, k) {
        return new SDFOperator(sdf_a, sdf_b, function(d1, d2, k) {
            let h = Math.min(Math.max(0.5 + 0.5*(d2 - d1)/k, 0.0), 1.0);
            let h_1 = 1.0 - h;
            return d1 * h + d2 * h_1 - k * h * h_1;
        }, k);
    }

    static smoothIntersect(sdf_a, sdf_b, k) {
        return new SDFOperator(sdf_a, sdf_b, function(d1, d2, k) {
            let h = Math.min(Math.max(0.5 - 0.5*(d2 - d1)/k, 0.0), 1.0);
            let h_1 = 1.0 - h;
            return d1 * h + d2 * h_1 + k * h * h_1;
        }, k);
    }

    static smoothSubtract(sdf_b, sdf_a, k) {
        return new SDFOperator(sdf_a, sdf_b, function(d1, d2, k) {
            let h = Math.min(Math.max(0.5 - 0.5*(d2 + d1)/k, 0.0), 1.0);
            let h_1 = 1.0 - h;
            return -d1 * h + d2 * h_1 - k * h * h_1;
        }, k);
    }
}

SDF.maxIterations = 40;
SDF.maxDepth = 1e3;
SDF.epsilon = 1e-3;
SDF.n_00 = v3new();
SDF.n_01 = v3new();
SDF.n_10 = v3new();
SDF.n_11 = v3new();
SDF.n_20 = v3new();
SDF.n_21 = v3new();
SDF.n_result = v3new();

class SDFAffineTransform
{
    constructor(sdf, pos, rot)
    {
        this.sdf = sdf;
        this.pos = v3new();
        this.rot = quatNew();
        this.mat4 = m4new();
        if (pos) {
            v3setV(this.pos, pos);
        }
        if (rot) {
            quatSetQ(this.rot, rot);
        }
        this._updateMatrix();
        this.point4 = v4new();
        this.point3 = v3new();
    }

    setTranslationRotation(pos, rot)
    {
        v3setV(this.pos, pos);
        quatSetQ(this.rot, rot);
        this._updateMatrix();
    }

    setTranslation(pos) {
        v3setV(this.pos, pos);
        this._updateMatrix();
    }

    setRotation(rot) {
        quatSetQ(this.rot, rot);
        this._updateMatrix();
    }

    _updateMatrix() {
        m4setView(this.mat4, this.pos, this.rot);
    }

    apply(point)
    {
        //v4setXYZW(this.point4, point[0], point[1], point[2], 1.0);
        //v4eqTransformM4(this.point4, this.point4, this.mat4);
        v3eqTransformM4(this.point3, point, this.mat4);
        //v3setXYZ(this.point3, this.point4[0], this.point4[1], this.point4[2]);
        return this.sdf.apply(this.point3);
    }
}

class SDFShape
{
    constructor(x, y, z) { 
        this.center = v3newXYZ(x, y, z);
        this._dist = v3new();
    }

    setPos(x, y, z) {
        v3setXYZ(this.center, x, y, z);
    }

    apply(point) 
    { 
        v3eqSub(this._dist, point, this.center);
        return v3len(this._dist);
    }
}

class SDFSphere extends SDFShape
{
    constructor(x, y, z, radius)
    {
        super(x, y, z);
        this.radius = radius;
    }

    apply(point) {
        v3eqSub(this._dist, point, this.center);
        return v3len(this._dist) - this.radius;
    }
}

class SDFCylinder extends SDFShape
{
    constructor(x, y, z, radius, height)
    {
        super(x, y, z);
        this.setSize(radius, height);
    }

    setSize(radius, height) {
        this.radius = radius;
        this.halfHeight = 0.5 * height;
    }

    apply(point) {
        v3eqSub(this._dist, point, this.center);
        let dr = Math.sqrt(this._dist[0] * this._dist[0] + this._dist[2] * this._dist[2]) - this.radius;
        let dy = Math.abs(this._dist[1]) - this.halfHeight;

        if (dr < 0.0 && dy < 0.0) {
            return Math.max(dr, dy);
        }

        dr = Math.max(dr, 0.0);
        dy = Math.max(dy, 0.0);

        return Math.sqrt(dr * dr + dy * dy);
    }
}

class SDFCone extends SDFCylinder
{
    constructor(x, y, z, radius, height)
    {
        super(x, y, z, radius, height);
        //this.bot = v3new();
    }

    setSize(radius, height)
    {
        super.setSize(radius, height);
        this.top = v3newXYZ(0.0, this.halfHeight, 0.0);
        v3add(this.top, this.center);
    }

    apply(point) {
        v3eqSub(this._dist, point, this.center);

        let k = 0.5 - 0.5 * (this._dist[1] / this.halfHeight);
        
        if (k < 0.0) {
            v3eqSub(this._dist, point, this.top);
            return v3len(this._dist);
        }
        else if (k <= 1.0) {
            let dr = Math.sqrt(this._dist[0] * this._dist[0] + this._dist[2] * this._dist[2]) - k * this.radius;
            return dr * 0.9;
        }
        else
        {
            let dy = this._dist[1] - this.halfHeight;
            let dr = Math.sqrt(this._dist[0] * this._dist[0] + this._dist[2] * this._dist[2]) - this.radius;
            if (dr < 0.0) {
                return Math.abs(dy)
            }
            else
            {
                return Math.sqrt(dr*dr + dy * dy)
            }
        }
    }
}

class SDFBox extends SDFShape
{
    constructor(x, y, z, width, height, length)
    {
        super(x, y, z);
        this.min = v3new();
        this.max = v3new();
        this.setSize(width, height, length);
    }

    setPos(x, y, z) 
    {
        v3setXYZ(this.center, x, y, z);
        this._updateMinMax();
    }

    setSize(width, height, length) 
    {
        this.halfWidth = width * 0.5;
        this.halfHeight = height * 0.5;
        this.halfLength = length * 0.5;
        this._updateMinMax();
    }

    _updateMinMax() {
        v3setXYZ(this.min, -this.halfWidth, -this.halfHeight, -this.halfLength);
        v3add(this.min, this.center);
        v3setXYZ(this.max, this.halfWidth, this.halfHeight, this.halfLength);
        v3add(this.max, this.center);
    }

    apply(point) {
        v3setXYZ(this._dist,
            point[0] < this.min[0] ?
                this.min[0] - point[0] :
                    point[0] < this.max[0] ?
                        Math.max(this.min[0] - point[0], point[0] - this.max[0]) :
                        point[0] - this.max[0],
            point[1] < this.min[1] ?
                this.min[1] - point[1] :
                    point[1] < this.max[1] ?
                        Math.max(this.min[1] - point[1], point[1] - this.max[1]) :
                        point[1] - this.max[1],
            point[2] < this.min[2] ?
                this.min[2] - point[2] :
                    point[2] < this.max[2] ?
                        Math.max(this.min[2] - point[2], point[2] - this.max[2]) :
                        point[2] - this.max[2]
        );

        if (this._dist[0] < 0.0 && this._dist[1] < 0.0 && this._dist[2] < 0.0) {
            return Math.max(this._dist[0], Math.max(this._dist[1], this._dist[2]));
        }

        v3setXYZ(this._dist,
            Math.max(this._dist[0], 0.0),
            Math.max(this._dist[1], 0.0),
            Math.max(this._dist[2], 0.0));

        return v3len(this._dist);
    }
}

class SDFTorus extends SDFShape
{
    constructor(x, y, z, radius_a, radius_b)
    {
        super(x, y, z);
        this.setSize(radius_a, radius_b);
    }

    setSize(radius_a, radius_b) {
        this.radius_a = radius_a;
        this.radius_b = radius_b;
    }

    apply(point) {
        v3eqSub(this._dist, point, this.center);

        let d0 = Math.abs(this.radius_a - Math.sqrt(this._dist[0] * this._dist[0] + this._dist[2] * this._dist[2]));
        let d1 = Math.sqrt(d0*d0 + this._dist[1]*this._dist[1]) - this.radius_b;
        return d1;
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025


// }

class SDF2Mesh
{
    static gridSurfacePointCloud(sdf)
    {
        const startingExtent = 1000.0;
        const axisVectors = new Float32Array([
            1.0, 0.0, 0.0,
            0.0, 1.0, 0.0,
            0.0, 0.0, 1.0
            -1.0, 0.0, 0.0,
            0.0, -1.0, 0.0,
            0.0, 0.0, -1.0
        ]);
        let axisExtents = new Float32Array([
            startingExtent,
            startingExtent,
            startingExtent,
            startingExtent,
            startingExtent,
            startingExtent
        ]);

        // find an initial bound
        let p = v3new();
        for (let ax = 0; ax < 6; ax++)
        {
            let searchPass = 0;
            while (searchPass < 20) 
            {
                v3setVA(p, axisVectors, ax * 3);
                v3scale(p, axisExtents[ax]);

                let testDist = sdf(p);
                if (testDist > 0.55 * axisExtents[ax]) {
                    axisExtents[ax] *= 0.5;
                }
                else {
                    break;
                }
            }
        }


    }


    static _hyperMeshPointCloud(sdf, BOUND, NUM_VERTICES, SURFACE_THICKNESS)
    {
        SURFACE_THICKNESS = SURFACE_THICKNESS || 2e-6;
        BOUND = BOUND || 8.0;
        NUM_VERTICES = NUM_VERTICES || 3000;

        const min_bound = v3newXYZ(-BOUND, -BOUND, -BOUND);
        const max_bound = v3newXYZ(BOUND, BOUND, BOUND);
        const span = v3new();
        v3eqSub(span, max_bound, min_bound);

        const HALF_SURFACE_THICKNESS = 0.50 * SURFACE_THICKNESS;
        const TWICE_SURFACE_THICKNESS = 2.00 * SURFACE_THICKNESS;

        const rootThickness = Math.sqrt(SURFACE_THICKNESS);

        // initial random points
        const points4 = [];
        const _p3 = v3new();
        for (let i = 0; i < NUM_VERTICES; i++)
        {
            v3setXYZ(_p3, Math.random() * span[0], Math.random() * span[1], Math.random() * span[2]);
            v3add(_p3, min_bound);
            let curdist = sdf.apply(_p3);
            points4.push(v4newXYZW(_p3[0], _p3[1], _p3[2], curdist));
        }

        const _r3 = v3new();
        const noise = v3new();

        // annealing step - move toward surface
        const NUM_TRIALS = 20;
        let trials = NUM_TRIALS; // num_trials
        while (trials--)
        {
            for (let i = 0; i < NUM_VERTICES; i++)
            {
                const p4 = points4[i];

                let prevdist = p4[3];

                let multipasses = 20;
                while (multipasses--)
                {
                    v3setXYZ(_p3, p4[0], p4[1], p4[2]);
                    //v3setXYZ(noise, Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5);
                    //v3addScaled(_p3, noise, rootThickness * (trials/NUM_TRIALS));
                    v3setXYZ(_r3, Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5);
                    v3norm(_r3);                

                    let passes = 8;
                    while (passes--)
                    {
                        v3addScaled(_p3, _r3, prevdist - SURFACE_THICKNESS);

                        let newdist = sdf.apply(_p3);

                        if (Math.abs(newdist - SURFACE_THICKNESS) < Math.abs(prevdist - SURFACE_THICKNESS)) 
                        {
                            v4setXYZW(p4, _p3[0], _p3[1], _p3[2], newdist);
                            prevdist = newdist;
                        }
                        else
                        {
                            break;
                        }
                    }
                }
            }
        }

        // rejection step
        const vertices = [];
        const normals = [];
        for (let i = 0; i < NUM_VERTICES; i++)
        {
            const p4 = points4[i];
            const dist = p4[3];

            // surface boundary check
            //if (dist > HALF_SURFACE_THICKNESS && dist < TWICE_SURFACE_THICKNESS) 
            if (Math.abs(dist) < TWICE_SURFACE_THICKNESS)
            {
                vertices.push(p4[0], p4[1], p4[2]);
                let sdfNormal = SDF.normal(sdf, [p4[0], p4[1], p4[2]], HALF_SURFACE_THICKNESS);
                normals.push(sdfNormal[0], sdfNormal[1], sdfNormal[2]);

                // TODO: uv calculation
                // uv = [0.0, 0.0];
                // uvs.push();
            }
        }
        const numValid = (vertices.length / 3) | 0;

        $Logger.info("Found " + numValid + " surface vertices.");

        return HyperMesh.fromPointCloud(vertices, normals);
    }

    static monteCarlo(sdf, bound, numVertices, surfaceThickness)
    {
        let hyperMesh = SDF2Mesh._hyperMeshPointCloud(sdf, bound, numVertices, surfaceThickness);

        hyperMesh.surfaceGeneration();

        let result = HyperMesh.toMesh(hyperMesh, false);

        // validation:
        let validationHyper = HyperMesh.fromMesh(result);
        let unmatchedEdges = validationHyper.findUnmatchedEdges();
        let edgeLoops = HyperMesh.groupEdgeLoops(unmatchedEdges);

        $Logger.info("MonteCarlo surface construction has " + unmatchedEdges.length + " unmatched edge(s) in " + edgeLoops.length + " loop(s).")

        return result;
    }

    static shrinkwrap(sdf, sourceMesh)
    {
        sourceMesh.deindex();

        let sourceVertices = sourceMesh.geometry.vertices;
        let sourceNormals = sourceMesh.geometry.normals;
        let sourceUVs = sourceMesh.geometry.uvs;
        let vertices = new Float32Array(sourceVertices);
        let normals = new Float32Array(sourceNormals);
        let uvs = new Float32Array(sourceUVs);

        const numPasses = 100;

        let p = v3new();
        let n = v3new();

        let validPoints = 0;
        let invalidPoints = 0;

        const PRUNE = true;

        for (let i3 = 0; i3 < sourceVertices.length; i3 += 3)
        {
            v3setVA(p, vertices, i3);
            v3setVA(n, normals, i3);
            v3scale(n, -1.0);
            /////let initnormal = SDF.normal(sdf, p);
            /////v3setV(n, initnormal);

            let result = SDF.raymarch(sdf, p, n, numPasses, 1000.0, 0.0001);
            if (result) {
                va3setV(vertices, i3, result);
                let renormal = SDF.normal(sdf, result);
                va3setV(normals, i3, renormal);
                validPoints++;
            }
            else
            {
                if (PRUNE) {
                    vertices[i3] = NaN;
                    vertices[i3+1] = NaN;
                    vertices[i3+2] = NaN;
                }
                invalidPoints++;
            }
        }

        $Logger.info("Shrinkwrapped with " + validPoints + " valid point(s) and " + invalidPoints + " invalid point(s).");

        if (PRUNE)
        {
            let prunedVertices = [];
            let prunedNormals = [];
            let prunedUVs = [];

            for (let i = 0; i < vertices.length; i += 9)
            {
                let keep = true;
                for (let j = 0; j < 9; j++) {
                    if (isNaN(vertices[i+j])) {
                        keep = false;
                        break;
                    }
                }
                if (keep)
                {
                    for (let j = 0; j < 9; j++) {
                        prunedVertices.push(vertices[i+j]);
                        prunedNormals.push(normals[i+j]);
                        if (j < 6) {
                            prunedUVs.push(uvs[((2*i/3)|0)+j]);
                        }
                    }
                }
            }

            vertices = prunedVertices;
            normals = prunedNormals;
            uvs = prunedUVs;
        }



        let resultMesh = new DevMesh();
        resultMesh.geometry.vertices = vertices;
        resultMesh.geometry.normals = normals;
        resultMesh.geometry.uvs = uvs;
        //resultMesh.buffer();
        return resultMesh;
    }

    static dual_shrinkwrap(sdf, exterior, interior, indexed)
    {
        const SPHERE_DIVISIONS = 3;
        const INTERIOR_SIZE = 0.05;
        const EXTERIOR_SIZE = 8.0;

        const interior_mapper = interior || MeshGenerator.create(function (vertex, uv, x, z) {
            vertex[0] *= INTERIOR_SIZE;
            vertex[1] *= INTERIOR_SIZE;
            vertex[2] *= INTERIOR_SIZE;
        }, {
            name: "SDFShrinkWrapInteriorSphere",
            method: "SPHERE",
            subdivisions: SPHERE_DIVISIONS,
            smoothing: MeshGenerator.SMOOTHING_SMOOTH
        });

        const exterior_mapper = exterior || MeshGenerator.create(function (vertex, uv, x, z) {
            vertex[0] *= EXTERIOR_SIZE;
            vertex[1] *= EXTERIOR_SIZE;
            vertex[2] *= EXTERIOR_SIZE;
        }, {
            name: "SDFShrinkWrapExteriorSphere",
            method: "SPHERE",
            subdivisions: SPHERE_DIVISIONS,
            smoothing: MeshGenerator.SMOOTHING_SMOOTH
        });

        let inside = SDF2Mesh.shrinkwrap(sdf, interior_mapper);
        let outside = SDF2Mesh.shrinkwrap(sdf, exterior_mapper);

        //let result_mesh = ExperimentalMeshTools.stitch(outside, inside);
        let result_mesh = ExperimentalMeshTools.stitch(outside, inside, indexed || false);
        //let result_mesh = ExperimentalMeshTools.concat(outside, inside);

        return result_mesh;
    }
}

SDF2Mesh.DEFAULT_MIN_VERTEX = 100;
//SDF2Mesh.DEFAULT_MAX_VERTEX = 12000;
SDF2Mesh.DEFAULT_MAX_VERTEX = 6000;
SDF2Mesh.DEFAULT_MIN_DETAIL = 0.77;
SDF2Mesh.DEFAULT_MAX_DETAIL = 0.005;

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class ShadowMap
{
    constructor()
    {
        this.size = $3D.canvas2dSize;
        this.casters = [];
        //this.lightPos = v3new();
        //this.lightOrientation
        this.lightMatrix = m4new();
        this.texture = new Texture();
    }

    addCaster(caster)
    {
        this.casters.push(caster);
    }

    generate()
    {
        if (!$3D.extensions["WEBGL_depth_texture"]) return;

    }

    getTexture()
    {
        return this.texture();
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class Scene
{
    constructor(name)
    {
        this.name = name || this.constructor.name;
        this.isReady = false;
        this.loadingAssets = [];
        this.loadedAssets = [];

        this.sceneCamera = null;
        this.simRoot = new SceneNode("SceneRoot", this);
        this.worldRoot = new SceneNode("WorldRoot");
        this.blendRoot = new SceneNode("BlendRoot");
        this.uxRoot = new SceneNode("UIRoot");

        this.simRoot.addChild(this.worldRoot);
        this.simRoot.addChild(this.blendRoot);
        this.simRoot.addChild(this.uxRoot);

        this.persistent = false;
        this.loadingProgress = 0.0;
        this.loadingQueue = [];
        this.loadingCurrent = null;
        this.loadedCount = 0;

        // 
        this.devTimer = new TimerNode("InspectTimer");
        this.simRoot.addChild(this.devTimer);
        this.devTimer.timeEvent.listen(this.inspectSceneGraph.bind(this));
        this.devTimer.interval = 1.0;
        this.uxRoot.addChild(new FPSCounter());
        // 
    }

    // 
    inspectSceneGraph()
    {
        let namedNodes = [];
        this.walk((node) => {
            namedNodes.push(node.name);
        });
        $Bench.inspect(namedNodes);
    }
    // 

    walk(iterator, acc)
    {
        let stack = [this.simRoot];
        while (stack.length > 0)
        {
            let node = stack.shift();

            acc = iterator(node, acc);

            if (node.sceneChildren && node.sceneChildren.length > 0)
            {
                stack = stack.concat(node.sceneChildren);
            }
        }

        return acc;
    }

    draw() 
    {
        if (this.sceneCamera) 
        {
            m4setM4($3D.cameraViewMatrix, this.sceneCamera.getMatrix());
        }
        else
        {
            m4setI($3D.cameraViewMatrix);
        }

        $3D.setOrthoRendering(false);
        $3D.setDepthMask(true);
        $3D.setDepthTest(true);
        $3D.setBlendFunc(false);

        this.worldRoot.draw();

        $3D.setDepthMask(false);
        $3D.setBlendFunc(true);

        this.blendRoot.draw();

        $3D.setOrthoRendering(true);
        $3D.setDepthTest(false);

        m4setI($3D.cameraViewMatrix);

        this.uxRoot.draw();
    }

    update(dt) 
    {
        this.simRoot.update(dt);
    }

    asset(loadableAsset)
    {
        this.loadingAssets.push(loadableAsset);
        return loadableAsset;
    }

    load()
    {
        this.loadingQueue = this.walk(function (child, queue) {
            if (child && child.load) 
            {
                queue.push(child);
            }
            return queue;
        }, []);
    }

    _loadNext()
    {
        if (this.loadingQueue.length > 0)
        {
            this.loadingCurrent = this.loadingQueue.shift();
            $Logger.info("Loading child: " + this.loadingCurrent.name);
            this.loadingCurrent.load();
        }
        else
        {
            this.loadingCurrent = null;
        }
    }

    _loadNextReady()
    {
        for (let i = 0; i < this.loadingAssets.length; i++)
        {
            let asset = this.loadingAssets[i];
            if (asset)
            {
                if (asset.isReady)
                {
                    this.loadingAssets.splice(i--, 1);
                    this.loadedAssets.push(asset);
                }
                else
                {
                    return false;
                }
            }
        }

        return true;
    }

    loadTick()
    {
        let maxSteps = 5;
        while (this._loadNextReady() && maxSteps--)
        {
            this._loadNext();
            if (this.loadingCurrent) {
                this.loadedCount++;
            } else {
                break;
            }
        }

        if (this.loadingQueue.length === 0 && this.loadingAssets.length === 0)
        {
            this.isReady = true;
        }

        this.loadingProgress = this.loadedCount / (this.loadedCount + this.loadingQueue.length + 0.01);
    }

    unload()
    {
        if (!this.persistent) 
        {
            $Logger.info("Unloading scene: " + this.name);
            this.simRoot.unload();
            this.simRoot = null;
        }
    }

    getProgress()
    {
        return this.loadingProgress;
    }

    start()
    {
        $Logger.info("Starting scene " + this.name);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class SceneNode 
{
    constructor(name, scene)
    {
        this.name = name || this.constructor.name;
        this.scene = scene || null;
        this.sceneParent = null;
        this.sceneChildren = [];
        this.mesh = null;
        this.shader = null;
        this.texture = null;
        this.visible = true;

        this.pos = v3newXYZ(0.0, 0.0, 0.0);
        this.rot = quatNew();
        this.scale = v3newXYZ(1.0, 1.0, 1.0);
        this.origin = v3newXYZ(0.0, 0.0, 0.0);
        this.vel = v3newXYZ(0.0, 0.0, 0.0);
        this.mat4 = m4new();
        this.color = v4newRGBA(1.0, 1.0, 1.0, 1.0);
        // quatSetDegXYZ(this.rot, 0.0, 0.0, 0.0);
        //m4setI(this.mat4);
        this.absolute = true;
    }

    set relative(b) 
    {
        this.absolute = !b;
    }
    
    clone()
    {
        $Logger.warn("Clone method is unstable.");

        let clone = new this.constructor(this.name + " clone");
        clone.mesh = this.mesh;
        clone.shader = this.shader;
        clone.texture = this.texture;

        this.sceneParent.addChild(clone);
        v3setV(clone.pos, this.pos);
        v3setV(clone.origin, this.origin);
        v3setV(clone.vel, this.vel);
        quatSetQ(clone.rot, this.rot);
        v3setV(clone.scale, this.scale);
        m4setM4(clone.mat4, this.mat4);
        v4setV(clone.color, this.color);

        return clone;
    }
    // 
    // 

    unload()
    {
        // $Event.removeSubscriber(this);

        this.sceneParent = null;
        this.unloadChildren();
        this.sceneChildren = null;
    }

    unloadChildren()
    {
        if (this.sceneChildren && this.sceneChildren.length > 0) {
            for (let child of this.sceneChildren)
            {
                child.unload();
            }
        }
    }

    add(c) { this.addChild(c); }
    addChild(child) 
    {
        this.sceneChildren.push(child);
        
        child.sceneParent = this;
        child.scene = this.scene;
        
        if (child.onAdd) 
        {
            child.onAdd();
        }

        let _this = this;
        child.walk(function (subnode) {
            subnode.scene = _this.scene;
        });
    }

    walk(iterator, acc, ignoreSelf)
    {
        if (!ignoreSelf) {
            acc = iterator(this, acc);
        }

        if (this.sceneChildren && this.sceneChildren.length > 0)
        {
            for (let child of this.sceneChildren)
            {
                acc = child.walk(iterator, acc);
            }
        }

        return acc;
    }

    getMatrix() 
    {
        return (this.mat4);
    }

    update(dt) 
    {
        m4setWorld(this.mat4, this.pos, this.rot, this.scale, this.origin);

        if (!this.absolute && this.sceneParent) 
        {
            m4setM4($3D.temp.mat4, this.mat4);
            m4eqMultiply(this.mat4, this.sceneParent.getMatrix(), $3D.temp.mat4);
        }

        this.updateChildren(dt);
    }

    updateChildren(dt)
    {
        for (let child of this.sceneChildren)
        {
            child.update(dt);
        }
    }

    draw()
    {
        if (this.visible && this.mesh && this.shader)
        {
            // 
            let bReady = (this.mesh.isReady && this.shader.isReady) &&
                         (!this.texture || this.texture.isReady);
            if (!bReady) 
            {
                $Logger.error("Attempt to render unbuffered resources.");
            }
            // 
            if (this.shader.uniforms.color)
            {
                v4setV(this.shader.uniforms.color.value, this.color);
            }
            this.mesh.draw(this.mat4, this.shader, this.texture);
        }

        this.drawChildren();
    }

    drawChildren()
    {
        for (let child of this.sceneChildren)
        {
            child.draw();
        }
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class RectNode extends SceneNode
{
    constructor(name)
    {
        super(name);

        this.zOrder = NaN;

        this.shader = Shader.create(Shader);
        this.mesh = MeshPrimitives.create(MeshPrimitives.QUAD);

        this.x = 0.0;
        this.y = 0.0;
    }

    setColor(c)
    {
        v4setRGBA(this.color, c[0], c[1], c[2], c[3] || 1.0);
    }

    setSize(x, y, w, h, z)
    {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.zOrder = z || this.zOrder || 0.0;
        v3setXYZ(this.pos, x + (w - $3D.screenWidth)/2.0, - (y + (h - $3D.screenHeight)/2.0), this.zOrder);
        v3setXYZ(this.scale, w/2.0, h/2.0, 1.0);
        this.update(0);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class TextNode extends RectNode
{
    constructor(name)
    {
        super(name);

        this._text = "";
        this.style = "white";
        this.strokeStyle = undefined;
        this.font = "lucida console";
        this.fontSize = 32;
        this.lineWidth = 2;
        this.centerX = false;
        this.centerY = false;

        this.shader = Shader.create(TextureShader);
        this.texture = new Texture();
    }

    set text(text)
    {
        this.updateText(text);
    }

    updateText(text)
    {
        this._text = text;

        $3D.context2d.clearRect(0, 0, $3D.canvas2dSize, $3D.canvas2dSize);
        $3D.context2d.fillStyle = this.style;
        if (this.strokeStyle) 
        {
            $3D.context2d.strokeStyle = this.strokeStyle;
            $3D.context2d.lineWidth = this.lineWidth;
        }
        $3D.context2d.font = this.fontSize + "px " + this.font;
        $3D.context2d.textBaseline = (this.centerY ? "center": "top");
        $3D.context2d.textAlign = (this.centerX ? "center" : "left")

        let measure = $3D.context2d.measureText(this._text);
        
        let w = 32; let h = 32;
        while (w < measure.width) {
            w *= 2;
        }
        while (h < this.fontSize) {
            h *= 2;
        }
        if (w > $3D.canvas2dSize) { w = $3D.canvas2dSize; }
        if (h > $3D.canvas2dSize) { h = $3D.canvas2dSize; }

        let tx = this.centerX ? w/2 : 0;
        let ty = this.centerY ? h/2 : 0;
        $3D.context2d.fillText(this._text, tx, ty, w);
        if (this.strokeStyle) 
        {
            $3D.context2d.strokeText(this._text, tx, ty, w);
        }
        
        let bitmap = $3D.context2d.getImageData(0, 0, w, h);
        this.texture.buffer(bitmap);

        this.setSize(this.x + (this.centerX ? -0.5 * w : 0.0), 
                     this.y + (this.centerY ? -0.5 * h : 0.0), 
                     w, h);
    }

    draw()
    {
        if (this.mesh.isReady && this.texture.isReady && this.shader.isReady) 
        {
            $3D.setBlendFunc(true, $3D.gl.SRC_COLOR, $3D.gl.ONE_MINUS_SRC_COLOR);

            super.draw();

            $3D.setBlendFunc(true);
        }
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class GameCanvas3D 
{
    getCurTime()
    {
        return (new Date().getTime());
    }

    constructor(optCanvasName, optRootElement, optLoadingSceneConstructor) 
    {
        // 
        if ($3D)
        {
            $Logger.error("Oh no, creating duplicate singleton module for GameCanvas3D.");
        }
        // 

        $3D = this;

        //$3D.TO_DEG = 57.2958;
        //$3D.TO_RAD = 0.0174533;
        $3D.TO_DEG = 180.0/Math.PI;
        $3D.TO_RAD = Math.PI/180.0;

        $3D.IDENTITY =
        {
            origin: v3newXYZ(0.0, 0.0, 0.0),
            scale: v3newXYZ(1.0, 1.0, 1.0),
            rotation: quatNewWXYZ(0.0, 0.0, 0.0, 1.0),
            color: v4newRGBA(1.0, 1.0, 1.0, 1.0),
            mat4: m4new()
        };

        $3D.temp =
        {
            vec3: v3new(),
            vec4: v4new(),
            quat: quatNew(),
            mat3: m3new(),
            mat3b: m3new(),
            mat4: m4new(),
            mat4b: m4new()
        };

        // settings
        $3D.fullscreenRequested = false;
        $3D.fullscreenEnabled = false;

        // engine specific render state
        $3D.activeTexture = null;
        $3D.activeShader = null;

        // 3D canvas webGL
        $3D.gl = null;
        $3D.canvas = null;
        $3D.canvasName = optCanvasName || "game";
        $3D.rootElement = optRootElement || document;
        $3D.perspectiveMatrix = m4new();
        $3D.orthogonalMatrix = m4new();
        $3D.preferredPMatrix = $3D.perspectiveMatrix;
        $3D.screenWidth = 800|0;
        $3D.screenHeight = 600|0;
        $3D.aspectRatio = 1.33333;
        $3D.viewAngle = 55.0 * $3D.TO_RAD;
        $3D.nearDist = 0.3;
        $3D.farDist = 400.0;
        $3D.cameraViewMatrix = m4new();
        $3D.worldMatrix = m4new();
        $3D.ext = {};

        // 2D canvas
        $3D.canvas2dName = "2D";
        $3D.canvas2dSize = 1024; //512;
        $3D.canvas2d = null;
        $3D.context2d = null;

        // timestep
        $3D.minFramerate = 20;
        $3D.maxFramerate = 100;
        $3D.defaultFramerate = 30;
        $3D.minDeltaTime = 1.000 / $3D.maxFramerate;
        $3D.maxDeltaTime = 1.000 / $3D.minFramerate;
        $3D.defaultInterval = 1000.0 / $3D.defaultFramerate;
        $3D.curTimestep = $3D.getCurTime();
        $3D.prevTimestep = $3D.curTimestep;
        $3D.onFrameEnd = [];

        // request animation frame (with polyfill fallback)
        const DEFAULT_FRAMERATE = 30;
        let polyfillRequestAnimationFrame = (
            window.requestAnimationFrame ||
            window.webkitRequestAnimationFrame ||
            window.mozRequestAnimationFrame ||
            window.oRequestAnimationFrame ||
            window.msRequestAnimationFrame ||
            function(/* function */ callback, /* DOMElement */ element) 
            {
                window.setTimeout(function () {
                    callback();
                    $3D.gl.flush();
                }, $3D.defaultInterval);
            });

        // ergonomic frame dispatch handler
        $3D.requestFrame = function (callback) 
        {
            polyfillRequestAnimationFrame(callback, $3D.canvas);
        }

        $3D.init();
        $3D.loadExtensions();

        // // flat drawing helpers
        // $3D.blitter = new Blitter();

        // default scene graph
        const _loadingSceneConstructor = optLoadingSceneConstructor || LoadingScene;
        $3D.loader = new _loadingSceneConstructor();
        $3D.setSceneImmediate($3D.loader);
        // $3D.scene = new LoadingScene(); //new Scene("DefaultScene");
    }

    resize() 
    {
        // find the canvas
        $3D.canvas = $3D.rootElement.getElementById($3D.canvasName);

        // lookup window (or iframe) inner size
        $3D.screenWidth = window.innerWidth;
        $3D.screenHeight = window.innerHeight;

        // fit canvas to window size
        $3D.canvas.width = $3D.screenWidth;
        $3D.canvas.height = $3D.screenHeight;

        // resize the gl context to assigned canvas size
        $3D.gl.viewportWidth = $3D.screenWidth;
        $3D.gl.viewportHeight = $3D.screenHeight;

        // set the viewport and calculate the perspective matrix
        $3D.gl.viewport(0, 0, $3D.screenWidth, $3D.screenHeight);
        $3D.aspectRatio = $3D.screenWidth / $3D.screenHeight;
        m4setPerspective($3D.perspectiveMatrix,
            $3D.viewAngle, 
            $3D.aspectRatio, 
            $3D.nearDist, 
            $3D.farDist);

        // calculate the orthogonal matrix
        m4setOrtho($3D.orthogonalMatrix,
            -0.50 * $3D.screenWidth, 0.5 * $3D.screenWidth,
            -0.50 * $3D.screenHeight, 0.5 * $3D.screenHeight,
            -10.0, 100.0);
        
        // 
        if ($Logger.VERBOSE)
        {
            $Logger.log("Resizing canvas to " + $3D.screenWidth +"x" + $3D.screenHeight);
        }
        // 

        $Event.dispatch("RESIZE");
    }

    init() 
    {
        // find the canvas
        $3D.canvas = $3D.rootElement.getElementById($3D.canvasName);
        $3D.canvas.oncontextmenu = function () { return false; }
        
        // get 3D gl context
        try {
            $3D.gl = $3D.canvas.getContext("webgl") ||
                $3D.canvas.getContext("experimental-webgl") ||
                $3D.canvas.getContext("webkit-3d") ||
                $3D.canvas.getContext("moz-webgl");
        } catch (e) {}

        if (!$3D.gl)
        {
            $Logger.alert("Sorry, WebGL is not supported on your device.");
        }
        
        // get 2D context
        try {
            $3D.canvas2d = document.getElementById($3D.canvas2dName);
            $3D.canvas2d.width = $3D.canvas2dSize;
            $3D.canvas2d.height = $3D.canvas2dSize;
            $3D.context2d = $3D.canvas2d.getContext("2d", {alpha: false});
        } catch (e) {}
        
        if (!$3D.context2d)
        {
            $Logger.alert("Could not bind 2D context.");
        }
        
        // perspective
        $3D.resize();

        $3D.initRenderState();

        // handle window resizing
        window.addEventListener('resize', $3D.resize);

        $3D.initModules();
    }

    initModules()
    {
        new GameInput();
        new GameAudio();
    }

    loadExtensions()
    {
        // $Logger.info(JSON.stringify($3D.gl.getSupportedExtensions()));

        let optExtensions = [
            "ANGLE_instanced_arrays",
            "WEBGL_depth_texture"
        ];

        for (let extName of optExtensions) 
        {
            let ext = $3D.gl.getExtension(extName);
            $3D.ext[extName] = ext;
            if (!(!ext)) {
                $Logger.info("Enabled extension: " + extName);
            } else {
                $Logger.warn("Unsupported extension: " + extName);
            }
        }
    }

    tick() 
    {
        let timestep = $3D.getCurTime();
        let deltatime = (timestep - $3D.curTimestep) / 1000.0;

        if (deltatime >= $3D.minDeltaTime) {

            $3D.prevTimestep = $3D.curTimestep;
            $3D.curTimestep = timestep;

            if (deltatime > $3D.maxDeltaTime) {
                deltatime = $3D.maxDeltaTime;
            }

            // clear screen
            $3D.gl.bindFramebuffer($3D.gl.FRAMEBUFFER, null);
            $3D.gl.viewport(0, 0, $3D.screenWidth, $3D.screenHeight);
            $3D.gl.clear($3D.gl.COLOR_BUFFER_BIT | $3D.gl.DEPTH_BUFFER_BIT);

            if ($3D.scene) 
            {
                $3D.scene.draw();
                $3D.scene.update(deltatime);
            }

            if ($Input) 
            {
                $Input.tick();
            }

            if ($Net)
            {
                $Net.tick(deltatime);
            }

            while ($3D.onFrameEnd.length > 0) 
            {
                let frameEndCallback = $3D.onFrameEnd.shift();
                frameEndCallback();
            }
        }
    }

    queueOnFrameEnd(callback)
    {
        $3D.onFrameEnd.push(callback);
    }

    loadScene(nextScene)
    {
        $3D.queueOnFrameEnd($3D._loadSceneCallback.bind($3D, nextScene));
    }

    _loadSceneCallback(nextScene)
    {
        $3D.loader.setNextScene(null);
        $3D.setSceneImmediate($3D.loader);

        if (typeof nextScene !== "object") 
        {
            nextScene = new nextScene();
        }

        nextScene.load();

        $3D.loader.setNextScene(nextScene);
    }

    setSceneImmediate(newScene)
    {
        let oldScene = $3D.scene;
        if (newScene === oldScene) 
        {
            // $Logger.info("(Ignoring) Trying to switch to current scene: " + newScene.name);
            return;
        }

        $Logger.info("Immediately switching to scene: " + newScene.name);
        // 
        if (!newScene.isReady)
        {
            $Logger.warn("Trying to display a scene that isn't ready yet!")
        }
        // 

        $3D.scene = newScene;
        $3D.scene.start();
        $3D.scene.update(0);

        if (oldScene)
        {
            oldScene.unload();
        }
    }

    initRenderState()
    {
        //$3D.gl.pointSize(5.0);
        //$3D.gl.lineWidth(2.0);

        // set up gl default state
        $3D.gl.clearColor(0.0, 0.0, 0.2, 1.0);
        $3D.gl.depthFunc($3D.gl.LEQUAL);
        $3D.gl.enable($3D.gl.DEPTH_TEST);
        $3D.gl.frontFace($3D.gl.CCW);

        const doubleSidedRendering = false;
        if (doubleSidedRendering) {
            $3D.gl.disable($3D.gl.CULL_FACE);
        } else {
            $3D.gl.cullFace($3D.gl.BACK);
            $3D.gl.enable($3D.gl.CULL_FACE);
        }
    }

    setOrthoRendering(useOrthogonal)
    {
        if (useOrthogonal)
        {
            $3D.preferredPMatrix = $3D.orthogonalMatrix;
        }
        else
        {
            $3D.preferredPMatrix = $3D.perspectiveMatrix;
        }
    }

    setDepthTest(useDepthTest)
    {
        if (useDepthTest)
        {
            $3D.gl.enable($3D.gl.DEPTH_TEST);
        }
        else
        {
            $3D.gl.disable($3D.gl.DEPTH_TEST);
        }
    }

    setDepthMask(useDepthMask)
    {
        if (useDepthMask)
        {
            $3D.gl.depthMask(true);
        }
        else
        {
            $3D.gl.depthMask(false);
        }
    }

    setBlendFunc(useBlendFunc, optBlendMode, optBlendModeParam)
    {
        if (useBlendFunc)
        {
            optBlendMode = optBlendMode || $3D.gl.SRC_ALPHA;
            optBlendModeParam = optBlendModeParam || $3D.gl.ONE_MINUS_SRC_ALPHA;

            $3D.gl.enable($3D.gl.BLEND);
            $3D.gl.blendFunc(optBlendMode, optBlendModeParam);
        }
        else
        {
            $3D.gl.disable($3D.gl.BLEND);
        }
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class DrawablePointCloud
{
    constructor(vertexArray, normalArray, indexArray)
    {
        this.shader = null;
        this.vertexBuffer = null;
        this.normalBuffer = null;
        this.vertexArray = vertexArray || null;
        this.normalArray = normalArray || null;
        this.indexArray = indexArray || null;
        this.mutated = false;

        this.shader = Shader.create(Shader);
        this.normalShader = Shader.create(NormalTestShader);
    }

    setVertexArray(vertexArray)
    {
        this.vertexArray = vertexArray;
    }

    setNormalArray(normalArray)
    {
        this.normalArray = normalArray;
    }

    setIndexArray(indexArray)
    {
        this.indexArray = indexArray;
    }

    buffer()
    {
        if (this.vertexArray !== null)
        {
            if (this.vertexBuffer === null) 
            {
                this.vertexBuffer = $3D.gl.createBuffer();
            }

            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.vertexBuffer);
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.vertexArray, $3D.gl.DYNAMIC_DRAW);
        }

        if (this.normalArray !== null)
        {
            if (this.normalBuffer === null)
            {
                this.normalBuffer = $3D.gl.createBuffer();
            }

            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.normalBuffer);
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.normalArray, $3D.gl.DYNAMIC_DRAW);
        }

        if (this.indexArray !== null)
        {
            if (this.indexBuffer === null)
            {
                this.indexBuffer = $3D.gl.createBuffer();
            }

            $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
            $3D.gl.bufferData($3D.gl.ELEMENT_ARRAY_BUFFER, this.indexArray, $3D.gl.DYNAMIC_DRAW);
        }
    }

    draw(worldMatrix, color4)
    {
        if (this.vertexBuffer === null || 
            this.vertexArray === null ||
            !this.shader.isReady ||
            !this.normalShader.isReady)
        {
            return;
        }

        let shader = (this.normalArray !== null && this.normalBuffer !== null) ? 
            this.normalShader : 
            this.shader;

        shader.uniforms.perspectiveMatrix.value = $3D.preferredPMatrix;
        shader.uniforms.cameraViewMatrix.value = $3D.cameraViewMatrix;
        shader.uniforms.worldMatrix.value = worldMatrix || $3D.IDENTITY.mat4;

        v4setV(shader.uniforms.color.value, color4);

        shader.bind();

        $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.vertexBuffer);
        $3D.gl.vertexAttribPointer(
            shader.attribs.vertex.location, 
            3, 
            $3D.gl.FLOAT, 
            false, 0, 0);

        if (shader.attribs.normal)
        {
            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.normalBuffer);
            $3D.gl.vertexAttribPointer(
                shader.attribs.normal.location, 
                3, 
                $3D.gl.FLOAT, 
                false, 0, 0);
        }

        const count = (this.vertexArray.length / 3) | 0;
        $3D.gl.drawArrays($3D.gl.POINTS, 0, count);

        if (this.indexArray && this.indexBuffer)
        {
            let indexCount = this.indexArray.length;
            $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
            $3D.gl.drawElements($3D.gl.TRIANGLES, indexCount, $3D.gl.UNSIGNED_SHORT, 0);
        }
    }
}

// 

// }

class Mesh extends StreamingAsset
{

    constructor(name, optBufferMode)
    {
        super(name);

        this.isBuffered = false;
        this.isGenerated = false;
        this.bufferMode = optBufferMode || $3D.gl.STATIC_DRAW;

        this.geometry = 
        {
            indices: [],
            vertices: [], 
            normals: [], 
            uvs: [],
            colors: [],
            boneIds: [],
            boneWeights: []
        };

        this.buffers = 
        {
            indices: null,
            vertices: null, 
            normals: null, 
            uvs: null,
            colors: null,
            boneIds: null,
            boneWeights: null
        };

// 
        this.wireframe = false;
        this.geometry.wireframeIndices = [];
        this.buffers.wireframeIndices = null;
// 

        this.indexFormat = $3D.gl.UNSIGNED_SHORT;
        this.vertexFormat = $3D.gl.FLOAT;
        this.normalFormat = $3D.gl.FLOAT;
        this.uvFormat = $3D.gl.FLOAT;
        this.colorFormat = $3D.gl.UNSIGNED_BYTE;
        this.boneIdFormat = $3D.gl.UNSIGNED_BYTE;
        this.boneWeightFormat = $3D.gl.FLOAT;

        this.primitive = $3D.gl.TRIANGLES;

        this.primitiveDimension = 3;
        this.vertexDimension = 3;
        this.normalDimension = 3;
        this.uvDimension = 2;
        this.colorDimension = 4;
        this.boneDimension = 1;
    }

    validate()
    {
        let mesh = this;
        let result = 
        {
            bIsValid: true,

            bHasIndices: false,
            bHasVertices: false,
            bHasNormals: false,
            bHasUVs: false,
            bHasColors: false,
            bHasBoneIds: false,
            bHasBoneWeights: false,
            
            bIndicesValid: true,
            bVerticesValid: true,
            bNormalsValid: true,
            bUVsValid: true,
            bColorsValid: true,
            bBoneIdsValid: true,
            bBoneWeightsValid: true,

            iNumPrimitives: 0,
            iNumIndices: 0,
            iNumVertices: 0,
            iNumNormals: 0,
            iNumUVs: 0,
            iNumColors: 0,
            iNumBoneIds: 0,
            iNumBoneWeights: 0
        };

        result.bHasIndices = (mesh.geometry.indices && mesh.geometry.indices.length > 0);
        result.bHasVertices = (mesh.geometry.vertices && mesh.geometry.vertices.length > 0);
        result.bHasNormals = (mesh.geometry.normals && mesh.geometry.normals.length > 0);
        result.bHasUVs = (mesh.geometry.uvs && mesh.geometry.uvs.length > 0);
        result.bHasColors = (mesh.geometry.colors && mesh.geometry.colors.length > 0);
        result.bHasBoneIds = (mesh.geometry.boneIds && mesh.geometry.boneIds.length > 0);
        result.bHasBoneWeights = (mesh.geometry.boneWeights && mesh.geometry.boneWeights.length > 0);

        // 
        if (mesh.primitive === $3D.gl.TRIANGLES)
        {
            if (mesh.primitiveDimension !== 3)
            {
                $Logger.info("Mesh '" + mesh.name + "' has weird dimension for triangles.");
            }
        }
        else
        {
            $Logger.info("Mesh '" + mesh.name + "' has non-standard drawing primitive.");
        }
        // 

        if (result.bHasVertices) 
        {
            // 
            if (mesh.vertexDimension !== 3) 
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard vertex dimension.");
            }
            if (mesh.vertexFormat !== $3D.gl.FLOAT)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard vertex data type.");
            }

            if ((mesh.geometry.vertices.length % mesh.vertexDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has invalid vertex length count.");
                result.bIsValid = false;
                result.bVerticesValid = false;
            }
            else
            {
            // 
                result.iNumVertices = (mesh.geometry.vertices.length / mesh.vertexDimension) | 0;
            // 
                for (let i = 0; i < mesh.geometry.vertices.length; i++)
                {
                    if (isNaN(mesh.geometry.vertices[i])) 
                    {
                        $Logger.warn("Mesh '" + mesh.name + "' has NaN vertex data.");
                        result.bIsValid = false;
                        result.bVerticesValid = false;
                    }
                }
            }
            // 
        }
        // 
        else
        {
            $Logger.warn("Mesh '" + mesh.name + "' has no vertex data.");
            result.bIsValid = false;
            result.bVerticesValid = false;
        }
        // 

        if (result.bHasNormals)
        {
            // 
            if (mesh.normalDimension !== 3)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard normal dimension.");
            }
            if (mesh.normalFormat !== $3D.gl.FLOAT)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard normal data type.");
            }

            if ((mesh.geometry.normals.length % mesh.normalDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has invalid normal length count.");
                result.bIsValid = false;
                result.bNormalsValid = false;
            }
            // 
            result.iNumNormals = (mesh.geometry.normals.length / mesh.normalDimension) | 0;
            // 
            for (let i = 0; i < mesh.geometry.normals.length; i++)
            {
                if (isNaN(mesh.geometry.normals[i]))
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has NaN normal data.");
                    result.bIsValid = false;
                    result.bNormalsValid = false;
                }
            }

            if (result.iNumNormals !== result.iNumVertices)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has mismatching normal and vertex count.");
                result.bIsValid = false;
                result.bNormalsValid = false;
            }
            // 
        }

        if (result.bHasUVs) 
        {
            // 
            if (mesh.uvDimension !== 2)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard UV dimension.");
            }
            if (mesh.uvFormat !== $3D.gl.FLOAT)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard uv data type.");
            }

            if ((mesh.geometry.uvs.length % mesh.uvDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has invalid UV length count.");
                result.bIsValid = false;
                result.bUVsValid = false;
            }
            // 
            result.iNumUVs = (mesh.geometry.uvs.length / mesh.uvDimension) | 0;
            // 
            for (let i = 0; i < mesh.geometry.uvs.length; i++)
            {
                if (isNaN(mesh.geometry.uvs[i]))
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has NaN UV data.");
                    result.bIsValid = false;
                    result.bUVsValid = false;
                }
            }

            if (result.iNumUVs !== result.iNumVertices)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has mismatching UV and vertex count.");
                result.bIsValid = false;
                result.bUVsValid = false;
            }
            // 
        }

        if (result.bHasColors)
        {
            // 
            if (mesh.colorDimension !== 4)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard color dimension.");
            }
            if (mesh.colorFormat !== $3D.gl.UNSIGNED_BYTE)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard color data type.");
            }

            if ((mesh.geometry.colors.length % mesh.colorDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has invalid color length count.");
                result.bIsValid = false;
                result.bColorsValid = false;
            }
            // 
            result.iNumColors = (mesh.geometry.color.length / mesh.colorDimension) | 0;
            // 
            for (let i = 0; i < mesh.geometry.colors.length; i++)
            {
                if (isNaN(mesh.geometry.colors[i]))
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has NaN color data.");
                    result.bIsValid = false;
                    result.bColorsValid = false;
                }
            }

            if (result.iNumColors !== result.iNumVertices)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has mismatching color and vertex count.");
                result.bIsValid = false;
                result.bColorsValid = false;
            }
            // 
        }

        if (result.bHasBoneIds)
        {
            // 
            if (mesh.boneIdFormat !== $3D.gl.UNSIGNED_BYTE)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard boneId data type.");
            }
            if ((mesh.geometry.boneIds.length % mesh.boneDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has invalid boneId length count.");
                result.bIsValid = false;
                result.bBoneIdsValid = false;
            }
            // 
            result.iNumBoneIds = (mesh.geometry.boneIds.length / mesh.boneDimension) | 0;
            // 
            for (let i = 0; i < mesh.geometry.boneIds.length; i++)
            {
                if (isNaN(mesh.geometry.boneIds[i]))
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has NaN boneId data.");
                    result.bIsValid = false;
                    result.bBoneIdsValid = false;
                }
            }

            if (result.iNumBoneIds !== result.iNumVertices)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has mismatching boneId and vertex count.");
                result.bIsValid = false;
                result.bBoneIdsValid = false;
            }
            // 
        }

        if (result.bHasBoneWeights)
        {
            // 
            if (!result.bHasBoneIds)
            {
                $Logger.info("Mesh '" + mesh.name + "' has bone weights but no bone ids.");
            }
            if (mesh.boneWeightFormat !== $3D.gl.FLOAT)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard bone weight data type.");
            }

            if ((mesh.geometry.boneWeights.length % mesh.boneDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has invalid boneWeights length count.");
                result.bIsValid = false;
                result.bBoneWeightsValid = false;
            }
            // 
            result.iNumBoneWeights = (mesh.geometry.boneWeights.length / mesh.boneDimension) | 0;
            // 
            for (let i = 0; i < mesh.geometry.boneWeights.length; i++)
            {
                if (isNaN(mesh.geometry.boneWeights[i]))
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has NaN boneWeight data.");
                    result.bIsValid = false;
                    result.bBoneWeightsValid = false;
                }
            }

            if (result.iNumBoneWeights !== result.iNumVertices)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has mismatching boneWeight and vertex count.");
                result.bIsValid = false;
                result.bBoneWeightsValid = false;
            }
            // 
        }

        if (result.bHasIndices) 
        {
            // 
            if (mesh.primitiveDimension !== 3)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard indexed primitive dimension.");
            }
            if (mesh.indexFormat !== $3D.gl.UNSIGNED_SHORT)
            {
                $Logger.info("Mesh '" + mesh.name + "' has non-standard index data type.");
            }
            // 

            result.iNumIndices = mesh.geometry.indices.length;

            // 
            if ((result.iNumIndices % mesh.primitiveDimension) !== 0)
            {
                $Logger.warn("Mesh '" + mesh.name + "' has non-multiple of primitive index count.");
                result.bIsValid = false;
                result.bIndicesValid = false;
            }

            for (let i = 0; i < result.iNumIndices; i++)
            {
                let indexValue = mesh.geometry.indices[i];
                if (isNaN(indexValue))
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has NaN vertex index value.");
                    result.bIsValid = false;
                    result.bIndicesValid = false;
                }

                if (indexValue < 0 || indexValue >= result.iNumVertices)
                {
                    $Logger.warn("Mesh '" + mesh.name + "' has index outside of vertex range.");
                    result.bIsValid;
                    result.bIndicesValid = false;
                }
            }
            // 

            result.iNumPrimitives = (result.iNumIndices / mesh.primitiveDimension) | 0;
        }
        else
        {
            // 
            if ((result.iNumVertices % mesh.primitiveDimension) !== 0)
            {
                $Logger.warn("Non indexed mesh '" + mesh.name + "' has non-multiple of primitive vertex count.");
                result.bIsValid = false;
                result.bVerticesValid = false;
            }
            // 

            result.iNumPrimitives = (result.iNumVertices / mesh.primitiveDimension) | 0;
        }

        return result;
    }

    unbuffer()
    {
        this.isBuffered = false;
        this.buffers = 
        {
            indices: null,
            vertices: null, 
            normals: null, 
            uvs: null,
            colors: null,
            boneIds: null,
            boneWeights: null
        };
    }

    buffer()
    {
        if (this.isBuffered) 
        {
            // 
            if ($Logger.Verbose)
            {
                $Logger.info("Mesh '" + this.name + "' has already been buffered.");
            }
            // 
            return;
        }

        let stats = this.stats = this.validate();

        // 
        if (!stats.bIsValid)
        {
            $Logger.error("Cannot buffer mesh '" + this.name + "' due to validation errors.");
            return;
        }
        // 

        if (stats.bHasIndices)
        {
            this.buffers.indices = $3D.gl.createBuffer();
        }

        this.buffers.vertices = $3D.gl.createBuffer();

        if (stats.bHasNormals) 
        {
            this.buffers.normals = $3D.gl.createBuffer();
        }

        if (stats.bHasUVs) 
        {
            this.buffers.uvs = $3D.gl.createBuffer();
        }

        if (stats.bHasColors)
        {
            this.buffers.colors = $3D.gl.createBuffer();
        }

        if (stats.bHasBoneIds)
        {
            this.buffers.bondIds = $3D.gl.createBuffer();
        }

        if (stats.bHasBoneWeights)
        {
            this.buffers.boneWeights = $3D.gl.createBuffer();
        }

        // 
        this.buffers.wireframeIndices = $3D.gl.createBuffer();
        // 

        // fill buffers
        if (this.updateBuffer(true))
        {
            // 
            //if ($Logger.VERBOSE)
            {
                $Logger.info(
                    `Mesh ${this.name} has primitive count: ${stats.iNumPrimitives} [ index: ${stats.iNumIndices} vertex: ${stats.iNumVertices} normal: ${stats.iNumNormals} uv: ${stats.iNumUVs} colors: ${stats.iNumColors} boneIds: ${stats.iNumBoneIds} boneWeights: ${stats.iNumBoneWeights} ]`
                );
            }
            // 

            this.isBuffered = true;

            this.ready();
        }
    }

    updateBuffer(prevalidated)
    {
        // 
        if (!prevalidated) { this.stats = this.validate(); }
        // 
        let stats = this.stats;

        if (stats.bHasIndices)
        {
            $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, this.buffers.indices);
            if (this.geometry.indices.constructor.name !== "Uint16Array") 
            {
                this.geometry.indices = new Uint16Array(this.geometry.indices);
            }
            $3D.gl.bufferData($3D.gl.ELEMENT_ARRAY_BUFFER, this.geometry.indices, this.bufferMode);
        }

        $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.vertices);
        if (this.geometry.vertices.constructor.name !== "Float32Array") 
        {
            this.geometry.vertices = new Float32Array(this.geometry.vertices);
        }
        $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.vertices, this.bufferMode);

        if (stats.bHasNormals) 
        {
            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.normals);
            if (this.geometry.normals.constructor.name !== "Float32Array") 
            {
                this.geometry.normals = new Float32Array(this.geometry.normals);
            }
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.normals, this.bufferMode);
        }

        if (stats.bHasUVs) 
        {
            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.uvs);
            if (this.geometry.uvs.constructor.name !== "Float32Array") 
            {
                this.geometry.uvs = new Float32Array(this.geometry.uvs);
            }
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.uvs, this.bufferMode);
        }

        if (stats.bHasColors) 
        {
            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.colors);
            if (this.geometry.colors.constructor.name !== "Uint8Array") 
            {
                this.geometry.colors = new Uint8Array(this.geometry.colors);
            }
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.colors, this.bufferMode);
        }

        if (stats.bHasBoneIds) 
        {
            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.boneIds);
            if (this.geometry.boneIds.constructor.name !== "Uint8Array") 
            {
                this.geometry.boneIds = new Uint8Array(this.geometry.boneIds);
            }
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.boneIds, this.bufferMode);
        }

        if (stats.bHasBoneWeights) 
        {
            $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, this.buffers.boneWeights);
            if (this.geometry.boneWeights.constructor.name !== "Float32Array") 
            {
                this.geometry.boneWeights = new Float32Array(this.geometry.boneWeights);
            }
            $3D.gl.bufferData($3D.gl.ARRAY_BUFFER, this.geometry.boneWeights, this.bufferMode);
        }

        // 
        if (this.primitive === $3D.gl.TRIANGLES)
        {
            this.geometry.wireframeIndices = [];
            if (stats.bHasIndices) 
            {
                for (let ii = 0; ii < this.indexCount; ii += 3)
                {
                    let vi0 = this.geometry.indices[ii];
                    let vi1 = this.geometry.indices[ii + 1];
                    let vi2 = this.geometry.indices[ii + 2];
                    this.geometry.wireframeIndices.push(vi0, vi1);
                    this.geometry.wireframeIndices.push(vi1, vi2);
                    this.geometry.wireframeIndices.push(vi2, vi0);
                }
            }
            else 
            {
                for (let vi = 0; vi < stats.iNumVertices; vi += 3)
                {
                    this.geometry.wireframeIndices.push(vi, vi+1);
                    this.geometry.wireframeIndices.push(vi+1, vi+2);
                    this.geometry.wireframeIndices.push(vi+2, vi);
                }
            }
            $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, this.buffers.wireframeIndices);
            $3D.gl.bufferData($3D.gl.ELEMENT_ARRAY_BUFFER,
                new Uint16Array(this.geometry.wireframeIndices),
                this.bufferMode);

        }
        // 

        $3D.gl.flush();
        return true;
    }

    draw(worldMatrix, shader, optTexture)
    {
        let mesh = this;
        let stats = mesh.stats;

        // 
        if (!mesh.isBuffered) 
        {
            $Logger.warn("DrawMesh: Mesh is not buffered.");
            return;
        }
        if (!shader.isCompiled) 
        {
            $Logger.warn("DrawMesh: Shader is not compiled.");
            return;
        }
        if (optTexture && !optTexture.isBuffered) 
        {
            $Logger.warn("DrawMesh: Texture is not buffered.");
            return;
        }
        // 

        // TODO: blend options

        // texture
        let textureId = 0;
        if (optTexture && $3D.activeTexture !== optTexture)
        {
            if ($3D.activeTexture) 
            {
                $3D.activeTexture.unbind();
            }

            textureId = optTexture.bind();
            $3D.activeTexture = optTexture;
        }

        // shader
        if ($3D.activeShader !== shader) 
        {
            if ($3D.activeShader) 
            {
                $3D.activeShader.unbind();
            }

            $3D.activeShader = shader;
        }

        shader.uniforms.perspectiveMatrix.value = $3D.preferredPMatrix; // $3D.perspectiveMatrix;
        shader.uniforms.cameraViewMatrix.value = $3D.cameraViewMatrix;
        shader.uniforms.worldMatrix.value = worldMatrix;

        if (shader.uniforms.texture)
        {
            shader.uniforms.texture.value = textureId;
        }

        shader.bind();

        $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.vertices);
        $3D.gl.vertexAttribPointer(
            shader.attribs.vertex.location, 
            mesh.vertexDimension, 
            mesh.vertexFormat, 
            false, 0, 0);

        if (shader.attribs.normal && shader.attribs.normal.location > -1)
        {
            if (stats.bHasNormals)
            {
                $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.normals);
                $3D.gl.vertexAttribPointer(
                    shader.attribs.normal.location, 
                    mesh.normalDimension, 
                    mesh.normalFormat, 
                    false, 0, 0);
            }
            else
            {
                // 
                debugger;
                // 
                $3D.gl.vertexAttrib3f(shader.attribs.normal.location, 0.0, 1.0, 0.0);
            }
        }

        if (shader.attribs.uv && shader.attribs.uv.location > -1) 
        {
            if (stats.bHasUVs)
            {
                $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.uvs);
                $3D.gl.vertexAttribPointer(
                    shader.attribs.uv.location, 
                    mesh.uvDimension, 
                    mesh.uvFormat, 
                    false, 0, 0);
            }
            else
            {
                // 
                debugger;
                // 
                $3D.gl.vertexAttrib2f(shader.attribs.uv.location, 0.5, 0.5);
            }
        }

        if (shader.attribs.color && shader.attribs.color.location > -1) 
        {
            if (stats.bHasColors)
            {
                $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.colors);
                $3D.gl.vertexAttribPointer(
                    shader.attribs.color.location, 
                    mesh.colorDimension, 
                    mesh.colorFormat, 
                    false, 0, 0);
            }
            else
            {
                // 
                debugger;
                // 
            }
        }

        if (shader.attribs.boneId && shader.attribs.boneId.location > -1)
        {
            if (stats.bHasBoneIds)
            {
                $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.boneIds);
                $3D.gl.vertexAttribPointer(
                    shader.attribs.boneId.location, 
                    mesh.boneDimension, 
                    mesh.boneIdFormat, 
                    false, 0, 0);
            }
            else
            {
                // 
                debugger;
                // 
            }
        }

        if (shader.attribs.boneWeight && shader.attribs.boneWeight.location > -1)
        {
            if (stats.bHasBoneIds)
            {
                $3D.gl.bindBuffer($3D.gl.ARRAY_BUFFER, mesh.buffers.boneIds);
                $3D.gl.vertexAttribPointer(
                    shader.attribs.boneWeight.location, 
                    mesh.boneDimension, 
                    mesh.boneWeightFormat, 
                    false, 0, 0);
            }
            else
            {
                // 
                debugger;
                // 
            }
        }

        // 
        if (!mesh.wireframe) 
        // 
        {
            if (stats.bHasIndices) 
            {
                $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, mesh.buffers.indices);
                $3D.gl.drawElements(mesh.primitive, stats.iNumIndices, mesh.indexFormat, 0);
            }
            else
            {
                $3D.gl.drawArrays(mesh.primitive, 0, stats.iNumVertices);
            }
        }

        // 
        if (mesh.wireframe)
        {
            $3D.gl.drawArrays($3D.gl.POINTS, 0, stats.iNumVertices);
            $3D.gl.bindBuffer($3D.gl.ELEMENT_ARRAY_BUFFER, mesh.buffers.wireframeIndices);
            $3D.gl.drawElements($3D.gl.LINES, mesh.geometry.wireframeIndices.length, mesh.indexFormat, 0);

        }
        // 
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class MeshGenerator
{
    static create(generator, optParams)
    {
        generator = generator || MeshGenerator.IDENTITY;
        let params = props(optParams, {
            name: generator.name,
            nocache: false,
            nobuffer: false,
            method: MeshGenerator.METHOD_PLANE, // MeshGenerator.METHOD_CYLINDER, MeshGenerator.METHOD_SPHERE
            smoothing: MeshGenerator.SMOOTHING_SMOOTH, // MeshGenerator.SMOOTHING_FLAT, MeshGenerator.SMOOTHING_NONE
            xsteps: MeshGenerator.DEFAULT_XSTEPS,
            zsteps: MeshGenerator.DEFAULT_ZSTEPS,
            subdivisions: MeshGenerator.DEFAULT_SUBDIVISIONS,
            doubleSided: false
        });

        let mesh;

        if (!params.nocache)
        {
            mesh = $Cache.fetch("mesh", params.name);
            if (mesh)
            {
                return mesh;
            }
        }

        mesh = MeshGenerator._generate(generator, params);

        if (!params.nocache)
        {
            return $Cache.place("mesh", mesh.name, mesh);
        }
        else
        {
            return mesh;
        }
    }

    // 
    static _generate(generator, params)
    {
        let mesh = new DevMesh(params.name, params.bufferMode || DEFAULT);

        // 
        if ($Logger.VERBOSE)
        {
            $Logger.log("Generating mesh " + mesh.name);
        }
        // 
        
        if (params.method === "PLANE")
        {
            MeshGenerator._planarGenerate(mesh, generator, params);
        }
        else if (params.method === "CYLINDER")
        {
            MeshGenerator._cylinderGenerate(mesh, generator, params);
        }
        else if (params.method === "SPHERE")
        {
            MeshGenerator._isoGenerate(mesh, generator, params);
        }
        else
        {
            $Logger.error("Mesh generation method '" + params.method + "' is not supported.");
            return null;
        }

        mesh.isGenerated = true;
        if (!params.nobuffer) 
        {
            mesh.buffer();
        }

        return mesh;
    }

    // 
    static _add_point(mesh, vertex)
    {
        mesh.geometry.vertices.push(vertex[0]);
        mesh.geometry.vertices.push(vertex[1]);
        mesh.geometry.vertices.push(vertex[2]);
    }

    // 
    static _add_uv(mesh, uv)
    {
        mesh.geometry.uvs.push(uv[0]);
        mesh.geometry.uvs.push(uv[1]);
    }

    // 
    static _range_index(x, z, xn)
    {
        return z * xn + (x % xn);
    }

    // 
    static _end_index(xn, zn, i)
    {
        return xn * zn + i;
    }

    // 
    static _add_triangle(mesh, index1, index2, index3)
    {
        mesh.geometry.indices.push(index1);
        mesh.geometry.indices.push(index2);
        mesh.geometry.indices.push(index3);
    }

    // 
    static _planarGenerate(mesh, generator, params)
    {
        let add_point = MeshGenerator._add_point.bind(mesh);
        let add_uv = MeshGenerator._add_uv.bind(mesh);
        let add_tri = MeshGenerator._add_triangle.bind(mesh);
        let range_index = MeshGenerator._range_index;

        const xsteps = params.xsteps;
        const zsteps = params.zsteps;

        let xstepsp1 = xsteps + 1;
        let zstepsp1 = zsteps + 1;
        // let xstepsm1 = xsteps - 1;
        // let zstepsm1 = zsteps - 1;
        for (let z = 0; z < zstepsp1; z++)
        {
            for (let x = 0; x < xstepsp1; x++)
            {
                let vertex = [x, 0.0, z];
                let uv = [x/xsteps, 1.0 - z/zsteps];
                generator(vertex, uv, x, z);
                add_point(mesh, vertex);
                add_uv(mesh, uv)
            }
        }

        for (let z = 0; z < zsteps; z++)
        {
            for (let x = 0; x < xsteps; x++)
            {
                let p1 = range_index(  x,   z, xstepsp1, zstepsp1);
                let p2 = range_index(x+1,   z, xstepsp1, zstepsp1);
                let p3 = range_index(  x, z+1, xstepsp1, zstepsp1);
                let p4 = range_index(x+1, z+1, xstepsp1, zstepsp1);
                add_tri(mesh, p2, p1, p3);
                add_tri(mesh, p2, p3, p4);
                if (params.doubleSided)
                {
                    add_tri(mesh, p2, p3, p1);
                    add_tri(mesh, p2, p4, p3);
                }
            }
        }

        if (params.smoothing === MeshGenerator.SMOOTHING_SMOOTH)
        {
            mesh.computeSmoothNormals();
        }
        else if (params.smoothing === MeshGenerator.SMOOTHING_FLAT)
        {
            mesh.deindex();
            mesh.computeFlatNormals();
        }

        return mesh;
    }

    // 
    static _cylinderGenerate(mesh, generator, params)
    {
        let add_point = MeshGenerator._add_point.bind(mesh);
        let add_uv = MeshGenerator._add_uv.bind(mesh);
        let add_tri = MeshGenerator._add_triangle.bind(mesh);
        let range_index = MeshGenerator._range_index;
        let end_index = MeshGenerator._end_index;

        const xsteps = params.xsteps;
        const ysteps = params.zsteps;

        let ystepsp1 = ysteps + 1;
        let xstepsp1 = xsteps + 1;
        for (let y = 0; y < ystepsp1; y++)
        {
            for (let x = 0; x < xstepsp1; x++)
            {
                let theta = ((x + 0.5)/xsteps) * 2.0 * Math.PI;
                let sin_theta = Math.sin(theta);
                let cos_theta = Math.cos(theta);
                let vertex = 
                [
                    //sin_theta - cos_theta,
                    sin_theta,
                    y/ysteps,
                    //cos_theta + sin_theta
                    cos_theta
                ];
                let uv = [x/xsteps, y/ystepsp1];
                generator(vertex, uv, theta, y/ysteps);
                add_point(mesh, vertex);
                add_uv(mesh, uv);
            }
        }

        if (!params.uncapped)
        {
            let bottom_vertex = [0.0, 0.0, 0.0];
            let bottom_uv = [0.5, 1.0];
            generator(bottom_vertex, bottom_uv, NaN, 0.0);
            add_point(mesh, bottom_vertex);
            add_uv(mesh, bottom_uv);
            let top_vertex = [0.0, 1.0, 0.0]
            let top_uv = [0.5, (ysteps + 0.5)/ystepsp1];
            generator(top_vertex, top_uv, NaN, 1.0);
            add_point(mesh, top_vertex);
            add_uv(mesh, top_uv);
        }

        for (let y = 0; y < ysteps; y++)
        {
            for (let x = 0; x < xsteps; x++)
            {
                let p1 = range_index(  x,   y, xstepsp1, ystepsp1);
                let p2 = range_index(x+1,   y, xstepsp1, ystepsp1); // wrapping x (!)
                let p3 = range_index(  x, y+1, xstepsp1, ystepsp1); // upper layer
                let p4 = range_index(x+1, y+1, xstepsp1, ystepsp1); // upper layer, wrapping x (!)

                add_tri(mesh, p1, p2, p3);
                add_tri(mesh, p3, p2, p4);
            }
        }

        if (!params.uncapped)
        {
            let pbot = end_index(xstepsp1, ystepsp1, 0);
            let ptop = end_index(xstepsp1, ystepsp1, 1);
            for (let x = 0; x < xsteps; x++)
            {
                let p1 = range_index(  x, 0, xstepsp1, ystepsp1); // bottom layer
                let p2 = range_index(x+1, 0, xstepsp1, ystepsp1); // bottom layer, wrapping x
                add_tri(mesh, p2, p1, pbot);

                let p3 = range_index(  x, ysteps, xstepsp1, ystepsp1); // top layer
                let p4 = range_index(x+1, ysteps, xstepsp1, ystepsp1); // top layer, wrapping x
                add_tri(mesh, p3, p4, ptop);
            }
        }

        if (params.smoothing === MeshGenerator.SMOOTHING_SMOOTH)
        {
            mesh.computeSmoothNormals();
        }
        else if (params.smoothing === MeshGenerator.SMOOTHING_FLAT)
        {
            mesh.deindex();
            mesh.computeFlatNormals();
        }

        return mesh;
    }

    // 
    static _isoGenerate(mesh, generator, params)
    {
        let subdivisions = params.subdivisions;

        const MAX_SUBDIVISIONS = 6;
        if (subdivisions > MAX_SUBDIVISIONS)
        {
            $Logger.warn("Too many subdivisions requested!!");
            subdivisions = MAX_SUBDIVISIONS;
        }

        let tempMesh = new DevMesh("TempMesh", DEFAULT);
        
        tempMesh.geometry.vertices = MeshPrimitives.ICOSAHEDRON.data.vertices;
        tempMesh.geometry.indices = MeshPrimitives.ICOSAHEDRON.data.indices;
        tempMesh.deindex();

        // 
        tempMesh.validate();
        // 

        while (subdivisions > 0)
        {
            let vertices = tempMesh.geometry.vertices;
            let out = [];
            let len = vertices.length;

            for (let i = 0; i < len; i += 9)
            {
                let v1 = v3newXYZ(vertices[i+0], vertices[i+1], vertices[i+2]);
                let v2 = v3newXYZ(vertices[i+3], vertices[i+4], vertices[i+5]);
                let v3 = v3newXYZ(vertices[i+6], vertices[i+7], vertices[i+8]);

                v3eqAdd($3D.temp.vec3, v1, v2); v3scale($3D.temp.vec3, 0.5);
                v3norm($3D.temp.vec3);
                let v1_2 = v3newXYZ($3D.temp.vec3[0], $3D.temp.vec3[1], $3D.temp.vec3[2]);
                
                v3eqAdd($3D.temp.vec3, v1, v3); v3scale($3D.temp.vec3, 0.5);
                v3norm($3D.temp.vec3);
                let v1_3 = v3newXYZ($3D.temp.vec3[0], $3D.temp.vec3[1], $3D.temp.vec3[2]);
                
                v3eqAdd($3D.temp.vec3, v2, v3); v3scale($3D.temp.vec3, 0.5);
                v3norm($3D.temp.vec3);
                let v2_3 = v3newXYZ($3D.temp.vec3[0], $3D.temp.vec3[1], $3D.temp.vec3[2]);

                out.push(  v1[0],   v1[1],   v1[2]);
                out.push(v1_2[0], v1_2[1], v1_2[2]);
                out.push(v1_3[0], v1_3[1], v1_3[2]);

                out.push(  v2[0],   v2[1],   v2[2]);
                out.push(v2_3[0], v2_3[1], v2_3[2]);
                out.push(v1_2[0], v1_2[1], v1_2[2]);

                out.push(  v3[0],   v3[1],   v3[2]);
                out.push(v1_3[0], v1_3[1], v1_3[2]);
                out.push(v2_3[0], v2_3[1], v2_3[2]);

                out.push(v1_2[0], v1_2[1], v1_2[2]);
                out.push(v2_3[0], v2_3[1], v2_3[2]);
                out.push(v1_3[0], v1_3[1], v1_3[2]);
            }

            tempMesh.geometry.vertices = out;

            subdivisions--;
        }

        if (params.smoothing === MeshGenerator.SMOOTHING_SMOOTH)
        {
            let normals = [];
            let n = v3new();
            let vertices = tempMesh.geometry.vertices;
            for (let i = 0; i < vertices.length; i += 3)
            {
                v3setXYZ(n, vertices[i], vertices[i+1], vertices[i+2]);
                v3norm(n);
                normals.push(n[0], n[1], n[2]);
            }
            mesh.geometry.normals = normals;
        }

        let data = tempMesh.geometry.vertices;
        let len = data.length;
        const UV_FACTOR = 1.0 / (2.0 * Math.PI);
        for (let i = 0; i < len; i += 3)
        {
            let vertex = data.slice(i, i+3);
            let x = Math.atan2(vertex[0], vertex[2]) || 0.0;
            let z = 0.5 * (vertex[1] + 1.0);
            let uv = [0.5 + UV_FACTOR * x, z];
            generator(vertex, uv, x, z);
            mesh.geometry.vertices.push(vertex[0], vertex[1], vertex[2]);
            mesh.geometry.uvs.push(uv[0], uv[1]);
        }

        if (params.smoothing === MeshGenerator.SMOOTHING_FLAT)
        {
            mesh.computeFlatNormals();
        }

        return mesh;
    }
}
MeshGenerator.METHOD_CYLINDER = "CYLINDER";
MeshGenerator.METHOD_PLANE = "PLANE";
MeshGenerator.METHOD_SPHERE = "SPHERE";
MeshGenerator.SMOOTHING_SMOOTH = "SMOOTH";
MeshGenerator.SMOOTHING_FLAT = "FLAT";
MeshGenerator.SMOOTHING_NONE = "NONE";
MeshGenerator.DEFAULT_XSTEPS = 12;
MeshGenerator.DEFAULT_ZSTEPS = 10;
MeshGenerator.DEFAULT_SUBDIVISIONS = 3;
MeshGenerator.IDENTITY = function() { }

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class MeshLoader
{
    static create(url, optParams)
    {
        let params = optParams || {};

        let mesh;
        let cacheKey = params.cacheKey || url;

        if (!params.nocache)
        {
            mesh = $Cache.fetch("mesh", cacheKey);
            if (mesh) 
            {
                return mesh;
            }
        }

        mesh = MeshLoader._load(url, params.transform);

        if (!params.nocache)
        {
            return $Cache.place("mesh", cacheKey, mesh);
        }
        else
        {
            return mesh;
        }
    }

    // 
    static _load(url, optTransform)
    {
        let mesh = new Mesh(url, DEFAULT);

        // 
        if ($Logger.VERBOSE)
        {
            $Logger.log("Loading mesh " + mesh.name);
        }
        // 

        MeshLoader._fetch(mesh, url, optTransform);

        return mesh;
    }

    // 
    static _fetch(mesh, url, optTransform)
    {
        fetch(url, {method: "GET"}).then(MeshLoader._postFetch.bind(this, mesh, url, optTransform))
    }

    // 
    static _postFetch(mesh, url, optTransform, response)
    {
        if (!response.ok)
        {
            $Logger.error("Failed to download mesh " + url);
        }
        else
        {
            response.text().then(MeshLoader._parse.bind(this, mesh, optTransform));
        }
    }

    // 
    static _parseBinary(mesh, optTransform, arrayBuffer)
    {
        const view = new DataView(arrayBuffer);
        const toc = {};

        // 
        // 

        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 

        // 
        if (view.getUint32(0) !== 0x54444745 
            || view.getUint32(4) !== 0x00000001) 
        {
            $Logger.error("Invalid model file.");
            debugger;
            return;
        }
        // 
        const size = view.getUint32(8);
        // 
        const checksum = view.getUint32(12);
        // 

        toc.header = view.getUint32(16);
        toc.metadata = view.getUint32(20);    
        toc.strings = view.getUint32(24);
        toc.indices = view.getUint32(28);
        toc.vertices = view.getUint32(32);
        toc.normals = view.getUint32(36);
        toc.uvs = view.getUint32(40);
        toc.colors = view.getUint32(44);
        toc.boneIds = view.getUint32(48);
        toc.boneWeights = view.getUint32(52);
        toc.animData = view.getUint32(56);

        let seek, endSeek;
        let chapterSeek = 16 + toc.header;

        // parse metadata section
        if (toc.metadata > 0) 
        {
            seek = chapterSeek;
            mesh.primitiveDimension = view.getUint8(seek++);
            mesh.vertexDimension = view.getUint8(seek++);
            mesh.normalDimension = view.getUint8(seek++);
            mesh.uvDimension = view.getUint8(seek++);
            mesh.colorDimension = view.getUint8(seek++);
            mesh.boneDimension = view.getUint8(seek++);
            chapterSeek += toc.metadata;
        }

        // parse strings section
        let numStrings = 0;
        let labels = [];
        if (toc.strings > 0)
        {
            seek = chapterSeek; endSeek = chapterSeek + toc.strings;
            numStrings = view.getUint32(seek); seek += 4;
            let stringIndex = 0;
            let curString = "";
            while (stringIndex < numStrings && seek < endSeek)
            {
                const nextByte = view.getUint8(seek++);
                if (nextByte === 0x00) {
                    labels.push(curString);
                    stringIndex++;
                } else {
                    curString += String.fromCharCode(nextByte);
                }
            }
            // 
            if (stringIndex < numStrings) 
            {
                $Logger.info("Warning! Malformed file is missing data!");
                debugger;
            }
            // 
            chapterSeek += toc.strings;
        }

        // parse indices section
        if (toc.indices > 0)
        {
            seek = chapterSeek;
            const numIndices = view.getUint32(seek); seek += 4;
            const dataLen = numIndices * 2;
            const indices = new Uint16Array(arrayBuffer, seek, dataLen);
            mesh.geometry.indices = indices;
            chapterSeek += toc.indices;
        }

        // parse vertices section
        if (toc.vertices > 0)
        {
            seek = chapterSeek;
            const numVertices = view.getUint32(seek); seek += 4;
            const dataLen = numVertices * 4 * mesh.vertexDimension;
            const vertices = new Float32Array(arrayBuffer, seek, dataLen);
            mesh.geometry.vertices = vertices;
            chapterSeek += toc.vertices;
        }

        // parse normals section
        if (toc.normals > 0)
        {
            seek = chapterSeek;
            const numNormals = view.getUint32(seek); seek += 4;
            const dataLen = numNormals * 4 * mesh.normalDimension;
            const normals = new Float32Array(arrayBuffer, seek, dataLen);
            mesh.geometry.normals = normals;
            chapterSeek += toc.normals;
        }

        // parse uv section
        if (toc.uvs > 0)
        {
            seek = chapterSeek;
            const numUVs = view.getUint32(seek); seek += 4;
            const dataLen = numUVs * 4 * mesh.uvDimension
            const uvs = new Float32Array(arrayBuffer, seek, dataLen);
            mesh.geometry.uvs = uvs;
            chapterSeek += toc.uvs;
        }

        // parse color section
        if (toc.colors > 0)
        {
            seek = chapterSeek;
            const numColors = view.getUint32(seek); seek += 4;
            const dataLen = numColors * 1 * mesh.colorDimension;
            const colors = new Uint8Array(arrayBuffer, seek, dataLen);
            mesh.geometry.colors = colors;
            chapterSeek += toc.colors;
        }

        // parse boneId section
        if (toc.boneIds > 0)
        {
            seek = chapterSeek;
            const numBoneIds = view.getUint32(seek); seek += 4;
            const dataLen = numBoneIds * 1 * mesh.boneDimension;
            const boneIds = new Uint8Array(arrayBuffer, seek, dataLen);
            mesh.geometry.boneIds = boneIds;
            chapterSeek += toc.boneIds;
        }

        // parse boneWeight section
        if (toc.boneWeights > 0)
        {
            seek = chapterSeek;
            const numBoneWeights = view.getUint32(seek); seek += 4;
            const dataLen = numBoneWeights * 4 * mesh.boneDimension;
            const boneWeights = new Float32Array(arrayBuffer, seek, dataLen);
            mesh.geometry.boneWeights = boneWeights;
            chapterSeek += toc.boneWeights;
        }

        mesh.buffer();
    }

    // 
    static _parse(mesh, optTransform, text)
    {
        let lines = text.split("\n");
        for (let idx = 0; idx < lines.length; idx++) 
        {
            let line = lines[idx];
            
            if (line.length === 0) continue;
            if (line.charAt(0) === '#') continue;
            let elements = line.split(/\s+/);
            if (elements.length === 0) continue;

            let command = elements[0];

            if (command === "mtllib") {}
            else if (command === "o") {}
            else if (command === "v")
            {
                // vertex
                for (let v = 1; v < elements.length; v++) 
                {
                    let vx = parseFloat(elements[v]);
                    if (!isNaN(vx))
                    {
                        mesh.geometry.vertices.push(vx);
                    }
                }
            }
            else if (command === "vt")
            {
                // uv
                for (let v = 1; v < elements.length; v++)
                {
                    let uv = parseFloat(elements[v]);
                    if (!isNaN(uv))
                    {
                        mesh.geometry.uvs.push(uv);
                    }
                }
            }
            else if (command === "vn")
            {
                // normal
                for (let v = 1; v < elements.length; v++)
                {
                    let norm = parseFloat(elements[v]);
                    if (!isNaN(norm))
                    {
                        mesh.geometry.normals.push(norm);
                    }
                }
            }
            else if (command === "g") {}
            else if (command === "usemtl") {}
            else if (command === "s") {}
            else if (command === "f")
            {
                // (triangle) face
                for (let f = 1; f < elements.length; f++) 
                {
                    let fi = parseInt(elements[f]);
                    if (!isNaN(fi))
                    {
                        // convert 1-indexing to 0-indexing
                        mesh.geometry.indices.push(fi - 1);
                    }
                }
            }
        }

        if (optTransform)
        {
            let transformed = [];
            let vertex = v3new();
            let vertices = mesh.geometry.vertices;
            for (let i = 0; i < vertices.length - 2; i += 3)
            {
                v3setXYZ(vertex, vertices[i], vertices[i+1], vertices[i+2]);
                v3eqTransformM4(vertex, vertex, optTransform);
                transformed.push(vertex[0], vertex[1], vertex[2]);
            }
            mesh.geometry.vertices = transformed;
        }

        // 
        if ($Logger.VERBOSE)
        {
            $Logger.info(`OBJ parsed with ${mesh.geometry.vertices.length} vertices and ${mesh.geometry.indices.length} indices.`);
        }
        // 

        mesh.buffer();
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class MeshPrimitives
{
    static create(primitive)
    {
        let mesh = $Cache.fetch("primitive", primitive.name);
        if (mesh)
        {
            return mesh;
        }

        mesh = MeshPrimitives._buffer(primitive);
        return $Cache.place("primitive", mesh.name, mesh);
    }

    // 
    static _buffer(primitive)
    {
        let name = primitive.name;
        let data = primitive.data;

        let mesh = new Mesh(name, DEFAULT);

        mesh.geometry.vertices = data.vertices;
        if (data.uvs)
        {
            mesh.geometry.uvs = data.uvs;
        }
        if (data.normals)
        {
            mesh.geometry.normals = data.normals;
        }
        if (data.indices)
        {
            mesh.geometry.indices = data.indices;
        }

        mesh.buffer();

        return mesh;
    }
}

MeshPrimitives.TRIANGLE =
{
    name: "Triangle",
    data:
    {
        vertices:
        [
             0.0,   -1.0,    0.0,
             0.866,  0.50,   0.0,
            -0.866,  0.50,   0.0
        ],
        uvs:
        [
            0.5,    0.0,
            0.933, 0.75,
            0.067, 0.75
        ],
        normals:
        [
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0
        ]
    }
};

MeshPrimitives.QUAD = 
{
    name: "Quad",
    data: 
    {
        vertices: 
        [
            -1.0, -1.0, 0.0,
             1.0, -1.0, 0.0,
             1.0,  1.0, 0.0,
            -1.0,  1.0, 0.0
        ],
        uvs:
        [
            0.0, 0.0,
            1.0, 0.0,
            1.0, 1.0,
            0.0, 1.0
        ],
        normals:
        [
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, 1.0
        ],
        indices: [0, 1, 2, 0, 2, 3]
    }
};

MeshPrimitives.TETRAHEDRON =
{
    name: "Tetrahedron",
    data:
    {
        vertices:
        [
             0.0,   -0.500, -0.866,
             0.750, -0.500,  0.433,
            -0.750, -0.500,  0.433,
             0.0,    0.866,    0.0
        ],
        indices: 
        [
            0, 1, 2,
            0, 1, 3,
            2, 0, 3,
            1, 2, 3
        ]
    }
};

// source: https://opengl.org.ru/docs/pg/0208.html
const ICO_X = 0.52573111;
const ICO_Z = 0.85065084;
MeshPrimitives.ICOSAHEDRON = 
{
    name: "Icosahedron",
    data:
    {
        vertices:
        [
            -ICO_X, 0.0, ICO_Z,   ICO_X, 0.0, ICO_Z,   -ICO_X, 0.0, -ICO_Z,   ICO_X, 0.0, -ICO_Z,
            0.0, ICO_Z, ICO_X,   0.0, ICO_Z, -ICO_X,   0.0, -ICO_Z, ICO_X,   0.0, -ICO_Z, -ICO_X,
            ICO_Z, ICO_X, 0.0,   -ICO_Z, ICO_X, 0.0,   ICO_Z, -ICO_X, 0.0,   -ICO_Z, -ICO_X, 0.0
        ],
        indices:
        [
            4, 0, 1,  9, 0, 4,  5, 9, 4,  5, 4, 8,  8, 4, 1,
            10,8, 1,  3, 8,10,  3, 5, 8,  2, 5, 3,  7, 2, 3,
            10,7, 3,  6, 7,10,  11,7, 6,  0,11, 6,  1, 0, 6,
            1, 6,10,  0, 9,11,  11,9, 2,  2, 9, 5,  2, 7,11
        ]
    }
};

MeshPrimitives.CUBE = 
{
    name: "Cube",
    data:
    {
        vertices: 
        [
            1.0, -1.0, 1.0, 1.0, -1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0, 1.0, 
            -1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, -1.0, -1.0, 1.0, -1.0, 
            -1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0, 1.0, 1.0, -1.0, 1.0, 1.0, 
            -1.0, -1.0, -1.0, -1.0, -1.0, 1.0, -1.0, 1.0, 1.0, -1.0, 1.0, -1.0, 
            1.0, -1.0, 1.0, -1.0, -1.0, 1.0, -1.0, -1.0, -1.0, 1.0, -1.0, -1.0, 
            1.0, -1.0, -1.0, -1.0, -1.0, -1.0, -1.0, 1.0, -1.0, 1.0, 1.0, -1.0
        ],
        uvs: 
        [
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 
            0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0
        ],
        normals: 
        [
            1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0,
            0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0,
            0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0,
            -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0,
            0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0,
            0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0, 0.0, 0.0, -1.0
        ],
        indices: 
        [
            0, 1, 2, 0, 2, 3, 
            4, 5, 6, 4, 6, 7, 
            8, 9, 10, 8, 10, 11,
            12, 13, 14, 12, 14, 15,
            16, 17, 18, 16, 18, 19,
            20, 21, 22, 20, 22, 23
        ]
    }
};

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class MeshTools
{
    static concat(/* mesh_a, mesh_b, ... */)
    {
        let union = new DevMesh("MeshToolsConcatUnion");
        union.geometry.vertices = [];
        union.geometry.normals = [];
        union.geometry.uvs = [];
        for (let mesh of arguments) {
            if (mesh.geometry.indices && mesh.geometry.indices.length > 0) 
            {
                for (let ii = 0; ii < mesh.geometry.indices.length; ii++)
                {
                    const vi = mesh.geometry.indices[ii];
                    const vi3 = (3 * vi) | 0;
                    union.geometry.vertices.push(
                        mesh.geometry.vertices[vi3],
                        mesh.geometry.vertices[vi3+1],
                        mesh.geometry.vertices[vi3+2]);

                    if (union.geometry.normals.length > 0) 
                    {
                        union.geometry.normals.push(
                            mesh.geometry.normals[vi3],
                            mesh.geometry.normals[vi3+1],
                            mesh.geometry.normals[vi3+2]);
                    }
                    if (union.geometry.uvs.length > 0) 
                    {
                        const vi2 = (2 * vi) | 0;
                        union.geometry.uvs.push(
                            mesh.geometry.uvs[vi2],
                            mesh.geometry.uvs[vi2+1]);
                    }
                }
            }
            else
            {
                union.geometry.vertices = union.geometry.vertices.concat(mesh.geometry.vertices)
                union.geometry.normals = union.geometry.normals.concat(mesh.geometry.normals)
                union.geometry.uvs = union.geometry.uvs.concat(mesh.geometry.uvs)
            }
        }
        return union;
    }

    static concatIndexed(/* mesh_a, mesh_b, ... */)
    {
        let union = new DevMesh("MeshToolsConcatUnion");
        union.geometry.vertices = [];
        union.geometry.normals = [];
        union.geometry.uvs = [];
        union.geometry.indices = [];
        let vertexOffset = 0;
        for (let mesh of arguments) {
            union.geometry.vertices = union.geometry.vertices.concat(mesh.geometry.vertices)
            union.geometry.normals = union.geometry.normals.concat(mesh.geometry.normals)
            union.geometry.uvs = union.geometry.uvs.concat(mesh.geometry.uvs)

            for (let i = 0; i < mesh.geometry.indices.length; i++) {
                union.geometry.indices.push(mesh.geometry.indices[i] + vertexOffset)
            }

            vertexOffset = (union.geometry.vertices.length / 3) | 0;
        }
        return union;
    }

}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

// 
const FLAT_COLOR_VERTEX_SHADER = `
attribute vec3 aVertex;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
void main(void)
{
  gl_PointSize = 5.0;
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
}
`;


// 
const FLAT_COLOR_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
void main(void)
{
  gl_FragColor = uColor;
}
`;


class Shader extends StreamingAsset
{
    static create(shaderTypeConstructor, optArgs)
    {
        let shaderObject = $Cache.make("shader", shaderTypeConstructor.name, shaderTypeConstructor, optArgs || []);
        if (!shaderObject.isCompiled) 
        {
            shaderObject.compile();
        }
        return (shaderObject.isCompiled ? shaderObject : null);
    }

    addAttribute(key, name) 
    {
        this.attribs[key] = {name: name, location: -1};
        this.keyAttribs.push(key);
    }

    addUniform(key, name, utype, value)
    {
        this.uniforms[key] = { name: name, location: null, utype: utype, value: value };
        this.keyUniforms.push(key);
    }

    constructor(name)
    {
        super(name);

        this.isCompiled = false;

        this.program = null;
        this.vertexShader = null;
        this.fragmentShader = null;
        
        this.vertexShaderSource = FLAT_COLOR_VERTEX_SHADER;
        this.fragmentShaderSource = FLAT_COLOR_FRAGMENT_SHADER;
        
        this.attribs = {};
        this.keyAttribs = [];
        this.uniforms = {};
        this.keyUniforms = [];

        this.addAttribute("vertex", "aVertex");

        this.addUniform("perspectiveMatrix", "uPMatrix", "m4fv", $3D.perspectiveMatrix);
        this.addUniform("cameraViewMatrix", "uVMatrix", "m4fv", $3D.cameraViewMatrix);
        this.addUniform("worldMatrix", "uWMatrix", "m4fv", null);
        this.addUniform("color", "uColor", "4f", v4newRGBA(1.0, 1.0, 1.0, 1.0));
    }

    static buildShaderPart(shaderSource, shaderType)
    {
        let shaderPart = $3D.gl.createShader(shaderType);
        $3D.gl.shaderSource(shaderPart, shaderSource);
        $3D.gl.compileShader(shaderPart);
        if (!$3D.gl.getShaderParameter(shaderPart, $3D.gl.COMPILE_STATUS)) 
        {
            $Logger.error($3D.gl.getShaderInfoLog(shaderPart));
            return null;
        }
        return shaderPart;
    }

    compile()
    {
        this.vertexShader = Shader.buildShaderPart(this.vertexShaderSource, $3D.gl.VERTEX_SHADER);
        this.fragmentShader = Shader.buildShaderPart(this.fragmentShaderSource, $3D.gl.FRAGMENT_SHADER);

        if (!this.vertexShader || !this.fragmentShader) 
        {
            $Logger.log("Cannot link shader because of build errors.");
            return;
        }

        this.program = $3D.gl.createProgram();
        $3D.gl.attachShader(this.program, this.vertexShader);
        $3D.gl.attachShader(this.program, this.fragmentShader);
        $3D.gl.linkProgram(this.program);

        if (!$3D.gl.getProgramParameter(this.program, $3D.gl.LINK_STATUS))
        {
            $Logger.error($3D.gl.getShaderInfoLog(this.program));
            return;
        }        

        for (let attribKey of this.keyAttribs)
        {
            let attrib = this.attribs[attribKey];
            if (attrib)
            {
                attrib.location = $3D.gl.getAttribLocation(this.program, attrib.name);
            }
        }

        for (let uniformKey of this.keyUniforms)
        {
            let uniform = this.uniforms[uniformKey];
            if (uniform)
            {
                uniform.location = $3D.gl.getUniformLocation(this.program, uniform.name);
            }
        }

        $3D.gl.flush();

        // 
        if ($Logger.VERBOSE)
        {
            $Logger.info("Shader " + this.name + " compiled and linked.");
        }
        // 

        this.isCompiled = true;

        this.ready();
    }

    bind() 
    {
        // 
        if (!this.isCompiled) 
        {
            $Logger.error("Shader is not compiled.");
            return;
        }
        // 

        $3D.gl.useProgram(this.program);

        // set uniforms
        for (let uniformKey of this.keyUniforms)
        {
            let uniform = this.uniforms[uniformKey];
            if (uniform && uniform.location && uniform.value !== null)
            {
                switch (uniform.utype)
                {
                case "m4fv": 
                    {
                        $3D.gl.uniformMatrix4fv(uniform.location, false, uniform.value);
                        break;
                    }
                case "4fv": 
                    {
                        $3D.gl.uniform4fv(uniform.location, uniform.value);
                        break;
                    }
                case "4f":
                    {
                        $3D.gl.uniform4f(uniform.location,
                            uniform.value[0], uniform.value[1], uniform.value[2], uniform.value[3]);
                        break;
                    }
                case "3f": 
                    {
                        $3D.gl.uniform3f(uniform.location,
                            uniform.value[0], uniform.value[1], uniform.value[2]);
                        break;
                    }
                case "2f": 
                    {
                        $3D.gl.uniform2f(uniform.location,
                            uniform.value[0], uniform.value[1]);
                        break;
                    }
                case "1f": 
                    {
                        $3D.gl.uniform1f(uniform.location, uniform.value);
                        break;
                    }
                case "1i":
                    {
                        $3D.gl.uniform1i(uniform.location, uniform.value);
                        break;
                    }
                default: 
                    {
                    // 
                        $Logger.error("Unsupported uniform type " + uniform.utype);
                    // 
                        break;
                    }
                }
            }
        }

        // enable vertex attributes
        for (let attribKey of this.keyAttribs)
        {
            let attrib = this.attribs[attribKey];
            if (attrib && attrib.location > -1)
            {
                $3D.gl.enableVertexAttribArray(attrib.location);
            }
        }
    }

    unbind()
    {
        // 
        if (!this.isCompiled) 
        {
            $Logger.log("Trying to unbind uncompiled shader...");
            return;
        }
        // 

        // disable vertex attributes
        for (let attribKey of this.keyAttribs)
        {
            let attrib = this.attribs[attribKey];
            if (attrib) 
            {
                $3D.gl.disableVertexAttribArray(attrib);
            }
        }
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

// 
const UV_TEST_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec2 aTexCoord;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec2 vTexCoord;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vTexCoord = aTexCoord;
}
`;


// 
const UV_TEST_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
varying vec2 vTexCoord;
void main(void)
{
  gl_FragColor = vec4(vTexCoord, 0.5, 1.0);
}
`;


class UVTestShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = UV_TEST_VERTEX_SHADER;
        this.fragmentShaderSource = UV_TEST_FRAGMENT_SHADER;

        this.addAttribute("uv", "aTexCoord");
    }
}

// 

// }

// 
const TEXTURE_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec2 aTexCoord;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec2 vTexCoord;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vTexCoord = aTexCoord;
}
`;


// 
const TEXTURE_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
varying vec2 vTexCoord;
void main(void)
{
  gl_FragColor = texture2D(uSampler, 1.0 * vTexCoord) * uColor;
}
`;


class TextureShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = TEXTURE_VERTEX_SHADER;
        this.fragmentShaderSource = TEXTURE_FRAGMENT_SHADER;

        this.addAttribute("uv", "aTexCoord");

        this.addUniform("texture", "uSampler", "1i", 0);
    }
}

// 

// }

// 
const DEPTH_TEXTURE_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec2 aTexCoord;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec2 vTexCoord;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vTexCoord = aTexCoord;
}
`;


// 
const DEPTH_TEXTURE_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
varying vec2 vTexCoord;
void main(void)
{
  float d = 1.0 - texture2D(uSampler, 1.0 * vTexCoord).r;
  gl_FragColor = vec4(5.0 * d, 7.0 * d, 10.0 * d, 1.0);
}
`;


class DepthTextureShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = DEPTH_TEXTURE_VERTEX_SHADER;
        this.fragmentShaderSource = DEPTH_TEXTURE_FRAGMENT_SHADER;

        this.addAttribute("uv", "aTexCoord");

        this.addUniform("texture", "uSampler", "1i", 0);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class Texture extends StreamingAsset
{
    constructor(name, filterMode)
    {
        super(name);

        this.url = null;

        this.isBuffered = false;

        this.image = null;
        this.width = $3D.canvas2dSize;
        this.height = $3D.canvas2dSize;

        this.webglFlip = true;
        this.pixelFormat = $3D.gl.RGB; // or $3D.gl.RGBA
        this.dataType = $3D.gl.UNSIGNED_BYTE;
        this.nearFilter = filterMode || $3D.gl.LINEAR;
        this.farFilter = filterMode || $3D.gl.LINEAR;
        this.clampS = false;
        this.clampT = false;

        this.glTexture = $3D.gl.createTexture();
    }

    buffer(bitmap) 
    {
        this.update(bitmap);
        this.isBuffered = true;
        this.ready();
    }

    update(bitmap)
    {
        if (bitmap) 
        {
            this.width = bitmap.width;
            this.height = bitmap.height;
        }
        
        $3D.gl.bindTexture($3D.gl.TEXTURE_2D, this.glTexture);
        $3D.gl.pixelStorei($3D.gl.UNPACK_FLIP_Y_WEBGL, this.webglFlip);

        if (bitmap) 
        {
            $3D.gl.texImage2D($3D.gl.TEXTURE_2D, 0, 
                this.pixelFormat, this.pixelFormat, 
                this.dataType, bitmap);
        }
        else
        {
            $3D.gl.texImage2D($3D.gl.TEXTURE_2D, 0,
                this.pixelFormat, this.width, this.height, 0, this.pixelFormat,
                this.dataType, null);
        }
        
        $3D.gl.texParameteri($3D.gl.TEXTURE_2D, $3D.gl.TEXTURE_MAG_FILTER, this.nearFilter);
        $3D.gl.texParameteri($3D.gl.TEXTURE_2D, $3D.gl.TEXTURE_MIN_FILTER, this.farFilter);
        
        $3D.gl.texParameteri($3D.gl.TEXTURE_2D, $3D.gl.TEXTURE_WRAP_S, 
            this.clampS ? $3D.gl.CLAMP_TO_EDGE : $3D.gl.REPEAT);
        $3D.gl.texParameteri($3D.gl.TEXTURE_2D, $3D.gl.TEXTURE_WRAP_T, 
            this.clampT ? $3D.gl.CLAMP_TO_EDGE : $3D.gl.REPEAT);

        if (bitmap)
        {
            $3D.gl.generateMipmap($3D.gl.TEXTURE_2D);
            $3D.gl.flush();
        }
    }


    bind(index) 
    {
        let _index = index || 0;

        if (!this.isBuffered) 
        {
            $Logger.error("Texture is not buffered.");
            return -1;
        }

        if (_index === 0) {
            $3D.gl.activeTexture($3D.gl.TEXTURE0);
        } else if (_index === 1) {
            $3D.gl.activeTexture($3D.gl.TEXTURE1);
        } else if (_index === 2) {
            $3D.gl.activeTexture($3D.gl.TEXTURE2);
        } else if (_index === 3) {
            $3D.gl.activeTexture($3D.gl.TEXTURE3);
        }

        $3D.gl.bindTexture($3D.gl.TEXTURE_2D, this.glTexture);

        return _index;
    }

    unbind() { }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class TextureGenerator
{
    static create(generator, optParams)
    {
        let params = props(optParams, {
            name: generator.name,
            size: 512,//$3D.canvas2dSize,
            pixelFormat: $3D.gl.RGBA,
            filterMode: DEFAULT,
            wrap: true,
            nocache: false
        });

        let texture;

        if (!params.nocache)
        {
            texture = $Cache.fetch("texture", params.name);
            if (texture)
            {
                return texture;
            }
        }

        texture = TextureGenerator._generate(generator, params);

        if (!params.nocache)
        {
            return $Cache.place("texture", texture.name, texture);
        }
        else
        {
            return texture;
        }
    }

    // 
    static _generate(generator, params)
    {
        let texture = new Texture(params.name, params.filterMode);
        texture.clampS = !params.wrap;
        texture.clampT = !params.wrap;

        // 
        if ($Logger.VERBOSE)
        {
            $Logger.log("Generating texture " + texture.name);
        }
        // 

        let SIZE = params.size | 0;
        texture.pixelFormat = params.pixelFormat;
        texture.image = $3D.context2d.createImageData(SIZE, SIZE);

        let data = texture.image.data;
        for (let y = 0; y < SIZE; y++) 
        {
            for (let x = 0; x < SIZE; x++) 
            {
                let color = generator(x / SIZE, y / SIZE);
                data[4*(x+y*SIZE)+0] = color[0];
                data[4*(x+y*SIZE)+1] = color[1];
                data[4*(x+y*SIZE)+2] = color[2];
                data[4*(x+y*SIZE)+3] = (color.length > 3 ? color[3] : 255);
            }
        }
        texture.buffer(texture.image);

        return texture;
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class TextureLoader
{
    static create(url, options)
    {
        let texture = $Cache.fetch("texture", url);
        if (texture)
        {
            return texture;
        }
        texture = TextureLoader._load(url, options);
        return $Cache.place("texture", texture.name, texture);
    }

    // 
    static _load(url, options)
    {
        let texture = new Texture(url, options);

        // 
        if ($Logger.VERBOSE)
        {
            $Logger.log("Loading texture " + texture.name);
        }
        // 

        texture.url = url;
        texture.image = new Image();
        texture.image.onload = TextureLoader._onload.bind(this, texture);
        texture.image.src = texture.url;

        return texture;
    }

    // 
    static _onload(texture)
    {
        texture.buffer(texture.image);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class GameInput
{
    constructor ()
    {
        // 
        if ($Input)
        {
            $Logger.error("Oh no, creating duplicate singleton module for GameInput.");
        }
        // 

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

        // 
        // Konami is a registered trademark of Konami Holdings Corporation.
        // Team Duck is not affiliated with Konami Holdings Corporation in any way.
        // The "Konami Code" is a reference to the 1987 NES game "Contra" and
        // is used only as a subtle homage/easter-egg for retro-game players.
        // 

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

    // 
    _onPrevent(_event)
    {
        if (!_event) _event = window.event;
        _event.preventDefault();
    }

    // 
    _onKeyDown(_event)
    {
        if (!_event) _event = window.event;
        let keyCode = _event.keyCode;

        $Input.keyboardState.keysHeld[keyCode] = true;
        $Input.keyboardState.keysHit[keyCode] = true;

        //_event.preventDefault();
    }

    // 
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

    // 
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

    // 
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

    // 
    _onMouseMove(_event)
    {
        if (!_event) _event = window.event;

        $Input.mouseState.x = (_event.clientX || 0);
        $Input.mouseState.y = (_event.clientY || 0);
        $Input.mouseState.dx = (_event.movementX || 0) * $Input.MOUSE_SENSITIVITY;
        $Input.mouseState.dy = (_event.movementY || 0) * $Input.MOUSE_SENSITIVITY;

        _event.preventDefault();
    }

    // 
    _onMouseOut(_event)
    {
        if (!_event) _event = window.event;

        if ($3D && _event.originalTarget === $3D.canvas)
        {
            $Input.mouseState.buttonsHeld = {};
        }
    }

    // 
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
                    // 
                    if ($Logger.VERBOSE) {
                        $Logger.info("Touch '" + tid + "' started in region '" + regionName + "'.");
                    }
                    // 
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

    // 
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
                    // 
                    if ($Logger.VERBOSE) {
                        $Logger.info("Touch '" + tid + "' moved in region '" + regionName + "'.");
                    }
                    // 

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

    // 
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
                    // 
                    if ($Logger.VERBOSE) {
                        $Logger.info("Touch '" + tid + "' ended in region '" + regionName + "'.");
                    }
                    // 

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

    // 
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
        // 
        else
        {
            $Logger.error("Checking empty key chord.");
        }
        // 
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
        // 
        else
        {
            $Logger.error("Unknown key combo " + comboName);
            return false;
        }
        // 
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

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class MobileOverlay extends SceneNode
{
    constructor()
    {
        super();

        this.defaultShader = Shader.create(TextureShader);
        this.buttonTextures = [
            TextureGenerator.create(MobileOverlay.texButtonUnpressed),
            TextureGenerator.create(MobileOverlay.texButtonDepressed)
        ];

        this.joyBackground = new RectNode("JoyBG");
        this.joyBackground.shader = this.defaultShader;
        this.joyBackground.texture = TextureGenerator.create(MobileOverlay.texJoyBackground);
        
        this.addChild(this.joyBackground);

        this.joyForeground = new RectNode("JoyFG");
        this.joyForeground.shader = this.defaultShader;
        this.joyForeground.texture = TextureGenerator.create(MobileOverlay.texJoyYoke);
        
        this.addChild(this.joyForeground);

        this.buttonOne = new RectNode("Button1");
        this.buttonOne.shader = this.defaultShader;
        this.buttonOne.texture = this.buttonTextures[0];
        
        this.addChild(this.buttonOne);

        this.buttonTwo = new RectNode("Button2");
        this.buttonTwo.shader = this.defaultShader;
        this.buttonTwo.texture = this.buttonTextures[0];
        
        this.addChild(this.buttonTwo);

        $Input.addTouchRegion($Input.CONSTANTS.V_JOYSTICK);
        $Input.addTouchRegion($Input.CONSTANTS.V_BUTTON1);
        $Input.addTouchRegion($Input.CONSTANTS.V_BUTTON2);

        this.updatePosition();

        $Event.subscribe("RESIZE", this, this.updatePosition.bind(this));
    }

    updatePosition()
    {
        this.joySize = 160;
        this.joyCenterX = 40 + 0.5 * this.joySize;
        this.joyCenterY = $3D.screenHeight - 40 - 0.5 * this.joySize;
        this.yokeSize = 80;

        this.buttonOneSize = 80;
        let buttonOneCenterX = $3D.screenWidth - 80 - 0.5 * this.buttonOneSize;
        let buttonOneCenterY = $3D.screenHeight - 80 - 0.5 * this.buttonOneSize;
        this.buttonTwoSize = 60;
        let buttonTwoCenterX = $3D.screenWidth - 20 - 0.5 * this.buttonTwoSize;
        let buttonTwoCenterY = $3D.screenHeight - 20 - 0.5 * this.buttonTwoSize;

        let joyX = this.joyCenterX - 0.5 * this.joySize;
        let joyY = this.joyCenterY - 0.5 * this.joySize;
        let yokeX = this.joyCenterX - 0.5 * this.yokeSize;
        let yokeY = this.joyCenterY - 0.5 * this.yokeSize;
        let buttonOneX = buttonOneCenterX - 0.5 * this.buttonOneSize;
        let buttonOneY = buttonOneCenterY - 0.5 * this.buttonOneSize;
        let buttonTwoX = buttonTwoCenterX - 0.5 * this.buttonTwoSize;
        let buttonTwoY = buttonTwoCenterY - 0.5 * this.buttonTwoSize;

        this.joyBackground.setSize(joyX, joyY, this.joySize, this.joySize);
        this.joyForeground.setSize(yokeX, yokeY, this.yokeSize, this.yokeSize);
        this.buttonOne.setSize(buttonOneX, buttonOneY, this.buttonOneSize, this.buttonOneSize);
        this.buttonTwo.setSize(buttonTwoX, buttonTwoY, this.buttonTwoSize, this.buttonTwoSize);

        $Input.moveTouchRegion($Input.CONSTANTS.V_JOYSTICK, this.joyCenterX, this.joyCenterY, this.joySize, this.joySize);
        $Input.moveTouchRegion($Input.CONSTANTS.V_BUTTON1, buttonOneCenterX, buttonOneCenterY, this.buttonOneSize, this.buttonOneSize);
        $Input.moveTouchRegion($Input.CONSTANTS.V_BUTTON2, buttonTwoCenterX, buttonTwoCenterY, this.buttonTwoSize, this.buttonTwoSize);
    }

    update (dt)
    {
        let yokeX = this.joyCenterX - 0.5 * this.yokeSize;
        let yokeY = this.joyCenterY - 0.5 * this.yokeSize;

        let touchJoy = $Input.touchRegionPosition($Input.CONSTANTS.V_JOYSTICK);
        yokeX += touchJoy[0] * 0.5 * this.joySize;
        yokeY += touchJoy[1] * 0.5 * this.joySize;

        this.joyForeground.setSize(yokeX, yokeY, this.yokeSize, this.yokeSize);

        if ($Input.touchRegionHit($Input.CONSTANTS.V_BUTTON1) ||
            $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON1))
        {
            this.buttonOne.texture = this.buttonTextures[1];
        }
        else
        {
            this.buttonOne.texture = this.buttonTextures[0];
        }

        if ($Input.touchRegionHit($Input.CONSTANTS.V_BUTTON2) ||
            $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON2))
        {
            this.buttonTwo.texture = this.buttonTextures[1];
        }
        else
        {
            this.buttonTwo.texture = this.buttonTextures[0];
        }

        super.update(dt);
    }

    static texJoyBackground(x, y) {
        let cx = x - 0.5; let cy = y - 0.5;
        let d2 = cx * cx + cy * cy;
        if (d2 < 0.25) {
            let a = (255 * d2 * 4) | 0;
            return [200, 200, 200, a];
        } else {
            return [0, 0, 0, 0];
        }
    }

    static texJoyYoke(x, y) {
        let cx = x - 0.5; let cy = y - 0.5;
        let d2 = cx * cx + cy * cy;
        if (d2 < 0.25) {
            let a1 = 255 * d2 * 4 | 0;
            let a2 = 255 * (1.0 - d2) | 0;
            let a = Math.max(a1, a2);
            return [a, a, a, 255];
        } else {
            return [0, 0, 0, 0];
        }
    }

    static texButtonUnpressed(x, y) {
        let cx = x - 0.5; let cy = y - 0.5;
        let d2 = cx * cx + cy * cy;
        if (d2 < 0.25) {
            let a = (0.9 * 255 * d2 * 4) | 0;
            let g = 128 + a * (cx + cy + cx * cy) | 0;
            g = Math.max(Math.min(g, 255), 0);
            return [g, g, g, 200];
        } else {
            return [128, 128, 128, 0];
        }
    }

    static texButtonDepressed(x, y) {
        let cx = x - 0.5; 
        let cy = y - 0.5;
        if (cx > 0) cx = -cx;
        if (cy > 0) cy = -cy;
        let d2 = cx * cx + cy * cy;
        if (d2 < 0.25) {
            let a = (0.9 * 255 * d2 * 4) | 0;
            let g = 64 + a * (-cx * cy + cx + cy) | 0;
            g = Math.max(Math.min(g, 255), 0);
            return [g, g, g, 200];
        } else {
            return [128, 128, 128, 0];
        }
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }
function m3new()
{
// 
    if (arguments.length !== 0)
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// 
    const m3 = new Float32Array(9);
    m3[0] = 1.0;
    m3[4] = 1.0;
    m3[8] = 1.0;
    return m3;
}
// 

// }
function m4new()
{
// 
    if (arguments.length !== 0)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// 
    const m4 = new Float32Array(16);
    m4[0] = 1.0;
    m4[5] = 1.0;
    m4[10] = 1.0;
    m4[15] = 1.0;
    return m4;
}
// 

// }
function m3eqMultiply(o, m3a, m3b)
{
// 
    if (arguments.length !== 3 ||
        o.length !== 9 ||
        m3a.length !== 9 ||
        m3b.length !== 9 ||
        o === m3a ||
        o === m3b)
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// 
    for (let i = 0; i < 3; i++)
    {
        const i3 = 3*i;
        for (let j = 0; j < 3; j++)
        {
            o[i3 + j] = 0.0;
            for (let k = 0; k < 3; k++)
            {
                o[i3 + j] += m3b[i3 + k] * m3a[3*k + j];
            }
        }
    }
}
// 

// }
function m4eqMultiply(o, m4a, m4b)
{
// 
    if (arguments.length !== 3 ||
        o.length !== 16 ||
        m4a.length !== 16 ||
        m4b.length !== 16 ||
        o === m4a ||
        o === m4b)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// 
    for (let i = 0; i < 4; i++)
    {
        const i4 = 4*i;
        for (let j = 0; j < 4; j++)
        {
            o[i4 + j] = 0.0;
            for (let k = 0; k < 4; k++)
            {
                o[i4 + j] += m4b[i4 + k] * m4a[4*k + j];
            }
        }
    }
}
// 

// }
function m3setM3(o, m3)
{
// 
    if (arguments.length !== 2 ||
        o.length !== 9 ||
        m3.length !== 9)
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// 
    for (let i = 0; i < 9; i++) 
    {
        o[i] = m3[i];
    }
}
// 

// }
function m4setM4(o, m4)
{
// 
    if (arguments.length !== 2 ||
        o.length !== 16 ||
        m4.length !== 16)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// 
    for (let i = 0; i < 16; i++) 
    {
        o[i] = m4[i];
    }
}
// 

// }
function m4setI(m4)
{
// 
    if (arguments.length !== 1 ||
        m4.length !== 16)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// 
    m4[0] = 1.0;
    m4[1] = 0.0;
    m4[2] = 0.0;
    m4[3] = 0.0;
    m4[4] = 0.0;
    m4[5] = 1.0;
    m4[6] = 0.0;
    m4[7] = 0.0;
    m4[8] = 0.0;
    m4[9] = 0.0;
    m4[10] = 1.0;
    m4[11] = 0.0;
    m4[12] = 0.0;
    m4[13] = 0.0;
    m4[14] = 0.0;
    m4[15] = 1.0;
}
// 

// }
function m3setM4(o, m4)
{
// 
    if (arguments.length !== 2 ||
        o.length !== 9 ||
        m4.length !== 16)
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// 
    o[0] = m4[0];
    o[1] = m4[1];
    o[2] = m4[2];
    o[3] = m4[4];
    o[4] = m4[5];
    o[5] = m4[6];
    o[6] = m4[8];
    o[7] = m4[9];
    o[8] = m4[10];
}
// 

// }
function m4setM3Pos(o, m3, p)
{
// 
    if (arguments.length !== 3 ||
        o.length !== 16 ||
        m3.length !== 9 ||
        p.length !== 3)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// 
    o[0] = m3[0];
    o[1] = m3[1];
    o[2] = m3[2];
    o[3] = 0.0;
    o[4] = m3[3];
    o[5] = m3[4];
    o[6] = m3[5];
    o[7] = 0.0;
    o[8] = m3[6];
    o[9] = m3[7];
    o[10] = m3[8];
    o[11] = 0.0;
    o[12] = p[0];
    o[13] = p[1];
    o[14] = p[2];
    o[15] = 1.0;
}
// 

// }
function m4setPos(m4, pos)
{
// 
    if (arguments.length !== 2 ||
        m4.length !== 16 ||
        pos.length !== 3)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// 
    m4setI(m4);
    m4[12] = pos[0];
    m4[13] = pos[1];
    m4[14] = pos[2];
}
// 

// }
function m4setInvPos(m4, pos)
{
// 
    if (arguments.length !== 2 ||
        m4.length !== 16 ||
        pos.length !== 3)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// 
    m4setI(m4);
    m4[12] = -pos[0];
    m4[13] = -pos[1];
    m4[14] = -pos[2];
}
// 

// }
function m4setScaleV3(m4, v)
{
// 
    if (arguments.length !== 2 ||
        m4.length !== 16 ||
        v.length !== 3)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// 
    m4setI(m4);
    m4[0] = v[0];
    m4[5] = v[1];
    m4[10] = v[2];
}
// 

// }
function m3setRotQ(m3, q)
{
// 
    if (arguments.length !== 2 ||
        m3.length !== 9 ||
        q.length !== 4)
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// 
    const qw = q[0];
    const qx = q[1];
    const qy = q[2];
    const qz = q[3];
    const x2 = 2.0 * qx;
    const y2 = 2.0 * qy;
    const z2 = 2.0 * qz;
    const wx2 = qw * x2;
    const wy2 = qw * y2;
    const wz2 = qw * z2;
    const xx2 = qx * x2;
    const xy2 = qx * y2;
    const xz2 = qx * z2;
    const yy2 = qy * y2;
    const yz2 = qy * z2;
    const zz2 = qz * z2;

    m3[0] = 1.0 - (yy2 + zz2);
    m3[1] = xy2 + wz2;
    m3[2] = xz2 - wy2;
    m3[3] = xy2 - wz2;
    m3[4] = 1.0 - (xx2 + zz2);
    m3[5] = yz2 + wx2;
    m3[6] = xz2 + wy2;
    m3[7] = yz2 - wx2;
    m3[8] = 1.0 - (xx2 + yy2);
}
// 

// }
function m4setRotQ(m4, q)
{
// 
    if (arguments.length !== 2 ||
        m4.length !== 16 ||
        q.length !== 4)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// 
    const qw = q[0];
    const qx = q[1];
    const qy = q[2];
    const qz = q[3];
    const x2 = 2.0 * qx;
    const y2 = 2.0 * qy;
    const z2 = 2.0 * qz;
    const wx2 = qw * x2;
    const wy2 = qw * y2;
    const wz2 = qw * z2;
    const xx2 = qx * x2;
    const xy2 = qx * y2;
    const xz2 = qx * z2;
    const yy2 = qy * y2;
    const yz2 = qy * z2;
    const zz2 = qz * z2;

    m4[0] = 1.0 - (yy2 + zz2);
    m4[1] = xy2 + wz2;
    m4[2] = xz2 - wy2;
    m4[3] = 0.0;
    m4[4] = xy2 - wz2;
    m4[5] = 1.0 - (xx2 + zz2);
    m4[6] = yz2 + wx2;
    m4[7] = 0.0;
    m4[8] = xz2 + wy2;
    m4[9] = yz2 - wx2;
    m4[10] = 1.0 - (xx2 + yy2);
    m4[11] = 0.0;
    m4[12] = 0.0;
    m4[13] = 0.0;
    m4[14] = 0.0;
    m4[15] = 1.0;
}
// 

// }
const __m4worldtempPos = m4new();
const __m4worldtempRot = m4new();
const __m4worldtempScale = m4new();
const __m4worldtempOrigin = m4new();
const __m4worldtempR1 = m4new();
const __m4worldtempR2 = m4new();
function m4setWorld(m4, pos, rot, scale, origin)
{
// 
    if (arguments.length !== 5 ||
        m4.length !== 16 ||
        pos.length !== 3 ||
        rot.length !== 4 ||
        scale.length !== 3 ||
        origin.length !== 3)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// 

    // fromTranslation(pos)
    //m4setPos(out, pos);
    // * fromQuat(rot)
    //m4setRotQ(__tempMat4C, rot);
    //m4multiply(out, __tempMat4C);
    // * fromScaling(scale)
    //if (scale[0] !== 1.0 || scale[1] !== 1.0 || scale[2] !== 1.0)
    //{
    //    m4setScaleS(__tempMat4C, scale);
    //    m4multiply(out, __tempMat4C);
    //}
    // * fromTranslation(-origin)
    //if (origin[0] !== 0.0 || origin[1] !== 0.0 || origin[2] !== 0.0)
    //{
    //    v3eqScaled(__tempInvertPos, origin, -1.0);
    //    m4setPos(__tempMat4C, __tempInvertPos);
    //    m4multiply(out, __tempMat4C);
    //}

    m4setPos(__m4worldtempPos, pos);
    m4setRotQ(__m4worldtempRot, rot);
    m4setScaleV3(__m4worldtempScale, scale);
    m4setInvPos(__m4worldtempOrigin, origin);
    m4eqMultiply(__m4worldtempR1, __m4worldtempPos, __m4worldtempRot);  // = pos * rot
    m4eqMultiply(__m4worldtempR2, __m4worldtempR1, __m4worldtempScale); // *= scale
    m4eqMultiply(m4, __m4worldtempR2, __m4worldtempOrigin);             // *= origin
}
// 

// }
const __quatViewtempInv = quatNew();
const __m4viewtempPos = m4new();
const __m4viewtempRot = m4new();
function m4setView(m4, pos, q)
{
// 
    if (arguments.length !== 3 ||
        m4.length !== 16 ||
        pos.length !== 3 ||
        q.length !== 4)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// 
    quatEqInverse(__quatViewtempInv, q);
    m4setInvPos(__m4viewtempPos, pos);
    m4setRotQ(__m4viewtempRot, __quatViewtempInv);
    //m4eqMultiply(m4, __m4viewtempPos, __m4viewtempRot);
    m4eqMultiply(m4, __m4viewtempRot, __m4viewtempPos);
    /*
    const d = q[0]*q[0] + q[1]*q[1] + q[2]*q[2] + q[3]*q[3];
    const dInv = 1.0 / (d + 1e-7);
    const qw = q[0] * dInv;
    const qx = -q[1] * dInv;
    const qy = -q[2] * dInv;
    const qz = -q[3] * dInv;
    const x2 = 2.0 * qx;
    const y2 = 2.0 * qy;
    const z2 = 2.0 * qz;
    const wx2 = qw * x2;
    const wy2 = qw * y2;
    const wz2 = qw * z2;
    const xx2 = qx * x2;
    const xy2 = qx * y2;
    const xz2 = qx * z2;
    const yy2 = qy * y2;
    const yz2 = qy * z2;
    const zz2 = qz * z2;
    m4[0] = 1.0 - (yy2 + zz2);
    m4[1] = xy2 + wz2;
    m4[2] = xz2 - wy2;
    m4[3] = 0.0;
    m4[4] = xy2 - wz2;
    m4[5] = 1.0 - (xx2 + zz2);
    m4[6] = yz2 + wx2;
    m4[7] = 0.0;
    m4[8] = xz2 + wy2;
    m4[9] = yz2 - wx2;
    m4[10] = 1.0 - (xx2 + yy2);
    m4[11] = 0.0;
    m4[12] = -pos[0];
    m4[13] = -pos[1];
    m4[14] = -pos[2];
    m4[15] = 1.0;*/
}
// 

// }
function m4setPerspective(m4, fovy, aspect, near, far)
{
// 
    if (arguments.length !== 5 ||
        m4.length !== 16 ||
        isNaN(fovy) || 
        isNaN(aspect) || 
        isNaN(near) || 
        isNaN(far))
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// 
    m4setI(m4);
    const ftan = 1.0 / Math.tan(0.5 * fovy);
    m4[0] = ftan / aspect;
    m4[5] = ftan;
    m4[10] = (far + near) / (near - far);
    m4[11] = -1.0;
    m4[14] = 2.0 * far * near / (near - far);
    m4[15] = 0.0;
}
// 

// }
function m4setOrtho(m4, left, right, bottom, top, near, far)
{
// 
    if (arguments.length !== 7 ||
        m4.length !== 16 ||
        isNaN(left) || isNaN(right) || 
        isNaN(bottom) || isNaN(top) ||
        isNaN(near) || isNaN(far))
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// 
    m4setI(m4);
    const invLR = 1.0 / (left - right);
    const invBT = 1.0 / (bottom - top);
    const invNF = 1.0 / (near - far);
    m4[0]  = -2.0 * invLR;
    m4[5]  = -2.0 * invBT;
    m4[10] =  2.0 * invNF;
    m4[15] = 1.0;
    m4[12] = (left + right) * invLR;
    m4[13] = (top + bottom) * invBT;
    m4[14] = (far + near) * invNF;
}
// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }
function quatNew()
{
// 
    if (arguments.length !== 0)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const q = new Float32Array(4);
    q[0] = 1.0;
    return q;
}
// 

// }
function quatNewWXYZ(w, x, y, z)
{
// 
    if (arguments.length !== 4 ||
        isNaN(w) || isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const q = new Float32Array(4);
    q[0] = w;
    q[1] = x;
    q[2] = y;
    q[3] = z;
    return q;
}
// 

// }
function quatNewDegXYZ(x, y, z)
{
// 
    if (arguments.length !== 3 ||
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const q = quatNew();
    quatSetDegXYZ(q, x, y, z);
    return q;
}
// 

// }
function quatSetI(q)
{
// 
    if (arguments.length !== 1 ||
        q.length !== 4)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    q[0] = 1.0;
    q[1] = 0.0;
    q[2] = 0.0;
    q[3] = 0.0;
}
// 

// }
function quatSetQ(q, q2)
{
// 
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        q2.length !== 4)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    q[0] = q2[0];
    q[1] = q2[1];
    q[2] = q2[2];
    q[3] = q2[3];
}
// 

// }
function quatSetDegXYZ(q, x, y, z)
{
// 
    if (arguments.length !== 4 ||
        q.length !== 4 ||
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const TORAD = (Math.PI/180.0);
    quatSetRadXYZ(q, TORAD * x, TORAD * y, TORAD * z);
}
// 

// }
function quatSetDegZYX(q, x, y, z)
{
// 
    if (arguments.length !== 4 ||
        q.length !== 4 ||
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const TORAD = (Math.PI/180.0);
    quatSetRadZYX(q, TORAD * x, TORAD * y, TORAD * z);
}
// 

// }
function quatSetDegX(q, x)
{
// 
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(x))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const TORAD = (Math.PI/180.0);
    quatSetRadX(q, TORAD * x);
}
// 


// }
function quatSetRadZYX(q, x, y, z)
{
// 
    if (arguments.length !== 4 ||
        q.length !== 4 ||
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const x2 = 0.5 * x;
    const y2 = 0.5 * y;
    const z2 = 0.5 * z;
    // q1 = [cosx, sinx, 0, 0]
    // q2 = [cosy, 0, siny, 0]
    // q3 = [cosz, 0, 0, sinz]
    const q1x = Math.sin(x2); const q1w = Math.cos(x2);
    const q2y = Math.sin(y2); const q2w = Math.cos(y2);
    const q3z = Math.sin(z2); const q3w = Math.cos(z2);
    // q = (q1 * q2) * q3
    const q12w = q1w * q2w;
    const q12x = q1x * q2w;
    const q12y = q1w * q2y;
    const q12z = q1x * q2y;
    q[0] = q12w * q3w - q12z * q3z;
    q[1] = q12x * q3w + q12y * q3z;
    q[2] = -q12x * q3z + q12y * q3w;
    q[3] = q12w * q3z + q12z * q3w;
}
// 

// }
function quatSetRadXYZ(q, x, y, z)
{
// 
    if (arguments.length !== 4 ||
        q.length !== 4 ||
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const x2 = 0.5 * x;
    const y2 = 0.5 * y;
    const z2 = 0.5 * z;
    // q1 = [cosx, sinx, 0, 0]
    // q2 = [cosy, 0, siny, 0]
    // q3 = [cosz, 0, 0, sinz]
    const q1x = Math.sin(x2); const q1w = Math.cos(x2);
    const q2y = Math.sin(y2); const q2w = Math.cos(y2);
    const q3z = Math.sin(z2); const q3w = Math.cos(z2);
    // q = (q3 * q2) * q1
    const q32w = q3w * q2w;
    const q32x = -q3z * q2y;
    const q32y = q3w * q2y;
    const q32z = q3z * q2w;
    q[0] = q32w * q1w - q32x * q1x;
    q[1] = q32w * q1x + q32x * q1w;
    q[2] = q32y * q1w + q32z * q1x;
    q[3] = -q32y * q1x + q32z * q1w;
}
// 

// }
function quatSetRadX(q, x)
{
// 
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(x))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const x2 = 0.5 * x;
    // q1 = [cosx, sinx, 0, 0]
    q[0] = Math.cos(x2);
    q[1] = Math.sin(x2);
    q[2] = 0.0;
    q[3] = 0.0;
}
// 

// }
function quatEqInverse(q, q1)
{
// 
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        q1.length !== 4)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const d = q1[0]*q1[0] + q1[1]*q1[1] + q1[2]*q1[2] + q1[3]*q1[3];
    const dInv = 1.0 / (d + 1e-7);
    q[0] = q1[0] * dInv;
    q[1] = -q1[1] * dInv;
    q[2] = -q1[2] * dInv;
    q[3] = -q1[3] * dInv;
}
// 

// }
function quatEqMultiply(q, q1, q2)
{
// 
    if (arguments.length !== 3 ||
        q.length !== 4 ||
        q1.length !== 4 ||
        q2.length !== 4)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const aw = q1[0];
    const ax = q1[1];
    const ay = q1[2];
    const az = q1[3];
    const bw = q2[0];
    const bx = q2[1];
    const by = q2[2];
    const bz = q2[3];
    q[0] = aw * bw - ax * bx - ay * by - az * bz;
    q[1] = aw * bx + ax * bw + ay * bz - az * by;
    q[2] = aw * by - ax * bz + ay * bw + az * bx;
    q[3] = aw * bz + ax * by - ay * bx + az * bw;
}
// 

// }
function quatEqSlerp(q, q1, q2, alpha)
{
// 
    if (arguments.length !== 4 ||
        q.length !== 4 ||
        q1.length !== 4 ||
        q2.length !== 4 ||
        isNaN(alpha))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const aw = q1[0];
    const ax = q1[1];
    const ay = q1[2];
    const az = q1[3];
    const bw = q2[0];
    const bx = q2[1];
    const by = q2[2];
    const bz = q2[3];

    let sign = 1.0;
    let cosOmega = aw * bw + ax * bx + ay * by + az * bz;
    
    if (cosOmega < 0.0)
    {
        sign = -1.0;
        cosOmega = -cosOmega;
    }

    let sf, ef;

    if ((1.0 - cosOmega) > 1e-6)
    {
        const omega = Math.acos(cosOmega);
        const sinOmega = Math.sin(omega);
        sf = Math.sin((1.0 - alpha) * omega) / sinOmega;
        ef = Math.sin(alpha * omega) / sinOmega;
    }
    else
    {
        sf = 1.0 - alpha;
        ef = alpha;
    }

    q[0] = sf * sign * aw + ef * bw;
    q[1] = sf * sign * ax + ef * bx;
    q[2] = sf * sign * ay + ef * by;
    q[3] = sf * sign * az + ef * bz;
}
// 

// }
function quatRotateDegX(q, x)
{
// 
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(x))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const TORAD = (Math.PI/180.0);
    quatRotateRadX(q, x * TORAD);
}
// 

// }
function quatRotateDegY(q, y)
{
// 
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(y))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const TORAD = (Math.PI/180.0);
    quatRotateRadY(q, y * TORAD);
}
// 

// }
function quatRotateDegZ(q, z)
{
// 
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const TORAD = (Math.PI/180.0);
    quatRotateRadZ(q, z * TORAD);
}
// 

// }
function quatRotateRadX(q, x)
{
// 
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(x))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const q1w = q[0];
    const q1x = q[1];
    const q1y = q[2];
    const q1z = q[3];
    const x2 = 0.5 * x;
    // q2 = [cosx, sinx, 0, 0]
    const q2w = Math.cos(x2);
    const q2x = Math.sin(x2);
    q[0] = q1w * q2w - q1x * q2x;
    q[1] = q1w * q2x + q1x * q2w;
    q[2] = q1y * q2w + q1z * q2x;
    q[3] = -q1y * q2x + q1z * q2w;
}
// 

// }
function quatRotateRadY(q, y)
{
// 
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(y))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const q1w = q[0];
    const q1x = q[1];
    const q1y = q[2];
    const q1z = q[3];
    const y2 = 0.5 * y;
    // q2 = [cosx, 0, siny, 0]
    const q2w = Math.cos(y2);
    const q2y = Math.sin(y2);
    q[0] = q1w * q2w - q1y * q2y;
    q[1] = q1x * q2w - q1z * q2y;
    q[2] = q1w * q2y + q1y * q2w;
    q[3] = q1x * q2y + q1z * q2w;
}
// 

// }
function quatRotateRadZ(q, z)
{
// 
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// 
    const q1w = q[0];
    const q1x = q[1];
    const q1y = q[2];
    const q1z = q[3];
    const z2 = 0.5 * z;
    // q2 = [cosx, 0, 0, sinz]
    const q2w = Math.cos(z2);
    const q2z = Math.sin(z2);
    q[0] = q1w * q2w - q1z * q2z;
    q[1] = q1x * q2w + q1y * q2z;
    q[2] = -q1x * q2z + q1y * q2w;
    q[3] = q1w * q2z + q1z * q2w;
}
// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }
function v3new()
{
// 
    if (arguments.length !== 0)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    return new Float32Array(3);
}
// 

// }
function v3newXYZ(x, y, z)
{
// 
    if (arguments.length !== 3 || 
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    const result = new Float32Array(3);
    result[0] = x;
    result[1] = y;
    result[2] = z;
    return result;
}
// 

// }
function v3newV(v1)
{
// 
    if (arguments.length !== 1 || v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    return new Float32Array(v1);
}
// 

// }
function v3setXYZ(o, x, y, z)
{
// 
    if (arguments.length !== 4 || 
        o.length !== 3 ||
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    o[0] = x;
    o[1] = y;
    o[2] = z;
}
// 

// }
function v3setV(o, v1)
{
// 
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    o[0] = v1[0];
    o[1] = v1[1];
    o[2] = v1[2];
}
// 

// }
function v3setVA(o, va, voffs)
{
// 
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        typeof va !== "object" ||
        isNaN(voffs) ||
        (voffs + 3) > va.length)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    o[0] = va[voffs];
    o[1] = va[voffs+1];
    o[2] = va[voffs+2];
}
// 

// }
function va3setV(va, voffs, v1)
{
// 
    if (arguments.length !== 3 || 
        typeof va !== "object" ||
        isNaN(voffs) ||
        (voffs + 3) > va.length ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    va[voffs] = v1[0];
    va[voffs+1] = v1[1];
    va[voffs+2] = v1[2];
}
// 

// }
function v3minV(o, v1)
{
// 
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    if (v1[0] < o[0]) o[0] = v1[0];
    if (v1[1] < o[1]) o[1] = v1[1];
    if (v1[2] < o[2]) o[2] = v1[2];
}
// 

// }
function v3maxV(o, v1)
{
// 
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    if (v1[0] > o[0]) o[0] = v1[0];
    if (v1[1] > o[1]) o[1] = v1[1];
    if (v1[2] > o[2]) o[2] = v1[2];
}
// 

// }
function va3getMinMax(va, min, max)
{
// 
    if (arguments.length !== 3 ||
        typeof va !== "object" ||
        min.length !== 3 ||
        max.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    const v = v3new();
    v3setVA(min, va, 0);
    v3setVA(max, va, 0);
    for (let vi3 = 3; vi3 < va.length; vi3 += 3)
    {
        v3setVA(v, va, vi3);
        v3minV(min, v);
        v3maxV(max, v);
    }
}
// 

// }
function v3add(o, v1)
{
// 
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    o[0] += v1[0];
    o[1] += v1[1];
    o[2] += v1[2];
}
// 

// }
function v3sub(o, v1)
{
// 
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    o[0] -= v1[0];
    o[1] -= v1[1];
    o[2] -= v1[2];
}
// 

// }
function v3addScaled(o, v1, s)
{
// 
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        isNaN(s))
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    o[0] += v1[0] * s;
    o[1] += v1[1] * s;
    o[2] += v1[2] * s;
}
// 

// }
function v3eqAdd(o, v1, v2)
{
// 
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        v2.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    o[0] = v1[0] + v2[0];
    o[1] = v1[1] + v2[1];
    o[2] = v1[2] + v2[2];
}
// 

// }
function v3eqSub(o, v1, v2)
{
// 
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        v2.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    o[0] = v1[0] - v2[0];
    o[1] = v1[1] - v2[1];
    o[2] = v1[2] - v2[2];
}
// 

// }
function v3eqAddScaled(o, v1, v2, s)
{
// 
    if (arguments.length !== 4 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        v2.length !== 3 ||
        isNaN(s))
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    o[0] = v1[0] + v2[0] * s;
    o[1] = v1[1] + v2[1] * s;
    o[2] = v1[2] + v2[2] * s;
}
// 

// }
function v3scale(o, s)
{
// 
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        isNaN(s))
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    o[0] *= s;
    o[1] *= s;
    o[2] *= s;
}
// 

// }
function v3multiply(o, v1)
{
// 
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    o[0] *= v1[0];
    o[1] *= v1[1];
    o[2] *= v1[2];
}
// 

// }
function v3eqScaled(o, v1, s)
{
// 
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        isNaN(s))
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    o[0] = v1[0] * s;
    o[1] = v1[1] * s;
    o[2] = v1[2] * s;
}
// 

// }
function v3dot(v1, v2)
{
// 
    if (arguments.length !== 2 || 
        v1.length !== 3 ||
        v2.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    return (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]);
}
// 

// }
function v3eqCross(o, v1, v2)
{
// 
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        v2.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    o[0] = v1[1] * v2[2] - v1[2] * v2[1];
    o[1] = v1[2] * v2[0] - v1[0] * v2[2];
    o[2] = v1[0] * v2[1] - v1[1] * v2[0];
}
// 

// }
function v3len2(v1)
{
// 
    if (arguments.length !== 1 || 
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    return (v1[0] * v1[0] + v1[1] * v1[1] + v1[2] * v1[2]);
}
// 

// }
function v3len(v1)
{
// 
    if (arguments.length !== 1 || 
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    return Math.sqrt(v1[0] * v1[0] + v1[1] * v1[1] + v1[2] * v1[2]);
}
// 

// }
function v3norm(o)
{
// 
    if (arguments.length !== 1 ||
        o.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    const len2 = o[0] * o[0] + o[1] * o[1] + o[2] * o[2];
    const len = Math.sqrt(len2);
    const invLen = 1.0 / (len + 1e-7);
    o[0] *= invLen;
    o[1] *= invLen;
    o[2] *= invLen;
    return len;
}
// 

// }
function v3eqTransformM3(o, v1, m3)
{
// 
    if (arguments.length !== 3 ||
        o.length !== 3 ||
        m3.length !== 9)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    const vx = v1[0];
    const vy = v1[1];
    const vz = v1[2];
    o[0] = vx * m3[0] + vy * m3[3] + vz * m3[6];
    o[1] = vx * m3[1] + vy * m3[4] + vz * m3[7];
    o[2] = vx * m3[2] + vy * m3[5] + vz * m3[8];
}
// 

// }
function v3eqTransformM4(o, v1, m4)
{
// 
    if (arguments.length !== 3 ||
        o.length !== 3 ||
        v1.length !== 3 ||
        m4.length !== 16)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    const vx = v1[0];
    const vy = v1[1];
    const vz = v1[2];
    o[0] = vx * m4[0] + vy * m4[4] + vz * m4[8] + m4[12];
    o[1] = vx * m4[1] + vy * m4[5] + vz * m4[9] + m4[13];
    o[2] = vx * m4[2] + vy * m4[6] + vz * m4[10] + m4[14];
}
// 

// }
function va3transformM3(va, m3)
{
// 
    if (arguments.length !== 2 ||
        typeof va !== "object" ||
        m3.length !== 9)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    for (let vi3 = 0; vi3 < va.length; vi3 += 3)
    {
        const vx = va[vi3];
        const vy = va[vi3+1];
        const vz = va[vi3+2];
        va[vi3] = vx * m3[0] + vy * m3[3] + vz * m3[6];
        va[vi3+1] = vx * m3[1] + vy * m3[4] + vz * m3[7];
        va[vi3+2] = vx * m3[2] + vy * m3[5] + vz * m3[8];
    }
}
// 

// }
function va3transformM4(va, m4)
{
// 
    if (arguments.length !== 2 ||
        typeof va !== "object" ||
        m4.length !== 16)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// 
    for (let vi3 = 0; vi3 < va.length; vi3 += 3)
    {
        const vx = va[vi3];
        const vy = va[vi3+1];
        const vz = va[vi3+2];
        va[vi3] = vx * m4[0] + vy * m4[4] + vz * m4[8] + m4[12];
        va[vi3+1] = vx * m4[1] + vy * m4[5] + vz * m4[9] + m4[13];
        va[vi3+2] = vx * m4[2] + vy * m4[6] + vz * m4[10] + m4[14];
    }
}
// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }
function v4new()
{
// 
    if (arguments.length !== 0)
    {
        console.log("v4: Illegal arguments.");
        debugger;
    }
// 
    return new Float32Array(4);
}
// 

// }
function v4newXYZW(x, y, z, w)
{
// 
    if (arguments.length !== 4 || 
        isNaN(x) || isNaN(y) || isNaN(z) || isNaN(w))
    {
        console.log("v4: Illegal arguments.");
        debugger;
    }
// 
    const result = new Float32Array(4);
    result[0] = x;
    result[1] = y;
    result[2] = z;
    result[3] = w;
    return result;
}
// 

// }
function v4setXYZW(o, x, y, z, w)
{
// 
    if (arguments.length !== 5 || 
        o.length !== 4 ||
        isNaN(x) || isNaN(y) || isNaN(z) || isNaN(w))
    {
        console.log("v4: Illegal arguments.");
        debugger;
    }
// 
    o[0] = x;
    o[1] = y;
    o[2] = z;
    o[3] = w;
}
// 

// }
function v4setV(o, v1)
{
// 
    if (arguments.length !== 2 || 
        o.length !== 4 ||
        v1.length !== 4)
    {
        console.log("v4: Illegal arguments.");
        debugger;
    }
// 
    o[0] = v1[0];
    o[1] = v1[1];
    o[2] = v1[2];
    o[3] = v1[3];
}
// 

// }
const v4newRGBA = v4newXYZW;
// 

// }
const v4setRGBA = v4setXYZW;
// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

function props(values, defaults)
{
    if (typeof values !== "object") return defaults;

    for (let key in defaults)
    {
        if (values[key] === undefined)
        {
            values[key] = defaults[key];
        }
    }

    return values;
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class SortedTupleList
{
    constructor()
    {
        this.store = [];
    }

    clear()
    {
        this.store = [];
    }

    contains(element)
    {
        return (this.getIndex(element) >= 0);
    }

    static compare(e1, e2) 
    {
        let diff0 = e1[0] - e2[0];
        if (diff0 !== 0) {
            return diff0;
        }
        let diff1 = e1[1] - e2[1];
        return diff1;
    }

    _bsearch(element)
    {
        let a = 0;
        let b = this.store.length;

        while (a !== b) {
            let mid = (a + (b - a)/2) | 0;
            let fetch = this.store[mid];
            let diff = SortedTupleList.compare(fetch, element);
            if (diff < 0) {
                a = mid + 1;
            }
            else if (diff > 0) {
                b = mid;
            }
            else {
                a = b = mid;
            }
        }

        return a;
    }

    add(element)
    {
        let index = this._bsearch(element);
        this.store.splice(index, 0, element);
        return index;
    }

    getIndex(element)
    {
        let index = this._bsearch(element);
        let fetch = this.store[index];
        if (fetch && SortedTupleList.compare(fetch, element) === 0) 
        {
            return index;
        }

        return -1;
    }

    addAll(list)
    {
        for (let element of list)
        {
            this.add(element);
        }
    }

    remove(element)
    {
        let index = this.getIndex(element);
        if (index >= 0) {
            this.store.splice(index, 1);
            return true;
        }
        return false;
    }

    removeAt(index)
    {
        this.store.splice(index, 1);
    }

    length()
    {
        return this.store.length;
    }

    get(index)
    {
        return this.store[index];
    }

    toList()
    {
        return this.store.slice();
    }

    shift()
    {
        return this.store.shift();
    }

    pop()
    {
        return this.store.pop();
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class NetLogic
{
    constructor()
    {
        // 
        if ($Net)
        {
            $Logger.error("Oh no, creating duplicate singleton module for NetLogic.");
        }
        // 

        $Net = this;

        $Net.connected = false;
        $Net.clientId = -1;
        $Net.timeSync = 0.0;
        $Net.tickRate = 30.0;
        $Net.tickInterval = 1.0 / $Net.tickRate;
        $Net.ticker = 0.0;

        $Net.inEvents = [];
        $Net.outEvents = [];
        $Net.outDedupeIndex = {};
    }

    connect(addr)
    {
        $Net.connected = true;
    }

    send(netEvent, dedupeKey)
    {
        netEvent.time = $3D.curTimestep + $Net.timeSync;
        if (dedupeKey)
        {
            let dedupeIndex = $Net.outDedupeIndex[dedupeKey] || $Net.outEvents.length;
            $Net.outEvents[dedupeIndex] = netEvent;
            $Net.outDedupeIndex[dedupeKey] = dedupeIndex;
        }
        else
        {
            $Net.outEvents.push(netEvent);
        }
    }

    _recv(netEvent)
    {
        netEvent.time -= $Net.timeSync;
        netEvent.dt = Math.max(netEvent.time - $3D.curTimestep, 0.0);
    }

    tick(dt)
    {
        $Net.ticker += dt;

        if ($Net.ticker > $Net.tickInterval) 
        {
            $Net.ticker -= $Net.tickInterval;
            $Net._sendBatch();
        }

        $Net._recvBatch();
    }

    _sendBatch()
    {
        if ($Net.connected)
        {
            let packet = 
            {
                client: $Net.clientId,
                timeSync: $Net.timeSync,
                events: $Net.outEvents
            };

            $Net.socket.send(packet);
        }

        $Net.outEvents = [];
        $Net.outDedupeIndex = {};
    }

    _recvBatch(netEvent)
    {
        for (let netEvent of $Net.inEvents) 
        {
            $Logger.info("Received net event: " + JSON.stringify(netEvent));
            $Net._dispatch(netEvent);
        }

        $Net.inEvents = [];
    }
}

new NetLogic();

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class TankBaseSection extends SceneNode
{
    constructor(sectionNum, builderState, neutralZone)
    {
        super((neutralZone ? "NeutralZone_" : "BaseSection_") + sectionNum);

        this.sectionNum = sectionNum;
        this.builderState = builderState;
        this.isNeutral = neutralZone || false;
    }

    load()
    {
        this.shader = Shader.create(CyberArenaShader);
        this.texture = TextureLoader.create("thin.png", $3D.gl.NEAREST);
        //this.textureB = TextureLoader.create("thin.png", $3D.gl.NEAREST);

        this.buildMesh(this.sectionNum, this.builderState);

        this.scene.asset(this.mesh);
        this.scene.asset(this.shader);
        this.scene.asset(this.texture);
    }

    addShapeToMesh(shape, namedArgs)
    {
        const relative_uv = true;

        let vertices = shape.geometry.vertices.slice();
        let normals = shape.geometry.normals.slice();
        let uvs = shape.geometry.uvs.slice();

        const pos = namedArgs.pos || $3D.IDENTITY.origin;
        const rot = namedArgs.rot || $3D.IDENTITY.rotation;
        const scale = namedArgs.scale || $3D.IDENTITY.scale;
        const origin = namedArgs.origin || $3D.IDENTITY.origin;
        const exclude = namedArgs.exclude || [];
        const uvOffset = namedArgs.uvOffset || [0.0, 0.0];

        // transform vertex and normal data
        let worldTransform = m4new();
        let normalTransform = m3new();
        m4setWorld(worldTransform, pos, rot, scale, origin);
        m3setM4(normalTransform, worldTransform);
        const vcount = (vertices.length/3) | 0;
        //vec3array.transformMat4(vertices, 0, shape.geometry.vertices, 0, worldTransform, vcount);
        //vec3array.transformMat3(normals, 0, shape.geometry.normals, 0, normalTransform, vcount);
        va3transformM4(vertices, worldTransform);
        va3transformM3(normals, normalTransform);
        let tv3 = v3new();
        for (let n3 = 0; n3 < normals.length; n3 += 3) 
        {
            v3setVA(tv3, normals, n3);
            v3norm(tv3);
            va3setV(normals, n3, tv3);
            //vec3array.normalizeInPlace(normals, n3);
        }

        // generate UVs
        const v_ = v3new();
        const n_ = v3new();
        for (let vi = 0; vi < vcount; vi++)
        {
            const i3 = (3 * vi) | 0;
            const i2 = (2 * vi) | 0;
            if (relative_uv) {
                v3setVA(v_, shape.geometry.vertices, i3);
                v3setVA(n_, shape.geometry.normals, i3);
                v_[0] = (v_[0]) * scale[0]; 
                v_[1] = (v_[1]) * scale[1]; 
                v_[2] = (v_[2]) * scale[2];
            } else {
                v3setVA(v_, vertices, i3);
                v3setVA(n_, normals, i3);
            }
            let u, v;
            if (Math.abs(n_[1]) > 0.2) {
                u = v_[0];
                v = v_[2];
            } else {
                u = (n_[2] * v_[0] - n_[0] * v_[2]);
                v = v_[1];
            }
            uvs[i2] = u * TankBase.UV_SCALE + TankBase.U_OFFSET + uvOffset[0];
            uvs[i2+1] = v * TankBase.UV_SCALE + TankBase.V_OFFSET + uvOffset[1];
        }

        // concat to mesh
        if (shape.geometry.indices.length > 0) 
        {
            const indices = shape.geometry.indices;
            for (let ii = 0; ii < indices.length; ii++)
            {
                const vi = indices[ii];
                const vi2 = (2 * vi) | 0;
                const vi3 = (3 * vi) | 0;

                v3setXYZ(n_, shape.geometry.normals[vi3], shape.geometry.normals[vi3+1], shape.geometry.normals[vi3+2]);

                let skipFace = false;
                for (let skipNorm of exclude) 
                {
                    if (v3dot(n_, skipNorm) > 0.7) 
                    {
                        skipFace = true;
                        break;
                    }
                }

                if (!skipFace) {
                    this.mesh.geometry.vertices.push(vertices[vi3], vertices[vi3+1], vertices[vi3+2]);
                    this.mesh.geometry.normals.push(normals[vi3], normals[vi3+1], normals[vi3+2]);
                    this.mesh.geometry.uvs.push(uvs[vi2], uvs[vi2+1]);
                }
            }
        }
        else
        {
            const vertexCount = (vertices.length / 3) | 0;
            for (let vi = 0; vi < vertexCount; vi++)
            {
                const vi2 = (2 * vi) | 0;
                const vi3 = (3 * vi) | 0;

                v3setXYZ(n_, shape.geometry.normals[vi3], shape.geometry.normals[vi3+1], shape.geometry.normals[vi3+2]);

                let skipFace = false;
                for (let skipNorm of exclude) 
                {
                    if (v3dot(n_, skipNorm) > 0.7) 
                    {
                        skipFace = true;
                        break;
                    }
                }

                if (!skipFace) {
                    this.mesh.geometry.vertices.push(vertices[vi3], vertices[vi3+1], vertices[vi3+2]);
                    this.mesh.geometry.normals.push(normals[vi3], normals[vi3+1], normals[vi3+2]);
                    this.mesh.geometry.uvs.push(uvs[vi2], uvs[vi2+1]);
                }
            }
        }
    }

    buildMesh(sectionNum, state, neutralZone)
    {
        const TOP = v3newXYZ(0.0, 1.0, 0.0);
        const BOTTOM = v3newXYZ(0.0, -1.0, 0.0);
        const RIGHT = v3newXYZ(1.0, 0.0, 0.0);
        const LEFT = v3newXYZ(-1.0, 0.0, 0.0);
        const FRONT = v3newXYZ(0.0, 0.0, 1.0);
        const BACK = v3newXYZ(0.0, 0.0, -1.0);

        this.mesh = new Mesh(this.name + "Mesh");

        if (sectionNum === 0)
        {
            // primitives
            const ngon = MeshGenerator.create(function (vertex, uv, x, z)
            {
                vertex[1] = 2.0 * (vertex[1] - 0.5);
            }, 
            {
                name: "TankArenaCenterFloor",
                nobuffer: true, nocache: false,
                method: MeshGenerator.METHOD_CYLINDER,
                smoothing: MeshGenerator.SMOOTHING_FLAT,
                xsteps: state.NUM_BASES, zsteps: 1
            });

            // add floor / ceiling to center
            for (let f = 0; f < state.NUM_FLOORS; f++)
            {
                let exclusion = [LEFT, RIGHT, BACK, FRONT];
                if (f === 0) {
                    exclusion.push(BOTTOM);
                }

                this.addShapeToMesh(ngon, {
                    pos: v3newXYZ(0.0, state.FIXED_Y + f * state.CEILING_HEIGHT, 0.0),
                    rot: quatNew(), //quatNewDegXYZ(0.0, 0.0, 0.0),
                    scale: v3newXYZ(state.RADIAL_SCALE, state.WALL_THICKNESS, state.RADIAL_SCALE),
                    exclude: exclusion
                });
            }
        }
        else
        {
            // primitives
            /*const prism = MeshGenerator.create(function (vertex, uv, x, z) 
            {
                vertex[1] -= 0.5; vertex[0] *= state.SQRT2; vertex[2] *= state.SQRT2;
            },
            {
                name: "TankArenaRectPrism",
                nobuffer: true, nocache: false,
                method: MeshGenerator.METHOD_CYLINDER,
                smoothing: MeshGenerator.SMOOTHING_FLAT,
                xsteps: 4, zsteps: 1
            });*/
            //const prism = MeshLoader.create("cube.obj", {
            //    cacheKey: "CyberRectPrism"
            //});
            const prism = MeshPrimitives.create(MeshPrimitives.CUBE);
            const wedge = MeshGenerator.create(function (vertex, uv, x, z)
            {
                // numerical precision tolerance
                vertex[0] *= 1.0002;
                vertex[1] *= 1.0002;
                vertex[2] *= 1.0002;

                vertex[1] -= 0.5;
            },
            {
                name: "TankArenaTriPrism",
                nobuffer: true, nocache: false,
                method: MeshGenerator.METHOD_CYLINDER,
                smoothing: MeshGenerator.SMOOTHING_FLAT,
                xsteps: 3, zsteps: 1
            })

            const sec = (sectionNum - 1);

            let ba = sec * state.STEP_ANGLE;
            const sin_ba = Math.sin(ba);
            const cos_ba = Math.cos(ba);

            let bx = (state.RADIAL_DIST + 0.5 * state.BASE_SIZE) * sin_ba;
            let bz = (state.RADIAL_DIST + 0.5 * state.BASE_SIZE) * cos_ba;

            if (!this.isNeutral)
            {
                // add floor / ceiling to base
                for (let f = 0; f <= state.NUM_FLOORS; f++)
                {
                    let exclusion = [LEFT, RIGHT, BACK];
                    if (f === 0) {
                        exclusion.push(BOTTOM);
                    }
                    if (f < state.NUM_FLOORS) {
                        exclusion.push(FRONT);
                    }

                    // floor, ceiling
                    this.addShapeToMesh(prism, {
                        pos: v3newXYZ(bx, state.FIXED_Y + f * state.CEILING_HEIGHT, bz),
                        rot: quatNewDegXYZ(0.0, ba * $3D.TO_DEG, 0.0),
                        scale: v3newXYZ(0.5 * state.BASE_SIZE, state.WALL_THICKNESS, 0.5 * state.BASE_SIZE),
                        exclude: exclusion
                    });
                }
            }

            /*
            if (false) //(!this.isNeutral)
            {
                for (let f = 0; f < state.NUM_FLOORS; f++)
                {
                    // add side walls to base
                    for (let w = -1; w <= 1; w += 2)
                    {
                        // base side walls

                        let wa = ba + 0.5 * Math.PI * w;
                        let wx = bx + 0.5 * state.BASE_SIZE * Math.sin(wa);
                        let wz = bz + 0.5 * state.BASE_SIZE * Math.cos(wa);

                        //wall.mesh = prism;
                        //wall.shader = cybershader;
                        //wall.texture = cybertexture;

                        // side walls
                        this.addShapeToMesh(prism, {
                            pos: v3newXYZ(wx, (f + 0.5) * state.CEILING_HEIGHT - state.Z_NUDGE, wz),
                            rot: quatNewDegXYZ(90.0, wa * $3D.TO_DEG, 0.0),
                            scale: v3newXYZ(0.5 * state.BASE_SIZE, state.WALL_THICKNESS, 0.5 * state.CEILING_HEIGHT)
                        });

                        // stairwell walls

                        let backwallDepth = state.RAMP_AXIAL_LENGTH + state.LANDING_DEPTH;                    
                        wx = wx + 0.5 * (state.BASE_SIZE + backwallDepth) * Math.sin(ba);
                        wz = wz + 0.5 * (state.BASE_SIZE + backwallDepth) * Math.cos(ba);

                        // stairwell walls
                        this.addShapeToMesh(prism, {
                            pos: v3newXYZ(wx, (f + 0.5) * state.CEILING_HEIGHT - state.Z_NUDGE, wz),
                            rot: quatNewDegXYZ(90.0, wa * $3D.TO_DEG, 0.0),
                            scale: v3newXYZ(0.5 * backwallDepth, state.WALL_THICKNESS, 0.5 * state.CEILING_HEIGHT)
                        });
                    }
                }
            }
            */

            if (!this.isNeutral)
            {
                // add doors to base
                for (let f = 0; f < state.NUM_FLOORS; f++)
                {
                    let wa = ba + Math.PI;
                    let wy = (f + 0.5) * state.CEILING_HEIGHT;
                    let doorx = bx + (0.5 * state.BASE_SIZE - 0.5 * state.WALL_THICKNESS) * Math.sin(wa);
                    let doorz = bz + (0.5 * state.BASE_SIZE - 0.5 * state.WALL_THICKNESS) * Math.cos(wa);

                    // add front door to base
                    for (let d = -1; d <= 1; d += 2)
                    {
        
                        let da = ba + (1 + d * 0.5) * Math.PI;
                        let wx = doorx + 0.5 * (state.BASE_SIZE - state.DOOR_SIZE) * Math.sin(da);
                        let wz = doorz + 0.5 * (state.BASE_SIZE - state.DOOR_SIZE) * Math.cos(da);

                        let exclusion = [FRONT, BACK];
                        if (d < 0) {
                            exclusion.push(LEFT);
                        }
                        else
                        {
                            exclusion.push(RIGHT);
                        }

                        // doorway
                        this.addShapeToMesh(prism, {
                            pos: v3newXYZ(wx, wy, wz),
                            rot: quatNewDegXYZ(90.0, wa * $3D.TO_DEG, 0.0),
                            scale: v3newXYZ(
                                0.5 * state.DOOR_SIZE, 
                                state.WALL_THICKNESS, 
                                0.5 * state.CEILING_HEIGHT),
                            exclude: exclusion,
                            uvOffset: [(d < 0) ? 0.25 : 0.75, 0.50]
                        });
                    }

                    // add door roof


                    // doorway roof
                    this.addShapeToMesh(prism, {
                        pos: v3newXYZ(doorx, wy + 0.250 * state.CEILING_HEIGHT, doorz),
                        rot: quatNewDegXYZ(270.0, ba * $3D.TO_DEG, 0.0),
                        scale: v3newXYZ(
                            (0.5 * state.BASE_SIZE - state.DOOR_SIZE), 
                            state.WALL_THICKNESS, 
                            0.5 * 0.5 * state.CEILING_HEIGHT),
                        exclude: [FRONT, LEFT, RIGHT],
                        uvOffset: [0.50, 0.758]
                    });
                }
            }

            if (!this.isNeutral)
            {
                // add ramps up levels
                for (let f = 0; f < state.NUM_FLOORS; f++)
                {
                    for (let r = 0; r < 2; r++)
                    {

                        let ra = ba + r * Math.PI;
                        const dcenter = (0.5 * state.BASE_SIZE + 0.5 * state.RAMP_AXIAL_LENGTH + 
                            r * 0.460 * state.WALL_THICKNESS - (1-r) * 0.460 * state.WALL_THICKNESS);
                        let rx = bx + dcenter * sin_ba;
                        let ry = state.FIXED_Y + 0.5 * state.SPLIT_HEIGHT + 2.0 * r * 0.5 * state.SPLIT_HEIGHT - 0.06;
                        let rz = bz + dcenter * cos_ba;

                        rx += (0.5 * state.RAMP_WIDTH) * Math.sin(ra + Math.PI / 2.0);
                        rz += (0.5 * state.RAMP_WIDTH) * Math.cos(ra + Math.PI / 2.0);

                        let excluded = [FRONT, BACK, RIGHT];
                        if (f === 0 && r === 0) {
                            excluded.push(LEFT);
                        }

                        // ramp
                        this.addShapeToMesh(prism, {
                            pos: v3newXYZ(rx, ry + f * state.CEILING_HEIGHT, rz),
                            rot: quatNewDegXYZ(state.RAMP_ANGLE, ra * $3D.TO_DEG, 0.0),
                            scale: v3newXYZ(0.5 * state.RAMP_WIDTH, state.WALL_THICKNESS, 0.5 * state.RAMP_LENGTH + 0.33),
                            exclude: excluded,
                            uvOffset: [0.5, 0.0]
                        });

                        if (f === 0 && r === 0)
                        {
                            this.addShapeToMesh(prism, {
                                pos: v3newXYZ(
                                    rx + 1.0 * state.RAMP_WIDTH * Math.sin(ra + 1.500 * Math.PI), 
                                    ry + f * state.CEILING_HEIGHT, 
                                    rz + 1.0 * state.RAMP_WIDTH * Math.cos(ra + 1.500 * Math.PI)),
                                rot: quatNewDegXYZ(state.RAMP_ANGLE, ra * $3D.TO_DEG, 0.0),
                                scale: v3newXYZ(0.5 * state.RAMP_WIDTH, state.WALL_THICKNESS, 0.5 * state.RAMP_LENGTH + 0.33),
                                exclude: [FRONT, BACK, LEFT, RIGHT],
                                uvOffset: [0.5, 0.0]
                            });
                        }
                    }

                    const dcenter = (0.5 * state.LANDING_DEPTH + 0.5 * state.BASE_SIZE + 1.0 * state.RAMP_AXIAL_LENGTH + 0.005);
                    let lx = bx + dcenter * sin_ba;
                    let ly = state.FIXED_Y + f * state.CEILING_HEIGHT + state.SPLIT_HEIGHT + 0.02;
                    let lz = bz + dcenter * cos_ba;

                    // ramp landing
                    this.addShapeToMesh(prism, {
                        pos: v3newXYZ(lx, ly, lz),
                        rot: quatNewDegXYZ(0.0, ba * $3D.TO_DEG, 0.0),
                        scale: v3newXYZ(0.5 * state.BASE_SIZE, state.WALL_THICKNESS, 0.5 * state.LANDING_DEPTH),
                        exclude: [FRONT, BACK, LEFT, RIGHT]
                    });
                }
            }

            if (this.isNeutral)
            {
                // outer wall

                let odist = state.RADIAL_DIST + 1.0 * state.BASE_SIZE + 
                    1.0 * state.LANDING_DEPTH + 1.0 * state.RAMP_AXIAL_LENGTH;
                let boundary_width = 2.0 * odist * Math.tan(0.5 * state.STEP_ANGLE);
                let ox = odist * sin_ba;
                let oz = odist * cos_ba;

                // outer wall
                this.addShapeToMesh(prism, {
                    pos: v3newXYZ(ox, 0.5 * state.BOUNDARY_HEIGHT, oz),
                    rot: quatNewDegXYZ(90.0, ba * $3D.TO_DEG, 0.0),
                    scale: v3newXYZ(0.5 * boundary_width, state.WALL_THICKNESS, state.BOUNDARY_HEIGHT * 0.5),
                    exclude: [FRONT, BACK, LEFT, RIGHT, TOP]
                });

                // top level wedge piece


                // -0.866, 0,  0.5
                //  0.866, 0,  0.5
                //      0, 0, -1.0
                // -0.866, 0,  1.5
                //  0.866, 0,  1.5
                //      0, 0,  0.0
                let hypo = (1.0 * state.BASE_SIZE + 1.0 * state.RAMP_AXIAL_LENGTH + 1.0 * state.LANDING_DEPTH + 1.0 * state.WALL_THICKNESS);
                let opp = 2.0 * Math.sin(0.5 * state.STEP_ANGLE) * hypo;
                let adj = 1.0 * Math.cos(0.5 * state.STEP_ANGLE) * hypo;
                let wedgeScaleX = 0.5 * opp;
                let wedgeScaleZ = adj;
                let wedgeAngle = ba + 0.5 * state.STEP_ANGLE;
                let wedgeX = state.RADIAL_SCALE * Math.sin(wedgeAngle);
                let wedgeHeight = state.NUM_FLOORS * state.CEILING_HEIGHT + 2.0 * state.WALL_THICKNESS;
                let wedgeY = state.NUM_FLOORS * state.CEILING_HEIGHT - 0.5 * wedgeHeight;
                let wedgeZ = state.RADIAL_SCALE * Math.cos(wedgeAngle);

                // wedge
                this.addShapeToMesh(wedge, {
                    pos: v3newXYZ(wedgeX, wedgeY, wedgeZ),
                    rot: quatNewDegXYZ(0.0, wedgeAngle * $3D.TO_DEG, 0.0),
                    scale: v3newXYZ(wedgeScaleX / state.SQRT3_2, wedgeHeight, wedgeScaleZ / 1.5),
                    origin: v3newXYZ(0.0, 0.0, -1.0),
                    exclude: [BOTTOM]
                });

                // opposing wedge

                let fardist = odist / Math.cos(0.5 * state.STEP_ANGLE);
                wedgeScaleZ = fardist - wedgeScaleZ - state.RADIAL_SCALE; // ???
                wedgeX = Math.sin(wedgeAngle) * fardist; // ???
                wedgeZ = Math.cos(wedgeAngle) * fardist; // ???

                // opposing wedge
                this.addShapeToMesh(wedge, {
                    pos: v3newXYZ(wedgeX, wedgeY, wedgeZ),
                    rot: quatNewDegXYZ(0.0, wedgeAngle * $3D.TO_DEG + 180.0, 0.0),
                    scale: v3newXYZ(wedgeScaleX / state.SQRT3_2, wedgeHeight, wedgeScaleZ / 1.5),
                    origin: v3newXYZ(0.0, 0.0, -1.0),
                    exclude: [BOTTOM]
                });
            }
        }

        this.mesh.buffer();
    }
}

// 

// }

class TankBase extends SceneNode
{
    constructor()
    {
        super();

        let builderState = this.getBuildState();

        let centerSection = new TankBaseSection(0, builderState, false);
        this.addChild(centerSection);
        v4setV(centerSection.color, CyberTeam.BOUNDARY_COLOR);

        for (let i = 1; i <= TankBase.NUM_BASES; i++)
        {
            let baseSection = new TankBaseSection(i, builderState);
            this.addChild(baseSection);
            v4setV(baseSection.color, CyberTeam.getColorForTeam(i-1));

            let neutralSection = new TankBaseSection(i, builderState, true);
            this.addChild(neutralSection);
            v4setV(neutralSection.color, CyberTeam.NEUTRAL_COLOR);
        }

        //this.dummyTextureHolder = new SceneNode("DummyTextureNode");
        //this.addChild(this.dummyTextureHolder);
    }

    load()
    {
        let transform = m4new();
        m4setPos(transform, v3newXYZ(0.0, -0.5, 0.0));
        this.mesh = MeshLoader.create("cube.obj", {
            cacheKey: "CyberRectPrism",
            transform: transform
        });
        this.shader = Shader.create(CyberArenaShader);
        //this.texture = TextureLoader.create("thick.png", $3D.gl.NEAREST);
        //this.textureB = TextureLoader.create("thin.png", $3D.gl.NEAREST);
        //this.dummyTextureHolder.texture = this.textureB;
        //this.mesh = this.buildArenaMesh();
    }

    getBuildState()
    {
        let state = 
        {
            NUM_BASES: TankBase.NUM_BASES,
            BASE_SIZE: TankBase.BASE_SIZE,
            NUM_FLOORS: TankBase.NUM_FLOORS,
            BOUNDARY_HEIGHT: 200.0,
            WALL_THICKNESS: 0.5,
            RAMP_ANGLE: -14.4775,
            SQRT2: Math.sqrt(2.000), //1.41422,
            SQRT3_2: 0.5000 * Math.sqrt(3.000), //0.8660254,
            Z_NUDGE: 0.0,
        }
        state.DOOR_SIZE = 0.25 * state.BASE_SIZE;
        state.STEP_ANGLE = 2.0 * Math.PI / state.NUM_BASES;
        state.RADIAL_DIST = (0.5 * state.BASE_SIZE) / Math.tan(0.5 * state.STEP_ANGLE);
        state.CEILING_HEIGHT = TankBase.LEVEL_HEIGHT;
        state.SPLIT_HEIGHT = 0.5 * state.CEILING_HEIGHT;
        state.LANDING_DEPTH = state.BASE_SIZE / 3.0;
        state.RAMP_LENGTH = state.BASE_SIZE;
        state.RAMP_WIDTH = 0.5 * state.BASE_SIZE;
        state.RAMP_AXIAL_LENGTH = state.RAMP_LENGTH * Math.cos(state.RAMP_ANGLE * $3D.TO_RAD);
        state.RADIAL_SCALE = (0.5 * state.BASE_SIZE) / Math.sin(0.5 * state.STEP_ANGLE);
        state.FIXED_Y = -0.5 * state.WALL_THICKNESS;
        
        return state;
    }

    draw()
    {
        this.shader.uniforms.pulse.value = 0.35 * (1.0 + Math.sin(6.28 * this.scene.pulse));

        super.drawChildren();
    }

}
TankBase.NUM_BASES = 6;
TankBase.BASE_SIZE = 60.0;
TankBase.LEVEL_HEIGHT = 0.5 * TankBase.BASE_SIZE;
TankBase.NUM_FLOORS = 2; // 1;
TankBase.UV_SCALE = 0.1;
TankBase.U_OFFSET = 0.0;
TankBase.V_OFFSET = 0.0;

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class BulletFactory extends SceneNode
{
    constructor()
    {
        super();

        v3setXYZ(this.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.scale, 1.0, 1.0, 1.0);
        quatSetI(this.rot);

        this.time = 0.0;

        this.bullets = [];

        //this.storage = new Float32Array(this.bulletRecordSize() * this.maxBullets());
    }

    load()
    {
        this.mesh = this.scene.asset(MeshLoader.create("bullet.obj", 
        {
            cacheKey: "CyberBullet",
            transform: this._cubeToBulletTransform()
        }));
        this.shader = this.scene.asset(Shader.create(Shader));

        //this.shader = Shader.create(TextureShader);
        //this.shader = Shader.create(UVTestShader);
        // this.texture = TextureLoader.create("thick.png", $3D.gl.NEAREST);
    }

    _cubeToBulletTransform()
    {
        let transform = m4new();
        m4setScaleV3(transform, v3newXYZ(0.05, 0.05, 0.45));
        return transform;
    }

    createBullet(startPos, offset, inMat3, team)
    {
        let lifetime = 5.0;
        let endTime = this.time + lifetime;

        let pos = v3newV(startPos);
        v3add(pos, offset);
        
        let _mat3 = m3new();
        m3setM3(_mat3, inMat3);
        
        let vel = v3newXYZ(0.0, 0.0, -1.0);
        v3scale(vel, BulletFactory.BULLET_SPEED);
        v3eqTransformM3(vel, vel, _mat3);
        
        let endPos = v3new();
        v3setV(endPos, pos);
        v3addScaled(endPos, vel, lifetime);

        let bullet = {
            team: team,
            endTime: endTime,
            pos: pos,
            mat3: _mat3,
            vel: vel,
            endPos: endPos
        };

        this.bullets.push(bullet);

        return bullet;

        //$Logger.info("Created bullet #" + this.bullets.length);
    }

    update(dt)
    {
        this.time += dt;

        for (let i = 0; i < this.bullets.length; i++) 
        {
            let bullet = this.bullets[i];
            if (this.time >= bullet.endTime)
            {
                //$Logger.info("Removing bullet #" + (i+1));
                this.bullets.splice(i--, 1);
                // bullet.endPos
            }
            else
            {
                v3addScaled(bullet.pos, bullet.vel, dt);
            }
        }

        super.update(dt);
    }

    draw()
    {
        // super.draw();

        for (let i = 0; i < this.bullets.length; i++)
        {
            let bullet = this.bullets[i];

            m4setM3Pos(this.mat4, bullet.mat3, bullet.pos);

            //this.drawVec4[0] = bullet.color[0];
            //this.drawVec4[1] = bullet.color[1];
            //this.drawVec4[2] = bullet.color[2];

            let bulletColor = CyberTeam.getColorForTeam(bullet.team);
            v4setV(this.shader.uniforms.color.value, bulletColor);

            // m4setWorld(this.mat4, bullet.pos, bullet.rot, this.scale, this.origin);

            this.mesh.draw(this.mat4, this.shader);
        }
    }

    /*

    removeBullet()
    {

    }

    maxBullets() 
    {
        return 50;
    }

    bulletRecordSize()
    {
        return 32;
    }

    createBulletRecord(i)
    {

    }
    */
}

BulletFactory.BULLET_SPEED = 40.0;

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class CyberMenuBackground extends SceneNode
{
    constructor()
    {
        super();

        //this.cube = new SceneNode("MenuCube");
        v3setXYZ(this.pos, 0.0, 0.0, -4.0);
        v3setXYZ(this.scale, 3.0, 3.0, 1.0);
        v4setRGBA(this.color, 0.0, 0.0, 1.0, 1.0);

        this.time = 0.0;
    }

    load()
    {
        this.mesh = MeshPrimitives.create(MeshPrimitives.CUBE);
        this.texture = TextureLoader.create("thin.png");
        this.shader = Shader.create(CyberArenaShader);

        this.scene.asset(this.mesh);
        this.scene.asset(this.texture);
        this.scene.asset(this.shader);
    }

    draw()
    {
        this.shader.uniforms.pulse.value = 0.25 + 0.35 * (1.0 + Math.sin(6.28 * this.scene.pulse));
        super.draw();
    }
}

// 

// }

class CyberArenaMenuScene extends Scene
{
    constructor()
    {
        super();

        this.pulse = 0.0;
        this.pulseSpeed = 0.20;

        this.title = new TextNode("Title");
        this.title.fontSize = 96;
        this.title.centerX = true;
        this.title.centerY = false;
        this.title.x = $3D.screenWidth / 2.0;
        this.title.y = 0.0;
        this.title.style = "#ffffff";
        this.title.strokeStyle = "#00ff00";
        this.title.lineWidth = 3;
        this.title.text = "CyberTanks"

        this.subtitle = new TextNode("Subtitle");
        this.subtitle.fontSize = 52;
        this.subtitle.centerX = true;
        this.subtitle.centerY = false;
        this.subtitle.x = $3D.screenWidth / 2.0;
        this.subtitle.y = this.title.y + 108;
        this.subtitle.style = "#ffffff";
        this.subtitle.strokeStyle = "#ff00ef";
        this.subtitle.lineWidth = 1;
        this.subtitle.text = "ARENA";

        this.worldRoot.addChild(new CyberMenuBackground());
        this.uxRoot.addChild(this.title);
        this.uxRoot.addChild(this.subtitle);
    }

    load()
    {
        super.load();
    }

    start()
    {
        super.start();
    }

    update(dt)
    {
        this.pulse += this.pulseSpeed * dt;
        super.update(dt);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class PowerUp extends SceneNode
{
    constructor()
    {
        super();
    }
}
PowerUp.NONE = "none";
PowerUp.BOOST = "speed";
PowerUp.SHIELD = "shield";
PowerUp.RAPID = "rapid";
PowerUp.STEALTH = "ghost";
PowerUp.WALKER = "mech";
PowerUp.PLANE = "plane";

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class TankArenaScene extends Scene
{
    constructor()
    {
        super();

        this.pulse = 0.0;
        this.pulseSpeed = 0.2;

        this.arena = new TankBase();

        // let cyberTexture = TextureLoader.create("thick.png", $3D.gl.NEAREST);

        this.playerTank = new PlayerTank("Player1");
        v3setXYZ(this.playerTank.scale, 1.0, 1.0, 1.0);
        v3setXYZ(this.playerTank.pos, 0.0, TankBase.LEVEL_HEIGHT * (TankBase.NUM_FLOORS - 1) + 0.5, 0.0);

        this.bulletFactory = new BulletFactory();

        this.sceneCamera = new CyberCamera();
        this.sceneCamera.setTarget(this.playerTank, this.playerTank.hull, 12.0, -20.0, true);
        //this.sceneCamera = new InspectCamera();
        //this.sceneCamera = new FreeAxisNoClipCamera();

        this.worldRoot.addChild(this.arena);
        this.worldRoot.addChild(this.playerTank);
        this.worldRoot.addChild(this.bulletFactory);
        this.simRoot.addChild(this.sceneCamera);

        if ($Input.deviceSupportsTouch()) {
            this.uxRoot.addChild(new MobileOverlay());
        }

        // 
        $Bench.provideSubscenes([
            "none",
            "plane",
            "mech",
            "speed",
            "rapid",
            "ghost",
            "shield"
        ])
        // 
    }

    // 
    subscene(subscene)
    {
        this.playerTank.powerUp = subscene;
    }
    // 

    load()
    {
        super.load();
    }

    start()
    {
        super.start();
    }

    update(dt)
    {
        this.pulse += this.pulseSpeed * dt;

        super.update(dt);
    }

    draw()
    {
        super.draw();
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

// 
const CYBER_TANK_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec3 aNormal;
attribute vec2 aTexCoord;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec2 vTexCoord;
varying vec3 vNormal;
void main(void)
{
  vec4 world_pos = uWMatrix * vec4(aVertex, 1.0);

  vNormal = normalize(vec3(uWMatrix * vec4(aNormal, 0.0)));

  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 side = normalize(cross(vNormal, up));
  vTexCoord = ((vNormal[1] * vNormal[1]) > 0.2) ?
    vec2(world_pos[0], world_pos[2]) :
    vec2(dot(vec3(world_pos), side), dot(vec3(world_pos), up));
//    0.01 * vec2(vNormal[2] * world_pos[0] - vNormal[0] * world_pos[2], world_pos[1]);
  gl_Position = uPMatrix * uVMatrix * world_pos;
}`;


// 
const CYBER_TANK_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
uniform vec4 uLight1;
uniform float uAmbientLight;
varying vec2 vTexCoord;
void main(void)
{
  gl_FragColor = uColor * texture2D(uSampler, 0.02 * vTexCoord); // * vec4(lightness * vec3(uColor), uColor[3]);
}`;



class CyberTankShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = CYBER_TANK_VERTEX_SHADER;
        this.fragmentShaderSource = CYBER_TANK_FRAGMENT_SHADER;

        this.addAttribute("uv", "aTexCoord");
        this.addAttribute("normal", "aNormal");

        this.addUniform("texture", "uSampler", "1i", 0);
    }
}

// 

// }

// 
const CYBER_ARENA_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec3 aNormal;
attribute vec2 aTexCoord;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec2 vTexCoord;
varying vec3 vNormal;

void main(void)
{
  vec4 world_pos = uWMatrix * vec4(aVertex, 1.0);
  vNormal = mat3(uWMatrix) * aNormal;
  vTexCoord = aTexCoord;
  gl_Position = uPMatrix * uVMatrix * world_pos;
}
`;


// 
const CYBER_ARENA_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
uniform vec4 uLight1;
uniform float uPulse;
varying vec2 vTexCoord;

void main(void)
{
  vec4 color = texture2D(uSampler, vTexCoord) + 
               uPulse * texture2D(uSampler, 10.0 * vTexCoord);
  gl_FragColor = uColor * clamp(color, 0.0, 1.0);
}
`;



class CyberArenaShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = CYBER_ARENA_VERTEX_SHADER;
        this.fragmentShaderSource = CYBER_ARENA_FRAGMENT_SHADER;

        this.addAttribute("uv", "aTexCoord");
        this.addAttribute("normal", "aNormal");

        this.addUniform("texture", "uSampler", "1i", 0);
        this.addUniform("pulse", "uPulse", "1f", 0.0);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class CyberTank extends SceneNode
{
    constructor(name)
    {
        super(name);

        v3setXYZ(this.scale, 1.0, 1.0, 1.0);

        this.zoom = 1.0;
        this.mat3 = m3new();
        this.accel = v3new();
        this.rotv = 0.0;
        this.walkerPitch = 0.0;
        this.team = 0;
        this.health = CyberTank.STARTING_HEALTH;
        this.shootDelay = 0.0;
        this.thrust = CyberTank.BASE_THRUST;
        this.drag = CyberTank.BASE_DRAG;
        this.walkerAnimTime = 0.0;
        // this.rotSpeed = 2.0;
        this.maxSpeed = 100.0;
        this.maxSpeedSqr = (this.maxSpeed * this.maxSpeed);

        // tank hull
        this.hull = new SceneNode("CyberHull");
        this.hull.relative = true;
        this.hull.visible = true;
        this.addChild(this.hull);

        // shield bubble
        this.bubble = new SceneNode("ShieldBubble")
        //this.bubble.relative = true;
        this.bubble.visible = false;
        v3setXYZ(this.bubble.origin, 0.0, -0.2, 0.0);
        v3setXYZ(this.bubble.scale, 1.8, 1.8, 1.8);
        v3setXYZ(this.bubble.pos, 0.0, 0.0, 0.0);

        // cyber plane

        this.wing = new SceneNode("CyberWing");
        this.wing.relative = true;
        this.wing.visible = false;
        v3setXYZ(this.wing.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.wing.scale, 6.0, 0.10, 0.5);
        v3setXYZ(this.wing.pos, 0.0, 0.5, 0.0);
        this.addChild(this.wing);

        this.rotor1 = new SceneNode("CyberRotor1");
        this.rotor1.relative = true;
        this.rotor1.visible = false;
        v3setXYZ(this.rotor1.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.rotor1.scale, 1.5, 0.15, 0.025);
        v3setXYZ(this.rotor1.pos, -6.0, 0.5, -0.50);
        this.addChild(this.rotor1);

        this.rotor2 = new SceneNode("CyberRotor2");
        this.rotor2.relative = true;
        this.rotor2.visible = false;
        v3setXYZ(this.rotor2.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.rotor2.scale, 1.5, 0.15, 0.025);
        v3setXYZ(this.rotor2.pos, 6.0, 0.5, -0.50);
        this.addChild(this.rotor2);

        // cyber mech walker

        this.walkerBase = new SceneNode("CyberHullBase");
        this.walkerBase.relative = true;
        this.walkerBase.visible = false;
        v3setXYZ(this.walkerBase.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.walkerBase.scale, 0.8, 0.2, 1.0);
        v3setXYZ(this.walkerBase.pos, 0.0, -0.2, 0.0);
        this.hull.addChild(this.walkerBase);

        this.leg1a = new SceneNode("CyberLeg1A");
        this.leg1b = new SceneNode("CyberLeg1B");
        this.leg1b.relative = this.leg1a.relative = true;
        this.leg1b.visible = this.leg1a.visible = false;
        v3setXYZ(this.leg1a.origin, 0.0, 1.0, 0.0);
        v3setXYZ(this.leg1b.origin, 0.0, -1.0, 0.0);
        v3setXYZ(this.leg1a.scale, 0.15, 0.6, 0.2);
        v3setXYZ(this.leg1b.scale, 0.15, 0.6, 0.2);
        v3setXYZ(this.leg1a.pos, -1.0, -0.1, 0.0);
        v3setXYZ(this.leg1b.pos, -1.0, -2.5, 0.0);
        this.addChild(this.leg1a);
        this.addChild(this.leg1b);

        this.foot1 = new SceneNode("CyberFoot1");
        this.foot1.relative = true;
        this.foot1.visible = false;
        v3setXYZ(this.foot1.origin, 0.0, 1.0, 0.70);
        v3setXYZ(this.foot1.scale, 0.20, 0.10, 0.4);
        v3setXYZ(this.foot1.pos, -1.0, -2.5, 0.0);
        this.addChild(this.foot1);

        this.leg2a = new SceneNode("CyberLeg2A");
        this.leg2b = new SceneNode("CyberLeg2B");
        this.leg2b.relative = this.leg2a.relative = true;
        this.leg2b.visible = this.leg2a.visible = false;
        v3setXYZ(this.leg2a.origin, 0.0, 1.0, 0.0);
        v3setXYZ(this.leg2b.origin, 0.0, -1.0, 0.0);
        v3setXYZ(this.leg2a.scale, 0.15, 0.6, 0.2);
        v3setXYZ(this.leg2b.scale, 0.15, 0.6, 0.2);
        v3setXYZ(this.leg2a.pos, 1.0, -0.1, 0.0);
        v3setXYZ(this.leg2b.pos, 1.0, -2.5, 0.0);
        this.addChild(this.leg2a);
        this.addChild(this.leg2b);

        this.foot2 = new SceneNode("CyberFoot2");
        this.foot2.relative = true;
        this.foot2.visible = false;
        v3setXYZ(this.foot2.origin, 0.0, 1.0, 0.70);
        v3setXYZ(this.foot2.scale, 0.20, 0.10, 0.4);
        v3setXYZ(this.foot2.pos, 1.0, -2.5, 0.0);
        this.addChild(this.foot2);

        this.powerUpTime = 0.0;
        this.powerUp = PowerUp.NONE;
    }

    hullTransform()
    {
        let transform = m4new();
        let transformRot = quatNew();
        quatSetI(transformRot);
        quatRotateDegY(transformRot, -90.0);
        m4setRotQ(transform, transformRot);
        return transform;
    }

    load()
    {
        this.scene.blendRoot.addChild(this.bubble);

        this.texture = TextureLoader.create("thick.png", $3D.gl.NEAREST);
        this.shader = Shader.create(TextureShader);

        v4setV(this.color, CyberTeam.getColorForTeam(this.team));

        let boxModel = MeshPrimitives.create(MeshPrimitives.CUBE);

        let _this = this;
        this.walk((child) => {
            child.mesh = boxModel;
            child.shader = _this.shader;
            child.texture = _this.texture;
            v4setV(child.color, _this.color);
        }, DEFAULT, true);

        this.bubble.mesh = MeshGenerator.create(function(){}, {
            name: "CyberShieldBubble",
            method: MeshGenerator.METHOD_SPHERE,
            subdivisions: 1
        });

        //MeshPrimitives.create(MeshPrimitives.ICOSAHEDRON);
        this.bubble.mesh.wireframe = true;
        this.bubble.shader = Shader.create(Shader);
        this.bubble.texture = null;

        this.hull.mesh = MeshLoader.create("tank.obj", {
            cacheKey: "CyberTank",
            transform: this.hullTransform()
        });

        this.scene.asset(this.hull.mesh);
        this.scene.asset(this.shader);
        this.scene.asset(this.texture);
        this.scene.asset(boxModel);
        this.scene.asset(this.bubble.mesh);
        this.scene.asset(this.bubble.shader);
        //this.scene.asset(this.textureB);
    }

    get powerUp()
    {
        return this._powerUp;
    }

    set powerUp(ability)
    {
        const prevAbility = this._powerUp;
        if (ability !== prevAbility)
        {
            if (prevAbility === PowerUp.PLANE)
            {
                this.wing.visible = false;
                this.rotor1.visible = false;
                this.rotor2.visible = false;
                this.thrust = CyberTank.BASE_THRUST;
            }
            else if (prevAbility === PowerUp.WALKER)
            {
                this.walkerBase.visible = false;
                this.leg1b.visible = this.leg1a.visible = false;
                this.leg2b.visible = this.leg2a.visible = false;
                this.foot2.visible = this.foot1.visible = false;
                v3setXYZ(this.origin, 0.0, 0.0, 0.0);
                //v3setXYZ(this.hull.scale, 1.0, 1.0, 1.0);
                //v3setXYZ(this.hull.pos, 0.0, 0.0, 0.0);
                quatSetI(this.hull.rot);
                this.thrust = CyberTank.BASE_THRUST;
                this.drag = CyberTank.BASE_DRAG;
                this.zoom = 1.0;
            }
            else if (prevAbility === PowerUp.BOOST)
            {
                this.thrust = CyberTank.BASE_THRUST;
            }
            else if (prevAbility === PowerUp.SHIELD)
            {
                this.bubble.visible = false;
                if (this.health > CyberTank.STARTING_HEALTH) 
                {
                    this.health = CyberTank.STARTING_HEALTH;
                }
            }
            else if (prevAbility === PowerUp.STEALTH)
            {
                this.hull.mesh.wireframe = false;
            }

            this._powerUp = ability;

            if (ability === PowerUp.PLANE)
            {
                this.wing.visible = true;
                this.rotor1.visible = true;
                this.rotor2.visible = true;
                this.thrust = CyberTank.PLANE_THRUST;
            }
            else if (ability === PowerUp.WALKER)
            {
                this.walkerAnimTime = 0.0;
                this.walkerPitch = 0.0;
                this.walkerBase.visible = true;
                this.leg1b.visible = this.leg1a.visible = true;
                this.leg2b.visible = this.leg2a.visible = true;
                this.foot2.visible = this.foot1.visible = true;
                v3setXYZ(this.origin, 0.0, -2.5, 0.0);
                //v3setXYZ(this.hull.scale, 1.0, 1.0, 0.8);
                //v3setXYZ(this.hull.pos, 0.0, 0.20, 0.0);
                this.thrust = CyberTank.MECH_THRUST;
                this.drag = CyberTank.MECH_DRAG;
                this.zoom = 0.5;
            }
            else if (ability === PowerUp.SHIELD)
            {
                this.bubble.visible = true;
                this.health += CyberTank.SHIELD_HEALTH;
            }
            else if (ability === PowerUp.STEALTH)
            {
                this.hull.mesh.wireframe = true;
                this.powerUpTime = CyberTank.STEALTH_TIME;
            }
            else if (ability === PowerUp.BOOST)
            {
                this.thrust = CyberTank.BOOST_THRUST;
                this.powerUpTime = CyberTank.BOOST_TIME;
            }
            else if (ability === PowerUp.RAPID)
            {
                this.powerUpTime = CyberTank.RAPID_TIME;
            }
        }
    }

    update(dt)
    {
        // max speed:
        /*
        let lenSqr = v3len2(this.vel);
        if (lenSqr > this.maxSpeedSqr) {
            v3norm(this.vel);
            v3eqScaled(this.vel, this.vel, this.maxSpeed);
        }
        */

        v3addScaled(this.pos, this.vel, dt);
        v3addScaled(this.vel, this.accel, dt);
        v3addScaled(this.vel, this.vel, -this.drag * dt);
        quatRotateRadY(this.rot, this.rotv * dt);

        if (this.powerUp === PowerUp.PLANE)
        {
            let speed = v3len(this.vel) * dt;
            quatRotateRadZ(this.rotor1.rot, speed);
            quatRotateRadZ(this.rotor2.rot, -speed);
        }
        else if (this.powerUp === PowerUp.WALKER)
        {
            let speed = v3len(this.vel); // * dt;
            let walkFloat = 2.0 * this.walkerAnimTime - ((2.0 * this.walkerAnimTime) | 0);
            if (speed > 0.005 || (walkFloat > 0.08 && walkFloat < 0.92))
            {
                this.walkerAnimTime += dt;
                let a1 = 0.34 * (1 + Math.sin(6.283 * this.walkerAnimTime));
                let a2 = 0.34 * (1 + Math.sin(6.283 * (this.walkerAnimTime + 0.5)));
                let z1 = 0.70 * Math.sin(a1);
                let z2 = 0.70 * Math.sin(a2);
                quatSetRadX(this.leg1a.rot, a1);
                quatSetRadX(this.leg1b.rot, -0.20 * a1 - 0.05);
                quatSetRadX(this.foot1.rot, -0.20 * a1 - 0.05);
                quatSetRadX(this.leg2a.rot, a2);
                quatSetRadX(this.leg2b.rot, -0.20 * a2 - 0.05);
                quatSetRadX(this.foot2.rot, -0.20 * a2 - 0.05);
                v3setXYZ(this.leg1b.pos, -1.0, -2.5 + 0.8 * z1, -z1);
                v3setXYZ(this.foot1.pos, -1.0, -2.5 + 0.8 * z1, -z1);
                v3setXYZ(this.leg2b.pos, 1.0, -2.5 + 0.8 * z2, -z2);
                v3setXYZ(this.foot2.pos, 1.0, -2.5 + 0.8 * z2, -z2);
            }
            else
            {
                quatSetI(this.leg1a.rot);
                quatSetI(this.leg1b.rot);
                quatSetI(this.foot1.rot);
                quatSetI(this.leg2a.rot);
                quatSetI(this.leg2b.rot);
                quatSetI(this.foot2.rot);
                v3setXYZ(this.leg1b.pos, -1.0, -2.5, 0.0);
                v3setXYZ(this.foot1.pos, -1.0, -2.5, 0.0);
                v3setXYZ(this.leg2b.pos, 1.0, -2.5, 0.0);
                v3setXYZ(this.foot2.pos, 1.0, -2.5, 0.0);
            }
        }
        else if (this.powerUp === PowerUp.SHIELD)
        {
            this.bubble.color[3] = 0.20;
            v3setV(this.bubble.pos, this.pos);
            quatSetQ(this.bubble.rot, this.rot);
            if (this.health <= CyberTank.STARTING_HEALTH)
            {
                this.powerUp = PowerUp.NONE;
            }
        }
        else if (this.powerUp === PowerUp.BOOST
            || this.powerUp === PowerUp.RAPID 
            || this.powerUp === PowerUp.STEALTH)
        {
            if (this.powerUp === PowerUp.STEALTH)
            {

            }

            this.powerUpTime -= dt;
            if (this.powerUpTime <= 0.0) 
            {
                this.powerUp = PowerUp.NONE;
            }
        }

        super.update(dt);
    }
}
CyberTank.SHOOT_TIME = 0.25;
CyberTank.RAPID_FIRE_TIME = 0.10;
CyberTank.BASE_THRUST = 35.0;
CyberTank.PLANE_THRUST = 40.0;
CyberTank.MECH_THRUST = 20.0;
CyberTank.BOOST_THRUST = 70.0;
CyberTank.BASE_DRAG = 2.0;
CyberTank.MECH_DRAG = 4.0;
CyberTank.STARTING_HEALTH = 5;
CyberTank.SHIELD_HEALTH = 4;
CyberTank.STEALTH_TIME = 15.0;
CyberTank.BOOST_TIME = 10.0;
CyberTank.RAPID_TIME = 8.0;

// 

// }

class PlayerTank extends CyberTank
{
    constructor(name)
    {
        super(name);

        this.team = 1;

        this.currentCannon = 0;
        this.bulletOffset = v3new();
        this.bulletMat3 = m3new();
    }

    update(dt)
    {
        this.rotv = 0.0;
        v3setXYZ(this.accel, 0.0, 0.0, 0.0);

        // 

        if ($Input.keysHeld([$Input.CONSTANTS.K_UP, $Input.CONSTANTS.K_W]))
        {
            this.accel[2] -= 1.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_DOWN, $Input.CONSTANTS.K_S]))
        {
            this.accel[2] += 1.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A]))
        {
            this.rotv += 2.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D]))
        {
            this.rotv -= 2.0;
        }

        // 
        // 
        
        let touchJoy = $Input.touchRegionPosition($Input.CONSTANTS.V_JOYSTICK);
        let joyDist2 = touchJoy[0] * touchJoy[0] + touchJoy[1]*touchJoy[1];
        if (joyDist2 > 0.332)
        {
            this.rotv = -2.0 * touchJoy[0];
            this.accel[2] = touchJoy[1];
        }

        if (this.powerUp === PowerUp.WALKER)
        {
            if ($Input.keysHeld([
                    $Input.CONSTANTS.K_SHIFT,
                    $Input.CONSTANTS.K_LSHIFT,
                    $Input.CONSTANTS.K_RSHIFT])
                || $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON2))
            {
                let panning = this.accel[2];

                this.walkerPitch -= panning * dt; 

                if (this.walkerPitch > 0.70) this.walkerPitch = 0.70;
                if (this.walkerPitch < -0.50) this.walkerPitch = -0.50

                quatSetRadX(this.hull.rot, this.walkerPitch);

                this.accel[2] = 0.0;
            }
        }

        if (this.accel[2] > 0.0) 
        {
            this.accel[2] *= 0.46;
        }

        m3setM4(this.mat3, this.mat4);
        v3scale(this.accel, this.thrust);
        v3eqTransformM3(this.accel, this.accel, this.mat3);

        super.update(dt);

        $Net.send({
            type: "tank",
            team: this.team,
            power: this.powerUp,
            pos: this.pos,
            rot: this.rot,
            vel: this.vel,
            rotv: this.rotv,
            accel: this.accel,
            walkerPitch: this.walkerPitch
        }, "PlayerTank");

        if (this.shootDelay <= 0.0)
        {
            if ($Input.keyHeld($Input.CONSTANTS.K_SPACE) || 
                $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON1))
            {

                // pew pew
                m3setM4(this.bulletMat3, this.mat4);
                v3setXYZ(this.bulletOffset, 0.70 * this.currentCannon - 0.35, 0.35, -1.7);
                if (this.powerUp === PowerUp.WALKER)
                {
                    m3setRotQ($3D.temp.mat3, this.hull.rot);
                    m3setM3($3D.temp.mat3b, this.bulletMat3);
                    m3eqMultiply(this.bulletMat3, $3D.temp.mat3b, $3D.temp.mat3);
                    v3sub(this.bulletOffset, this.origin);
                    //v3add(this.bulletOffset, this.hull.pos)
                }
                v3eqTransformM3(this.bulletOffset, this.bulletOffset, this.bulletMat3);
                
                let bullet = this.scene.bulletFactory.createBullet(
                    this.pos, 
                    this.bulletOffset,
                    this.bulletMat3, 
                    this.team);

                $Net.send({
                    type: "bullet",
                    team: this.team,
                    pos: bullet.pos,
                    vel: bullet.vel,
                    mat3: bullet.mat3,
                    endPos: bullet.endPos
                }, false);

                this.shootDelay = (this.powerUp === PowerUp.RAPID ? 
                    CyberTank.RAPID_FIRE_TIME : 
                    CyberTank.SHOOT_TIME);
                this.currentCannon = (this.currentCannon + 1) % 2;
            }
        }
        else
        {
            this.shootDelay -= dt;
        }
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class CyberTeam
{
    static getColorForTeam(team)
    {
        return CyberTeam.TEAM_COLORS[team];
    }

    static getRandomTeam()
    {
        return $Noise.randint(0,CyberTeam.NUM_TEAMS-1);
    }
}
CyberTeam.NUM_TEAMS = 8;
CyberTeam.BOUNDARY_COLOR = v4newRGBA(0.0, 0.0, 1.0, 1.0);
CyberTeam.NEUTRAL_COLOR = v4newRGBA(0.0, 0.0, 1.0, 1.0);
CyberTeam.TEAM_COLORS = [
    v4newRGBA(1.0, 0.0, 0.0, 1.0),
    v4newRGBA(0.0, 1.0, 0.0, 1.0),
    v4newRGBA(0.0, 0.8, 1.0, 1.0),
    v4newRGBA(0.8, 0.0, 1.0, 1.0),
    v4newRGBA(1.0, 0.6, 0.0, 1.0),
    v4newRGBA(1.0, 1.0, 0.0, 1.0),
    v4newRGBA(1.0, 1.0, 1.0, 1.0),
    v4newRGBA(1.0, 0.0, 1.0, 1.0)
    //v4newRGBA(0.0, 0.0, 1.0, 1.0),
];

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class ChessBoard extends SceneNode
{
    constructor()
    {
        super("ChessBoard");

        v3setXYZ(this.scale, 8.0, 8.0, 1.0);
        quatSetDegX(this.rot, -90.0);
        //quatSetDegXYZ(this.rot, -90.0, 0.0, 0.0);
    }

    load()
    {
        $Noise.setSeed(1);

        this.texture = this.scene.asset(TextureGenerator.create(function (x, y) {
           let b = ((x * 8 | 0) ^ (y * 8 | 0)) & 0x1;
           let g = $Noise.randint(0, 10);
           let gg = g * g;
           return (b) ? [g, g, g] : [255 - gg, 255 - gg, 255 - gg];
        }));

        this.mesh = this.scene.asset(MeshPrimitives.create(MeshPrimitives.QUAD));
        
        this.shader = this.scene.asset(Shader.create(TextureShader));
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class ChessPiece extends SceneNode
{
    constructor(pieceType, pieceColor)
    {
        super(pieceType);

        if (pieceColor === "Black") {
            v4setRGBA(this.color, 0.2, 0.2, 0.2, 1.0);
        } else {
            v4setRGBA(this.color, 0.8, 0.8, 0.8, 1.0);
        }

        this.pieceType = pieceType;
    }

    load()
    {
        this.shader = this.scene.asset(Shader.create(NormalSpecularShader));

        let pieceType = this.pieceType;
        if (pieceType === "King") {
            this.mesh = ChessPiece.kingMesh();
        }
        else if (pieceType === "Queen") {
            this.mesh = ChessPiece.queenMesh();
        }
        else if (pieceType === "Bishop") {
            this.mesh = ChessPiece.bishopMesh();
        }
        else if (pieceType === "Knight") {
            this.mesh = ChessPiece.knightMesh();
        }
        else if (pieceType === "Rook") {
            this.mesh = ChessPiece.rookMesh();
        }
        else {
            this.mesh = ChessPiece.pawnMesh();
        }

        this.scene.asset(this.mesh);
    }

    // 
    // 

    // 
    // 
    // 
    // 
    // 

    // 

    static kingMesh()
    {
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        return MeshGenerator.create(function (vertex, uv, theta, y) {
            let s = 0.50 * (1.0 - y) + 0.10;
            if (y <= 0.10) {
                s = s + 0.15;
            }
            else if (y >= 0.50 && y <= 0.55) {
                s = s + 0.25;
            }
            else if (y >= 0.65 && y <= 0.79) {
                s = 0.8 * y - 0.1;
            }
            else if (y >= 0.87 && y <= 0.92) {
                if (Math.abs(Math.sin(theta)) > 0.90) {
                    s = 0.45;
                    vertex[2] *= 0.50;
                    vertex[1] += (y - 0.5*(0.87 + 0.92));
                }
            }
            vertex[0] *= 0.90 * s;
            vertex[1] *= 0.90 * 3.5;
            vertex[2] *= 0.90 * s;
            return;
        }, {
            name: "King",
            method: "CYLINDER",
            xsteps: 32,
            zsteps: 32,
            smoothing: ChessPiece.SMOOTHING
        })
    }

    static queenMesh()
    {
        // 
        // 
        // 
        // 
        // 
        // 
        return MeshGenerator.create(function (vertex, uv, theta, y) {
            let s = 0.50 * (1.0 - y) + 0.10;
            if (y <= 0.10) {
                s = s + 0.15;
            }
            else if (y >= 0.50 && y <= 0.55) {
                s = s + 0.25;
            }
            else if (y >= 0.70 && y <= 0.88) {
                s = 0.8 * y - 0.2;
            }
            vertex[0] *= 0.90 * s;
            vertex[1] *= 0.90 * 3.5;
            vertex[2] *= 0.90 * s;
            if (y >= 0.95) {
                vertex[1] *= 0.95;
            }
            return;
        }, {
            name: "Queen",
            method: "CYLINDER",
            xsteps: 32,
            zsteps: 32,
            smoothing: ChessPiece.SMOOTHING
        })
    }

    static bishopMesh()
    {
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        return MeshGenerator.create(function (vertex, uv, theta, y) {
            let s = 0.50 * (1.0 - y) + 0.10;
            if (y <= 0.10) {
                s = s + 0.15;
            }
            else if (y >= 0.45 && y <= 0.50) {
                s = s + 0.20;
            }
            else if (y >= 0.65 && y <= 0.95) {
                s = y - 0.80;
                s = 0.50 - 1.5 * Math.abs(s);
            }
            if (y >= 0.70 && y <= 0.90)
            {
                //let indent = Math.abs(Math.cos(1.0 + theta + 8.0 * y)) + 0.20;
                let angle = theta + 1.5;
                if (angle > 6.283) angle -= 6.283;
                if (angle < 0) angle += 6.283;
                let mirrorAngle = Math.abs(angle - 3.142);
                let indent = 1.0 - Math.abs(Math.sin(3.7 - 6.0 * y + mirrorAngle)) + 0.30;
                if (mirrorAngle > 1.0 && indent < s) {
                    s = indent;
                }
            }

            if (isNaN(theta)) {
                vertex[1] += 0.01;
            }

            vertex[0] *= 0.75 * s;
            vertex[1] *= 0.75 * 3.5;
            vertex[2] *= 0.75 * s;
            return;
        }, {
            name: "Bishop",
            method: "CYLINDER",
            xsteps: 32,
            zsteps: 32,
            smoothing: ChessPiece.SMOOTHING
        })
    }

    static knightMesh()
    {
        // 
        // 
        // 
        // 
        return MeshGenerator.create(function (vertex, uv, theta, y) {
            let s = 0.5;
            if (y <= 0.10) {
                s = 0.50 * (1.0 - y) + 0.10;
                s = s + 0.15;
            }
            else if (y <= 0.35)
            {
                let squash = (y - 0.20) / (0.35 - 0.20);
                vertex[0] *= squash * 0.50 + 1.0 * (1.0 - squash);
            }
            else
            {
                vertex[0] *= 0.50;
            }
            vertex[0] *= 0.90 * s;
            vertex[1] *= 0.80 * 3.5;
            vertex[2] *= 0.90 * s;
            return;
        }, {
            name: "Knight",
            method: "CYLINDER",
            xsteps: 32,
            zsteps: 32,
            smoothing: ChessPiece.SMOOTHING
        })
    }

    static rookMesh()
    {
        // 
        // 
        // 
        // 
        // 
        // 
        return MeshGenerator.create(function (vertex, uv, theta, y) {
            let s = 0.50 * (1.0 - y) + 0.10;
            if (y <= 0.10) {
                s = s + 0.15;
            }
            else if (y >= 0.65 && y <= 1.01) {
                s = 0.55;
                if (y >= 0.80)
                {
                    let ledge = Math.abs(Math.cos(0.8 + 2.0 * theta));

                    if (y > 0.90) {
                        vertex[1] -= 2.0 * (y - 0.90);
                        s *= 0.60;
                    }
                    
                    if (ledge < 0.7)
                    {
                        vertex[1] = 0.80;
                    }
                }
            }
            vertex[0] *= 0.80 * s;
            vertex[1] *= 0.70 * 3.5;
            vertex[2] *= 0.80 * s;
            return;
        }, {
            name: "Rook",
            method: "CYLINDER",
            xsteps: 32,
            zsteps: 32,
            smoothing: ChessPiece.SMOOTHING
        })
    }

    static pawnMesh()
    {
        // 
        // 
        // 
        // 
        // 
        // 

        return MeshGenerator.create(function (vertex, uv, theta, y) {
            let s = 0.80 * (1.0 - y) + 0.10;
            if (y <= 0.10) {
                s = s + 0.15;
            }
            else if (y >= 0.70) {
                s = (y - 0.85);
                s = 0.60 - 10.0 * s * s;
            }
            vertex[0] *= 0.50 * s;
            vertex[1] *= 0.50 * 3.5;
            vertex[2] *= 0.50 * s;

            if (isNaN(theta)) {
                vertex[1] += 0.08;
            }

            return;
        }, {
            name: "Pawn",
            method: "CYLINDER",
            xsteps: 32,
            zsteps: 32,
            smoothing: ChessPiece.SMOOTHING
        });
    }
}

ChessPiece.SMOOTHING = MeshGenerator.SMOOTHING_FLAT;
//ChessPiece.SMOOTHING = MeshGenerator.SMOOTHING_SMOOTH;

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class ChessScene extends Scene
{
    constructor()
    {
        super();

        this.board = new ChessBoard();
        this.worldRoot.add(this.board);

        this.chessPieces = [];

        let sides = ["White", "Black"]
        let pieceNames = ["Rook", "Knight", "Bishop", "King", "Queen", "Bishop", "Knight", "Rook"];

        for (let x = 0; x < 8; x++)
        {
            for (let i = 0; i < 2; i++)
            {
                let side = sides[i];

                let pawn = new ChessPiece("Pawn", side);
                v3setXYZ(pawn.pos, 2.0*x - 7.0, 0.0, -5.0 + 10.0 * i);
                this.board.addChild(pawn);

                let piece = new ChessPiece(pieceNames[x], side);
                v3setXYZ(piece.pos, 2.0*x - 7.0, 0.0, -7.0 + 14.0 * i);
                this.board.addChild(piece);

                this.chessPieces.push(piece, pawn);
            }
        }

        this.sceneCamera = new OrbitCamera();
        //this.sceneCamera.distance = 20.0;
        //v3setXYZ(this.sceneCamera.orbitPoint, 0.0, -2.0, 0.0);
        this.simRoot.add(this.sceneCamera);
    }

    load() 
    {
        super.load();
    }

    start()
    {
        super.start();
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class Building extends SceneNode
{
    constructor(name, scene)
    {
        super(name, scene);
        v3setXYZ(this.pos, 0.0, 0.0, 0.0);
        v3setXYZ(this.origin, 0.0, -1.0, 0.0);
        v3setXYZ(this.scale, 0.5, 0.5, 0.5);
        v4setRGBA(this.color, 0.2, 0.5, 1.0, 1.0);
    }

    load()
    {
        //this.mesh = MeshPrimitives.create(MeshPrimitives.QUAD);
        //this.texture = TextureLoader.create("test.png");
        this.mesh = this.scene.asset(MeshLoader.create("cube.obj"));
        this.shader = this.scene.asset(Shader.create(NormalColorShader));
    }

    draw()
    {
        super.draw();
    }
}

// 

// }

class CityScene extends Scene
{
    constructor()
    {
        super();

        $Noise.setSeed(0);   

        for (let z = 0; z < 10; z++)
        {
            for (let x = 0; x < 10; x++)
            {
                let cube = new Building();
                v3setXYZ(cube.pos, 2.0 * x - 9.0, 0.0, 2.0 * z - 9);
                v4setRGBA(cube.color, $Noise.random(0.5) + 0.5, $Noise.random(0.5) + 0.5, $Noise.random(0.5) + 0.5, 1.0);
                cube.scale[1] = $Noise.random(7.0) + 1.0;

                this.worldRoot.addChild(cube);
            }
        }

        //this.cube = new SpinningCube();
        //this.worldRoot.addChild(this.cube);

        //this.sceneCamera = new GymbalCamera();
        //this.sceneCamera = new FreeAxisNoClipCamera();
        this.sceneCamera = new OrbitCamera();
        v3setXYZ(this.sceneCamera.orbitPoint, 0.0, 10.0, 0.0);
        this.sceneCamera.distance = 20.0;
        //this.sceneCamera.rotateSpeed = 2.0;
        //this.sceneCamera = new SceneNode();
        v3setXYZ(this.sceneCamera.pos, 0.0, 10.0, 20.0);

        //v3setXYZ(this.sceneCamera.pos, 0.0, 0.0, -10.0);
        this.simRoot.addChild(this.sceneCamera);
    }

    load()
    {
        super.load();
    }

    start()
    {
        super.start();
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class BlanketNode extends SceneNode
{
    constructor(name)
    {
        super(name);

        this.solidContacts = [];
        this.constraints = [];

        this.gravity = v3newXYZ(0.0, -1.5, 0.0);
        this.springForce = v3newXYZ(0.0, 0.0, 0.0);
    }

    addSolidContact(solid)
    {
        this.solidContacts.push(solid);
    }

    addLinearConstraint(body)
    {
        this.constraints.push(body);
    }

    clearForces()
    {
        v3setXYZ(this.springForce, 0.0, 0.0, 0.0);
    }

    resolveConstraints(dt)
    {
        const k = 0.2;

        const minDist = 0.195;
        const maxDist = 0.205;
        //const minDistSqr = minDist * minDist;
        //const maxDistSqr = maxDist * maxDist;

        let delta = v3new();
        let v = v3new();

        for (let constraint of this.constraints)
        {
            v3eqSub(delta, constraint.pos, this.pos);
            //let distSqr = v3len2(delta);
            let dist1 = v3norm(delta);

            if (dist1 > maxDist)
            {
                // non stretching constraint
                v3addScaled(this.pos, delta, 0.5 * (dist1 - maxDist));
                v3addScaled(constraint.pos, delta, -0.5 * (dist1 - maxDist));

                // arrest velocity
                
                v3setV(v, this.vel);
                let v1 = v3norm(v);
                v3addScaled(this.vel, delta, -2.0 * dt * v1 * v3dot(v, delta));
                v3setV(v, constraint.vel);
                let v2 = v3norm(v);
                v3addScaled(constraint.vel, delta, -2.0 * dt * v2 * v3dot(v, delta));
                
                //v3addScaled(this.springForce, delta, k);

                // spring force together
                //v3addScaled(this.springForce, delta, k * 0.5 * (dist1 - maxDist));
                //v3addScaled(constraint.springForce, delta, k * -0.5 * (dist1 - maxDist));
            }
            /*
            else if (dist1 < minDist)
            {
                // non intersection constraint
                v3addScaled(this.pos, delta, 0.5 * (dist1 - minDist));
                v3addScaled(constraint.pos, delta, -0.5 * (dist1 - minDist));

                // spring force apart
                //v3addScaled(this.springForce, delta, k * 0.5 * (dist1 - minDist));
                //v3addScaled(constraint.springForce, delta, k * -0.5 * (dist1 - minDist));
            }
            */
        }
    }

    resolveSolidContacts(dt)
    {
        let delta = v3new();

        for (let contact of this.solidContacts)
        {
            v3eqSub(delta, this.pos, contact.pos);
            //let distSqr = v3len2(delta);
            let desiredDist = /*this.scale[0] +*/ 0.04 + contact.scale[0];
            //let desiredDistSqr = desiredDist * desiredDist;

            let actualDist = v3norm(delta);

            if (Math.abs(actualDist - desiredDist) < 5e-3)
            {
                // restoring force against gravity
                v3addScaled(this.springForce, this.gravity, Math.min(v3dot(this.gravity, delta), 0.0))
            }

            if (actualDist < desiredDist)
            {
                // non-intersection
                v3addScaled(this.pos, delta, (desiredDist - actualDist));
                
                // kinetic dissipation
                v3addScaled(this.vel, delta, -v3dot(this.vel, delta));

                // surface friction
                v3scale(this.vel, 1.0 - 0.05 * dt);
            }
        }

        // ground plane
        if (this.pos[1] < 0.0) 
        {
            this.pos[1] = 0.0;
            this.vel[1] = 0.0;

            // surface friction
            //v3scale(this.vel, 1.0 - 0.99 * dt);
            v3scale(this.vel, 0.0);
        }
    }

    update(dt)
    {
        v3addScaled(this.vel, this.springForce, dt);
        v3addScaled(this.vel, this.gravity, dt);
        v3addScaled(this.pos, this.vel, dt);

        // drag to reduce energy
        v3addScaled(this.vel, this.vel, -dt * 0.15);

        super.update(dt);
    }

    draw()
    {

    }
}

// 

// }

class Blanket extends SceneNode
{
    constructor(name)
    {
        super(name);

        this.GRID_WIDTH = 11;
        this.GRID_DEPTH = 11;

        this.nodeGrid = [];

        this.maxLen = 0.2;
        this.maxLenSqr = this.maxLen * this.maxLen;

        for (let x = 0; x < this.GRID_WIDTH; x++)
        {
            let n = this.nodeGrid.length;
            this.nodeGrid.push([]);

            for (let z = 0; z < this.GRID_DEPTH; z++)
            {
                let xx = 0.5 + x - (this.GRID_WIDTH / 2);
                let zz = -0.4 + z - (this.GRID_DEPTH / 2);
                let p = new BlanketNode("Point");
                v3setXYZ(p.pos, 0.2 * xx, 3.0, 0.2 * zz);
                v3setXYZ(p.scale, 0.05, 0.05, 0.05);
                this.nodeGrid[n].push(p);
                
                this.addChild(p);
            }
        }

        for (let x = 0; x < this.GRID_WIDTH; x++)
        {
            for (let z = 0; z < this.GRID_DEPTH; z++)
            {
                let node = this.nodeGrid[x][z];
                if (x > 0) {
                    node.addLinearConstraint(this.nodeGrid[x-1][z]);
                }
                if (z > 0) {
                    node.addLinearConstraint(this.nodeGrid[x][z-1]);
                }
                if (x < this.nodeGrid.length - 1) 
                {
                    node.addLinearConstraint(this.nodeGrid[x+1][z]);
                }
                if (z < this.nodeGrid[x].length - 1)
                {
                    node.addLinearConstraint(this.nodeGrid[x][z+1]);
                }
            }
        }
    }

    load()
    {
        this.mesh = MeshGenerator.create(function (vertex, uv, x, z) {
            return;
        }, {
            name: "ClothBlanket",
            method: "PLANE",
            xsteps: this.GRID_WIDTH - 1,
            zsteps: this.GRID_DEPTH - 1,
            bufferMode: $3D.gl.DYNAMIC_DRAW,
            doubleSided: true
        });

        this.texture = TextureGenerator.create(function (x, y) {
            let c = 20 * Math.sin(x * 32.0) * Math.cos(y * 32.0);
            let g = 150 + c;
            return [0.7 * g, 0.8 * g, 1.0 * g];
        });

        // this.shader = Shader.create(Shader);
        this.shader = Shader.create(TextureShader);
        // this.shader = Shader.create(NormalTestShader);
        // this.shader = Shader.create(NormalColorShader);

        this.scene.asset(this.mesh);
        this.scene.asset(this.texture);
        this.scene.asset(this.shader);

        let debugRender = true;

        let pointMesh, pointShader;

        if (debugRender) 
        {
            pointMesh = MeshPrimitives.create(MeshPrimitives.ICOSAHEDRON);
            pointShader = Shader.create(Shader);

            this.scene.asset(pointMesh);
            this.scene.asset(pointShader);

            for (let x = 0; x < this.nodeGrid.length; x++)
            {
                for (let z = 0; z < this.nodeGrid[x].length; z++)
                {
                    let node = this.nodeGrid[x][z];
                    node.mesh = pointMesh;
                    node.shader = pointShader;
                }
            }
        }
    }

    addSolidContact(b)
    {
        this.walk(function (child) {
            if (child.addSolidContact) {
                child.addSolidContact(b);
            }
        }, DEFAULT, true);
    }

    update(dt)
    {
        super.update(dt);

        this.walk(function (child) {
            child.clearForces();
        }, DEFAULT, true);

        this.walk(function (child) {
            child.resolveConstraints(dt);
        }, DEFAULT, true);

        this.walk(function (child) {
            child.resolveSolidContacts(dt);
        }, DEFAULT, true);

        this.updateBlanketMesh();
    }

    updateBlanketMesh()
    {
        let v = 0;
        for (let x = 0; x < this.GRID_WIDTH; x++)
        {
            for (let z = 0; z < this.GRID_DEPTH; z++)
            {
                let np = this.nodeGrid[z][x].pos;
                this.mesh.geometry.vertices[v] = np[0];
                this.mesh.geometry.vertices[v+1] = np[1];
                this.mesh.geometry.vertices[v+2] = np[2];
                v += 3;
            }
        }
        this.mesh.updateBuffer();
    }

    draw()
    {
        // this.mesh.computeSmoothNormals();


        super.draw();
    }
}

// 

// }


class ClothDemoScene extends Scene
{
    constructor()
    {
        super();

        $Noise.setSeed(0);

        this.blanket = new Blanket(); // SceneNode("Blanket");

        this.sphereNode = new SceneNode("SphereNode");
        const sphereScale = 1.1;
        v3setXYZ(this.sphereNode.pos, 0.0, 1.3, 0.0);
        v3setXYZ(this.sphereNode.scale, sphereScale, sphereScale, sphereScale);

        this.blanket.addSolidContact(this.sphereNode);

        this.ground = new SceneNode("Ground");
        v3setXYZ(this.ground.origin, 0.0, 1.0, 0.0);
        v3setXYZ(this.ground.scale, 10.0, 1.0, 10.0);
        v3setXYZ(this.ground.pos, 0.0, -0.02, 0.0);
        v4setRGBA(this.ground.color, 0.2, 0.2, 0.2, 1.0);

        this.sceneCamera = new OrbitCamera();
        this.sceneCamera.distance = 10.0;
        this.sceneCamera.pitch = 30.0;

        this.simRoot.addChild(this.sceneCamera);
        this.worldRoot.addChild(this.sphereNode);
        this.worldRoot.add(this.blanket);
        this.worldRoot.add(this.ground);
    }

    load()
    {
        super.load();

        let sphere = MeshGenerator.create(function() {}, {
            name: "Sphere",
            method: "SPHERE",
            subdivisions: 3
        });
        //let king = ChessPiece.kingMesh();

        this.sphereNode.mesh = sphere;
        this.sphereNode.shader = Shader.create(NormalTestShader);

        this.ground.mesh = MeshPrimitives.create(MeshPrimitives.CUBE);
        this.ground.shader = Shader.create(Shader);

        this.asset(this.ground.shader);
        this.asset(this.ground.mesh);
        this.asset(this.sphereNode.shader);
        this.asset(sphere);
    }

    start()
    {
        super.start();
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class SpinningMesh extends SceneNode
{
    constructor(name)
    {
        super(name);

        this.rotSpeed = v3newXYZ(0.0, 5.0, 1.0);
        this.time = 0.0;
    }

    update(dt)
    {
        this.time += dt;

        v3eqScaled($3D.temp.vec3, this.rotSpeed, this.time);
        let r = $3D.temp.vec3;
        quatSetDegXYZ(this.rot, r[0], r[1], r[2]);

        super.update(dt);
    }
}

// 

// }

class SpinningTriangle extends SpinningMesh
{
    constructor(name)
    {
        super(name);
        v3setXYZ(this.pos, 0.0, 0.0, -10.0);
        v3setXYZ(this.scale, 5.0, 5.0, 5.0);
        v4setRGBA(this.color, 1.0, 1.0, 1.0, 1.0);
        v3setXYZ(this.rotSpeed, 0.0, 0.0, 10.0);
    }

    load()
    {
        this.mesh = this.scene.asset(MeshPrimitives.create(MeshPrimitives.TRIANGLE));
        this.texture = this.scene.asset(TextureLoader.create("test.png"));
        this.shader = this.scene.asset(Shader.create(TextureShader));
        //this.shader = this.scene.asset(Shader.create(UVTestShader));
    }
}

// 

// }


class SpinningTriangleScene extends Scene
{
    constructor()
    {
        super();

        this.tri = new SpinningTriangle();
        this.worldRoot.addChild(this.tri);
        this.sceneCamera = new SceneNode();
        this.simRoot.addChild(this.sceneCamera);
    }

    start()
    {
        super.start();
    }
}

// 

// }

class SpinningQuad extends SpinningMesh
{
    constructor(name)
    {
        super(name);

        v3setXYZ(this.pos, 0.0, 0.0, -10.0);
        v3setXYZ(this.scale, 3.0, 3.0, 3.0);
        v4setRGBA(this.color, 0.9, 0.9, 0.9, 1.0);
        v3setXYZ(this.rotSpeed, 1.0, 5.0, -10.0);
    }

    load()
    {
        this.mesh = this.scene.asset(MeshPrimitives.create(MeshPrimitives.QUAD));
        this.shader = this.scene.asset(Shader.create(TextureShader));
        this.texture = this.scene.asset(TextureLoader.create("test.png"));
        //TextureGenerator.create(TextureGenerator.exampleGenerator());
    }
}

// 

// }

class SpinningQuadScene extends Scene
{
    constructor()
    {
        super();        

        this.worldRoot.addChild(new SpinningQuad());
        this.sceneCamera = new SceneCamera();
        this.simRoot.addChild(this.sceneCamera);
    }
}

// 

// }

class SpinningCube extends SpinningMesh
{
    constructor(name, scene)
    {
        super(name, scene);
        v3setXYZ(this.scale, 2.0, 2.0, 2.0);
        v4setRGBA(this.color, 0.6, 0.7, 0.6, 1.0);
        v3setXYZ(this.rotSpeed, 1.0, 5.0, 10.0);
    }

    load()
    {
        this.mesh = this.scene.asset(MeshLoader.create("cube.obj"));
        this.shader = this.scene.asset(Shader.create(TextureShader));
        this.texture = this.scene.asset(TextureLoader.create("test.png"));
    }

    update(dt)
    {
        let scale = (Math.sin(this.time) + 1.0) + 1.5;
        v3setXYZ(this.scale, scale, scale, scale);
        super.update(dt);
    }
}

// 

// }

class SpinningCubeScene extends Scene
{
    constructor()
    {
        super();        

        this.cube = new SpinningCube();
        this.worldRoot.addChild(this.cube);

        this.sceneCamera = new InspectCamera(); //new SceneCamera();
        v3setXYZ(this.sceneCamera.pos, 0.0, 0.0, 10.0);
        this.simRoot.addChild(this.sceneCamera);
    }
}

// 

// }

class TankPreviewScene extends Scene
{
    constructor()
    {
        super();

        $Noise.setSeed(0);

        this.tank = new SceneNode("Tank");
        v3setXYZ(this.tank.scale, 1.0, 1.0, 1.0);
        v3setXYZ(this.tank.pos, 0.0, 0.0, 0.0);
        v4setRGBA(this.tank.color, 0.0, 1.0, 0.0, 1.0);

        this.ground = new SceneNode("Ground");
        v3setXYZ(this.ground.scale, 100.0, 1.0, 100.0);
        quatSetDegXYZ(this.ground.rot, 0.0, 0.0, 0.0);
        v4setRGBA(this.ground.color, 0.0, 0.0, 1.0, 1.0);
        v3setXYZ(this.ground.pos, 0.0, -11.0, 0.0);

        this.box = new SceneNode("Box");
        v4setRGBA(this.box.color, 1.0, 0.0, 1.0, 1.0);
        v3setXYZ(this.box.pos, 0.0, -5.0, 0.0);
        v3setXYZ(this.box.scale, 5.0, 5.0, 5.0);

        //for (let i = 0; i < 5; i++) {
        //    let box = this.box.clone();
        //    v3setXYZ(box.pos, 20 * $Noise.randint(0,10) - 100, box.pos[1], 20 * $Noise.randint(0, 10) - 100);
        //}

        //this.sceneCamera = new GymbalCamera();
        this.sceneCamera = new OrbitCamera();
        this.sceneCamera.distance = 30.0;
        v3setXYZ(this.sceneCamera.orbitPoint, 0.0, -3.0, 0.0);
        v3setXYZ(this.sceneCamera.pos, 0.0, 0.0, 10.0);

        this.worldRoot.addChild(this.tank);
        this.worldRoot.addChild(this.ground);
        this.worldRoot.addChild(this.box);
        this.simRoot.addChild(this.sceneCamera);
    }

    load()
    {
        super.load();

        let cyberTexture = this.asset(TextureLoader.create("thick.png", $3D.gl.NEAREST));

        let transform = m4new();
        let transformRot = quatNew();
        quatSetI(transformRot);
        quatRotateDegY(transformRot, -90.0);
        m4setRotQ(transform, transformRot);

        this.tank.mesh = this.asset(MeshLoader.create("tank.obj", transform));
        this.tank.shader = this.asset(Shader.create(TextureShader));
        this.tank.texture = cyberTexture;

        this.ground.mesh = this.asset(MeshLoader.create("cube.obj"));  //MeshPrimitives.create(MeshPrimitives.QUAD);
        this.ground.shader = this.asset(Shader.create(TextureShader));
        this.ground.texture = cyberTexture;

        this.box.mesh = this.asset(MeshLoader.create("cube.obj"));
        this.box.shader = this.asset(Shader.create(TextureShader));
        this.box.texture = cyberTexture;
    }

    start()
    {
        super.start();
    }
}

// 

// }

class StaticCube extends SceneNode
{
    constructor(name, scene)
    {
        super(name, scene);

        v3setXYZ(this.pos, 0.0, 0.0, 0.0);
        v3setXYZ(this.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.scale, 0.5, 0.5, 0.5);
        v4setRGBA(this.color, 0.2, 0.5, 1.0, 1.0);
        this.t = 0.0;
    }

    load()
    {
        this.mesh = this.scene.asset(MeshLoader.create("cube.obj"));
        this.shader = this.scene.asset(Shader.create(NormalTestShader));
    }
}

// 

// }

class StaticCubeScene extends Scene
{
    constructor()
    {
        super();

        $Noise.setSeed(0);

        for (let z = 0; z < 10; z++)
        {
            for (let x = 0; x < 10; x++)
            {
                let cube = new StaticCube();
                v3setXYZ(cube.pos, 2.0 * x - 9.0, 2.0 * z - 9, 0.0);
                v4setRGBA(cube.color, $Noise.random(0.5) + 0.5, $Noise.random(0.5) + 0.5, $Noise.random(0.5) + 0.5, 1.0);
                quatSetDegXYZ(cube.rot, z * 18, x * 18, 0.0);
                v3setXYZ(cube.scale, 0.5, 0.5, 0.5);
                this.worldRoot.addChild(cube);
            }
        }

        this.sceneCamera = new GymbalCamera();
        //this.sceneCamera = new FreeAxisNoClipCamera();
        v3setXYZ(this.sceneCamera.pos, 0.0, 1.0, 20.0);

        this.simRoot.addChild(this.sceneCamera);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class VisualizerNode extends SceneNode
{
    constructor()
    {
        super();
        this.pos[2] = 0.5;
        this.time = 0.0;
    }

    load()
    {
        this.mesh = this.scene.asset(MeshPrimitives.create(MeshPrimitives.QUAD));
        this.shader = this.scene.asset(Shader.create(VisualizerShader));
        //this.shader = Shader.create(TextureShader);
        this.texture = this.scene.asset(TextureGenerator.create(function (x, y) {
           let g = Math.cos(2 * x * 6.28) * Math.sin(2 * y * 6.28);
           g = 255 * (0.5 + g * 0.5);
           return [g, g, g];
        }));
    }

    update(dt) 
    {
        this.time += dt;

        super.update(dt);
    }

    draw()
    {
        this.shader.uniforms.time.value = this.time;

        super.draw();
    }
}

// 

// }

class MusicTestScene extends Scene
{
    constructor()
    {
        super();

        let visualizer = new VisualizerNode("Visualizer");

        this.sceneCamera = new SceneCamera();
        this.sceneCamera.pos[2] = 3.0;

        if (!$Audio.enabled) {
            let text = new TextNode("text");
            text.setSize(0.0, 0.0, 200.0, 20.0);
            text.updateText("Click Here To Enable Audio");
            this.uxRoot.addChild(text);
        }

        this.worldRoot.add(visualizer);
        this.simRoot.add(this.sceneCamera);

        this.concert = new Concert();
    }

    loadAudio()
    {
        this.createInstruments();
    }

    load()
    {
        this.createSongs();

        $Audio.runOnStart(this.loadAudio.bind(this));

        super.load();
    }

    unload()
    {
        super.unload();

        if (this.chipstrument) {
            this.chipstrument.stop();
        }
        if (this.bassdrum) {
            this.bassdrum.stop();
        }
        if (this.snaredrum) {
            this.snaredrum.stop();
        }
        if (this.synth) {
            this.synth.stop();
        }
        if (this.cyberinstrument1) {
            this.cyberinstrument1.stop();
        }
        if (this.cyberinstrument2) {
            this.cyberinstrument2.stop();
        }
    }

    createInstruments()
    {
        this.noise = this.getNoiseBuffer();

        this.cyberinstrument1 = new MusicInstrument(
            [{
                type: $Audio.CONSTANTS.TRIANGLE,
                freq: 444,
                freqExp: 440,
                vol: 0.75
            },
            {
                type: $Audio.CONSTANTS.SQUARE,
                freq: 220,
                freqExp: 220,
                vol: 0.25
            }],
            {
                attackVol: 0.50,
                sustainVol: 0.75,
                attackTime: 80,
                decayTime: 80,
                sustainTime: 120,
                releaseTime: 60
            }
        );
        this.cyberinstrument2 = new MusicInstrument(
            [{
                type: $Audio.CONSTANTS.TRIANGLE,
                freq: 444,
                freqExp: 440,
                vol: 0.75
            }],
            {
                attackVol: 0.25,
                sustainVol: 0.50,
                attackTime: 80,
                decayTime: 80,
                sustainTime: 120,
                releaseTime: 60
            }
        );

        this.chipstrument = new MusicInstrument( // monophonic
            [{
                type: $Audio.CONSTANTS.TRIANGLE,
                freq: 441,
                freqExp: 439,
                vol: 0.46
            },
            {
                type: $Audio.CONSTANTS.SINE,
                freq: 879,
                freqExp: 881,
                vol: 0.06
            },
            {
                type: $Audio.CONSTANTS.TRIANGLE,
                freq: 432,
                freqExp: 433,
                vol: 0.15
            },
            {
                type: $Audio.CONSTANTS.TRIANGLE,
                freq: 450,
                freqExp: 449,
                vol: 0.15
            }],
            {
                attackVol: 0.6,
                sustainVol: 0.5,
                attackTime: 100,
                decayTime: 60,
                sustainTime: 80,
                releaseTime: 160
            }
        );

        //let songMaker = new Song(120, 4);

        this.synth = new MusicInstrument(
            [{
                type: $Audio.CONSTANTS.TRIANGLE,
                freq: 440.5,
                freqExp: 439.5,
                vol: 0.80
            }
            ],
            {
                attackVol: 0.75,
                sustainVol: 0.55,
                attackTime: 80,
                decayTime: 80,
                sustainTime: 120,
                releaseTime: 60
            }
        );

        this.bassdrum = new MusicInstrument(
            [{
                type: $Audio.CONSTANTS.TRIANGLE,
                freq: 160,
                freqExp: 6,
                vol: 0.50
            },
            {
                type: $Audio.CONSTANTS.SINE,
                freq: 140,
                freqExp: 6,
                vol: 0.50
            }],
            {
                attackVol: 0.8,
                sustainVol: 0.8,
                attackTime: 40,
                decayTime: 40,
                sustainTime: 0,
                releaseTime: 80
            }
        );

        this.snaredrum = new MusicInstrument(
            [{
                type: $Audio.CONSTANTS.BUFFER,
                freq: 440,
                freqExp: 440,
                vol: 0.20,
                buffer: this.noise
            }],
            {
                attackVol: 0.4,
                sustainVol: 0.3,
                attackTime: 40,
                decayTime: 20,
                sustainTime: 0,
                releaseTime: 80
            }
        );
    }

    getNoiseBuffer()
    {
        let noiseBuffer = $Audio.createBuffer(0.5, 20000);
        let sampleData = noiseBuffer.getChannelData(0);
        for (let i = 0; i < sampleData.length; i++)
        {
            let rand = Math.random();
            sampleData[i] = 1.6 * (rand * rand) - 0.8;
        }
        return noiseBuffer;
    }

    createSongs()
    {
        // do music stuff here
        // this.key = new MusicKey("C", "Major");

        $Noise.setSeed(97);

        let TS44BPM100 = new Song(100, 4);
        this.bassbeat = TS44BPM100.compose()
            .repeatBegin()
            .quarter("A4")
            .quarter("A4")
            .quarter("A4")
            .quarter("A4")
            .repeat(4)
            .fine();

        this.snarebeat = TS44BPM100.compose()
            .repeatBegin()
            .quarter("rest")
            .quarter("C")
            .quarter("rest")
            .quarter("C")
            .repeat(4)
            .fine();

        let TS44BPMB160 = new Song(152, 4, new MusicKey("E", "minor"));
        TS44BPMB160.compose();
        TS44BPMB160.repeatBegin();
        for (let i = 0; i < 16; i++)
        {
            let note = (10 * $Noise.random() - 5) | 0;
            TS44BPMB160.quarter(note);
        }
        TS44BPMB160.repeat(2);
        this.synthsong = TS44BPMB160.fine();

        TS44BPMB160.compose()
            .repeatBegin()
            .eighth("kick")
            .eighth("kick")
            .eighth("REST")
            .eighth("kick")
            .eighth("snare")
            .eighth("REST")
            .eighth("kick")
            .eighth("kick")
            .eighth("REST")
            .eighth("REST")
            .eighth("kick")
            .eighth("kick")
            .eighth("snare")
            .eighth("REST")
            .eighth("REST")
            .eighth("REST")
            .repeat(3);
        TS44BPMB160
            .eighth("kick")
            .eighth("kick")
            .eighth("kick")
            .eighth("kick")
            .eighth("snare")
            .eighth("REST")
            .eighth("kick")
            .eighth("kick")
            .eighth("REST")
            .eighth("REST")
            .eighth("kick")
            .eighth("kick")
            .eighth("snare")
            .eighth("kick")
            .eighth("snare")
            .eighth("REST")
        this.synthbeat = TS44BPMB160.fine();

        let TS44BPMB120 = new Song(120, 4);
        this.ode = TS44BPMB120.compose()
            .repeatBegin()
            .quarter(2)
            .quarter(2)
            .quarter(3)
            .quarter(4)
            .quarter(4)
            .quarter(3)
            .quarter(2)
            .quarter(1)
            .quarter(0)
            .quarter(0)
            .quarter(1)
            .quarter(2)
            .quarter(2)
            .quarter(1)
            .half(1)
            .measure()
            .quarter(2)
            .quarter(2)
            .quarter(3)
            .quarter(4)
            .quarter(4)
            .quarter(3)
            .quarter(2)
            .quarter(1)
            .quarter(0)
            .quarter(0)
            .quarter(1)
            .quarter(2)
            .quarter(1)
            .quarter(0)
            .half(0)
            .measure()
            .quarter(1)
            .quarter(1)
            .quarter(2)
            .quarter(0)
            .quarter(1)
            .eighth(2)
            .eighth(3)
            .quarter(2)
            .quarter(0)
            .quarter(1)
            .eighth(2)
            .eighth(3)
            .quarter(2)
            .quarter(0)
            .quarter(1)
            .quarter(-1)
            .measure()
            .quarter(2)
            .quarter(2)
            .quarter(3)
            .quarter(4)
            .quarter(4)
            .quarter(3)
            .quarter(2)
            .quarter(1)
            .quarter(0)
            .quarter(0)
            .quarter(1)
            .quarter(2)
            .quarter(1)
            .quarter(0)
            .half(0)
            .fine();

        let TS88BPMB140 = new Song(150, 8, new MusicKey("Db", "Pentatonic"));
        TS88BPMB140.compose();
        let bar = [0, 1, 2, 3, 4, 5];
        for (let a = 0; a < 2; a++)
        {
            //TS88BPMB140.repeatBegin();
            for (let r = 0; r < 2; r++)
            {
                for (let b = 0; b < 3; b++)
                {
                    let descending = (a > 0 && r > 0 && b > 1);
                    let numEighths = ((b < 2) ? bar.length : (2 * bar.length / 3)) | 0;
                    let offset = (-3 * a) | 0;
                    for (let c = 0; c < numEighths; c++)
                    {
                        let index = c;
                        if (descending) {
                            index = (numEighths - c - 1);
                        }

                        TS88BPMB140.eighth(bar[index] + offset);
                    }
                }
            }
            //TS88BPMB140.repeat(2);
        }

        this.techno = TS88BPMB140.fine();

        TS88BPMB140.compose()
            .repeatBegin()
            .quarter("kick")
            .eighth("REST") //.dotted()
            .eighth("kick")
            .quarter("snare")
            .eighth("kick")
            .quarter("REST")
            .eighth("REST")
            .quarter("kick")
            .quarter("snare")
            .quarter("REST")
            .repeat(4);


        this.technodrums = TS88BPMB140.fine();


        let CyberComposer = new Song(160, 8, new MusicKey("D", "minor"));

        let A = 0; let B = -2; let C;
        CyberComposer.compose();
        CyberComposer.repeatBegin()
                    .repeatBegin()
                     .eighth(A)
                     .eighth("REST")
                     .eighth(A)
                     .eighth("REST")
                     .eighth(A)
                     .eighth("REST")
                     .eighth("REST")
                     .eighth(A)
                     .eighth("REST")
                     .eighth(A)
                     .eighth("REST")
                     .eighth(A)
                     .eighth("REST")
                     .eighth("REST")
                     .eighth("REST")
                     .eighth("REST")
                     .repeat(2)
                     .repeatBegin()
                     .eighth(B)
                     .eighth("REST")
                     .eighth(B)
                     .eighth("REST")
                     .eighth(B)
                     .eighth("REST")
                     .eighth("REST")
                     .eighth(B)
                     .eighth("REST")
                     .eighth(B)
                     .eighth("REST")
                     .eighth(B)
                     .eighth("REST")
                     .eighth("REST")
                     .eighth("REST")
                     .repeat(2)
                    .repeat(4);
        this.cybertheme1 = CyberComposer.fine();
        A = 12; B = 14; C = 17; let D = 10;
        CyberComposer.compose();
        CyberComposer
                    .repeatBegin()
                     .whole("rest")
                     .whole("rest")
                     .whole("rest")
                     .whole("rest")
                    .repeat(2)
                    .repeatBegin()
                     .whole("rest")
                     .quarter("rest")
                     .quarter("rest")
                     .eighth("rest")
                     .eighth(A)
                     .eighth(B)
                     .eighth(C)
                    .repeat(8)
                    .repeatBegin()
                     .eighth(D)
                     .eighth(A)
                     .eighth(B)
                     .eighth(C)
                     .eighth(B)
                     .eighth(A)
                     .eighth(D)
                     .eighth(A)
                     .eighth(D)
                     .eighth(B)
                     .eighth(C)
                     .eighth(B)
                     .eighth(A)
                     .eighth(C)
                     .eighth(B)
                     .eighth(A)
                    .repeat(2)
                    .repeatBegin()
                     .eighth(D - 1)
                     .eighth(A - 1)
                     .eighth(B - 1)
                     .eighth(C - 1)
                     .eighth(B - 1)
                     .eighth(A - 1)
                     .eighth(D - 1)
                     .eighth(A - 1)
                     .eighth(D - 1)
                     .eighth(B - 1)
                     .eighth(C - 1)
                     .eighth(B - 1)
                     .eighth(A - 1)
                     .eighth(C - 1)
                     .eighth(B - 1)
                     .eighth(A - 1)
                    .repeat(2)
                    ;
        this.cybertheme2 = CyberComposer.fine();

        CyberComposer.compose();
        CyberComposer
                    .repeatBegin()
                     .whole("rest")
                     .whole("rest")
                     .whole("rest")
                     .whole("rest")
                    .repeat(2)
                    .repeatBegin()
                     .half("kick")
                     .half("snare")
                     .half("kick")
                     .half("snare")
                     .half("kick")
                     .half("snare")
                     .half("kick")
                     .half("snare")
                    .repeat(6);

        this.cyberdrums = CyberComposer.fine();
    }

    start()
    {
        super.start();

        $Bench.provideSubscenes([
            "Peppy Funk",
            "6Bit Adventure",
            "Drum Pattern",
            "Bass Beat Test",
            "Snare Drum Test",
            "Cyber Theme",
            "Classical",
            "Stop"
        ]);
    }

    subscene(subscene)
    {
        this.concert.clear();

        if (!$Audio.enabled) return;

        if (subscene === "Classical") 
        {
            this.concert.addSongInstrument(this.ode, this.chipstrument);
        }
        else if (subscene === "Bass Beat Test") 
        {
            this.concert.addSongInstrument(this.bassbeat, this.bassdrum);
        }
        else if (subscene === "Snare Drum Test") 
        {
            this.concert.addSongInstrument(this.snarebeat, this.snaredrum);
        }
        else if (subscene === "Drum Pattern") 
        {
            this.concert.addSongInstrument(this.bassbeat, this.bassdrum);
            this.concert.addSongInstrument(this.snarebeat, this.snaredrum);
        }
        else if (subscene === "Peppy Funk")
        {
            this.concert.addSongInstrument(this.synthsong, this.synth);
            this.concert.addSongInstrument(
                this.synthbeat.filter(a => a.name === "kick"), this.bassdrum);
            this.concert.addSongInstrument(
                this.synthbeat.filter(a => a.name === "snare"), this.snaredrum);
        }
        else if (subscene === "6Bit Adventure")
        {
            this.concert.addSongInstrument(this.techno, this.synth);
            this.concert.addSongInstrument(
                this.technodrums.filter(a => a.name === "kick"), this.bassdrum);
            this.concert.addSongInstrument(
                this.technodrums.filter(a => a.name === "snare"), this.snaredrum);
        }
        else if (subscene === "Cyber Theme")
        {
            this.concert.addSongInstrument(this.cybertheme1, this.cyberinstrument1);
            this.concert.addSongInstrument(this.cybertheme2, this.cyberinstrument2);
            this.concert.addSongInstrument(
                this.cyberdrums.filter(a => a.name === "kick"), this.bassdrum);
            this.concert.addSongInstrument(
                this.cyberdrums.filter(a => a.name === "snare"), this.snaredrum);
        }

        this.concert.play();
    }

    update(dt)
    {
        super.update(0.5 * dt);

        this.concert.update(dt);
    }
}

// 

// }

class SoundEffectsTestScene extends Scene
{
    constructor()
    {
        super();

        this.visualizer = new VisualizerNode("Visualizer");

        this.sceneCamera = new SceneCamera();
        this.sceneCamera.pos[2] = 3.0;

        if (!$Audio.enabled) {
            let text = new TextNode("text");
            text.setSize(0.0, 0.0, 200.0, 20.0);
            text.updateText("Click Here To Enable Audio");
            this.uxRoot.addChild(text);
        }

        this.worldRoot.add(this.visualizer);
        this.simRoot.add(this.sceneCamera);
    }

    loadAudio()
    {
        this.coolsfx = new MusicInstrument(
            [{
                type: $Audio.CONSTANTS.SQUARE,
                freq: 800,
                freqExp: 1600,
                vol: 0.10
            },
            {
                type: $Audio.CONSTANTS.SQUARE,
                freq: 1600,
                freqExp: 3200,
                vol: 0.10
            },
            {
                type: $Audio.CONSTANTS.TRIANGLE,
                freq: 8000,
                freqExp: 800,
                vol: 0.20
            }],
            {
                attackVol: 0.5,
                sustainVol: 0.3,
                attackTime: 120,
                decayTime: 60,
                sustainTime: 200,
                releaseTime: 200
            }
        );
    }

    load()
    {
        $Audio.runOnStart(this.loadAudio.bind(this));

        super.load();
    }

    start()
    {
        super.start();

        $Bench.provideSubscenes([
            "Pew Pew"
        ]);
    }

    unload()
    {
        super.unload();

        if (this.coolsfx)
        {
            this.coolsfx.stop();
        }
    }

    subscene(subscene)
    {
        if (subscene === "Pew Pew")
        {
            if (this.coolsfx) 
            {
                this.coolsfx.playNote(440, 0);
            }
        }
    }

    update(dt)
    {
        super.update(dt);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class FramebufferDemoScene extends Scene
{
    constructor()
    {
        super();

        this.sceneCamera = new SceneCamera();
        this.sceneCamera.pos[2] = 3.0;

        this.renderCamera = new SceneCamera();
        v3setXYZ(this.renderCamera.pos, 0.0, 0.0, 10.0);

        this.renderPerspectiveMtx = m4new();
        m4setPerspective(this.renderPerspectiveMtx,
            $3D.viewAngle, 
            1.0, 
            $3D.nearDist, 
            $3D.farDist);

        this.cube = new SpinningCube();
        v4setRGBA(this.cube.color, 0.5, 0.5, 0.8, 1.0);

        this.cube.texture = null;

        this.renderTargetWidth = 256;
        this.renderTargetHeight = 256;

        this.previewNode = new SceneNode("PreviewQuad");
        v3setXYZ(this.previewNode.pos, 0.0, 0.0, 0.5);

        this.previewNode.texture = null;

        this.simRoot.add(this.sceneCamera);
        this.simRoot.addChild(this.cube);
        this.simRoot.addChild(this.renderCamera);
        this.worldRoot.add(this.previewNode);
    }

    load()
    {
        this.auxFramebuffer = $3D.gl.createFramebuffer();

        this.renderColorTexture = this.createRenderTexture(
            $3D.gl.RGBA,
            $3D.gl.UNSIGNED_BYTE);

        this.renderDepthTexture = this.createRenderTexture(
            $3D.gl.DEPTH_COMPONENT,
            $3D.gl.UNSIGNED_SHORT);
            //$3D.gl.UNSIGNED_INT);
            //$3D.ext["WEBGL_depth_texture"].UNSIGNED_INT_24_8_WEBGL);

        this.cube.shader = this.asset(Shader.create(NormalColorShader));
        this.previewNode.mesh = this.asset(MeshPrimitives.create(MeshPrimitives.QUAD));
        //this.previewNode.shader = this.asset(Shader.create(TextureShader));
        this.previewNode.shader = this.asset(Shader.create(DepthTextureShader));

        super.load();
    }

    createRenderTexture(pixelFormat, dataType)
    {
        let renderTexture = new Texture();

        renderTexture.width = this.renderTargetWidth;
        renderTexture.height = this.renderTargetHeight;
        renderTexture.pixelFormat = pixelFormat;
        renderTexture.dataType = dataType;
        renderTexture.nearFilter = $3D.gl.LINEAR;
        renderTexture.farFilter = $3D.gl.LINEAR;
        renderTexture.clampS = true; 
        renderTexture.clampT = true;

        renderTexture.buffer(null);

        return renderTexture;
    }

    draw()
    {
        super.draw();
    }

    update(dt)
    {
        this.drawToRenderTexture();
        //this.previewNode.texture = this.renderColorTexture;
        this.previewNode.texture = this.renderDepthTexture;

        super.update(dt);
    }

    drawToRenderTexture()
    {
        $3D.setOrthoRendering(false);
        $3D.setDepthMask(true);
        $3D.setDepthTest(true);
        $3D.setBlendFunc(false);

        $3D.gl.bindFramebuffer(
            $3D.gl.FRAMEBUFFER, 
            this.auxFramebuffer);

        $3D.gl.framebufferTexture2D(
            $3D.gl.FRAMEBUFFER, 
            $3D.gl.COLOR_ATTACHMENT0,
            $3D.gl.TEXTURE_2D,
            this.renderColorTexture.glTexture,
            0);

        $3D.gl.framebufferTexture2D(
            $3D.gl.FRAMEBUFFER, 
            $3D.gl.DEPTH_ATTACHMENT,
            $3D.gl.TEXTURE_2D,
            this.renderDepthTexture.glTexture,
            0);
        
        $3D.gl.viewport(0, 0, this.renderTargetWidth, this.renderTargetHeight);
        $3D.gl.clear($3D.gl.COLOR_BUFFER_BIT | $3D.gl.DEPTH_BUFFER_BIT);

        m4setM4($3D.cameraViewMatrix, this.renderCamera.getMatrix());
        $3D.preferredPMatrix = this.renderPerspectiveMtx;

        this.cube.draw();

        // $3D.gl.bindFramebuffer(null);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class WaterWaves extends SceneNode
{
    constructor()
    {
        super();

        this.XSIZE = 20;
        this.ZSIZE = 20;
        this.time = 0.0;
        v4setRGBA(this.color, 0.2, 0.25, 0.95, 0.80);
        v3setXYZ(this.origin, 0.5 * this.XSIZE, 0.0, 0.5 * this.ZSIZE)
    }

    load()
    {
        // this.shader = Shader.create(NormalTestShader);
        this.shader = Shader.create(Shader);
        this.mesh = MeshGenerator.create(function ()
        {
            return;
        }, {
            name: "WaterWaves",
            method: "PLANE",
            xsteps: this.XSIZE - 1,
            zsteps: this.ZSIZE - 1,
            bufferMode: $3D.gl.DYNAMIC_DRAW
        });
        this.mesh.wireframe = true;

        this.scene.asset(this.shader);
        this.scene.asset(this.mesh);
    }

    updateMesh()
    {
        let vi = 0;
        for (let x = 0; x < this.XSIZE; x++)
        {
            for (let z = 0; z < this.ZSIZE; z++)
            {
                let xx = x * 0.7;
                let zz = z * 0.7;
                this.mesh.geometry.vertices[vi+1] = 
                    0.5 * Math.sin(xx + this.time) * Math.cos(zz + this.time);
                vi += 3;
            }
        }
        this.mesh.updateBuffer();
    }

    update(dt)
    {
        this.time += dt;

        super.update(dt);

        this.updateMesh();
    }

    draw()
    {
        super.draw();
    }
}

// 

// }

class WaterScene extends Scene
{
    constructor()
    {
        super();
        let waves = new WaterWaves();
        this.sceneCamera = new InspectCamera();

        this.blendRoot.add(waves);
        this.simRoot.add(this.sceneCamera);
    }

    load()
    {
        super.load();
    }

    start()
    {
        super.start();
    }

    update(dt)
    {
        super.update(dt);
    }

    draw()
    {
        super.draw();
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

function knightChess()
{
    //let cone = new SDFCone(0.0, 0.0, 0.0, 1.0, 3.0);
    let neck = SDF.union(
        new SDFAffineTransform(
            new SDFCylinder(0.0, 0.0, 0.0, 0.25, 1.5),
            v3newXYZ(0.0, 1.2, -0.2),
            quatNewDegXYZ(-17.0, 0.0, 0.0)
        ),
        new SDFAffineTransform(
            new SDFCylinder(0.0, 0.0, 0.0, 0.25, 1.5),
            v3newXYZ(0.0, 1.2, -0.10),
            quatNewDegXYZ(-19.0, 0.0, 0.0)
        ),
        0.1);

    let snout = new SDFAffineTransform(
        new SDFCylinder(0.0, 0.0, 0.0, 0.24, 0.9),
        v3newXYZ(0.0, 2.0, 0.0),
        quatNewDegXYZ(-70.0, 0.0, 0.0)
    );

    let mane1 = new SDFAffineTransform(
        new SDFBox(0.0, 0.0, 0.0, 0.10, 0.8, 0.4),
        v3newXYZ(0.0, 1.5, -0.4),
        quatNewDegXYZ(-14.0, 0.0, 0.0)
    );
    let mane2 = new SDFAffineTransform(
        new SDFBox(0.0, 0.0, 0.0, 0.10, 0.8, 0.4),
        v3newXYZ(0.0, 2.10, -0.4),
        quatNewDegXYZ(14.0, 0.0, 0.0)
    );

    let nose = SDF.subtract(
        new SDFSphere(0.0, 1.85, 0.45, 0.24),
        SDF.union(
            new SDFSphere(-0.1, 1.88, 0.63, 0.06),
            new SDFSphere( 0.1, 1.88, 0.63, 0.06)
        ),
        0.1
    );

    let head = SDF.union(
        SDF.subtract(
            new SDFSphere(0.0, 2.0, -0.2, 0.40),
            SDF.union(
                new SDFSphere(-0.29, 2.12, -0.15, 0.12),
                new SDFSphere( 0.29, 2.12, -0.15, 0.12)
            ),
            0.005),
        SDF.union(
            new SDFSphere(-0.28, 2.14, -0.15, 0.09),
            new SDFSphere( 0.28, 2.14, -0.15, 0.09)
        )
    );


    let ear = new SDFBox(0.0, 0.0, 0.0, 0.10, 0.15, 0.15);
    let ear1 = new SDFAffineTransform(
        ear,
        v3newXYZ(0.22, 2.4, -0.22),
        quatNewDegXYZ(45.0, 0.0, 0.0));
    let ear2 = new SDFAffineTransform(
        ear,
        v3newXYZ(-0.22, 2.4, -0.22),
        quatNewDegXYZ(45.0, 0.0, 0.0));
    //SDF.union(cone, cutbox);

    let bevel = SDF.union(
                new SDFCylinder(0.0, 0.05, 0.0, 0.8, 0.10),
                new SDFCylinder(0.0, 0.15, 0.0, 0.7, 0.10)
    );

    let base = 
        SDF.union(
                SDF.union(
                    new SDFCylinder(0.0, 0.25, 0.0, 0.7, 0.10),
                    new SDFCylinder(0.0, 0.35, 0.0, 0.6, 0.10),
                    0.1
                ),
                SDF.union(
                    new SDFCylinder(0.0, 0.45, 0.0, 0.6, 0.10),
                    new SDFCylinder(0.0, 0.65, 0.0, 0.45, 0.20),
                    0.2
                ),
                0.3
            );

    let shape = 
        SDF.union(
            bevel,
            SDF.union(
                base,
                SDF.union(
                    SDF.union(
                        SDF.union(
                            neck,
                            SDF.union(mane1, mane2, 0.2)
                        ),
                        SDF.union(snout, nose, 0.2)
                    ),
                    SDF.union(head, SDF.union(ear1, ear2)),
                    0.2
                ),
                0.3
            )
        );


    return shape;
}

function knightChessSmooth()
{
    //let cone = new SDFCone(0.0, 0.0, 0.0, 1.0, 3.0);
    let neck = SDF.smoothUnion(
        new SDFAffineTransform(
            new SDFCylinder(0.0, 0.0, 0.0, 0.25, 1.5),
            v3newXYZ(0.0, 1.2, -0.2),
            quatNewDegXYZ(-17.0, 0.0, 0.0)
        ),
        new SDFAffineTransform(
            new SDFCylinder(0.0, 0.0, 0.0, 0.25, 1.5),
            v3newXYZ(0.0, 1.2, -0.10),
            quatNewDegXYZ(-19.0, 0.0, 0.0)
        ),
        0.1);

    let snout = new SDFAffineTransform(
        new SDFCylinder(0.0, 0.0, 0.0, 0.24, 0.9),
        v3newXYZ(0.0, 2.0, 0.0),
        quatNewDegXYZ(-70.0, 0.0, 0.0)
    );

    let mane1 = new SDFAffineTransform(
        new SDFBox(0.0, 0.0, 0.0, 0.10, 0.8, 0.4),
        v3newXYZ(0.0, 1.5, -0.4),
        quatNewDegXYZ(-14.0, 0.0, 0.0)
    );
    let mane2 = new SDFAffineTransform(
        new SDFBox(0.0, 0.0, 0.0, 0.10, 0.8, 0.4),
        v3newXYZ(0.0, 2.10, -0.4),
        quatNewDegXYZ(14.0, 0.0, 0.0)
    );

    let nose = SDF.subtract(
        new SDFSphere(0.0, 1.85, 0.45, 0.24),
        SDF.union(
            new SDFSphere(-0.1, 1.88, 0.63, 0.06),
            new SDFSphere( 0.1, 1.88, 0.63, 0.06)
        ),
        0.1
    );

    let head = SDF.union(
        SDF.smoothSubtract(
            new SDFSphere(0.0, 2.0, -0.2, 0.40),
            SDF.union(
                new SDFSphere(-0.29, 2.12, -0.15, 0.12),
                new SDFSphere( 0.29, 2.12, -0.15, 0.12)
            ),
            0.005),
        SDF.union(
            new SDFSphere(-0.28, 2.14, -0.15, 0.09),
            new SDFSphere( 0.28, 2.14, -0.15, 0.09)
        )
    );


    let ear = new SDFBox(0.0, 0.0, 0.0, 0.10, 0.15, 0.15);
    let ear1 = new SDFAffineTransform(
        ear,
        v3newXYZ(0.22, 2.4, -0.22),
        quatNewDegXYZ(45.0, 0.0, 0.0));
    let ear2 = new SDFAffineTransform(
        ear,
        v3newXYZ(-0.22, 2.4, -0.22),
        quatNewDegXYZ(45.0, 0.0, 0.0));
    //SDF.union(cone, cutbox);

    let bevel = SDF.union(
                new SDFCylinder(0.0, 0.05, 0.0, 0.8, 0.10),
                new SDFCylinder(0.0, 0.15, 0.0, 0.7, 0.10)
    );

    let base = 
        SDF.smoothUnion(
                SDF.smoothUnion(
                    new SDFCylinder(0.0, 0.25, 0.0, 0.7, 0.10),
                    new SDFCylinder(0.0, 0.35, 0.0, 0.6, 0.10),
                    0.1
                ),
                SDF.smoothUnion(
                    new SDFCylinder(0.0, 0.45, 0.0, 0.6, 0.10),
                    new SDFCylinder(0.0, 0.65, 0.0, 0.45, 0.20),
                    0.2
                ),
                0.3
            );

    let shape = 
        SDF.union(
            bevel,
            SDF.smoothUnion(
                base,
                SDF.smoothUnion(
                    SDF.union(
                        SDF.union(
                            neck,
                            SDF.smoothUnion(mane1, mane2, 0.2)
                        ),
                        SDF.smoothUnion(snout, nose, 0.2)
                    ),
                    SDF.union(head, SDF.union(ear1, ear2)),
                    0.2
                ),
                0.3
            )
        );


    return shape;
}

function coolObject()
{
    let sphere = new SDFSphere(0.0, 0.0, 0.0, 1.0);
    let box = new SDFBox(0.0, 0.0, 0.0, 1.5, 1.5, 1.5);
    let column = new SDFCylinder(0.0, 0.0, 0.0, 0.5, 2.0);

    let origin = v3newXYZ(0.0, 0.0, 0.0);
    let rot1 = quatNew();
    let rot2 = quatNew();
    let rot3 = quatNew();
    quatSetDegXYZ(rot1, 0.0, 0.0, 0.0);
    quatSetDegXYZ(rot2, 90.0, 0.0, 0.0);
    quatSetDegXYZ(rot3, 0.0, 90.0, 90.0);

    let pillar1 = new SDFAffineTransform(column, origin, rot1);
    let pillar2 = new SDFAffineTransform(column, origin, rot2);
    let pillar3 = new SDFAffineTransform(column, origin, rot3);

    let object = SDF.subtract(
        SDF.intersect(sphere, box),
        SDF.union(pillar1, SDF.union(pillar2, pillar3)));

    return object;
}


class SDFDemoScene extends Scene
{
    constructor()
    {
        super();

        this.sceneCamera = new SceneCamera();
        this.sceneCamera.pos[2] = 3.0;
        this.simRoot.add(this.sceneCamera);

        this.previewNode = new SceneNode("PreviewCube");
        
        v3setXYZ(this.previewNode.pos, 0.0, 0.0, 0.5);
        this.blendRoot.add(this.previewNode);

        this.previewNode.texture = null;

        this.time = 0.0;
        this.frameCounter = 0;
        this.frameSkip = 3;

        this.sdfSphere1 = new SDFSphere(0.0, 1.0, 0.0, 1.2);
        this.sdfSphere2 = new SDFSphere(0.0, 0.0, 0.0, 0.8);
        this.sdfBox = new SDFBox(0.0, 0.0, 0.0, 1.5, 1.5, 1.5);
        this.sdfCylinder = new SDFCylinder(0.0, 0.0, 0.0, 0.7, 3.0);
        this.sdfTorus = new SDFTorus(0.0, 0.0, 0.0, 3.0, 1.0);

        this.sdfMixed = SDF.smoothUnion(this.sdfSphere1, this.sdfSphere2, 0.2);
        //let mixed_shape = sdf_subtraction(base_sphere, base_cylinder);
        //let mixed_shape = sdf_intersection(base_box, base_sphere);

        this.sdfMainPos = v3newXYZ(0.0, -2.0, 5.0);
        this.sdfMainRot = quatNew();
        this.sdfMain = new SDFAffineTransform(
            //this.sdfMixed,
            //this.sdfTorus,
            //coolObject(),
            knightChess(),
            this.sdfMainPos,
            this.sdfMainRot
        );

        this.renderRoutine = this.createRenderRoutine(this.sdfMain);
        //this.renderRoutine = this.createRenderRoutine(coolObject());
    }

    load()
    {
        this.previewNode.mesh = this.asset(MeshPrimitives.create(MeshPrimitives.QUAD));
        this.previewNode.shader = this.asset(Shader.create(TextureShader));

        super.load();
    }

    update(dt)
    {
        this.time += dt;

        if (this.frameCounter === 0) 
        {
            
            quatSetDegXYZ(this.sdfMainRot, 
                0.0, 120.0 + 15.0 * this.time, 0.0);
            this.sdfMain.setTranslationRotation(this.sdfMainPos, this.sdfMainRot);
            
            //this.sdfSphere1.setPos(Math.sin(this.time), 0.0, 0.0);

            this.renderFrame();
        }

        this.frameCounter = (this.frameCounter + 1) % this.frameSkip;

        super.update(dt);
    }

    renderFrame()
    {
        this.previewNode.texture = TextureGenerator.create(this.renderRoutine, {
            size: 128,
        });
    }

    createRenderRoutine(sdf)
    {
        let origin = v3newXYZ(0.0, 0.0, -1.5);
        let point = v3new();
        let ray = v3new();

        return function (x, y)
        {
            v3setXYZ(point, x - 0.5, 0.5 - y, 0.0);
            v3eqSub(ray, point, origin);

            let result = SDF.raymarch(sdf, point, ray);

            if (result !== null) {
                let norm = SDF.normal(sdf, result);
                return [
                    (127 * norm[0] + 127) | 0,
                    (127 * norm[1] + 127) | 0,
                    (127 * norm[2] + 127) | 0,
                    255];
            }
            else
            {
                return [0, 0, 0, 0];
            }
        }
    }

    testSDF(point)
    {
        // sphere of radius 1.0 at (0, 0, 5)
        // 
        // 
        // 
        // 

        let dx = (point[0] - 0.0);
        let dy = (point[1] - 0.0);
        let dz = (point[2] - 5.0);

        return (Math.sqrt(dx*dx + dy*dy + dz*dz) - 1.0);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

function castle()
{
    let foundation = new SDFBox(0.0, -50, 0.0, 22.0, 100.0, 22.0);

    let walls = SDF.union(
        SDF.union(new SDFBox( 10.0, 5.0,  0.0, 1.0, 10.0, 20.0),
                  new SDFBox(-10.0, 5.0,  0.0, 1.0, 10.0, 20.0)),
        SDF.union(new SDFBox(  0.0, 5.0, 10.0, 20.0, 10.0, 1.0),
                  new SDFBox(  0.0, 5.0,-10.0, 20.0, 10.0, 1.0))
    );

    let doors = SDF.union(
        SDF.union(new SDFBox(5.0, 3.0, 10.0, 3.0, 6.0, 2.0),
                  new SDFBox(5.0, 3.0,-10.0, 3.0, 6.0, 2.0)),
        SDF.union(new SDFBox(10.0, 3.0, 5.0, 2.0, 6.0, 3.0),
                  new SDFBox(-10.0, 3.0, 5.0, 2.0, 6.0, 3.0)));

    let keeps = SDF.union(
        SDF.union(new SDFCylinder(10.0, 8.0, 10.0, 3.0, 16.0),
                  new SDFCylinder(-10.0, 6.0, 10.0, 3.0, 12.0)),
        SDF.union(new SDFCylinder(10.0, 6.0, -10.0, 3.0, 12.0),
                  new SDFCylinder(-10.0, 6.0, -10.0, 3.0, 12.0))
        );

    let castleSDF = SDF.union(
            SDF.subtract(SDF.union(foundation, walls), doors),
            keeps);

    return castleSDF;
}

function widgetSDF()
{
    let sphere = new SDFSphere(0.0, 0.0, 0.0, 1.0);
    //return sphere;

    let box = new SDFBox(0.0, 0.0, 0.0, 1.5, 1.5, 1.5);
    let column = new SDFCylinder(0.0, 0.0, 0.0, 0.5, 2.0);

    let origin = v3newXYZ(0.0, 0.0, 0.0);
    let rot1 = quatNew();
    let rot2 = quatNew();
    let rot3 = quatNew();
    quatSetDegXYZ(rot1, 0.0, 0.0, 0.0);
    quatSetDegXYZ(rot2, 90.0, 0.0, 0.0);
    quatSetDegXYZ(rot3, 0.0, 90.0, 90.0);

    let pillar1 = new SDFAffineTransform(column, origin, rot1);
    let pillar2 = new SDFAffineTransform(column, origin, rot2);
    let pillar3 = new SDFAffineTransform(column, origin, rot3);

    let object = SDF.subtract(
        SDF.intersect(sphere, box),
        SDF.union(pillar1, SDF.union(pillar2, pillar3)));

    return object;
}

function unitCube()
{
    return new SDFBox(0.0, 0.0, 0.0, 2.0, 2.0, 2.0);
}

function unitSphere()
{
    return new SDFSphere(0.0, 0.0, 0.0, 2.0);
}

function donut()
{
    return new SDFTorus(0.0, 0.0, 0.0, 1.0, 0.2);
}

class SDFMeshScene extends Scene
{
    constructor()
    {
        super();

        this.sceneCamera = new InspectCamera();
        this.sceneCamera.zoom = 10.0;
        this.simRoot.add(this.sceneCamera);

        this.previewNode = new SceneNode("PreviewCube");
        this.previewNode.mesh = null; // MeshPrimitives.create(MeshPrimitives.TRIANGLE);
        this.previewNode.texture = null;
        this.worldRoot.add(this.previewNode);

        $Bench.provideSubscenes([
            "Triangle",
            "Monte Carlo Sphere",
            "Shrinkwrap Cube",
            "Donut",
            "Dual Shrinkwrap Widget",
            "Monte Carlo Chess Knight",
            "Shrinkwrap Chess Knight",
            "Resurfaced Shrinkwrap Chess Knight",
            "Hybrid Chess Knight",
            "Castle",
            "Compute Flat Shading",
            "Normal Test Shader",
            "Normal Lighting Shader",
            "Solid",
            "Wireframe"
        ]);

        if ($Input.deviceSupportsTouch()) {
            this.uxRoot.addChild(new MobileOverlay());
        }
    }

    load()
    {

        const SPHERE_SCALE = 5.0;
        this.shrinkwrapSphere = MeshGenerator.create(function (vertex, uv, x, z) {
            vertex[0] *= SPHERE_SCALE;
            vertex[1] *= SPHERE_SCALE;
            vertex[2] *= SPHERE_SCALE;
        }, {
            name: "SDFShrinkwrapSphere",
            method: "SPHERE",
            subdivisions: 3,
            smoothing: MeshGenerator.SMOOTHING_SMOOTH
        }); 

        const CAPSULE_WIDTH = 1.2;
        const CAPSULE_HEIGHT = 5.0;

        this.capsuleEnds = MeshGenerator.create(function (vertex, uv, x, z) {
            vertex[0] *= CAPSULE_WIDTH;
            vertex[1] *= CAPSULE_WIDTH;
            vertex[2] *= CAPSULE_WIDTH;
            if (vertex[1] > 0.0) {
                vertex[1] += CAPSULE_HEIGHT;
            }
        }, {
            name: "SDFCapsuleCaps",
            method: "SPHERE",
            subdivisions: 3,
            smoothing: MeshGenerator.SMOOTHING_SMOOTH
        });        

        this.capsuleHull = MeshGenerator.create(function (vertex, uv, theta, y) {
            vertex[0] *= CAPSULE_WIDTH;
            vertex[1] *= CAPSULE_HEIGHT;
            vertex[2] *= CAPSULE_WIDTH;
            vertex[1] -= 0.1;
        }, {
            name: "SDFCapsuleHull",
            method: "CYLINDER",
            xsteps: 32,
            zsteps: 32,
            smoothing: MeshGenerator.SMOOTHING_SMOOTH,
            uncapped: true
        });

        this.capsuleEnds.deindex();
        this.capsuleHull.deindex();

        this.previewNode.shader = this.asset(Shader.create(NormalTestShader));

        super.load();
    }

    subscene(subscene)
    {
        let newMesh;

        if (subscene === "Triangle")
        {
            newMesh = MeshPrimitives.create(MeshPrimitives.TRIANGLE);
        }
        else if (subscene === "Donut")
        {
            newMesh = SDF2Mesh.dual_shrinkwrap(new SDFTorus(0.0, 0.0, 0.0, 2.0, 1.0));
        }
        else if (subscene === "Shrinkwrap Cube")
        {
            newMesh = SDF2Mesh.shrinkwrap(new SDFBox(0.0, 0.0, 0.0, 1.0, 1.0, 1.0),
                                          this.shrinkwrapSphere);
        }
        else if (subscene === "Monte Carlo Sphere")
        {
            newMesh = SDF2Mesh.monteCarlo(new SDFSphere(0.0, 0.0, 0.0, 1.5), 3.0, 500, 1e-4);
        }
        else if (subscene === "Dual Shrinkwrap Widget")
        {
            newMesh = SDF2Mesh.dual_shrinkwrap(widgetSDF());
        }
        else if (subscene === "Monte Carlo Chess Knight")
        {
            newMesh = SDF2Mesh.monteCarlo(knightChessSmooth(), 5.0, 1500, 1e-4);
        }
        else if (subscene === "Shrinkwrap Chess Knight")
        {
            newMesh = SDF2Mesh.shrinkwrap(knightChessSmooth(), 
                                          this.capsuleHull);
        }
        else if (subscene === "Resurfaced Shrinkwrap Chess Knight")
        {
            let tempMesh = SDF2Mesh.shrinkwrap(knightChessSmooth(), this.capsuleHull);
            let hyper = HyperMesh.fromPointCloud(
                tempMesh.geometry.vertices,
                tempMesh.geometry.normals,
                tempMesh.geometry.uvs
            );
            hyper.surfaceGeneration();
            newMesh = HyperMesh.toMesh(hyper, false);
            // newMesh.deindex();
            // newMesh.computeFlatNormals();
        }
        else if (subscene === "Hybrid Chess Knight")
        {
            newMesh = this.hybridMesher(true);
        }
        else if (subscene === "Castle")
        {
            newMesh = SDF2Mesh.monteCarlo(castle(), 8.0, 4200, DEFAULT);
        }
        else if (subscene === "Compute Flat Shading")
        {
            newMesh = this.previewNode.mesh;
            newMesh.unbuffer();
            newMesh.deindex();
            newMesh.computeFlatNormals();
        }
        else if (subscene === "Normal Test Shader")
        {
            this.previewNode.shader = Shader.create(NormalTestShader);
        }
        else if (subscene === "Normal Lighting Shader")
        {
            this.previewNode.shader = Shader.create(NormalColorShader);
        }
        else if (subscene === "Solid")
        {
            this.previewNode.mesh.wireframe = false;
        }
        else if (subscene === "Wireframe")
        {
            this.previewNode.mesh.wireframe = true;
        }

        if (newMesh)
        {
            //if (!newMesh.isBuffered) {
            newMesh.buffer();
            //}
            this.previewNode.mesh = newMesh;
        }
    }

    update(dt)
    {
        super.update(dt);
    }

    hybridMesher(smooth)
    {
        let sdfSmooth = knightChessSmooth();
        let sdfSharp = knightChess();

        let mesherSharp =
            SDF2Mesh.shrinkwrap(sdfSharp, MeshGenerator.create(function (vertex, uv, theta, y) {
                vertex[0] *= 1.2;
                vertex[2] *= 1.2;
                vertex[1] = 3.5 * y - 0.5;
        }, {name:"ASDF123", method: "CYLINDER", xsteps: 24, zsteps: 24, smoothing: MeshGenerator.SMOOTHING_SMOOTH, uncapped: true}));

        let mesherOrganic = SDF2Mesh.monteCarlo(sdfSharp, 5.0, 250, 1e-3);

        let mesherJoined = MeshTools.concat(mesherSharp, mesherOrganic);

        let hyper = HyperMesh.fromMesh(mesherJoined);
        hyper.resurface();
        let mesh = HyperMesh.toMesh(hyper, smooth);

        if (smooth) {
            mesh.computeSmoothNormals();
        } else {
            mesh.computeFlatNormals();
        }

        mesh.buffer();

        return mesh;
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class SDFMeshScene2 extends Scene
{
    constructor()
    {
        super();

        this.sceneCamera = new InspectCamera();
        this.sceneCamera.zoom = 10.0;
        this.simRoot.add(this.sceneCamera);

        this.visualSolver = new VisualMonteCarloSDFPointSolver();
        //v4setRGBA(this.visualSolver.color, 0.3, 0.8, 0.3, 1.0);
        v4setRGBA(this.visualSolver.color, 1.0, 1.0, 1.0, 1.0);
        this.worldRoot.add(this.visualSolver);

        $Bench.provideSubscenes([
            "Cube",
            "Sphere",
            "Donut",
            "Widget",
            "Knight",
            "Castle"
        ]);

        if ($Input.deviceSupportsTouch()) 
        {
            this.uxRoot.addChild(new MobileOverlay());
        }
    }

    load()
    {
        super.load();
    }

    start()
    {
        this.visualSolver.pointCloud.setVertexArray(
            new Float32Array(MeshPrimitives.TRIANGLE.data.vertices)
        );
        this.visualSolver.pointCloud.setNormalArray(
            new Float32Array(MeshPrimitives.TRIANGLE.data.normals)
        );
        this.visualSolver.pointCloud.buffer();

        super.start();
    }

    subscene(subscene)
    {
        let sdfFunction = null;

        let bounds = DEFAULT;
        let count = DEFAULT;
        let epsilon = DEFAULT;
        let maxStep = 100;

        if (subscene === "Cube")
        {
            sdfFunction = new SDFBox(0.0, 0.0, 0.0, 1.0, 1.0, 1.0);
        }
        else if (subscene === "Sphere")
        {
            sdfFunction = new SDFSphere(0.0, 0.0, 0.0, 1.5);
        }
        else if (subscene === "Donut")
        {
            sdfFunction = new SDFTorus(0.0, 0.0, 0.0, 2.0, 1.0);
        }
        else if (subscene === "Widget")
        {
            sdfFunction = widgetSDF();
        }
        else if (subscene === "Knight")
        {
            sdfFunction = knightChess();
            count = 2000;
            maxStep = 150;
        }
        else if (subscene === "Castle")
        {
            sdfFunction = castle();
            bounds = 20.0;
            count = 5000;
            maxStep = 250;
        }

        if (sdfFunction)
        {
            this.visualSolver.solve(sdfFunction, bounds, count, epsilon, maxStep);
        }
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class TeamDuckLabsScene extends Scene
{
    constructor()
    {
        super();

        $Noise.setSeed(0);

        this.sceneCamera = new SceneCamera();
        v3setXYZ(this.sceneCamera.pos, 0.0, 0.0, 2.0);

        this.fractal = new SpinningMesh("Fractal");
        v3setXYZ(this.fractal.rotSpeed, 0.0, 0.0, 2.0);
        v3setXYZ(this.fractal.pos, 0.0, 0.0, -12.0);
        v3setXYZ(this.fractal.scale, 10.0, 10.0, 10.0);
        v4setRGBA(this.fractal.color, 0.3, 0.3, 0.6, 1.0);

        this.sphere = new SpinningMesh("Sphere");
        v3setXYZ(this.sphere.rotSpeed, 0.0, 40.0, 0.0);
        v3setXYZ(this.sphere.pos, 4.0, 1.0, -10.0);

        this.terrain = new SpinningMesh("Terrain");
        v3setXYZ(this.terrain.origin, 5.0, 1.0, 5.0);
        v3setXYZ(this.terrain.scale, 0.3, 0.3, 0.3);
        v3setXYZ(this.terrain.rotSpeed, 0.0, 40.0, 0.0);
        v3setXYZ(this.terrain.pos, 0.0, 1.0, -10.0);

        this.burr = new SpinningMesh("Burr");
        v3setXYZ(this.burr.rotSpeed, 10.0, 40.0, 0.0);
        v3setXYZ(this.burr.pos, -4.0, 1.0, -10.0);
        v3setXYZ(this.burr.scale, 1.0, 0.5, 1.0);

        this.text = new TextNode("text");
        this.text.setSize(0.0, 0.0, 200.0, 20.0);
        this.text.updateText("Team Duck Labs");
        // v4setRGBA(this.text.color, 1.0, 0.0, 0.0, 1.0);

        this.fluidSim = new RectNode("fluidsim");
        //v3setXYZ(fluidSim.pos, 0.0, -1.5, 6.0);
        this.fluidSim.setSize($3D.screenWidth/2.0 - 100.0, $3D.screenHeight - 220.0, 200.0, 200.0);

        this.simRoot.addChild(this.sceneCamera);
        this.worldRoot.addChild(this.fractal);
        this.worldRoot.addChild(this.sphere);
        this.worldRoot.addChild(this.terrain);
        this.worldRoot.addChild(this.burr);
        this.uxRoot.addChild(this.text);
        this.uxRoot.addChild(this.fluidSim);
    }

    load()
    {
        this.fractal.mesh = MeshPrimitives.create(MeshPrimitives.QUAD);
        this.fractal.shader = Shader.create(Shader);

        this.sphere.mesh = MeshPrimitives.create(MeshPrimitives.ICOSAHEDRON); //MeshLoader.create("cube.obj");
        this.sphere.mesh = this.sphere.mesh.clone();
        this.sphere.mesh.buffer();

        this.asset(this.sphere.mesh);
        
        //sphere.shader = Shader.create(Shader);
        this.sphere.shader = this.asset(Shader.create(NormalTestShader));

        let perlin = $Noise.perlinSampler(10, 10, 5);
        this.terrain.mesh = MeshGenerator.create(function (vertex, uv, x, z) {
            //vertex[1] = $Noise.random(5.0);
            vertex[1] = perlin(x * 0.1, z * 0.1);
        }, {
            name: "LabsTerrainExample",
            method: "PLANE",
            xsteps: 10,
            zsteps: 10
        });
        perlin = null;

        this.terrain.mesh = this.terrain.mesh.clone();
        this.terrain.mesh.deindex();
        this.terrain.mesh.computeFlatNormals();
        this.terrain.mesh.buffer();
        this.asset(this.terrain.mesh);

        //MeshPrimitives.create(MeshPrimitives.QUAD);
        this.terrain.shader = this.asset(Shader.create(NormalColorShader));

        this.burr.mesh = MeshGenerator.create(function (vertex, uv, x, z) {
            return;
        }, {
            name: "StickleBurr",
            method: "CYLINDER",
            xsteps: 12,
            zsteps: 2
        });

        this.burr.mesh = this.burr.mesh.clone();
        this.burr.mesh.deindex();
        this.burr.mesh.computeFlatNormals();
        this.burr.mesh.buffer();
        this.asset(this.burr.mesh);

        //MeshLoader.create("cube.obj");
        this.burr.shader = this.asset(Shader.create(NormalTextureShader));
        this.burr.texture = this.asset(TextureLoader.create("test.png"));

        super.load();
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class RopePlayer extends SceneNode
{
    constructor()
    {
        super();

        this.speed = 2.0;

        this.hat = new SceneNode("PlayerHat");
        this.hat.relative = true;
        v3setXYZ(this.hat.pos, 0.0, 2.0, 0.0);

        this.add(this.hat);
    }

    load()
    {
        this.shader = Shader.create(NormalColorShader);
        const capsuleScale = v3newXYZ(0.5, 2.0, 0.5);
        this.mesh = MeshGenerator.create(
            function (v, uv, x, z)
            {
                v3multiply(v, capsuleScale)
            },
            {
                name: "PlayerCapsule",
                method: MeshGenerator.METHOD_CYLINDER
            }
        );

        this.hat.shader = this.shader;
        this.hat.mesh = MeshGenerator.create(
            function (v, uv, x, z)
            {
                v3multiply(v, v3newXYZ(1.01-z, 1.0, 1.01-z));
            },
            {
                name: "PlayerCapsuleHat",
                method: MeshGenerator.METHOD_CYLINDER,
                xsteps: 6, zsteps: 3
            }
        );

        this.scene.asset(this.shader);
        this.scene.asset(this.mesh);
        this.scene.asset(this.hat.mesh);
    }

    update(dt) 
    {
        if ($Input.keysHeld([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D])) 
        {
            this.pos[0] += this.speed * dt;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A])) 
        {
            this.pos[0] -= this.speed * dt;
        }

        super.update(dt);
    }
}

// 


// }

class Plank extends SceneNode
{
    constructor()
    {
        super();
        v3setXYZ(this.origin, 0.0, 1.00, 0.0);
        v3setXYZ(this.scale, 0.4, 0.20, 3.0);
        this.accel = v3new();
        this.force = v3newXYZ(0.0, 0.0, 0.0);
        this.mass = 1.0;
        this.drag = 1.5;
        this.anchored = false;
    }

    update(dt)
    {
        if (!this.anchored) 
        {
            v3eqScaled(this.accel, this.force, (1.0/this.mass));
            v3addScaled(this.vel, this.accel, dt);
            v3addScaled(this.pos, this.vel, dt);
            v3addScaled(this.vel, this.vel, -this.drag * dt);
        }

        super.update(dt);
    }

    load()
    {
        this.shader = Shader.create(TextureShader);
        this.mesh = MeshLoader.create("cube.obj");
        this.texture = TextureGenerator.create(TextureViewerScene._Wood, {
            name: "PlankTex",
            size: 64
        });

        this.mesh = this.scene.asset(this.mesh);
        this.texture = this.scene.asset(this.texture);
        this.shader = this.scene.asset(this.shader);
    }
}

// 

// }

class RopeBridgeScene extends Scene
{
    constructor()
    {
        super();

        this.planks = [];
        this.springs = [];

        this.numPlanks = 10;
        let prevPlank = null;
        
        for (let i = 1; i <= this.numPlanks; i++) 
        {
            let plank = new Plank();
            let x = i - 0.5 * (this.numPlanks + 1.0);
            let y = 0.05 * x*x;
            let z = 0.0
            v3setXYZ(plank.pos, x, y, z);
            if (prevPlank !== null) 
            {
                this.linkPlanks(prevPlank, plank);
            }
            plank.anchored = (i === 1 || i == this.numPlanks);
            prevPlank = plank;
            this.worldRoot.add(plank);
            this.planks[i] = plank;
        }

        this.player = new RopePlayer();
        v3setXYZ(this.player.pos, -5.0, 2.0, 0.0);
        this.worldRoot.add(this.player);

        this.sceneCamera = new InspectCamera();
        this.sceneCamera.zoom = 18.0;
        this.simRoot.add(this.sceneCamera);
    }

    load()
    {
        super.load();
    }

    start()
    {
        super.start();
    }

    linkPlanks(a, b)
    {
        let dist = v3new();
        v3eqSub(dist, a.pos, b.pos);
        let d = v3len(dist);
        this.springs.push({a: a, b: b, d: 0.5, k: 15.0});
    }

    update(dt)
    {
        let px = this.player.pos[0];
        let idx = Math.floor(px + 0.5 * (this.numPlanks + 1.0) + 0.5);
        if (idx <= 1) idx = 1;
        if (idx >= this.numPlanks) idx = this.numPlanks;

        for (let plankIdx = 1; plankIdx <= this.numPlanks; plankIdx++)
        {
            let plank = this.planks[plankIdx];
            let weight = -1.0;
            if (plankIdx === idx) 
            {
                weight -= 1.0;
            }
            v3setXYZ(plank.force, 0.0, weight, 0.0);
        }

        let delta = v3new();
        for (let spring of this.springs)
        {
            v3eqSub(delta, spring.a.pos, spring.b.pos);
            let d2 = v3dot(delta, delta);

            if (d2 > (spring.d * spring.d))
            {
                let d = v3norm(delta);
                let rf = spring.k * (spring.d - d);
                if (!spring.a.anchored && !spring.b.anchored) 
                {
                    // rf = 0.5 * rf;
                }
                v3addScaled(spring.a.force, delta, rf);
                v3addScaled(spring.b.force, delta, -rf);
            }
        }

        super.update(dt);

        this.player.pos[1] = this.planks[idx].pos[1];
    }

    draw()
    {
        super.draw();
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class TempleScene extends Scene
{
    constructor()
    {
        super();

        //this.sky = new SkyBox("Sky");
        //this.worldRoot.add(this.sky);

        // [-30 30] [-5.5, -0.5] [-30 30]
        this.ground = new SceneNode("Dunes");
        v3setXYZ(this.ground.origin, 60.0, 0.0, 60.0);
        v3setXYZ(this.ground.pos, 0.0, -0.5, 0.0);
        this.worldRoot.add(this.ground);

        this.columns = [];
        // [-9, 9] [0, 10] [-5, 5]
        for (let z = 0; z < 2; z++)
        {
            for (let x = 0; x < 6; x++)
            {
                let n = 6*z + x + 1;
                let column = new SceneNode("Column" + n);
                const xx = (x - 2.5) * 3.0;
                const yy = 0.0;
                const zz = z * 10.0 - 5.0;
                v3setXYZ(column.pos, xx, yy, zz);
                this.columns.push(column);
                this.worldRoot.add(column);
            }
        }

        // [-10, 10] [-2, 0] [-6, 6]
        this.foundation = new SceneNode("Foundation");
        v3setXYZ(this.foundation.scale, 10.4, 1.0, 6.0);
        v3setXYZ(this.foundation.pos, 0.0, -1.0, 0.0);
        this.worldRoot.add(this.foundation);

        // [-10, 10] [10, 11] [-6, 6]
        this.roof = new SceneNode("Roof");
        v3setXYZ(this.roof.origin, 0.0, 0.0, 0.0);
        v3setXYZ(this.roof.scale, 10.0, 1.0, 6.0);
        v3setXYZ(this.roof.pos, 0.0, 10.0, 0.0);
        this.worldRoot.add(this.roof);

        this.sceneCamera = new OrbitCamera();
        this.sceneCamera.distance = 30.0;
        this.sceneCamera.pitch = 20;
        //this.sceneCamera = new InspectCamera();
        this.simRoot.add(this.sceneCamera);
    }

    load()
    {
        $Noise.setSeed(1);

        let shader = Shader.create(NormalTextureShader);

        let boxMesh = MeshPrimitives.create(MeshPrimitives.CUBE);

        let roofMesh = MeshGenerator.create(function (v, uv, theta, y) {
            theta += 0.25 * Math.PI;
            let xx = isNaN(theta) ? 0.0 : Math.cos(theta);
            let yy = isNaN(theta) ? 0.0 : Math.sin(theta);
            let zz = 2.0 * y - 1.0;
            if (Math.abs(xx) < 1e-2) yy += 1.0;
            v[0] = xx;
            v[1] = yy;
            v[2] = zz;
            uv[0] = xx + yy + zz;
            uv[1] = xx - yy - zz;
        }, {
            name: "TempleRoof",
            method: MeshGenerator.METHOD_CYLINDER,
            smoothing: MeshGenerator.SMOOTHING_FLAT,
            xsteps: 4,
            zsteps: 2
        })

        let sandTexture = TextureGenerator.create(function (x,y) {
           let g = $Noise.randint(0, 10);
           let gg = (g * g) | 0;
           let ggg = (2.5 * g) | 0;
           return [255 - g, 255 - gg, ggg];
        });

        let duneMesh = MeshGenerator.create(function (v, uv, x, z) {
            let xx = x/30.0 - 1.0;
            let zz = z/30.0 - 1.0;
            let y = 6.0 * Math.cos(xx * Math.PI) * Math.cos(zz * Math.PI) / (Math.abs(xx)*Math.abs(zz) + 1) - 5;
            v[0] *= 2.0;
            v[1] = (y > 0) ? 0 : y;
            v[2] *= 2.0;
        }, {
            name: "SandDune",
            method: MeshGenerator.METHOD_PLANE,
            xsteps: 60,
            zsteps: 60
        });

        let marbleTexture = TextureGenerator.create(function (x, y) {
           let g = $Noise.randint(0, 10);
           let gg = g * g;
           return [255 - gg, 255 - gg, 255 - gg];
        }, {
            name: "TempleMarbleTex",
            size: 128
        });

        let columnMesh = MeshGenerator.create(function (v, uv, x, y) {
            let s = 1.0;

            if (y <= 0.10) {
                s = 0.80 + 0.20 * Math.cos(Math.PI * 5.0 * y);
            }
            else if (y < 0.90) {
                s = 0.90 + 0.06 * Math.sin(x * 16);
            }
            else {
                s = 0.80 + 0.20 * Math.cos(Math.PI * 5.0 * (1-y));
            }

            v[0] *= s;
            v[1] *= 10.0;
            v[2] *= s;
        }, {
            name: "RomanColumn",
            method: MeshGenerator.METHOD_CYLINDER,
            smoothing: MeshGenerator.SMOOTHING_FLAT,
            xsteps: 32,
            zsteps: 20
        });

        this.ground.mesh = duneMesh;
        this.ground.texture = sandTexture;

        this.foundation.mesh = boxMesh;
        this.foundation.texture = marbleTexture;

        this.roof.mesh = roofMesh;
        this.roof.texture = marbleTexture;

        for (let column of this.columns) {
            column.mesh = columnMesh;
            column.texture = marbleTexture;
        }

        this.walk((child) => {
            child.shader = shader;
        }, DEFAULT, true);

        this.asset(shader);
        this.asset(boxMesh);
        this.asset(roofMesh);
        this.asset(duneMesh);
        this.asset(sandTexture);
        this.asset(marbleTexture);
        this.asset(columnMesh);

        super.load();
    }

    start()
    {
        super.start();

        $Bench.provideSubscenes(["Wireframe", "Solid"]);
    }

    subscene(subscene)
    {
        if (subscene === "Wireframe")
        {
            this.walk((child) => {
                if (child.mesh) {
                    child.mesh.wireframe = true;
                }
            })
        }
        else if (subscene === "Solid")
        {
            this.walk((child) => {
                if (child.mesh) {
                    child.mesh.wireframe = false;
                }
            })
        }
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class TerrainDemoScene extends Scene
{
    constructor()
    {
        super("TerrainDemo");

        $Noise.setSeed(1);
        this.perlin = $Noise.perlinSampler(20, 20, 7);

        this.sceneCamera = new InspectCamera();

        this.terrain = new SpinningMesh("Terrain");    
        //v3setXYZ(this.terrain.pos, 0.0, 0.0, 0.0);
        v3setXYZ(this.terrain.scale, 1.0, 1.0, 1.0);
        v4setRGBA(this.terrain.color, 0.1, 0.9, 0.3, 1.0);
        v3setXYZ(this.terrain.rotSpeed, 0.0, 20.0, 0.0);
        v3setXYZ(this.terrain.pos, 0.0, 1.0, -10.0);

        // v3setXYZ(terrain.origin, $3D.temp.vec3);

        //MeshPrimitives.create(MeshPrimitives.QUAD);
        //terrain.shader = Shader.create(NormalTestShader);
        //terrain.shader = Shader.create(NormalColorShader);
        //terrain.shader = Shader.create(TextureShader);

        //v4setXYZW(terrain.shader.uniforms.light1.value, [-0.8, 0.42, 0.42, 0.55]);


        this.simRoot.addChild(this.sceneCamera);
        this.worldRoot.addChild(this.terrain);
    }

    load()
    {
        super.load();

        let perlin = this.perlin;

        this.terrain.mesh = MeshGenerator.create(function (vertex, uv, x, z) {
            //vertex[1] = $Noise.random(5.0);
            vertex[1] = 0.5 * perlin(x * 0.5 + 0.01, z * 0.5 + 0.01) + 0.5 * perlin(x * 0.10 + 5.01, z * 0.10 + 5.01);
            uv[0] *= 10.0;
            uv[1] *= 10.0;
        }, {
            name: "TerrainDemoExample",
            method: "PLANE",
            smoothing: MeshGenerator.SMOOTHING_FLAT,
            xsteps: 40,
            zsteps: 40
        });

        this.terrain.texture = TextureGenerator.create(function (x, y) {
            let c = 10 * perlin(50 * (x + y), 10 * (x - y));
            let g = 110 + c;
            return [g, g, g];
        });

        //this.terrain.mesh = this.terrain.mesh.clone();
        //terrain.mesh.deindex();
        //terrain.mesh.computeFlatNormals();
        //this.terrain.mesh.computeSmoothNormals();
        //this.terrain.mesh.buffer();
        
        const min = v3new();
        const max = v3new();
        va3getMinMax(this.terrain.mesh.geometry.vertices, min, max);

        v3eqSub($3D.temp.vec3, max, min);
        v3eqScaled(this.terrain.origin, $3D.temp.vec3, 0.5);

        this.terrain.shader = Shader.create(NormalTextureShader);

    }

    start()
    {
        super.start();
    }

    draw()
    {
        if (this.terrain.shader.isReady && this.terrain.shader.uniforms.ambient)
        {
            this.terrain.shader.uniforms.ambient.value = 0.35;
            v4setXYZW(this.terrain.shader.uniforms.light1.value, -0.42, 0.80, -0.42, 0.65);
        }

        super.draw();
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class MeshPreviewScene extends Scene
{
    constructor()
    {
        super();

        const inspectable = true;
        const spinning = false;

        if (inspectable) {
            this.sceneCamera = new InspectCamera();
            this.sceneCamera.zoom = 10.0;
        } else {
            this.sceneCamera = new SceneCamera();
            v3setXYZ(this.sceneCamera.pos, 0.0, 2.0, 5.0);
        }
        this.simRoot.add(this.sceneCamera);

        if (spinning) {
            this.previewNode = new SpinningMesh("PreviewNode"); 
        } else {
            this.previewNode = new SceneNode("PreviewNode");
        }
        this.worldRoot.add(this.previewNode); 

        this.previewNode.mesh = null;
        this.previewNode.texture = null;
        this.previewNode.shader = null;

        this.shaders = [];
        this.currentShader = 0;

        this.meshes = [];
        this.textures = [];
        this.currentMeshTexture = 0;

        $Bench.provideSubscenes(this.meshNames().concat(this.shaderNames()));

        if ($Input.deviceSupportsTouch()) {
            this.uxRoot.addChild(new MobileOverlay());
        }
    }

    load()
    {
        super.load();

        this.loadShaders();
        this.loadMeshTextures();
    }

    start()
    {
        super.start();

        this.changeMeshTexture(0);
        this.changeShader(0);
    }

    changeShader(n)
    {
        this.currentShader = (this.currentShader + n + this.shaders.length) % this.shaders.length;
        this.previewNode.shader = this.shaders[this.currentShader];
    }

    changeMeshTexture(n)
    {
        this.currentMeshTexture = (this.currentMeshTexture + n + this.meshes.length) 
                % this.meshes.length;
        this.previewNode.mesh = this.meshes[this.currentMeshTexture];
        this.previewNode.texture = this.textures[this.currentMeshTexture];
    }

    update(dt)
    {
        if ($Input.keysHit([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D]))
        {
            this.changeMeshTexture(1);
        }
        if ($Input.keysHit([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A]))
        {
            this.changeMeshTexture(-1);
        }
        if ($Input.keysHit([$Input.CONSTANTS.K_UP, $Input.CONSTANTS.K_W]))
        {
            this.changeShader(1);
        }
        if ($Input.keysHit([$Input.CONSTANTS.K_DOWN, $Input.CONSTANTS.K_S]))
        {
            this.changeShader(-1);
        }

        super.update(dt);
    }

    loadShaders()
    {
        let shaderList = [
            NormalTestShader,
            NormalTextureShader,
            NormalColorShader,
            UVTestShader,
            Shader,
            TextureShader,
        ];

        for (let shader of shaderList) {
            this.shaders.push(this.asset(Shader.create(shader)));
        }
    }

    loadMeshTextures()
    {
        let defaultTexture = TextureLoader.create("test.png");

        let meshTextureList = [
            [ChessPiece.kingMesh(), defaultTexture],
            [ChessPiece.queenMesh(), defaultTexture],
            [ChessPiece.bishopMesh(), defaultTexture],
            [ChessPiece.knightMesh(), defaultTexture],
            [ChessPiece.rookMesh(), defaultTexture],
            [ChessPiece.pawnMesh(), defaultTexture],
            [MeshLoader.create("tank.obj", { transform: this.tankTransform() }), TextureLoader.create("thick.png")],
            [MeshLoader.create("bullet.obj", { transform: this.bulletTransform() }), TextureLoader.create("thick.png")]
        ];

        for (let meshTexture of meshTextureList)
        {
            this.meshes.push(this.asset(meshTexture[0]));
            this.textures.push(this.asset(meshTexture[1]));
        }
    }

    tankTransform()
    {
        let transform = m4new();
        let transformRot = quatNewDegXYZ(0.0, -90.0, 0.0);
        m4setRotQ(transform, transformRot);
        return transform;
    }

    bulletTransform()
    {
        let transform = m4new();
        m4setScaleV3(transform, v3newXYZ(0.10, 0.10, 0.30));
        return transform;
    }

    meshNames()
    {
        return [
            "Chess King",
            "Chess Queen",
            "Chess Bishop",
            "Chess Knight",
            "Chess Rook",
            "Chess Pawn",
            "Cyber Tank",
            "Cyber Bullet"
        ];
    }

    shaderNames()
    {
        return [
            "Normal Test Shader",
            "Normal Texture Shader",
            "Normal Color Shader",
            "UV Test Shader",
            "Plain Color Shader",
            "Texture Shader"
        ];
    }

    subscene(subscene)
    {
        let meshIndex = this.meshNames().indexOf(subscene);
        let shaderIndex = this.shaderNames().indexOf(subscene);

        if (meshIndex >= 0) {
            this.changeMeshTexture(meshIndex - this.currentMeshTexture);
        }
        else if (shaderIndex >= 0) {
            this.changeShader(shaderIndex - this.currentShader);
        }
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

// hex math
const SQRT_3_OVER_3 = Math.sqrt(3)/3.0;
const ONE_THIRD = 1.0/3.0;
const TWO_THIRDS = 2.0/3.0;

class TextureViewerScene extends Scene
{
    constructor()
    {
        super();

        this.sceneCamera = new SceneCamera();
        this.sceneCamera.pos[2] = 3.0;
        this.simRoot.add(this.sceneCamera);

        this.previewNode = new SceneNode("PreviewCube");
        v3setXYZ(this.previewNode.pos, 0.0, 0.0, 0.5);
        //MeshLoader.create("cube.obj");
        this.blendRoot.add(this.previewNode);

        this.textures = [];
        this.currentTexture = 0;

        $Bench.provideSubscenes(this.textureNames());
    }

    load()
    {
        super.load();

        this.previewNode.mesh = this.asset(MeshPrimitives.create(MeshPrimitives.QUAD));
        this.previewNode.shader = this.asset(Shader.create(TextureShader));

        this.loadTextures();
    }

    start()
    {
        super.load();

        this.changeTexture(0);        
    }

    subscene(subscene)
    {
        let texIndex = this.textureNames().indexOf(subscene);
        if (texIndex >= 0) {
            this.changeTexture(texIndex - this.currentTexture);
        }
    }

    textureNames()
    {
        return [
            "CheckerBoard",
            "Marble CheckerBoard",
            "Grass",
            "Blanket",
            "Hazard Texture",
            "SFX Visualizer",
            "Hexagon Test",
            "Wood",
            "Crate",
            "Leaf",
            "Steel Grid",
            "Deep Purple",
            "Corrugated Steel",
            "Particle",
            "Mobile UI BG",
            "Mobile Joystick",
            "Mobile Button Unpressed",
            "Mobile Button Pressed"
        ];
    }

    loadTextures()
    {
        $Noise.setSeed(1);

        TextureViewerScene.perlin = $Noise.perlinSampler(20, 20, 7);

        let generators = [
            TextureViewerScene._CheckerBoard,
            TextureViewerScene._MarbleCheckerBoard,
            TextureViewerScene._Grass,
            TextureViewerScene._Blanket,
            TextureViewerScene._Hazard,
            TextureViewerScene._Visualizer,
            TextureViewerScene._Hexagon,
            TextureViewerScene._Wood,
            TextureViewerScene._Crate,
            TextureViewerScene._Leaf,
            TextureViewerScene._SteelGrid,
            TextureViewerScene._DeepPurple,
            TextureViewerScene._CorrugatedSteel,
            TextureViewerScene._Particle,
            TextureViewerScene._MobileControlsBackground,
            TextureViewerScene._MobileControlsYoke,
            TextureViewerScene._MobileControlsButtonA,
            TextureViewerScene._MobileControlsButtonB
        ];

        for (let generator of generators) {
            this.textures.push(this.asset(TextureGenerator.create(generator)));
        }
    }

    changeTexture(n)
    {
        this.currentTexture = (this.currentTexture + n + this.textures.length) 
                % this.textures.length;
        this.previewNode.texture = this.textures[this.currentTexture];
    }

    update(dt)
    {
        if ($Input.keysHit([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D]))
        {
            this.changeTexture(1);
        }
        if ($Input.keysHit([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A]))
        {
            this.changeTexture(-1);
        }

        super.update(dt);
    }

    static _CheckerBoard (x, y) 
    {
       let b = ((x * 16 | 0) ^ (y * 16 | 0)) & 0x1;
       return (b) ? [0, 0, 0] : [255, 255, 255];
    }

    static _MarbleCheckerBoard (x, y) {
       let b = ((x * 8 | 0) ^ (y * 8 | 0)) & 0x1;
       let g = $Noise.randint(0, 10);
       let gg = g * g;
       return (b) ? [g, g, g] : [255 - gg, 255 - gg, 255 - gg];
    }

    static _Grass (x, y) {
        let c = 10 * TextureViewerScene.perlin(50 * (x + y), 10 * (x - y));
        let g = 110 + c;
        return [g, g, g];
    }

    static _Blanket (x, y) {
        let c = 20 * Math.sin(x * 32.0) * Math.cos(y * 32.0);
        let g = 150 + c;
        return [0.7 * g, 0.8 * g, 1.0 * g];
    }

    static _Hazard (x, y) 
    {
        x *= 128; y *= 128;
        var c = ((128+x-y)%64 < 32) ? 1 : 0;
        var color = [];
        color[0] = 128 - c * 128 + $Noise.random(48);
        color[1] = 128 - c * 128 + $Noise.random(48);
        color[2] = 0;
        return color;
    }

    static _Visualizer (x, y) {
        let g = Math.cos(2 * x * 6.28) * Math.sin(2 * y * 6.28);
        g = 255 * (0.5 + g * 0.5);
        return [g, g, g];
    }

    static _Hexagon (x, y) {
        const S = 24.0 / 3.5;
        let xs = (S * x);
        let ys = (S * y);
        let q_frac = (SQRT_3_OVER_3 * xs - ONE_THIRD * ys);
        let r_frac = (TWO_THIRDS * ys);

        // rounding:
        let s_frac = -q_frac - r_frac;
        let q = Math.round(q_frac);
        let r = Math.round(r_frac);
        let s = Math.round(s_frac);
        let q_diff = Math.abs(q - q_frac);
        let r_diff = Math.abs(r - r_frac);
        let s_diff = Math.abs(s - s_frac);
        if (q_diff > r_diff && q_diff > s_diff)
        {
            q = -r - s;
        }
        else if (r_diff > s_diff)
        {
            r = -q - s;
        }
        else
        {
            s = -q - r;
        }

        // \rounding

        let c = (16 + 2 * q + r) % 4;

        let g = $Noise.randint(0, 10);
        let gg = g * g;
        return [[gg, gg, gg], [255 - gg, 255 - gg, 255 - gg], [128 + gg, 128 - gg, 128 + g], [94 - gg, 196 + g, 128 + gg]][c];
    }

    static _Wood (y, x) {
        let c = (Math.floor(Math.abs((x-0.2)*(y-0.4)*128))%3);
        c += (Math.floor(Math.abs((x-0.7)*(y-0.6)*128))%2);
        c += (Math.floor(Math.abs((x-0.1)*(y-0.9)*128))%3);
        c += (Math.floor(Math.abs((x-0.5)*(y-0.2)*128))%4);
        c += (Math.floor(Math.abs((x-0)*(y-1.0)*128))%3);
        c += (Math.floor(Math.abs((x-0.8)*(y-0.05)*128))%3);
        let color = [];
        color[0] = 192 - c * 32 + Math.random() * 20;
        color[1] = 128 - c * 32 + Math.random() * 20;
        color[2] = 96 - c * 32 + Math.random() * 20;
        return color;
    }

    static _Crate (x, y) {
        x *= 128; y *= 128;
        let c = (x < 10 || x > 117 || y < 10 || y > 117 ||
                Math.abs(x-y+256) < 7 || Math.abs(128-x-y) < 7) ? 1 : 0;
        let color = [];
        color[0] = 128 - c * 32 + Math.random() * 20;
        color[1] = 96 - c * 32 + Math.random() * 20;
        color[2] = 64 - c * 32 + Math.random() * 20;
        return color;
    }

    static _Leaf (x, y) {
        let c = Math.sin(x*y*2*Math.PI) * Math.sin(x/(y+0.1)*4*Math.PI) > 0.3 ? 194 + Math.random() * 64 : 0;
        return [Math.random()*64, c, Math.random()*128, c > 0 ? 255 : 0];
    }

    static _SteelGrid (x, y) {
        x *= 128; 
        y *= 128;
        let color = (x < 5 || x > 122 || y < 5 || y > 122 ||
                Math.abs(x-y) < 4 || Math.abs(128-x-y) < 4) ? 1 : 0;
        color = 100 - color * 96 + Math.random() * 20;
        return [color, color, color];
    }

    static _DeepPurple (x, y) {
        return [x*x*60 + y*x*45, y/(x+0.1), 255*x*y];
    }

    static _CorrugatedSteel (x, y) {
        let xx = x * 20 + y * 20; 
        let yy = 20 + y * 20 - x * 20;
        let c = ((xx ^ yy)%2) * 64;
        xx -= Math.floor(xx); 
        yy -= Math.floor(yy);
        if (xx < 0.2 || yy < 0.2) 
            c += 96;
        c += 32 + (Math.sin(x*62) + Math.sin(x*31)) * 64;
        return [c, c, c * 1.3];
    }

    static _Particle (x, y) {
        let c = Math.max(Math.sin(x*Math.PI) * Math.sin(y*Math.PI) - 0.2, 0) * 256;
        return [c, c, c, c];
    }

    static _MobileControlsBackground(x, y) {
        let cx = x - 0.5; let cy = y - 0.5;
        let d2 = cx * cx + cy * cy;
        if (d2 < 0.25) {
            let a = (255 * d2 * 4) | 0;
            return [200, 200, 200, a];
        } else {
            return [0, 0, 0, 0];
        }
    }

    static _MobileControlsYoke(x, y) {
        let cx = x - 0.5; let cy = y - 0.5;
        let d2 = cx * cx + cy * cy;
        if (d2 < 0.25) {
            let a1 = 255 * d2 * 4 | 0;
            let a2 = 255 * (1.0 - d2) | 0;
            let a = Math.max(a1, a2);
            return [a, a, a, 255];
        } else {
            return [0, 0, 0, 0];
        }
    }

    static _MobileControlsButtonA(x, y) {
        let cx = x - 0.5; let cy = y - 0.5;
        let d2 = cx * cx + cy * cy;
        if (d2 < 0.25) {
            let a = (0.9 * 255 * d2 * 4) | 0;
            let g = 128 + a * (cx + cy + cx * cy) | 0;
            g = Math.max(Math.min(g, 255), 0);
            return [g, g, g, 200];
        } else {
            return [128, 128, 128, 0];
        }
    }

    static _MobileControlsButtonB(x, y) {
        let cx = x - 0.5; let cy = y - 0.5;
        let d2 = cx * cx + cy * cy;
        if (d2 < 0.25) {
            let a = (0.9 * 255 * d2 * 4) | 0;
            let g = 64 + a * (-cx * cy - cx - cy) | 0;
            g = Math.max(Math.min(g, 255), 0);
            return [g, g, g, 200];
        } else {
            return [128, 128, 128, 0];
        }
    }
}


// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class GameAudio
{
    constructor()
    {
        // 
        if ($Audio)
        {
            $Logger.error("Oh no, creating duplicate singleton module for GameAudio.");
        }
        // 

        $Audio = this;
        $Audio.requested = true;
        // 
        $Audio.enabled = false;

        $Audio.CONSTANTS =
        {
            SINE: "sine",
            SQUARE: "square",
            SAWTOOTH: "sawtooth",
            TRIANGLE: "triangle",
            BUFFER: "buffer",
            CUSTOM: "custom",
            DEFAULT_SAMPLE_RATE: 44100
        };

        $Audio.KEYS =
        [
            "Major", "minor"
        ];

        $Audio.nodes = ["DummyNode0"];
        $Audio.masterVolume = null;

        if ($Audio.requested) 
        {
            $Logger.info("Audio hooked.");
            $Input.hookFirstGesture(
                $Audio.init.bind($Audio)
            );
        }

        $Audio.onInitHandlers = [];
    }

    init()
    {
        $Audio.context = new AudioContext();

        const audioTime = $Audio.context.currentTime;

        $Audio.masterVolume = $Audio.context.createGain();
        $Audio.masterVolume.connect($Audio.context.destination);
        $Audio.masterVolume.gain.setValueAtTime(0.5, audioTime);

        $Audio.enabled = true;

        $Logger.info("Audio started!");

        for (let handler of $Audio.onInitHandlers)
        {
            handler();
        }
    }

    runOnStart(handler)
    {
        if ($Audio.enabled) {
            handler();
        }
        else
        {
            $Audio.onInitHandlers.push(handler);
        }
    }

    mute()
    {
        if (!$Audio.enabled) { return; }

        $Audio.masterVolume.gain.setValueAtTime(0.0, audioTime);
    }

    setVolume(vol)
    {
        if (!$Audio.enabled) { return; }

        const audioTime = $Audio.context.currentTime;

        vol = vol || 0.50;
        if (vol < 0.0) vol = 0.0;
        if (vol > 1.0) vol = 1.0;

        $Audio.masterVolume.gain.setValueAtTime(vol, audioTime);
    }

    createBuffer(duration, optSampleRate)
    {
        if (!$Audio.enabled) { return null; }

        const sampleRate = optSampleRate || $Audio.CONSTANTS.DEFAULT_SAMPLE_RATE;
        const numSamples = (sampleRate * duration) | 0;
        let buffer = $Audio.context.createBuffer(1, numSamples, sampleRate);

        return buffer;
    }

    createBufferSource(buffer, vol)
    {
        if (!$Audio.enabled) { return -1; }

        const audioTime = $Audio.context.currentTime;

        vol = vol || 0.5;
        if (vol < 0.0) vol = 0.0;
        if (vol > 1.0) vol = 1.0;

        let id = $Audio.nodes.length;
        let node = {
            type: "bufferSource",
            source: $Audio.context.createBufferSource(),
            volume: $Audio.context.createGain(),
            started: false
        }
        $Audio.nodes.push(node);

        node.source.buffer = buffer;
        node.source.loop = true;
        node.volume.gain.setValueAtTime(vol, audioTime);
        node.source.connect(node.volume);
        node.volume.connect($Audio.masterVolume);
        
        return id;
    }

    startBufferSource(id, vol, time)
    {
        if (!$Audio.enabled) { return -1; }

        if (id >= 0) {
            let node = $Audio.nodes[id];
            if (!node) return; 

            const audioTime = $Audio.context.currentTime + (time || 0);

            vol = vol || 0.5;
            if (vol < 0.0) vol = 0.0;
            if (vol > 1.0) vol = 1.0;

            node.volume.gain.setValueAtTime(vol, audioTime);
            if (!node.started)
            {
                node.source.start();
                node.started = true;
            }
        }
    }

    createOscillator(freq, vol, oscType)
    {
        if (!$Audio.enabled) { return -1; }

        const audioTime = $Audio.context.currentTime;

        freq = freq || 440;
        oscType = oscType || $Audio.CONSTANTS.SAWTOOTH;
        vol = vol || 0.5;
        if (vol < 0.0) vol = 0.0;
        if (vol > 1.0) vol = 1.0;

        let id = $Audio.nodes.length;
        let node = {
            type: "oscillator",
            source: $Audio.context.createOscillator(),
            volume: $Audio.context.createGain(),
            started: false
        };
        $Audio.nodes.push(node);

        node.source.type = oscType;
        //$Logger.info("Audio: Create Oscillator " + id + " - set freq " + freq);
        node.source.frequency.setValueAtTime(freq, audioTime);
        node.volume.gain.setValueAtTime(vol, audioTime);
        node.source.connect(node.volume);
        node.volume.connect($Audio.masterVolume);

        return id;
    }

    startOscillator(id, freq, time)
    {
        if (!$Audio.enabled) { return -1; }

        if (id >= 0) {
            let node = $Audio.nodes[id];
            if (!node) return; 

            const audioTime = $Audio.context.currentTime + (time || 0);

            node.volume.gain.cancelScheduledValues(audioTime);
            node.source.frequency.cancelScheduledValues(audioTime);

            if (!node.started)
            {
                node.volume.gain.setValueAtTime(0.0, audioTime);
                node.source.frequency.setValueAtTime(freq, audioTime);
                //$Logger.info("Audio: Start Oscillator " + id + " - set freq " + freq);
                node.source.start(audioTime);
                node.started = true;
            }
        }
    }

    updateOscillator(id, freq, vol, time)
    {
        if (!$Audio.enabled) { return -1; }

        if (id >= 0) {
            let node = $Audio.nodes[id];
            if (!node) return; 

            const audioTime = $Audio.context.currentTime + (time || 0);

            // node.volume.gain.cancelScheduledValues(audioTime);

            if (!isNaN(vol)) 
            {
                if (vol < 0.0) vol = 0.0;
                if (vol > 1.0) vol = 1.0;
                node.volume.gain.setValueAtTime(vol, audioTime);
            }

            //$Logger.info("Audio: Update Oscillator " + id + " - set freq " + freq);
            node.source.frequency.setValueAtTime(freq, audioTime);

            if (!node.started)
            {
                node.source.start();
                node.started = true;
            }
        }
    }

    rampOscillatorFreq(id, freq, time)
    {
        if (!$Audio.enabled) { return -1; }

        if (id >= 0) 
        {
            let node = $Audio.nodes[id];
            if (!node) return; 

            //$Logger.info("Audio: Ramp Oscillator " + id + " - set freq " + freq);

            const audioTime = $Audio.context.currentTime + (time || 0);
            //node.source.frequency.exponentialRampToValueAtTime(freq, audioTime);
            node.source.frequency.linearRampToValueAtTime(freq, audioTime);
        }
    }

    rampNodeVolume(id, vol, time)
    {
        if (!$Audio.enabled) { return -1; }

        if (id >= 0) {
            let node = $Audio.nodes[id];
            if (!node) return; 

            const audioTime = $Audio.context.currentTime + (time || 0);

            if (!isNaN(vol)) 
            {
                if (vol < 0.0001) vol = 0.0001;
                if (vol > 1.0) vol = 1.0;
                node.volume.gain.linearRampToValueAtTime(vol, audioTime);
            }
        }
    }

    stopNode(id)
    {
        if (!$Audio.enabled) { return -1; }

        const audioTime = $Audio.context.currentTime;

        if (id >= 0) 
        {
            let node = $Audio.nodes[id];
            if (!node) return;

            node.volume.gain.setValueAtTime(vol, audioTime);

            if (node.started) 
            {
                node.source.stop(audioTime);
            }

            node.started = false;
        }
    }
}

//new GameAudio();

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class AssetCache
{
    constructor ()
    {
        // 
        if ($Cache)
        {
            $Logger.error("Oh no, creating duplicate singleton module for AssetCache.");
        }
        // 

        $Cache = this;
        $Cache.purgeCache();
    }

    purgeCache()
    {
        $Logger.log("Purging asset cache.");
        $Cache.cachedResources = {};
    }

    key(assetType, assetNameUnique)
    {
        return "cached_" + assetType + "_" + assetNameUnique;
    }

    fetch(assetType, assetNameUnique)
    {
        let key = $Cache.key(assetType, assetNameUnique);
        let lookupAsset = $Cache.cachedResources[key];
        if (lookupAsset) 
        {
            // 
            if ($Logger.VERBOSE) 
            {
                $Logger.info("Using cached asset: " + key);
            }
            // 
            return lookupAsset;
        }
        // 
        if ($Logger.VERBOSE) 
        {
            $Logger.info("No cached asset: " + key);
        }
        // 
        return null;
    }

    place(assetType, assetNameUnique, asset)
    {
        // 
        if (asset && assetType && assetNameUnique && assetType.length && assetNameUnique.length)
        {
        // 
            let key = $Cache.key(assetType, assetNameUnique);
            $Cache.cachedResources[key] = asset;

            // 
            if ($Logger.VERBOSE)
            {
                $Logger.info("Placing asset in cache: " + key);
            }
            // 
        // 
        }
        else
        {
            if (!(asset)) 
            {
                $Logger.error("Tried to cache null asset - " + assetType + ":" + assetNameUnique);
            }
            else
            {
                $Logger.error("Tried to cache nameless asset - " + assetType + ":" + assetNameUnique);
            }
        }
        // 

        return asset;
    }

    make(assetType, assetNameUnique, typeConstructor, constructorArgs)
    {
        return $Cache.fetch(assetType, assetNameUnique) ||
            $Cache.place(assetType, assetNameUnique, 
                new typeConstructor(...constructorArgs));
    }
}

new AssetCache();

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class GameEventSystem
{
    constructor ()
    {
        // 
        if ($Event)
        {
            $Logger.error("Oh no, creating duplicate singleton module for GameEventSystem.");
        }
        // 

        $Event = this;
        /* subscriptions[eventName]: {subscriber, handler}[] */
        $Event.subscriptions = {}; 
        /* unsubscribe[subcriber]: {eventName, handler}[] */
        $Event.unsubscribe = {}; 
    }

    dispatch(eventName, eventBody)
    {
        // 
        if ($Logger.VERBOSE)
        {
            $Logger.log("Dispatching event " + eventName);
        }
        // 

        let subscriptions = $Event.subscriptions[eventName];
        if (subscriptions) 
        {
            for (let subscription of subscriptions)
            {
                subscription.handler.call(subscription.subscriber, eventBody);
            }
        }
    }

    subscribe(eventName, subscriber, handler)
    {
        // 
        if ($Logger.VERBOSE)
        {
            if (subscriber.name) 
            {
                $Logger.log(subscriber.name + " subscribes to " + eventName);
            }
            else
            {
                $Logger.log("Anonymous subscriber to " + eventName);
            }
        }
        // 

        let subscriptions = $Event.subscriptions[eventName];
        if (!(subscriptions)) 
        {
            $Event.subscriptions[eventName] = subscriptions = [];
        }
        subscriptions.push({
            subscriber: subscriber,
            handler: handler
        });
        let unsubscribe = $Event.unsubscribe[subscriber];
        if (!(unsubscribe)) 
        {
            $Event.unsubscribe[subscriber] = unsubscribe = [];
        }
        unsubscribe.push({
            eventName: eventName,
            handler: handler
        });
    }

    removeHandlerForEvent(eventName, handler)
    {
        let subscriptions = $Event.subscriptions[eventName];
        if (subscriptions) 
        {
            for (let idx = 0; idx < subscriptions.length; idx++)
            {
                if (subscriptions[idx].handler === handler)
                {
                    subscriptions.splice(idx, 1);
                    idx--;
                }
            }
        }
    }

    removeSubscriber(subscriber)
    {
        // 
        if ($Logger.VERBOSE)
        {
            if (subscriber.name)
            {
                $Logger.log(subscriber.name + " is unsubscribing from all events.");
            }
            else
            {
                $Logger.log("Anonymous subscriber is unsubscribing from all events.");
            }
        }
        // 

        let unsubscribe = $Event.unsubscribe[subscriber];
        if (unsubscribe) 
        {
            for (let unsubscription of unsubscribe) 
            {
                $Event.removeHandlerForEvent(unsubscribe.eventName, unsubscribe.handler);
            }
            $Event.unsubscribe[subscriber] = null;
        }
    }

}

new GameEventSystem();

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class TimerNode extends SceneNode
{
    constructor(name)
    {
        super(name);

        this.timeAcc = 0.0;
        this.interval = 1.0;
        this.timeEvent = new EventEmitter(this.name + ":timer");
    }

    update(dt)
    {
        this.timeAcc += dt;

        let fireCount = 0;
        while (this.timeAcc > this.interval) 
        {
            fireCount++;
            this.timeAcc -= this.interval;
        }

        if (fireCount > 0)
        {
            this.timeEvent.fire(fireCount);
        }

        super.update(dt);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class VisualPointSolver extends SceneNode
{
    constructor()
    {
        super();

        this.pointCloud = null;
        this.vertexArray = null;
        this.normalArray = null;

        this.reqProblemArgs = null;
        this.reqProblemState = null;
        this.reqProblemComplete = true;
    }

    load()
    {
        this.pointCloud = new DrawablePointCloud();
        this.shader = this.pointCloud.shader;
    }

    solve()
    {
        this.reqProblemArgs = arguments;
        this.reqProblemState = {phase: 0, step: 0};
        this.reqProblemComplete = false;
        this.solverStart();
    }

    solverStart() { }
    solverStep() { }

    complete()
    {
        this.reqProblemComplete = true;
    }

    update(dt)
    {
        super.update(dt);

        if (!this.reqProblemComplete)
        {
            this.solverStep();

            if (this.vertexArray !== null) 
            {
                this.pointCloud.setVertexArray(this.vertexArray);
                this.pointCloud.setNormalArray(this.normalArray);
                this.pointCloud.buffer();
            }
        }
    }

    draw()
    {
        this.pointCloud.draw(this.mat4, this.color);
    }
}

// 

// }

class VisualMonteCarloSDFPointSolver extends VisualPointSolver
{
    // 
    // 
    // 
    // 
    // 
    constructor() 
    {
        super();
    }

    randomPoint(p, state)
    {
        v3setXYZ(p, 
            2 * state.bounds * (Math.random() - 0.5),
            2 * state.bounds * (Math.random() - 0.5),
            2 * state.bounds * (Math.random() - 0.5));
    }

    solverStart()
    {
        let args = this.reqProblemArgs;
        let state = this.reqProblemState;

        state.sdf = args[0];

        if (!state.sdf) 
        {
            return this.complete();
        }

        state.bounds = args[1] || 8.0;
        state.count = args[2] || 1000;
        state.epsilon = args[3] || 1e-3;
        state.maxSteps = args[4] || 200;
        state.count3 = (state.count * 3) | 0;

        if (!this.vertexArray || this.vertexArray.length !== state.count3)
        {
            this.vertexArray = new Float32Array(state.count3);
        }
        if (!this.normalArray || this.normalArray.length !== state.count3)
        {
            this.normalArray = new Float32Array(state.count3);
        }

        let point = v3new();
        for (let i3 = 0; i3 < state.count3; i3 += 3)
        {
            this.randomPoint(point, state);
            va3setV(this.vertexArray, i3, point);
        }
    }

    solverStep() 
    { 
        let state = this.reqProblemState;

        if ((state.phase % 2) === 0)
        {
            this.solverStepFindSurface(state);
        }
        else if ((state.phase % 2) === 1)
        {
            //this.solverStepPointRepulsion(state);
            this.solverStepResetClosePoints(state);
        }

        state.step++;

        const numPhases = 21;
        if (state.step >= state.maxSteps) 
        {
            state.step = 0;
            state.phase++;
            if (state.phase >= numPhases)
            {
                this.complete();
            }
        }
    }

    solverStepFindSurface(state)
    {
        let p = v3new();
        let r = v3new();

        for (let i3 = 0; i3 < state.count3; i3 += 3)
        {
            v3setVA(p, this.vertexArray, i3);
            v3setXYZ(r, Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5);
            v3norm(r);

            let startDist = state.sdf.apply(p);
            v3addScaled(p, r, startDist);
            let endDist = state.sdf.apply(p);

            if (Math.abs(endDist) < Math.abs(startDist))
            {
                va3setV(this.vertexArray, i3, p);
            }

            v3setVA(p, this.vertexArray, i3);
            let n_ = SDF.normal(state.sdf, p);
            va3setV(this.normalArray, i3, n_);
        }
    }

    solverStepPointRepulsion(state)
    {
        let tv3 = v3new();
        let a = v3new();
        let a_n = v3new();
        let b = v3new();
        let b_n = v3new();
        let d = v3new();

        const maxDist = 1.5;
        const maxDist2 = maxDist * maxDist;
        const minDist = 0.25;
        const minDist2 = minDist * minDist;

        const start = ((state.step / state.maxSteps) * state.count) | 0;
        const end = (((state.step + 1) / state.maxSteps) * state.count) | 0;
        const start3 = (start * 3) | 0;
        const end3 = (end * 3) | 0; 

        for (let j3 = start3; j3 < end3; j3 += 3)
        {
            v3setVA(b, this.vertexArray, j3);
            v3setVA(b_n, this.normalArray, j3);

            let acc = v3newXYZ(0.0, 0.0, 0.0);
            let accCount = 0;

            for (let i3 = j3 + 3; i3 < state.count3; i3 += 3)            
            {
                if (i3 === j3) continue;

                v3setVA(a, this.normalArray, i3);
                v3setVA(a_n, this.normalArray, i3);

                v3eqSub(d, b, a);

                const dist2 = v3len2(d);
                const dist = v3norm(d);
                const dotFactor = Math.max(v3dot(a_n, b_n), 0.0);
                const weightFactor = 1.0; //(1.0/state.count);

                if (dotFactor > 0.80 && dist2 < maxDist2)
                {
                    const dotFactor3 = dotFactor * dotFactor * dotFactor;
                    const nudgeAmount = 
                        1.0 * dotFactor3 * weightFactor * 
                            Math.min(minDist, (0.1 / Math.max(dist2, 1.0)));
                    v3scale(d, nudgeAmount);
                    v3add(acc, d, 0);
                    accCount++;
                }
            }

            if (accCount > 0) 
            {
                v3scale(acc, 1.0 / accCount);
                v3setVA(tv3, this.vertexArray, j3);
                //vec3array.addInPlace(this.vertexArray, j3, acc, 0);
                v3add(tv3, acc);
                va3setV(this.vertexArray, j3, tv3);
            }
        }
    }

    solverStepResetClosePoints(state)
    {
        const start = ((state.step / state.maxSteps) * state.count) | 0;
        const end = (((state.step + 1) / state.maxSteps) * state.count) | 0;
        const start3 = (start * 3) | 0;
        const end3 = (end * 3) | 0; 

        const a = v3new();
        const a_n = v3new();
        const b = v3new();
        const b_n = v3new();

        let closestIndex = null;
        let closestDist2 = 0.0;
        
        for (let j3 = start3; j3 < end3; j3 += 3)
        {
            let d = v3new();
            v3setVA(b, this.vertexArray, j3);
            v3setVA(b_n, this.normalArray, j3);

            let sumSqr = 0.0;

            for (let i3 = 0; i3 < state.count3; i3 += 3)
            {
                if (i3 === j3) continue;
                
                v3setVA(a, this.vertexArray, i3);
                v3setVA(a_n, this.normalArray, i3);

                v3eqSub(d, a, b);
                let dot = v3dot(a_n, b_n);
                let dist2 = v3len2(d) + 1e-5;
                sumSqr += dot * (1.0 / Math.sqrt(dist2));
            }

            if (closestIndex === null || sumSqr > closestDist2)
            {
                closestIndex = j3;
                closestDist2 = sumSqr;
            }
        }

        let p = v3new();
        this.randomPoint(p, state);
        va3setV(this.vertexArray, closestIndex, p);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class SceneCamera extends SceneNode 
{
    constructor(name) 
    {
        super(name);

        quatSetI(this.rot);

        this.roll = 0.0
        this.pitch = 0.0;
        this.yaw = 0.0;
    }

    rotationUpdate()
    {
        quatSetI(this.rot);
        // roll, pitch, yaw

        quatSetDegXYZ(this.rot, -this.pitch, -this.yaw, -this.roll);

    }

    cameraMatrixUpdate()
    {
        //m4setView(this.mat4, this.pos, this.rot);
        m4setView(this.mat4, this.pos, this.rot);
    }

    update(dt)
    {
        this.rotationUpdate();
        this.cameraMatrixUpdate();

        this.updateChildren(dt);
    }
}

// 


// }

class OrbitCamera extends SceneCamera 
{
    constructor(name) 
    {
        super(name);
        
        this.rotateSpeed = 12.0;
        this.orbitPoint = v3newXYZ(0.0, 1.0, 0.0);
        this.distance = 20.0;
        this.pitch = 20.0;
    }

    update(dt)
    {
        this.yaw += this.rotateSpeed * dt;

        // this.roll += dt;

        v3setXYZ($3D.temp.vec3, 
            Math.sin(-this.yaw * $3D.TO_RAD) * Math.cos(this.pitch * $3D.TO_RAD), 
            Math.sin(this.pitch * $3D.TO_RAD), 
            Math.cos(-this.yaw * $3D.TO_RAD) * Math.cos(this.pitch * $3D.TO_RAD));

        v3eqAddScaled(this.pos, this.orbitPoint, $3D.temp.vec3, this.distance);

        super.update(dt);
    }
}

// 


// }

class InspectCamera extends SceneCamera 
{
    constructor(name) 
    {
        super(name);

        this.zoomSpeed = 15.0;
        this.lookSpeed = 0.5;

        this.zoom = 50.0;
        this.minZoom = 1.0;
        this.maxZoom = 300.0

        this.pitch = 30.0;
        this.yaw = 0.0;
    }

    update(dt)
    {
        // mouse look when pointer locked or button down
        if ($Input.pointerLockEnabled ||
            $Input.mouseHeld($Input.CONSTANTS.M_LEFT) ||
            $Input.mouseHeld($Input.CONSTANTS.M_RIGHT)) 
        {
            let movement = $Input.mouseMovement();
            if (movement[0] !== 0.0 || movement[1] !== 0.0)
            {
                this.yaw += movement[0] * this.lookSpeed;
                this.pitch += movement[1] * this.lookSpeed;

                if (this.pitch < -90.0) {
                    this.pitch = -90.0;
                }
                if (this.pitch > 90.0) {
                    this.pitch = 90.0;
                }
            }
        }

        // 
        // 
        let touchJoy = $Input.touchRegionPosition($Input.CONSTANTS.V_JOYSTICK);
        let joyDist2 = touchJoy[0] * touchJoy[0] + touchJoy[1]*touchJoy[1];
        if (joyDist2 > 0.332)
        {
            this.yaw += -touchJoy[0];
            this.pitch += touchJoy[1];
        }

        // update rotation
        quatSetDegZYX(this.rot, this.pitch, this.yaw, 0.0);

        let vx = 0.0, vy = 0.0, vz = 0.0;
        // movement on arrow keys or WASD
        if ($Input.keysHeld([$Input.CONSTANTS.K_Q]) || 
            $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON1))
        {
            //vz -= 1.0;
            this.zoom -= this.zoomSpeed * dt;
            if (this.zoom < this.minZoom) 
            {
                this.zoom = this.minZoom;
            }
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_E]) ||
            $Input.touchRegionHeld($Input.CONSTANTS.V_BUTTON2))
        {
            //vz += 0.8;
            this.zoom += this.zoomSpeed * dt;
            if (this.zoom > this.maxZoom)
            {
                this.zoom = this.maxZoom;
            }
        }

        // rotation
        m4setRotQ(this.mat4, this.rot);

        v3setXYZ($3D.temp.vec3, 0.0, 0.0, -this.zoom);
        m4setPos($3D.temp.mat4, $3D.temp.vec3);
        
        m4setM4($3D.temp.mat4b, this.mat4);
        m4eqMultiply(this.mat4, $3D.temp.mat4, $3D.temp.mat4b);

        this.updateChildren(dt);
    }
}

// 

// }

class GymbalCamera extends SceneNode 
{
    constructor(name) 
    {
        super(name);

        this.movementSpeed = 8.0;
        this.lookSpeed = 0.6;

        this.pitch = 0.0;
        this.yaw = 0.0;
    }

    update(dt)
    {
        // mouse look when pointer locked or button down
        if ($Input.pointerLockEnabled ||
            $Input.mouseHeld($Input.CONSTANTS.M_LEFT) ||
            $Input.mouseHeld($Input.CONSTANTS.M_RIGHT)) 
        {
            let movement = $Input.mouseMovement();
            if (movement[0] !== 0.0 || movement[1] !== 0.0)
            {
                this.yaw += movement[0] * this.lookSpeed;
                this.pitch += movement[1] * this.lookSpeed;

                if (this.pitch < -90.0) {
                    this.pitch = -90.0;
                }
                if (this.pitch > 90.0) {
                    this.pitch = 90.0;
                }

                quatSetI(this.rot);
                quatRotateDegX(this.rot, this.pitch);
                quatRotateDegY(this.rot, this.yaw);
            }
        }

        let vx = 0.0, vy = 0.0, vz = 0.0;
        // movement on arrow keys or WASD
        if ($Input.keysHeld([$Input.CONSTANTS.K_UP, $Input.CONSTANTS.K_W]))
        {
            vz -= 1.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_DOWN, $Input.CONSTANTS.K_S]))
        {
            vz += 0.8;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A]))
        {
            vx -= 1.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D]))
        {
            vx += 1.0;
        }
        if ($Input.keyHeld($Input.CONSTANTS.K_Q))
        {
            vy -= 1.0;
        }
        if ($Input.keyHeld($Input.CONSTANTS.K_E))
        {
            vy += 1.0;
        }

        if (vx !== 0.0 || vy !== 0.0 || vz !== 0.0)
        {
            const yaw_cos = Math.cos(this.yaw * $3D.TO_RAD);
            const yaw_sin = Math.sin(this.yaw * $3D.TO_RAD);
            v3setXYZ(this.vel, 
                yaw_cos * vx - yaw_sin * vz, 
                vy, 
                yaw_sin * vx + yaw_cos * vz);

            v3addScaled(this.pos, this.vel, this.movementSpeed * dt);
        }

        // rotation
        m4setRotQ(this.mat4, this.rot);

        v3eqScaled($3D.temp.vec3, this.pos, -1.0);
        m4setPos($3D.temp.mat4, $3D.temp.vec3);
        m4setM4($3D.temp.mat4b, this.mat4);
        m4eqMultiply(this.mat4, $3D.temp.mat4b, $3D.temp.mat4);

        this.updateChildren(dt);
    }
}

// 

// }

class FreeAxisNoClipCamera extends SceneNode 
{
    constructor(name) 
    {
        super(name);

        this.movementSpeed = 8.0;
        this.lookSpeed = 0.5;
        this.movementSpeedTurbo = 20.0;
    }

    update(dt)
    {
        let movespeed = this.movementSpeed;
        if ($Input.keyHeld($Input.CONSTANTS.K_SHIFT))
        {
            movespeed = this.movementSpeedTurbo;
        }

        // mouse look when pointer locked or button down
        if ($Input.pointerLockEnabled ||
            $Input.mouseHeld($Input.CONSTANTS.M_LEFT) ||
            $Input.mouseHeld($Input.CONSTANTS.M_RIGHT)) 
        {
            let movement = $Input.mouseMovement();
            if (movement[0] !== 0.0 || movement[1] !== 0.0)
            {
                quatSetDegXYZ($3D.temp.quat, movement[1] * this.lookSpeed, movement[0] * this.lookSpeed, 0.0);
                quatEqMultiply(this.rot, $3D.temp.quat, this.rot);
            }
        }

        let vx = 0.0, vy = 0.0, vz = 0.0;
        // movement on arrow keys or WASD
        if ($Input.keysHeld([$Input.CONSTANTS.K_UP, $Input.CONSTANTS.K_W]))
        {
            vz -= 1.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_DOWN, $Input.CONSTANTS.K_S]))
        {
            vz += 0.8;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A]))
        {
            vx -= 1.0;
        }
        if ($Input.keysHeld([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D]))
        {
            vx += 1.0;
        }
        if ($Input.keyHeld($Input.CONSTANTS.K_Q))
        {
            vy -= 1.0;
        }
        if ($Input.keyHeld($Input.CONSTANTS.K_E))
        {
            vy += 1.0;
        }

        if (vx !== 0.0 || vy !== 0.0 || vz !== 0.0)
        {
            quatEqInverse($3D.temp.quat, this.rot);
            m3setRotQ($3D.temp.mat3, $3D.temp.quat);
            v3setXYZ($3D.temp.vec3, vx, vy, vz);
            v3eqTransformM3(this.vel, $3D.temp.vec3, $3D.temp.mat3);
            v3addScaled(this.pos, this.vel, movespeed * dt);
        }

        // rotation
        m4setRotQ(this.mat4, this.rot);

        //v3eqScaled($3D.temp.vec3, this.pos, -1.0);
        //m4setPos($3D.temp.mat4, $3D.temp.vec3);
        m4setInvPos($3D.temp.mat4, this.pos);
        m4setM4($3D.temp.mat4b, this.mat4);
        m4eqMultiply(this.mat4, $3D.temp.mat4b, $3D.temp.mat4);

        this.updateChildren(dt);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class FPSCounter extends TextNode
{
    constructor()
    {
        super("FPSCounter");

        this.dts = [];

        this.timer = new TimerNode("FPSTimer");
        this.timer.interval = 0.334;
        this.timer.timeEvent.addListener(this.counter.bind(this));
        this.addChild(this.timer);

        this.setSize(20, 20, 32, 32);
        this.updateText("FPS");

        $Event.subscribe("RESIZE", this, this.updatePosition.bind(this));
    }

    updatePosition()
    {
        this.setSize(20, 20, 32, 32);
    }

    counter()
    {
        let averageDt = 0;
        let averageFPS = 0;
        let maxDt = 0;
        let minFPS = 30;

        for (let dt of this.dts) {
            averageDt += dt;
            if (dt > maxDt) {
                maxDt = dt;
            }
        }
        if (this.dts.length > 0) {
            averageDt = (averageDt / this.dts.length) | 0;
            averageFPS = (1000.0 / averageDt) | 0;
            minFPS = (1000.0 / maxDt) | 0;
        }

        if (minFPS > 15) 
        {
            v4setRGBA(this.color, 0.8, 1.0, 0.8, 1.0);
        }
        else 
        {
            v4setRGBA(this.color, 1.0, 0.8, 0.8, 1.0);
        }

        this.updateText(averageFPS + " FPS");

        this.dts = [];
    }

    update(dt)
    {
        this.dts.push(1000.0 * dt);

        super.update(dt);
    }

    draw()
    {
        super.draw();
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class PersistentLoadingScene extends Scene
{
    constructor()
    {
        super();

        this.durationMS= 10000;
        this.startTime = $3D.getCurTime();
        this.isReady = false;
    }

    update(dt)
    {
    }

    loadTick()
    {
        this.isReady = false;
    }

    getProgress()
    {
        let curTime = $3D.getCurTime();
        let timespan = (curTime - this.startTime) | 0;
        timespan = timespan % (this.durationMS | 0);
        return 1.0 * timespan / this.durationMS;
    }
}

// 


// }

class LoadingScene extends Scene
{
    constructor(name) 
    {
        super(name);

        this.backgroundColor = [0.1, 0.2, 0.3];
        this.foregroundColor = [0.2, 0.7, 0.8];
        this.clearColor = [0.1, 0.1, 0.1];
        this.relativePosition = [0.2, 0.7, 0.6, 0.1];
        this.borderSize = [10, 2];

        this.nextScene = null;
        this.displayProgress = 0.0;

        // only *this scene* can instantiate resources in the constructor
        this.flatShader = Shader.create(Shader);
        this.quadMesh = MeshPrimitives.create(MeshPrimitives.QUAD);

        this.sceneCamera = new SceneCamera();
        this.simRoot.addChild(this.sceneCamera);

        this.backgroundQuad = new RectNode("BackgroundQuad");
        this.backgroundQuad.setColor(this.backgroundColor);
        this.uxRoot.addChild(this.backgroundQuad);

        this.outerFrame = new RectNode("OuterFrame");
        this.outerFrame.setColor(this.foregroundColor);
        this.uxRoot.addChild(this.outerFrame);

        this.innerFrame = new RectNode("InnerFrame");
        this.innerFrame.setColor(this.clearColor);
        this.uxRoot.addChild(this.innerFrame);

        this.progressBar = new RectNode("ProgressBar");
        this.progressBar.setColor(this.foregroundColor);
        this.uxRoot.addChild(this.progressBar);

        // mark the scene as ready instantly
        this.persistent = true;
        this.isReady = true;
        //this.onReady.hasFired = true;
        //this.onReady.prevPayload = this;
    }

    load() { }
    loadTick() { }

    setNextScene(scene)
    {
        this.nextScene = scene;
    }

    update(dt)
    {
        this.displayProgress = 0.02;

        if (this.nextScene)
        {
            if (this.nextScene.isReady)
            {
                $3D.queueOnFrameEnd($3D.setSceneImmediate.bind($3D, this.nextScene));
            }
            else
            {
                this.nextScene.loadTick();
                this.displayProgress = this.nextScene.getProgress();
            }
        }

        let barX = this.relativePosition[0] * $3D.screenWidth;
        let barY = this.relativePosition[1] * $3D.screenHeight;
        let barW = this.relativePosition[2] * $3D.screenWidth;
        let barH = this.relativePosition[3] * $3D.screenHeight;

        this.backgroundQuad.setSize(0, 0, $3D.screenWidth, $3D.screenHeight);
        this.outerFrame.setSize(
            barX - this.borderSize[0],
            barY - this.borderSize[0],
            barW + 2.0 * this.borderSize[0],
            barH + 2.0 * this.borderSize[0]);
        this.innerFrame.setSize(barX, barY, barW, barH);
        this.progressBar.setSize(
            barX + this.borderSize[1], 
            barY + this.borderSize[1], 
            (barW - 2.0 * this.borderSize[1]) * this.displayProgress, 
            barH - 2.0 * this.borderSize[1]);

        super.update(dt);
    }

    draw()
    {
        if (this.flatShader.isReady && this.quadMesh.isReady)
        {
            super.draw();
        }
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class DevMesh extends Mesh
{
    /*
        ::Tedge2 Web Mesh Format::
        ==========================
        0x54444745 | prefix
        VVVV | V is version number (default 0)
        ZZZZ | Z file size
        CHKS | checksum
        -----|---------------
        HHHH | TOC header length (including these bytes)
        -----|---------------
        MMMM | sec len mesh metadata
        JJJJ | sec len strings
        IIII | sec len indices
        VVVV | sec len vertices
        NNNN | sec len attrib normals
        UUUU | sec len attrib uvs
        CCCC | sec len attrib colors
        BBBB | sec len bone indices
        WWWW | sec len bone weights
        AAAA | sec len animations
        XXXX | 0 padding to 64 bit aligned
        ---------------------
        section mesh metadata
        ---------------------
        P    | primitive dimension
        V    | vertex dimension
        N    | normal dimension
        U    | uv dimension
        C    | color dimension
        B    | bone dimension
        XX   | padding
        ---------------------
        section strings
        ---------------------
        SSSS | num strings
        ZZZZZZZZ | null terminated strings
        XXXX | 0 padding to 64 bit aligned
        ---------------------
        section indices
        ---------------------
        IIII | num indices
        ZZ ZZ ZZ ZZ | uint short index values
        XXXX | 0 padding to 64 bit aligned


    */
    exporter()
    {
        let stats = this.validate();

        // 
        // 
        // 
        // 
        // 

        function align(x) 
        { 
            return 4 * Math.ceil(x/4); 
        }
        function pack(num, sz, dim) 
        {
            return (num > 0) ? align(4 + num * sz * dim) : 0;
        }

        // 
        // 
        // 

        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 
        // 

        const toc = {};
        toc.header    = align(11 * 4);
        toc.metadata  = align(6 * 1);
        toc.strings   = align(0);
        toc.indices   = pack(stats.iNumIndices, 2, 1);
        toc.vertices  = pack(stats.iNumVertices, 4, mesh.vertexDimension);
        toc.normals   = pack(stats.iNumNormals, 4, mesh.normalDimension);
        toc.uvs       = pack(stats.iNumUVs, 4, mesh.uvDimension);
        toc.colors    = pack(stats.iNumColors, 1, mesh.colorDimension);
        toc.boneIds   = pack(stats.iNumBoneIds, 1, mesh.boneDimension);
        toc.boneWeights = pack(stats.iNumBoneWeights, 4, mesh.boneDimension);
        toc.animData  = align(0);

        const filesize = 16 + 
            toc.header + toc.metadata + toc.strings +
            toc.indices + toc.vertices + toc.normals + toc.uvs + toc.colors +
            toc.boneIds + toc.boneWeights + toc.animData;

        const data = new ArrayBuffer(filesize);
        const view = new DataView(data);

        // write preheader
        view.setUint32(0, 0x54444745);
        view.setUint32(4, 0x00000001);
        view.setUint32(8, filesize);

        // write header
        view.setUint32(16, toc.header);
        view.setUint32(20, toc.metadata);
        view.setUint32(24, toc.strings);
        view.setUint32(28, toc.indices);
        view.setUint32(32, toc.vertices);
        view.setUint32(36, toc.normals);
        view.setUint32(40, toc.uvs);
        view.setUint32(44, toc.colors);
        view.setUint32(48, toc.boneIds);
        view.setUint32(52, toc.boneWeights);
        view.setUint32(56, toc.animData);

        let seek;
        let chapterSeek = 16 + toc.header;

        // write metadata
        {
            seek = chapterSeek;
            view.setUint8(mesh.primitiveDimension, seek++);
            view.setUint8(mesh.vertexDimension, seek++);
            view.setUint8(mesh.normalDimension, seek++);
            view.setUint8(mesh.uvDimension, seek++);
            view.setUint8(mesh.colorDimension, seek++);
            view.setUint8(mesh.boneDimension, seek++);
            chapterSeek += toc.metadata;
        }

        // write strings
        {
        }

        // write indices
        if (toc.indices > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumIndices, seek); seek += 4;
            for (let ii = 0; ii < stats.iNumIndices; ii++) {
                view.setUint16(mesh.geometry.indices[ii], seek); seek += 2;
            }
            chapterSeek += toc.indices;
        }

        // write vertices
        if (toc.vertices > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumVertices, seek); seek += 4;
            const count = stats.iNumVertices * mesh.vertexDimension;
            for (let vi = 0; vi < count; vi++) {
                view.setFloat32(mesh.geometry.vertices[vi], seek); seek += 4;
            }
            chapterSeek += toc.vertices;
        }

        // write normals
        if (toc.normals > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumNormals, seek); seek += 4;
            const count = stats.iNumNormals * mesh.normalDimension;
            for (let ni = 0; ni < count; ni++) {
                view.setFloat32(mesh.geometry.normals[ni], seek); seek += 4;
            }
            chapterSeek += toc.normals;
        }

        // write uvs
        if (toc.uvs > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumUVs, seek); seek += 4;
            const count = stats.iNumUVs * mesh.uvDimension;
            for (let ui = 0; ui < count; ui++) {
                view.setFloat32(mesh.geometry.uvs[ui], seek); seek += 4;
            }
            chapterSeek += toc.uvs;
        }

        // write colors
        if (toc.colors > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumColors, seek); seek += 4;
            const count = stats.iNumColors * mesh.colorDimension;
            for (let ci = 0; ci < count; ci++) {
                view.setUint8(mesh.geometry.colors[ci], seek); seek += 1;
            }
            chapterSeek += toc.colors;
        }

        // write boneIds
        if (toc.boneIds > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumBoneIds, seek); seek += 4;
            const count = stats.iNumboneIds * mesh.Dimension;
            for (let bi = 0; bi < count; bi++) {
                view.setUint8(mesh.geometry.boneIds[bi], seek); seek += 1;
            }
            chapterSeek += toc.boneIds;
        }

        // write boneWeights
        if (toc.boneWeights > 0)
        {
            seek = chapterSeek;
            view.setUint32(stats.iNumBoneWeights, seek); seek += 4;
            const count = stats.iNumBoneWeights * mesh.Dimension;
            for (let bi = 0; bi < count; bi++) {
                view.setFloat32(mesh.geometry.boneWeights[bi], seek); seek += 4;
            }
            chapterSeek += toc.boneWeights;
        }

        // write anim data
        {
        }

        // calculate checksum
        let sum = 0x00000000 | 0;
        for (let i = 0; i < filesize; i += 4)
        {
            sum = (sum ^ view.getUint32(i)) | 0;
        }
        sum = sum ^ 0x4455434B;
        view.setUint32(12, sum);

        return data;
    }

    deindex()
    {
        // 
        if (!(this.geometry.vertices && this.geometry.vertices.length >0))
        {
            $Logger.warn("deindex: No vertices for mesh.");
            return;
        }
        // 

        if (this.geometry.indices && this.geometry.indices.length > 0)
        {
            let fullGeometry = 
            {
                vertices: [], 
                normals: [], 
                uvs: [],
                indices: []
            };

            let hasNormals = (this.geometry.normals && this.geometry.normals.length > 0);
            let hasUVs = (this.geometry.uvs && this.geometry.uvs.length > 0);

            let data = this.geometry.indices;
            let len = data.length;
            for (let i = 0; i < len; i++)
            {
                let index = data[i];
                for (let v = 0; v < this.vertexDimension; v++)
                {
                    fullGeometry.vertices.push(this.geometry.vertices[index * this.vertexDimension + v]);
                }
                if (hasNormals)
                {
                    for (let n = 0; n < this.normalDimension; n++)
                    {
                        fullGeometry.normals.push(this.geometry.normals[index * this.normalDimension + n]);
                    }
                }
                if (hasUVs)
                {
                    for (let uv = 0; uv < this.uvDimension; uv++)
                    {
                        fullGeometry.uvs.push(this.geometry.uvs[index * this.uvDimension + uv]);
                    }
                }
            }

            this.geometry = fullGeometry;
            this.unbuffer();
        }
        else
        {
            // 
            if ($Logger.VERBOSE)
            {
                $Logger.info("deindex: Mesh is not indexed.");
            }
            // 
        }
    }

    computeFlatNormals()
    {
        // 
        if (this.geometry.indices && this.geometry.indices.length > 0)
        {
            $Logger.error("computeFlatNormals does not support indexed geometry.")
            return;
        }
        if (this.primitive !== $3D.gl.TRIANGLES)
        {
            $Logger.error("computeFlatNormals: primitive must be $3D.gl.TRIANGLES.");
            return;
        }
        if (!(this.geometry.vertices && this.geometry.vertices.length > 0))
        {
            $Logger.error("computeFlatNormals: missing vertices");
            return
        }
        if (this.vertexDimension !== 3)
        {
            $Logger.error("computeFlatNormals: vertex dimension of 3 required.");
            return;
        }
        if (!(this.geometry.vertices.length % 9 === 0))
        {
            $Logger.error("computeFlatNormals: vertex length does not match vertex dimension and primitive type.");
            return
        }

        // 

        this.geometry.normals = [];
        let normal = v3new();

        let v1 = v3new();
        let v2 = v3new();
        let v3 = v3new();

        let data = this.geometry.vertices;
        let len = data.length;
        for (let v = 0; v < len; v += 9)
        {
            v3setXYZ(v1, data[v+0], data[v+1], data[v+2]);
            v3setXYZ(v2, data[v+3], data[v+4], data[v+5]);
            v3setXYZ(v3, data[v+6], data[v+7], data[v+8]);
            v3sub(v2, v1);
            v3sub(v3, v1);
            v3eqCross(normal, v2, v3);
            v3norm(normal);
            this.geometry.normals.push(normal[0], normal[1], normal[2]);
            this.geometry.normals.push(normal[0], normal[1], normal[2]);
            this.geometry.normals.push(normal[0], normal[1], normal[2]);
        }

        return;
    }

    computeSmoothNormals()
    {
        // 
        if (!(this.geometry.indices && this.geometry.indices.length > 0))
        {
            $Logger.error("computeSmoothNormals does not support un-indexed geometry.")
            return;
        }
        if (this.vertexDimension !== 3)
        {
            $Logger.error("computeSmoothNormals: vertex dimension of 3 required.");
            return;
        }
        if (this.primitive !== $3D.gl.TRIANGLES)
        {
            $Logger.error("computeSmoothNormals: primitive must be $3D.gl.TRIANGLES.");
            return;
        }
        // 

        let vnbuf = [];

        let normal = v3new();
        let v1 = v3new(); let v2 = v3new(); let v3 = v3new();

        let data = this.geometry.indices;
        let data_v = this.geometry.vertices;
        let len = data.length;
        for (let f = 0; f < len; f += 3)
        {
            let i1 = data[f];   let i1_3 = 3 * i1;
            let i2 = data[f+1]; let i2_3 = 3 * i2;
            let i3 = data[f+2]; let i3_3 = 3 * i3;
            v3setXYZ(v1, data_v[i1_3], data_v[i1_3 + 1], data_v[i1_3 + 2]);
            v3setXYZ(v2, data_v[i2_3], data_v[i2_3 + 1], data_v[i2_3 + 2]);
            v3setXYZ(v3, data_v[i3_3], data_v[i3_3 + 1], data_v[i3_3 + 2]);
            v3eqSub(v2, v2, v1);
            v3eqSub(v3, v3, v1);
            v3eqCross(normal, v2, v3);
            v3norm(normal);
            let r;
            r = vnbuf[i1] || [0.0, 0.0, 0.0, 0];
            r[0] += normal[0]; r[1] += normal[1]; r[2] += normal[2]; r[3]++;
            vnbuf[i1] = r;
            r = vnbuf[i2] || [0.0, 0.0, 0.0, 0];
            r[0] += normal[0]; r[1] += normal[1]; r[2] += normal[2]; r[3]++;
            vnbuf[i2] = r;
            r = vnbuf[i3] || [0.0, 0.0, 0.0, 0];
            r[0] += normal[0]; r[1] += normal[1]; r[2] += normal[2]; r[3]++;
            vnbuf[i3] = r;
        }

        this.geometry.normals = [];

        len = this.geometry.vertices.length / 3;
        for (let v = 0; v < len; v++)
        {
            let normalRecord = vnbuf[v] || [0.0, 0.0, 0.0, 1];
            let scale = 1.0 / normalRecord[3];
            this.geometry.normals.push(scale * normalRecord[0], scale * normalRecord[1], scale * normalRecord[2]);
        }

        return;
    }
}

// 

// }


// 
const VISUALIZER_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec2 aTexCoord;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
uniform float uTime;
varying vec2 vTexCoord;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vTexCoord = aTexCoord + 0.5 * vec2(sin(uTime), cos(uTime));
}
`;


// 
const VISUALIZER_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
uniform float uTime;
varying vec2 vTexCoord;
void main(void)
{
  vec4 colorRotate = 0.5 * vec4(sin(uTime), cos(uTime), sin(uTime+1.0), 1.0) + vec4(0.5, 0.5, 0.5, 0.5);
  gl_FragColor = texture2D(uSampler, 1.0 * vTexCoord) * uColor * colorRotate;
}
`;


class VisualizerShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = VISUALIZER_VERTEX_SHADER;
        this.fragmentShaderSource = VISUALIZER_FRAGMENT_SHADER;

        this.addAttribute("uv", "aTexCoord");

        this.addUniform("texture", "uSampler", "1i", 0);
        this.addUniform("time", "uTime", "1f", 0.0);
    }
}

// 

// }

// 
const TEST_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec3 aNormal;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
uniform vec4 uLight1;
varying vec3 vNormal;
varying float vSpecular;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vNormal = normalize(vec3(uVMatrix * uWMatrix * vec4(aNormal, 0.0)));
  vSpecular = dot(uVMatrix * vec4(vNormal, 0.0), uVMatrix * vec4(uLight1.xyz, 0.0));
}
`;


// 
const TEST_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform vec4 uColor;
uniform vec4 uLight1;
uniform float uAmbientLight;
varying vec3 vNormal;
varying float vSpecular;
void main(void)
{
  float lightness = uAmbientLight + uLight1[3] * clamp(0.8 * dot(vNormal, vec3(uLight1) + 0.3), 0.0, 1.0);
  lightness += clamp(vSpecular*vSpecular, 0.0, 1.0);
  gl_FragColor = vec4(vNormal, 1.0); //vec4(clamp(lightness, 0.0, 1.0) * vec3(uColor), uColor[3]);
}
`;


class TestShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = TEST_VERTEX_SHADER;
        this.fragmentShaderSource = TEST_FRAGMENT_SHADER;

        this.addAttribute("normal", "aNormal");

        this.addUniform("ambient", "uAmbientLight", "1f", 0.4);
        this.addUniform("light1", "uLight1", "4f", v4newXYZW(0.4243, 0.7071, -0.5657, 0.6))
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

// 
const NORMAL_TEST_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec3 aNormal;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec3 vNormal;
void main(void)
{
  gl_PointSize = 5.0;
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vNormal = normalize(mat3(uWMatrix) * aNormal);
}
`;


// 
const NORMAL_TEST_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform vec4 uColor;
varying vec3 vNormal;
void main(void)
{
  gl_FragColor = vec4(abs(normalize(vNormal)), 1.0);
}
`;


class NormalTestShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = NORMAL_TEST_VERTEX_SHADER;
        this.fragmentShaderSource = NORMAL_TEST_FRAGMENT_SHADER;

        this.addAttribute("normal", "aNormal");
    }
}

// 

// }

// 
const NORMAL_COLOR_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec3 aNormal;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec3 vNormal;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vNormal = normalize(vec3(uWMatrix * vec4(aNormal, 0.0)));
}
`;


// 
const NORMAL_COLOR_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform vec4 uColor;
uniform vec4 uLight1;
uniform float uAmbientLight;
varying vec3 vNormal;
void main(void)
{
  float lightness = uAmbientLight + uLight1[3] * clamp(0.8 * dot(vNormal, vec3(uLight1) + 0.3), 0.0, 1.0);
  gl_FragColor = vec4(lightness * vec3(uColor), uColor[3]);
}
`;


class NormalColorShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = NORMAL_COLOR_VERTEX_SHADER;
        this.fragmentShaderSource = NORMAL_COLOR_FRAGMENT_SHADER;

        this.addAttribute("normal", "aNormal");

        this.addUniform("ambient", "uAmbientLight", "1f", 0.4);
        this.addUniform("light1", "uLight1", "4f", v4newXYZW(0.4243, 0.7071, 0.5657, 0.6))
    }
}

// 

// }

// 
const NORMAL_SPECULAR_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec3 aNormal;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
uniform vec4 uLight1;
varying vec3 vNormal;
varying float vSpecular;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vNormal = normalize(vec3(uWMatrix * vec4(aNormal, 0.0)));
  vSpecular = dot(uVMatrix * vec4(vNormal, 0.0), uVMatrix * vec4(uLight1.xyz, 0.0));
}
`;


// 
const NORMAL_SPECULAR_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform vec4 uColor;
uniform vec4 uLight1;
uniform float uAmbientLight;
varying vec3 vNormal;
varying float vSpecular;
void main(void)
{
  float lightness = uAmbientLight + uLight1[3] * clamp(0.8 * dot(vNormal, vec3(uLight1) + 0.3), 0.0, 1.0);
  lightness += clamp(vSpecular*vSpecular, 0.0, 1.0);
  gl_FragColor = vec4(clamp(lightness, 0.0, 1.0) * vec3(uColor), uColor[3]);
}
`;


class NormalSpecularShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = NORMAL_SPECULAR_VERTEX_SHADER;
        this.fragmentShaderSource = NORMAL_SPECULAR_FRAGMENT_SHADER;

        this.addAttribute("normal", "aNormal");

        this.addUniform("ambient", "uAmbientLight", "1f", 0.4);
        this.addUniform("light1", "uLight1", "4f", v4newXYZW(0.4243, 0.7071, -0.5657, 0.6))
    }
}

// 

// }

// 
const NORMAL_TEXTURE_VERTEX_SHADER = `
attribute vec3 aVertex;
attribute vec3 aNormal;
attribute vec2 aTexCoord;
uniform mat4 uPMatrix;
uniform mat4 uVMatrix;
uniform mat4 uWMatrix;
varying vec2 vTexCoord;
varying vec3 vNormal;
void main(void)
{
  gl_Position = uPMatrix * uVMatrix * uWMatrix * vec4(aVertex, 1.0);
  vNormal = normalize(vec3(uWMatrix * vec4(aNormal, 0.0)));
  vTexCoord = aTexCoord;
}
`;


// 
const NORMAL_TEXTURE_FRAGMENT_SHADER = `
#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D uSampler;
uniform vec4 uColor;
uniform vec4 uLight1;
uniform float uAmbientLight;
varying vec2 vTexCoord;
varying vec3 vNormal;
void main(void)
{
  float lightness = uAmbientLight + uLight1[3] * clamp(0.2 + 0.9 * dot(vNormal, vec3(uLight1)), 0.0, 1.0);
  gl_FragColor = texture2D(uSampler, 1.0 * vTexCoord) * vec4(lightness * vec3(uColor), uColor[3]);
}
`;


class NormalTextureShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = NORMAL_TEXTURE_VERTEX_SHADER;
        this.fragmentShaderSource = NORMAL_TEXTURE_FRAGMENT_SHADER;

        this.addAttribute("uv", "aTexCoord");
        this.addAttribute("normal", "aNormal");

        this.addUniform("texture", "uSampler", "1i", 0);
        this.addUniform("ambient", "uAmbientLight", "1f", 0.4);
        this.addUniform("light1", "uLight1", "4f", v4newXYZW(0.4243, 0.5657, 0.7071, 0.6))
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

class Octree
{
    constructor(min_bound, max_bound, x_dim, y_dim, z_dim)
    {
        this.entries = [];

        this.min = v3new();
        this.max = v3new();
        this.span = v3new();

        this.setDimension(x_dim, y_dim, z_dim);
        this.setMinMax(min_bound, max_bound);
        this._initialize();
    }

    setMinMax(min_bound, max_bound)
    {
        v3setV(this.min, min_bound);
        v3setV(this.max, max_bound);
        v3addScaled(this.min, Octree.EPSILON3, -1.0);
        v3addScaled(this.max, Octree.EPSILON3,  1.0);
        v3eqSub(this.span, this.max, this.min);
        this.span[0] *= (1.0 / this.x_dim);
        this.span[1] *= (1.0 / this.y_dim);
        this.span[2] *= (1.0 / this.z_dim);
    }

    setDimension(x_dim, y_dim, z_dim)
    {
        this.x_dim = x_dim | 0;
        this.y_dim = y_dim | 0;
        this.z_dim = z_dim | 0;
        this.dim2 = (this.x_dim * this.y_dim) | 0;
        this.dim3 = (this.dim2 * this.z_dim)  | 0;
        this.x_dim_1 = (this.x_dim - 1) | 0;
        this.y_dim_1 = (this.y_dim - 1) | 0;
        this.z_dim_1 = (this.z_dim - 1) | 0;
    }

    toCoord(x, y, z)
    {
        const xi = (((x - this.min[0]) / this.span[0])) | 0;
        const yi = (((y - this.min[1]) / this.span[1])) | 0;
        const zi = (((z - this.min[2]) / this.span[2])) | 0;

        const xi_c = (xi < 0) ? 0 :
                     (xi > this.x_dim_1) ? this.x_dim_1 :
                     xi;
        const yi_c = (yi < 0) ? 0 :
                     (yi > this.y_dim_1) ? this.y_dim_1 :
                     yi;
        const zi_c = (zi < 0) ? 0 :
                     (zi > this.z_dim_1) ? this.z_dim_1 :
                     zi;

        const index = ((zi_c * this.dim2) + (yi_c * this.x_dim) + xi_c) | 0;
        return index;
    }

    _initialize()
    {
        for (let i = 0; i < this.dim3; i++) 
        {
            this.entries.push([]);
        }
    }

    clear()
    {
        for (let i = 0; i < this.dim3; i++) 
        {
            let bin = this.entries[i];
            if (bin.length > 0) 
            {
                bin.splice(0, bin.length);
            }
        }
    }

    put(point, data)
    {
        let idx = this.toCoord(point[0], point[1], point[2]);
        this.entries[idx].push(data);
    }

    putBox(min, max, data)
    {
        const x0i = (((min[0] - this.min[0]) / this.span[0])) | 0;
        const y0i = (((min[1] - this.min[1]) / this.span[1])) | 0;
        const z0i = (((min[2] - this.min[2]) / this.span[2])) | 0;
        const x1i = (((max[0] - this.min[0]) / this.span[0])) | 0;
        const y1i = (((max[1] - this.min[1]) / this.span[1])) | 0;
        const z1i = (((max[2] - this.min[2]) / this.span[2])) | 0;

        const x0i_c = (x0i < 0) ? 0 :
                     (x0i > this.x_dim_1) ? this.x_dim_1 :
                     x0i;
        const y0i_c = (y0i < 0) ? 0 :
                     (y0i > this.y_dim_1) ? this.y_dim_1 :
                     y0i;
        const z0i_c = (z0i < 0) ? 0 :
                     (z0i > this.z_dim_1) ? this.z_dim_1 :
                     z0i;
        const x1i_c = (x1i < 0) ? 0 :
                     (x1i > this.x_dim_1) ? this.x_dim_1 :
                     x1i;
        const y1i_c = (y1i < 0) ? 0 :
                     (y1i > this.y_dim_1) ? this.y_dim_1 :
                     y1i;
        const z1i_c = (z1i < 0) ? 0 :
                     (z1i > this.z_dim_1) ? this.z_dim_1 :
                     z1i;

        for (let zitr = z0i_c; zitr <= z1i_c; zitr++)
        {
            for (let yitr = y0i_c; yitr <= y1i_c; yitr++)
            {
                for (let xitr = x0i_c; xitr <= x1i_c; xitr++)
                {
                    const index = ((zitr * this.dim2) + (yitr * this.x_dim) + xitr) | 0;
                    this.entries[idx].push(data);
                }
            }
        }
    }

    query(point)
    {
        let idx = this.toCoord(point[0], point[1], point[2], 0, 0, 0);
        return (this.entries[idx]);
    }

    queryBox(min, max)
    {
        const x0i = (((min[0] - this.min[0]) / this.span[0])) | 0;
        const y0i = (((min[1] - this.min[1]) / this.span[1])) | 0;
        const z0i = (((min[2] - this.min[2]) / this.span[2])) | 0;
        const x1i = (((max[0] - this.min[0]) / this.span[0])) | 0;
        const y1i = (((max[1] - this.min[1]) / this.span[1])) | 0;
        const z1i = (((max[2] - this.min[2]) / this.span[2])) | 0;

        const x0i_c = (x0i < 0) ? 0 :
                     (x0i > this.x_dim_1) ? this.x_dim_1 :
                     x0i;
        const y0i_c = (y0i < 0) ? 0 :
                     (y0i > this.y_dim_1) ? this.y_dim_1 :
                     y0i;
        const z0i_c = (z0i < 0) ? 0 :
                     (z0i > this.z_dim_1) ? this.z_dim_1 :
                     z0i;
        const x1i_c = (x1i < 0) ? 0 :
                     (x1i > this.x_dim_1) ? this.x_dim_1 :
                     x1i;
        const y1i_c = (y1i < 0) ? 0 :
                     (y1i > this.y_dim_1) ? this.y_dim_1 :
                     y1i;
        const z1i_c = (z1i < 0) ? 0 :
                     (z1i > this.z_dim_1) ? this.z_dim_1 :
                     z1i;

        let results = [];

        for (let zitr = z0i_c; zitr <= z1i_c; zitr++)
        {
            for (let yitr = y0i_c; yitr <= y1i_c; yitr++)
            {
                for (let xitr = x0i_c; xitr <= x1i_c; xitr++)
                {
                    const index = ((zitr * this.dim2) + (yitr * this.x_dim) + xitr) | 0;
                    results = results.concat(this.entries[index]);
                }
            }
        }

        return results;
    }

    queryExtent(point, extent)
    {
        let min = v3new();
        let max = v3new();
        v3eqSub(min, point, extent);
        v3eqAdd(max, point, extent);
        return this.queryBox(min, max);
    }

    static findBounds(vertices, min, max)
    {
        const numInVertices = (vertices.length / 3) | 0;
        v3setVA(min, vertices, 0);
        v3setVA(max, vertices, 0);
        const v3temp = v3new();
        for (let i = 1; i < numInVertices; i++) {
            v3setVA(v3temp, vertices, 3*i);
            if (v3temp[0] < min[0]) min[0] = v3temp[0];
            if (v3temp[1] < min[1]) min[1] = v3temp[1];
            if (v3temp[2] < min[2]) min[2] = v3temp[2];
            if (v3temp[0] > max[0]) max[0] = v3temp[0];
            if (v3temp[1] > max[1]) max[1] = v3temp[1];
            if (v3temp[2] > max[2]) max[2] = v3temp[2];
        }
    }
}
Octree.EPSILON3 = v3newXYZ(0.01, 0.01, 0.01);

// // Team Duck Game Engine v2.0
// Copyright (C) 2025


// }

class CyberCamera extends SceneCamera 
{
    constructor(name) 
    {
        super(name);

        this.targetA = null;
        this.targetB = null;
        this.distance = 12.0;
        this.pitch = -20.0;
        this.trackingPos = v3newXYZ(0.0, 0.0, 0.0);
        this.trackingHeading = quatNew();

        this.velSpring = 2.0;
        this.rotSpring = 1.8;
    }

    setTarget(nodeA, nodeB, dist, pitch, reset)
    {
        this.targetA = nodeA;
        this.targetB = nodeB;
        if (!isNaN(dist)) {
            this.distance = dist;
        }
        if (!isNaN(pitch)) {
            this.pitch = pitch;
        }
        if (reset)
        {
            this.computeTracking();
            v3setV(this.pos, this.trackingPos);
            quatSetQ(this.rot, this.trackingHeading);
        }
    }

    computeTracking()
    {
        if (this.targetA && this.targetB) 
        {
            //quatSetQ(this.trackingHeading, this.target.rot);
            quatEqMultiply(this.trackingHeading, this.targetA.rot, this.targetB.rot);

            quatSetI($3D.temp.quat);
            quatRotateDegX($3D.temp.quat, this.pitch);
            quatEqMultiply(this.trackingHeading, this.trackingHeading, $3D.temp.quat);

            m3setRotQ($3D.temp.mat3, this.trackingHeading);
            v3setXYZ($3D.temp.vec3, 0.0, 0.0, this.distance * this.targetA.zoom);
            v3eqTransformM3($3D.temp.vec3, $3D.temp.vec3, $3D.temp.mat3)
            v3eqAdd(this.trackingPos, this.targetA.pos, $3D.temp.vec3);
            v3sub(this.trackingPos, this.targetA.origin);

            //quatInvert(this.trackingHeading);
        }
    }

    update(dt)
    {
        this.computeTracking();

        v3eqSub($3D.temp.vec3, this.trackingPos, this.pos);
        v3eqScaled(this.vel, $3D.temp.vec3, this.velSpring);
        v3addScaled(this.pos, this.vel, dt);

        quatEqSlerp(this.rot, this.rot, this.trackingHeading, dt * this.rotSpring);

        m4setView(this.mat4, this.pos, this.rot);

        this.updateChildren(dt);
    }
}

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

// 

// // Team Duck Game Engine v2.0
// Copyright (C) 2025

// }

function startup() 
{
    new GameCanvas3D("game", document);

    openScene('loading');

    //$Profiler.addModule($Audio);
    //$Profiler.addModule($3D);
    ////$Profiler.addModule(vec3);
    ////$Profiler.addModule(vec3array);

    setTimeout(loop, 0);
}

function loop()
{
    $3D.tick();
    $3D.requestFrame(loop);
}

window.onload = startup;

// 