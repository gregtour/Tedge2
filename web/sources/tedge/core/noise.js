// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// module:SignalNoise
// after:($Logger)
// include:(v3newXYZ)
// include:(v3norm)
// include:(v3dot)
// exports:($Noise)
// }

class SignalNoise
{
    constructor()
    {
        // @if[CAREFUL]
        if ($Noise)
        {
            $Logger.error("Oh no, creating duplicate singleton module for SignalNoise.");
        }
        // @endif

        $Noise = this;

        $Noise.mask = 0x7FFFFFFF;
        $Noise.primes = [3285823, 1082801, 35053];
        $Noise.coprimes = [8209897, 190918681, 413434303];

        $Noise.setSeed(0);
    }

    setSeed(seed)
    {
        $Noise.index = 1;
        $Noise.seed = (seed || 0) & $Noise.mask;
        $Noise.accumulator = $Noise.coprimes[2];
    }

    randbits()
    {
        let result = (
            $Noise.index * $Noise.coprimes[1] + 
            $Noise.accumulator * $Noise.primes[1] +
            $Noise.seed * $Noise.primes[2]
        ) & $Noise.mask;
        $Noise.index += 1;
        $Noise.accumulator = result;
        return result;
    }

    random(optScale)
    {
        let scale = optScale || 1.0;
        let result = $Noise.randbits();
        result = scale * (result % $Noise.primes[0]) / $Noise.primes[0];
        return result;
    }

    // random int between [a,b]
    randint(a, b)
    {
        let diff = (b-a+1);
        let result = (a + $Noise.random(diff)) | 0;
        return result;
    }

    // @feature:perlin
    perlinSampler(n, m, s)
    {
        let vectors = [];

        for (let i = 0; i <= m; i++) 
        {
            for (let j = 0; j <= n; j++) 
            {
                let gridVec = v3newXYZ(
                    $Noise.randint(-500, 500) + 0.5, 
                    $Noise.randint(-500, 500) + 0.5,
                    $Noise.randint(-500, 500) + 0.5
                );
                v3norm(gridVec);
                vectors.push(gridVec);
            }
        }

        let products = [];
        for (let i = 0; i < m; i++)
        {
            for (let j = 0; j < n; j++)
            {
                let localvec = vectors[i * n + j];
                let hneighbor = vectors[i * n + j + 1];
                let vneighbor = vectors[i * n + j + n];
                let product = 0.5 * (v3dot(localvec, hneighbor) * v3dot(localvec, vneighbor)) + 0.5;
                products.push(product);
            }
        }

        vectors = null;

        return function (x, y) {
            while (x < 0) x += n;
            while (y < 0) y += m;
            let x0 = x | 0;
            let y0 = y | 0;
            let dx = (x - x0); let idx = 1.0 - dx;
            let dy = (y - y0); let idy = 1.0 - dy;
            x0 = x0 % n;
            y0 = y0 % m;
            let x1 = (x0 + 1) % n;
            let y1 = (y0 + 1) % m;
            let p1 = products[y0 * n + x0];
            let p2 = products[y0 * n + x1];
            let p3 = products[y1 * n + x0];
            let p4 = products[y1 * n + x1];
            return s * (p1 * idx * idy + p2 * dx * idy + p3 * idx * dy + p4 * dx * dy);
        }
    }
    // @end
}

new SignalNoise();

// @end
