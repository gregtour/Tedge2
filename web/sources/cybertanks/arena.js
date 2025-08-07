// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:TankBaseSection
// after:(SceneNode)
// include:(vec3array)
// include:(MeshPrimitives)
// include:(MeshGenerator)
// include:(CyberArenaShader)
// include:(NormalTextureShader,NormalColorShader,NormalTestShader,UVTestShader)
// include:(v3new,v3newXYZ)
// include:(v3setXYZ)
// include:(v3dot)
// include:(quatNew)
// include:(quatNewDegXYZ)
// include:(m3new,m4new)
// include:(m3setM4)
// include:(m4setPos)
// include:(m4setWorld)
// include:(va3setV,v3setVA)
// include:(va3transformM4,va3transformM3)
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

// @end

// @build {
// class:TankBase
// after:(SceneNode)
// include:(TankBaseSection)
// include:(MeshGenerator)
// include:(CyberArenaShader)
// include:(NormalTextureShader,NormalColorShader,NormalTestShader,UVTestShader)
// include:(m4new)
// include:(m4setPos)
// include:(v4setV)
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

// @end
