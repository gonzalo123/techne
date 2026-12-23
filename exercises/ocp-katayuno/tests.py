def test_subscribers(app):
    """Actualiza lista y contador | Updates the list and counter"""
    room = app.Room()
    guests = app.GuestList()
    counter = app.Counter()
    room.subscribe(guests)
    room.subscribe(counter)
    room.join("Ada")
    room.join("Lin")
    assert guests.names == ["Ada", "Lin"]
    assert counter.total == 2


def test_late_subscription(app):
    """Solo recibe las nuevas llegadas | Receives only new arrivals"""
    room = app.Room()
    room.join("Ada")
    guests = app.GuestList()
    room.subscribe(guests)
    room.join("Sam")
    assert guests.names == ["Sam"]


def test_two_rooms(app):
    """Cada sala conserva sus suscriptores | Each room has its own subscribers"""
    first, second = app.Room(), app.Room()
    a, b = app.Counter(), app.Counter()
    first.subscribe(a)
    second.subscribe(b)
    first.join("Ada")
    assert (a.total, b.total) == (1, 0)


def design_new_observer(app):
    """Admite un observador nuevo | Accepts a new observer"""
    calls = []

    class Welcome:
        def joined(self, name):
            calls.append(f"Welcome {name}")

    room = app.Room()
    room.subscribe(Welcome())
    room.join("Grace")
    assert calls == ["Welcome Grace"]


def design_subscription_order(app):
    """Notifica una vez por suscripción y en orden | Notifies once per subscription in order"""
    log = []

    class Spy:
        def __init__(self, label):
            self.label = label

        def joined(self, name):
            log.append((self.label, name))

    room = app.Room()
    first = Spy("first")
    room.subscribe(first)
    room.subscribe(Spy("second"))
    room.subscribe(first)
    for name in ("Ada", "Lin"):
        room.join(name)
    assert log == [
        (label, name)
        for name in ("Ada", "Lin")
        for label in ("first", "second", "first")
    ]


def design_shared_contract(app):
    """Lista y contador reaccionan a joined(name) | List and counter respond to joined(name)"""
    guests = app.GuestList()
    counter = app.Counter()
    guests.joined("Lin")
    counter.joined("Lin")
    assert guests.names == ["Lin"]
    assert counter.total == 1
