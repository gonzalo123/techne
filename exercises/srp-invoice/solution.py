class Invoice:
    def __init__(self, items):
        self.items = items

    def subtotal(self):
        return sum(self.items)

    def total(self):
        return round(self.subtotal() * 1.21, 2)


class InvoicePrinter:
    def render(self, invoice):
        return f"Total: {invoice.total():.2f} EUR"


class InvoiceStore:
    def save(self, text, storage):
        storage.append(text)


def issue(items, storage):
    invoice = Invoice(items)
    text = InvoicePrinter().render(invoice)
    InvoiceStore().save(text, storage)
