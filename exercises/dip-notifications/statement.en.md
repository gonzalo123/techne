Although `OrderService` accepts a notifier, it always creates an `Email`. Every order is confirmed by email, even when you choose a different channel.

## Your goal
Make the service depend on a shared contract and respect the channel it receives.

## Requirements
- Define a class in this file based on `Protocol` or `ABC` with a `send(message)` method.
- Annotate the constructor parameter `notifier` with that abstraction and store it on the instance.
- In `confirm(order_id)`, send a message like `Order 42` once and return the channel's result.
- Preserve the behaviour of `Email`.
