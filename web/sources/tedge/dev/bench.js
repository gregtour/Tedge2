// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// module:WorkbenchClient
// exports:$Bench
// after:($Logger)
// include:($3D,$Cache,TimerNode)
// }

class WorkbenchClient
{
    constructor()
    {
        // @if[CAREFUL]
        if ($Bench)
        {
            $Logger.error("Oh no, creating duplicate singleton module for WorkbenchClient.");
        }
        // @endif

        $Bench = this;

        window.addEventListener("message", $Bench.messageHandler);
    }

    messageHandler(messageEvent)
    {
        let message = messageEvent.data;

        if (!(message && typeof message.mtype === "string")) 
        {
            $Logger.log("invalid message " + JSON.stringify(messageEvent));
            return;
        }
        else if (message.mtype === "alert") 
        {
            $Logger.alert(message.args[0]);
        }
        else if (message.mtype === "scene") 
        {
            $Bench.selectScene(message.args[0]);
        }
        else if (message.mtype === "bake")
        {
            $Bench.startBake();
        }
        else if (message.mtype === "subscene")
        {
            $Bench.selectSubscene(message.args[0]);
        }
    }

    selectScene(sceneName)
    {
        $Logger.log("Switching to scene " + sceneName);
        openScene(sceneName);
    }

    selectSubscene(subsceneName)
    {
        if ($3D && $3D.scene && $3D.scene.subscene) {
            $3D.scene.subscene(subsceneName);
        }
    }

    provideSubscenes(subsceneList)
    {
        parent.postMessage({"mtype": "subscene", args: subsceneList})
    }

    sendButtons()
    {
        // parent.postMessage({mtype: "log", args: ["Info: " + text]});
    }

    inspect(object)
    {
        parent.postMessage({"mtype": "inspect", args: [object]});
    }

    startBake()
    {
        $3D.scene.bake(true);
    }

    // @if[DEVO]
    exportScene(sceneJSON)
    {
        $Logger.info("Creating blob for download.");
        let jsonStr = JSON.stringify(sceneJSON);
        /* window[var] */ $Blob = 
            new Blob([jsonStr], {type: "octet/stream"});
        $Bench.triggerDownload('$Blob');
    }
    // @endif

    triggerDownload(exposedBlobVarName)
    {
        parent.postMessage({"mtype": "download", args: [exposedBlobVarName]});
    }
}

new WorkbenchClient();

// @end
