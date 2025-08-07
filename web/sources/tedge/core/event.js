// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// module:GameEventSystem
// after:($Logger)
// exports:($Event)
// }

class GameEventSystem
{
    constructor ()
    {
        // @if[CAREFUL]
        if ($Event)
        {
            $Logger.error("Oh no, creating duplicate singleton module for GameEventSystem.");
        }
        // @endif

        $Event = this;
        /* subscriptions[eventName]: {subscriber, handler}[] */
        $Event.subscriptions = {}; 
        /* unsubscribe[subcriber]: {eventName, handler}[] */
        $Event.unsubscribe = {}; 
    }

    dispatch(eventName, eventBody)
    {
        // @if[CAREFUL]
        if ($Logger.VERBOSE)
        {
            $Logger.log("Dispatching event " + eventName);
        }
        // @endif

        let subscriptions = $Event.subscriptions[eventName];
        if (subscriptions) 
        {
            for (let subscription of subscriptions)
            {
                subscription.handler.call(subscription.subscriber, eventBody);
            }
        }
    }

    subscribe(eventName, subscriber, handler)
    {
        // @if[CAREFUL]
        if ($Logger.VERBOSE)
        {
            if (subscriber.name) 
            {
                $Logger.log(subscriber.name + " subscribes to " + eventName);
            }
            else
            {
                $Logger.log("Anonymous subscriber to " + eventName);
            }
        }
        // @endif

        let subscriptions = $Event.subscriptions[eventName];
        if (!(subscriptions)) 
        {
            $Event.subscriptions[eventName] = subscriptions = [];
        }
        subscriptions.push({
            subscriber: subscriber,
            handler: handler
        });
        let unsubscribe = $Event.unsubscribe[subscriber];
        if (!(unsubscribe)) 
        {
            $Event.unsubscribe[subscriber] = unsubscribe = [];
        }
        unsubscribe.push({
            eventName: eventName,
            handler: handler
        });
    }

    removeHandlerForEvent(eventName, handler)
    {
        let subscriptions = $Event.subscriptions[eventName];
        if (subscriptions) 
        {
            for (let idx = 0; idx < subscriptions.length; idx++)
            {
                if (subscriptions[idx].handler === handler)
                {
                    subscriptions.splice(idx, 1);
                    idx--;
                }
            }
        }
    }

    removeSubscriber(subscriber)
    {
        // @if[CAREFUL]
        if ($Logger.VERBOSE)
        {
            if (subscriber.name)
            {
                $Logger.log(subscriber.name + " is unsubscribing from all events.");
            }
            else
            {
                $Logger.log("Anonymous subscriber is unsubscribing from all events.");
            }
        }
        // @endif

        let unsubscribe = $Event.unsubscribe[subscriber];
        if (unsubscribe) 
        {
            for (let unsubscription of unsubscribe) 
            {
                $Event.removeHandlerForEvent(unsubscribe.eventName, unsubscribe.handler);
            }
            $Event.unsubscribe[subscriber] = null;
        }
    }

}

new GameEventSystem();

// @end

// @build {
// class:EventEmitter
// after:()
// include:($Logger)
// exports:()
// }

class EventEmitter
{
    constructor(name)
    {
        this.name = name || this.constructor.name;
        this.listeners = [];
    }

    addListener(eventListener)
    {
        // @if[CAREFUL]
        if (this.listeners.indexOf(eventListener) >= 0)
        {
            $Logger.warn("Warning - adding duplicate handler to event emitter for " + this.name);
            return;
        }
        // @endif

        this.listeners.push(eventListener);
    }

    listen(eventListener)
    {
        this.addListener(eventListener);
    }

    fire(eventPayload)
    {
        for (let listener of this.listeners)
        {
            listener(eventPayload);
        }

        // @if[CAREFUL]
        if (this.listeners.length === 0)
        {
            if ($Logger.VERBOSE)
            {
                $Logger.info("Unhandled event for " + this.name);
            }
        }
        // @endif
    }
}

// @end

// @build {
// class:MonotonicEventEmitter
// after:(EventEmitter)
// include:()
// exports:()
// }

class MonotonicEventEmitter extends EventEmitter
{
    constructor(name)
    {
        super(name);
        this.hasFired = false;
        this.prevPayload = undefined;
    }

    addListener(eventListener)
    {
        if (this.hasFired)
        {
            eventListener(this.prevPayload);
        }

        super.addListener(eventListener);
    }

    fire(eventPayload)
    {
        this.hasFired = true;
        this.prevPayload = eventPayload;

        super.fire(eventPayload);
    }
}

// @end
