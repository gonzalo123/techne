class GuestList:
    def __init__(self):
        self.names = []


class Counter:
    def __init__(self):
        self.total = 0


class Room:
    def __init__(self):
        self.listeners = []

    def subscribe(self, listener):
        self.listeners.append(listener)

    def join(self, name):
        for listener in self.listeners:
            if isinstance(listener, GuestList):
                listener.names.append(name)
            elif isinstance(listener, Counter):
                listener.total += 1
