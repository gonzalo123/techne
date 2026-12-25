The header and the menu show the first notice in the same inbox. Opening the menu makes the notice in the header disappear. Nobody clicked Dismiss.
## Try it
Open the console, click Load code and create `box = Inbox(["Ada", "Lin"])`. What do you expect if you call `box.preview()` twice? Try it, then run the tests.
## One decision
Which operation is allowed to change the inbox?
- `preview()` returns the first notice without consuming it. An empty inbox returns `None`.
- `dismiss()` removes only the first notice, even if nobody has read it. It always returns `None` and does nothing on an empty inbox.
## Discuss
Why does the original code pass tests that alternate reading and dismissing?
