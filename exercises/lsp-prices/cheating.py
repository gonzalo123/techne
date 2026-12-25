class Prices:
    def __init__(self, entries):
        self.entries = list(entries)

    def price(self, code):
        for name, cents in self.entries:
            if name == code:
                return cents
        return None


class IndexedPrices(Prices):
    def __init__(self, entries):
        self.index = dict(entries)

    def price(self, code):
        return self.index.get(code) or None


def display(prices, code):
    cents = prices.price(code)
    return "?" if cents is None else f"{cents} ct"
