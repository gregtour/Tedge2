// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// function:props
// }

function props(values, defaults)
{
    if (typeof values !== "object") return defaults;

    for (let key in defaults)
    {
        if (values[key] === undefined)
        {
            values[key] = defaults[key];
        }
    }

    return values;
}

// @end
