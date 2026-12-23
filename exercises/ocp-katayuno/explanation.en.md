`Room` publishes each arrival by iterating over its subscriptions. Each observer decides how to respond to `joined(name)`. A list preserves order and allows repeated subscriptions.
A welcome screen can implement that method and subscribe without changing the room. A dictionary mapping each known type to a function would still need an edit for every new type.
What should happen if the screen fails before the counter receives the notification?
