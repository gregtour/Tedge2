var $Bench;

class WorkbenchServer
{
    constructor()
    {
        $Bench = this;
        this.clientElementName = "embed";
        this.clientElement = document.getElementById(this.clientElementName);
        this.loggerElementName = "logger";
        this.loggerElement = document.getElementById(this.loggerElementName);
        this.buttonListElementName = "buttonList";
        this.buttonListElement = document.getElementById(this.buttonListElementName);
        this.inspectElementName = "inspector";
        this.inspectElement = document.getElementById(this.inspectElementName);
        this.downloadElement = null;
        this.subsceneListElementName = "subsceneList";
        this.subsceneListElement = document.getElementById("subsceneList");
        window.addEventListener("message", this.receiveMessage);
    }

    sendMessage(messageBody)
    {
        $Bench.clientElement.contentWindow.postMessage(messageBody);
    }

    receiveMessage(messageEvent)
    {
        let message = messageEvent.data;

        if (!(message && typeof message.mtype === "string")) 
        {
            console.log("invalid message");
            return;
        }

        if (message.mtype === "clear") 
        {
            $Bench.clearLog();
        }
        else if (message.mtype === "log") 
        {
            $Bench.appendLog(message.args[0]);
        }
        else if (message.mtype === "buttons")
        {
            $Bench.replaceButtons(message.args);
        }
        else if (message.mtype === "inspect")
        {
            $Bench.displayInspect(message.args);
        }
        else if (message.mtype === "download")
        {
            $Bench.addDownloadButton(message.args);
        }
        else if (message.mtype === "subscene")
        {
            $Bench.setSubsceneList(message.args);
        }
    }

    clearLog()
    {
        $Bench.loggerElement.textContent = "";
    }

    appendLog(text)
    {
        $Bench.loggerElement.textContent += text + "\n";
    }

    replaceButtons(args)
    {
        let buttonListHTML = "";
        for (let idx = 0; idx < args.length; args++) 
        {
            let label = args[idx].label;
            let trigger = args[idx].trigger;
            if (typeof trigger !== "string") 
            {
                trigger = JSON.stringify(trigger);
            }
            trigger = trigger.replace('"', "'");
            buttonListHTML += 
                "<li><a href=\"javascript:$Bench.sendMessage(" + 
                trigger + ");\">" + label + "</a></li>\n";
        }

        $Bench.buttonListElement.innerHTML = buttonListHTML;
    }

    changeScene(sceneName)
    {
        $Bench.setSubsceneList([]);
        $Bench.sendMessage({mtype:'scene',args:[sceneName]});
    }

    changeSubscene(sceneName)
    {
        $Bench.sendMessage({mtype:'subscene',args:[sceneName]});
    }

    setSubsceneList(list)
    {
        let subsceneListHTML = "";

        for (let subscene of list)
        {
            subsceneListHTML += "<li><a href=\"javascript:$Bench.changeSubscene('" 
                + subscene + "');\">" + subscene + "</a></li>\n";
        }

        $Bench.subsceneListElement.innerHTML = subsceneListHTML;
    }

    displayInspect(args)
    {
        let content = "";
        for (let obj of args) {
            content += JSON.stringify(obj) + "\n";
        }
        $Bench.inspectElement.textContent = content.replace(/\,/g, ",\n");
    }

    addDownloadButton(args)
    {
        let exposedVarName = args[0];
        let objectURL = window.URL.createObjectURL($Bench.clientElement.contentWindow[exposedVarName]);
        if (this.downloadElement === null) 
        {
            this.downloadElement = document.createElement('a');
            this.downloadElement.download = "level.json";
            this.downloadElement.innerHTML = "Download Level";
            let listItem = document.createElement('li');
            listItem.appendChild(this.downloadElement);
            $Bench.buttonListElement.appendChild(listItem);
        }
        this.downloadElement.href = objectURL;
    }
}

window.onload = function () 
{
    new WorkbenchServer();
    $Bench.clientElement.src="viewport.html";

    // #scene,subscene link feature
    const hash = location.hash;
    if (hash)
    {
        const parts = hash.substring(1).split(',');
        setTimeout(function() {
            if (hash && parts[0]) {
                $Bench.changeScene(parts[0]);
            }
            if (parts[1])
            {
                setTimeout(function() {
                    $Bench.changeSubscene(parts[1]);
                }, 1000);
            }
        }, 1000);
    }
}
