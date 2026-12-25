# Téchne · What Do We Practise When AI Can Write the Tests?

[**Open the workshop**](https://gonzalo123.github.io/techne/) · [Watch the demo](https://gonzalo123.github.io/techne/demo.html) · [Guía en español](GUIDE.es.md)

I've written a calculator in Python. Let's see how much two plus two is.

![The Python console returns 10 for 1,2,3,4 and 2 for 2,2](docs/string-calculator-console.png)

Two. OK, I have a bug. The four tests I've written for my calculator are green.

The funny thing is that I've also written an application to check how good my tests are. It's quite happy with them.

## A Saturday morning without AI

From time to time I organise a *Katayuno*. We get together on a Saturday morning, have breakfast and do a coding kata in pairs. At the end we have a retrospective. I especially like this part. We've all been working on the same small problem and sometimes I can't believe how many different ways we've found to solve it.

For the next Katayuno I'm thinking of putting up one of those signs you sometimes see in bars.

> We have Wi-Fi. Please switch off your AI assistant and talk to each other.

I used AI to build [Téchne](#how-can-i-try-it), the application I want to use that Saturday to practise test-driven development (TDD) in Python. You only need a browser.

A few years ago I wrote [a book about SOLID](https://leanpub.com/codigosolido). Nowadays I can ask an agent to apply those principles to my code. I can also look at the result and say, “OK, let's get rid of this interface. We can always add it later.”

I'm quite productive working this way. Sometimes I have the feeling that I'm living off what I learnt years ago. I know what to ask the agent to change because I've had to maintain code like that before.

Am I still learning at the same rate?

## When did I implement the fourth requirement?

Let's do the String Calculator kata. We start with an empty string. Then we add support for one number and finally for two numbers separated by a comma. At this point I have three tests.

```python
from calculator import add

def test_empty():
    assert add("") == 0

def test_single():
    assert add("7") == 7

def test_pair():
    assert add("1,2") == 3
```

And this is my implementation.

```python
def add(numbers):
    if not numbers:
        return 0
    if "," in numbers:
        a, b = numbers.split(",")
        return int(a) + int(b)
    return int(numbers)
```

Why am I checking whether there's a comma? Let's open the Python console.

```pycon
>>> "1,2".split(",")
['1', '2']
>>> "7".split(",")
['7']
>>> "".split(",")
['']
```

I can use the same code for one and two numbers. I'll keep the first `if`. Python isn't going to like `int("")`.

```python
def add(numbers):
    if not numbers:
        return 0
    parts = numbers.split(",")
    return sum(int(part) for part in parts)
```

I run the same three tests again. All green. Now I ask the person sitting next to me to write the test for the next requirement. We want to add any number of integers.

```python
def test_many():
    assert add("1,2,3,4") == 10
```

Will it fail?

This is where I want to stop the [demo](https://gonzalo123.github.io/techne/demo.html) on Saturday and ask people to vote. With the first implementation Python complains that there are too many values to unpack. With the second one the test passes the first time we run it.

If you show me the final version of `add`, I'd probably tell you I used `sum` because I wanted to add an arbitrary number of integers. If we open **History** we can see what I was doing when I introduced `sum`. I wanted to get rid of an `if`.

## Who tests my tests?

I had a small problem when I implemented this part of Téchne. If I insist on seeing a red test before allowing the user to go on, what do I ask them to do now? Put the `if` back?

I can break the calculator myself. I already have a [reference implementation](katas/string-calculator/contract.py) for the kata. I use it to create another calculator with a small bug.

```python
def mutant(index):
    """Introduce an off-by-one error only for the chosen input family."""

    def add(text):
        value = reference(text)
        return value + 1 if category(text) == index else value

    return add
```

For example, `mutant(3)` returns 11 for `"1,2,3,4"`. It still returns 3 for `"1,2"`. My fourth test fails with this version and passes with the reference. Now I know it can detect this particular error.

How do I change the calculator if the first line of my tests is always `from calculator import add`?

```python
def _failures(tests, contract, fn):
    with _submission(contract.module_name) as module:
        setattr(module, contract.function, fn)
        return {row["name"] for row in _suite(tests) if not row["passed"]}
```

In the [Python runner](core/kata.py), `_submission` temporarily puts a module called `calculator` in `sys.modules`. I assign the function I want to try to `calculator.add` and execute the test file again, including the import. When I leave the `with` block I restore the previous module.

It's a small experiment with mutation testing. The runner tries one faulty implementation per requirement. It also checks my code with a few examples of its own.

## What did I forget to test?

So how did I manage to get two plus two wrong? I added a couple of curly brackets to the last line of my function.

```diff
-    return sum(int(part) for part in parts)
+    return sum({int(part) for part in parts})
```

![Téchne at step four with a set comprehension in calculator.py and all four tests passing](docs/string-calculator-green.png)

Have a look at the numbers in the four tests. Now have a look at [the examples I used to check the calculator](katas/string-calculator/contract.py). I made exactly the same mistake twice. I always used different numbers in each sum.

With the curly brackets I've created a Python set. By the time `sum` gets my two twos there's only one left.

```python
def test_repeated_number():
    assert add("2,2") == 4
```

Four out of five. I remove the two curly brackets and run the tests again. Five out of five.

## How can I try it?

Open [String Calculator](https://gonzalo123.github.io/techne/kata.html?kata=string-calculator) and click **EN** for English. To reproduce the first screenshot, try the implementation with the curly brackets, open **Python console**, click **Load code** and type `add("2,2")`.

If you'd like to run it locally, start a static HTTP server from the root of this repository.

```sh
python3 -m http.server 8273 --bind 127.0.0.1
```

Then open [the local workshop](http://127.0.0.1:8273/).

The Python process I started from the command line only serves files. The calculator and the tests run in the browser with Pyodide. I use a separate [Web Worker](src/runtime/executor.js) for the console so I can keep my variables there and still run the tests in a fresh interpreter.

There's also a [Mars Rover kata](katas/mars-rover/) and a set of [refactoring exercises](exercises/) where you start with working code and somebody else's tests. I've kept the [setup and deployment guide](GUIDE.es.md), the [notes for running a Katayuno](docs/KATAYUNO.md) and the [instructions for adding a kata](CONTRIBUTING.md) in Spanish.

## Back to the two twos

An AI assistant would probably spot the problem with the set in a couple of seconds. I put it there myself. What I find a bit more embarrassing is that when I wrote the examples for the application that checks the tests, I didn't think of repeating a number either.

Let's change the example a little bit. In [my previous post](https://gonzalo123.com/2026/12/21/does-rust-make-more-sense-when-ai-writes-the-code-a-python-developers-experiment/) I was playing with a payment simulator. Imagine I receive two payment notifications. Both say `approved`. The amount in both is €2.

How much should I add to my dashboard?

I'd like the person sitting next to me on Saturday to ask me if both notifications have the same payment ID.

[Gonzalo Ayuso](https://gonzalo123.com/) · [@gonzalo123](https://x.com/gonzalo123)
