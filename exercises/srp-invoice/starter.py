class Invoice:
    def __init__(self, items):
        self.items = items

    def subtotal(self):
        return sum(self.items)

    def total(self):
        return round(self.subtotal() * 1.21, 2)

    def render(self):
        return f"Total: {self.total():.2f} EUR"

    def save(self, storage):
        storage.append(self.render())


def issue(items, storage):
    Invoice(items).save(storage)
