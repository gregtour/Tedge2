// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:Shader
// after:(StreamingAsset)
// include:(v4newRGBA)
// include:($Logger,$3D,$Cache)
// }

// @constlink:FLAT_COLOR_VERTEX_SHADER [./glsl/flat_color_vertex_shader.glsl]

// @constlink:FLAT_COLOR_FRAGMENT_SHADER [./glsl/flat_color_pixel_shader.glsl]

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

        // @if[CAREFUL]
        if ($Logger.VERBOSE)
        {
            $Logger.info("Shader " + this.name + " compiled and linked.");
        }
        // @endif

        this.isCompiled = true;

        this.ready();
    }

    bind() 
    {
        // @if[CAREFUL]
        if (!this.isCompiled) 
        {
            $Logger.error("Shader is not compiled.");
            return;
        }
        // @endif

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
                    // @if [CAREFUL]
                        $Logger.error("Unsupported uniform type " + uniform.utype);
                    // @endif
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
        // @if[CAREFUL]
        if (!this.isCompiled) 
        {
            $Logger.log("Trying to unbind uncompiled shader...");
            return;
        }
        // @endif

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

// @end
