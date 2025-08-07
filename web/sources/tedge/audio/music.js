// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:Concert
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

// @end

// @build {
// class:Song
// include:(MusicKey)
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

// @end

// @build {
// module:MusicKey
// after:()
// include:()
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

// @end

// @build {
// module:MusicInstrument
// after:()
// include:($Audio)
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

// @end
