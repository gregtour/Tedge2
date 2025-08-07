// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:ComputedUVShader
// after:(Shader)
// include:()
// }

// @constlink:COMPUTED_UV_VERTEX_SHADER [./computed_uv_vertex_shader.glsl]

// @constlink:COMPUTED_UV_FRAGMENT_SHADER [./computed_uv_pixel_shader.glsl]

class ComputedUVShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = COMPUTED_UV_VERTEX_SHADER;
        this.fragmentShaderSource = COMPUTED_UV_FRAGMENT_SHADER;

        //this.addAttribute("uv", "aTexCoord");
        this.addAttribute("normal", "aNormal");

        this.addUniform("texture", "uSampler", "1i", 0);
        //this.addUniform("ambient", "uAmbientLight", "1f", 0.4);
        //this.addUniform("light1", "uLight1", "4f", v4newXYZW(0.4243, 0.5657, 0.7071, 0.6))
    }
}

// @end

// @build {
// class:VisualizerShader
// after:(Shader)
// include:()
// }


// @constlink:VISUALIZER_VERTEX_SHADER [./visualizer_vertex_shader.glsl]

// @constlink:VISUALIZER_FRAGMENT_SHADER [./visualizer_pixel_shader.glsl]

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

// @end

// @build {
// class:TestShader
// after:(Shader)
// include:()
// }

// @constlink:TEST_VERTEX_SHADER [./test_vertex_shader.glsl]

// @constlink:TEST_FRAGMENT_SHADER [./test_pixel_shader.glsl]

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

// @end
