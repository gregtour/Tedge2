// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// module:GameAudio
// after:($Logger,$Input)
// include:()
// exports:($Audio)
// }

class GameAudio
{
    constructor()
    {
        // @if[CAREFUL]
        if ($Audio)
        {
            $Logger.error("Oh no, creating duplicate singleton module for GameAudio.");
        }
        // @endif

        $Audio = this;
        $Audio.requested = true;
        // @if[NOSOUND]
        $Audio.requested = false;
        // @endif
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

// @end
