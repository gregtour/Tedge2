// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:VisualizerNode
// after:SceneNode
// include:(TextureGenerator,VisualizerShader,MeshPrimitives)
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

// @end

// @build {
// class:MusicTestScene
// after:(Scene)
// include:(Song)
// include:(MusicInstrument)
// include:(Concert)
// include:(MusicKey)
// include:(SceneCamera,VisualizerNode)
// include:($Audio)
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

// @end

// @build {
// class:SoundEffectsTestScene
// after:(Scene)
// include:(SceneCamera,VisualizerNode)
// include:($Audio)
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

// @end
