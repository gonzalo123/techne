The names `Printer` and `Scanner` pointed to the same class. A new printer still had to implement two methods before anyone could instantiate it.
With separate interfaces each device promises only what it can do. The tests create a new printer and a new scanner with one method each. They also check which operations clients can see.
## Discuss
Moving a method that raises `NotImplementedError` into a base class removes duplication. What will a client checking for `scan` on a printer see now?
