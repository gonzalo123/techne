The display already knows what to do with `None`. Using `self.index[code]` imposes a new precondition on the client. It would have to check that the product exists to avoid a `KeyError`.
We test Liskov substitution from the client’s point of view. With `self.index.get(code)` both catalogues accept the same lookup and honour the same contract.
## An easy case to miss
Try `self.index.get(code) or None`. What does the display show for water? Zero is also false in a Boolean context.
