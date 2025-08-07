// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:NormalTestShader
// after:(Shader)
// include:()
// }

// @constlink:NORMAL_TEST_VERTEX_SHADER [./glsl/normal_test_vertex_shader.glsl]

// @constlink:NORMAL_TEST_FRAGMENT_SHADER [./glsl/normal_test_pixel_shader.glsl]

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

// @end

// @build {
// class:NormalColorShader
// after:(Shader)
// include:()
// }

// @constlink:NORMAL_COLOR_VERTEX_SHADER [./glsl/normal_color_vertex_shader.glsl]

// @constlink:NORMAL_COLOR_FRAGMENT_SHADER [./glsl/normal_color_pixel_shader.glsl]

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

// @end

// @build {
// class:NormalSpecularShader
// after:(Shader)
// include:()
// }

// @constlink:NORMAL_SPECULAR_VERTEX_SHADER [./glsl/normal_specular_vertex_shader.glsl]

// @constlink:NORMAL_SPECULAR_FRAGMENT_SHADER [./glsl/normal_specular_pixel_shader.glsl]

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

// @end

// @build {
// class:NormalTextureShader
// after:(Shader)
// include:()
// }

// @constlink:NORMAL_TEXTURE_VERTEX_SHADER [./glsl/normal_texture_vertex_shader.glsl]

// @constlink:NORMAL_TEXTURE_FRAGMENT_SHADER [./glsl/normal_texture_pixel_shader.glsl]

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

// @end
