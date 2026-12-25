If you alternate reading and dismissing, the visible result is the same whether you remove the notice on read or on dismissal. A second read before the first dismissal distinguishes the two implementations.
Here we apply CQS to the public API. The query reads the first item with `[0]`. The command calls `pop(0)` and ignores its return value. Two views can now read the inbox in either order.
## Discuss
Python’s `pop` changes a list and returns a value. When would you want to offer that kind of operation to an inbox client?
