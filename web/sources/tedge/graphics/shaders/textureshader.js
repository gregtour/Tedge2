// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:UVTestShader
// after:(Shader)
// include:()
// }

// @constlink:UV_TEST_VERTEX_SHADER [./glsl/uv_test_vertex_shader.glsl]

// @constlink:UV_TEST_FRAGMENT_SHADER [./glsl/uv_test_pixel_shader.glsl]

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

// @end

// @build {
// class:TextureShader
// after:(Shader)
// include:()
// }

// @constlink:TEXTURE_VERTEX_SHADER [./glsl/texture_vertex_shader.glsl]

// @constlink:TEXTURE_FRAGMENT_SHADER [./glsl/texture_pixel_shader.glsl]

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

// @end

// @build {
// class:DepthTextureShader
// after:(Shader)
// include:()
// }

// @constlink:DEPTH_TEXTURE_VERTEX_SHADER [./glsl/depth_texture_vertex_shader.glsl]

// @constlink:DEPTH_TEXTURE_FRAGMENT_SHADER [./glsl/depth_texture_pixel_shader.glsl]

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

// @end

