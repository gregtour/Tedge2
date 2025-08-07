// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:VisualPointSolver
// after:(SceneNode)
// include:(DrawablePointCloud)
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

// @end

// @build {
// class:VisualMonteCarloSDFPointSolver
// after:(VisualPointSolver)
// include:(vec3array)
// }

class VisualMonteCarloSDFPointSolver extends VisualPointSolver
{
    // @define:ARG_SDF     [0]
    // @define:ARG_BOUNDS  [1]
    // @define:ARG_COUNT   [2]
    // @define:ARG_EPSILON [3]
    // @define:ARG_MAXSTEP [4]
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

        state.sdf = args[ARG_SDF];

        if (!state.sdf) 
        {
            return this.complete();
        }

        state.bounds = args[ARG_BOUNDS] || 8.0;
        state.count = args[ARG_COUNT] || 1000;
        state.epsilon = args[ARG_EPSILON] || 1e-3;
        state.maxSteps = args[ARG_MAXSTEP] || 200;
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

// @end
