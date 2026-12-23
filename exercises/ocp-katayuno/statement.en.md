Each arrival at a Katayuno updates a guest list and a counter. The team wants a welcome screen. Today that would mean editing `Room` again.
## Your goal
Run the tests before changing the code. Apply the Observer pattern so the room can notify any new subscriber.
## Requirements
- Keep `Room.subscribe(listener)` and `Room.join(name)`. Each room has its own subscriptions.
- For each arrival, call `joined(name)` once per subscription in registration order. A new subscription receives only future arrivals.
- Implement `joined(name)` in `GuestList` and `Counter`. Keep `names` and `total`. The room should know nothing about subscriber types or internal attributes.
## Discuss
If you add a notification when the room fills up, which class should know the capacity?
