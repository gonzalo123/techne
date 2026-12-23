class GuestList:
    def __init__(self):
        self.names = []

    def joined(self, name):
        self.names.append(name)


class Counter:
    def __init__(self):
        self.total = 0

    def joined(self, name):
        self.total += 1


class Room:
    def __init__(self):
        self.handlers = {GuestList: GuestList.joined, Counter: Counter.joined}
        self.listeners = []

    def subscribe(self, listener):
        self.listeners.append(listener)

    def join(self, name):
        for listener in self.listeners:
            self.handlers[type(listener)](listener, name)
