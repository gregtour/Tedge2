// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:MobileOverlay
// after:(SceneNode)
// include:(MeshPrimitives,TextureGenerator)
// include:(TextureShader)
// include:($Input)
// include:($Logger)
// include:($Event)
// exports:()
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

// @end
