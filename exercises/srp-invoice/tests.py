def test_subtotal(app):
    """Suma los importes sin IVA | Adds amounts before VAT"""
    assert app.Invoice([8, 12]).subtotal() == 20


def test_total(app):
    """Aplica el 21 % de IVA y redondea | Applies 21% VAT and rounds"""
    assert app.Invoice([10, 2.34]).total() == 14.93
    assert app.Invoice([]).total() == 0


def test_issue(app):
    """Añade la factura sin borrar las anteriores | Appends without overwriting"""
    storage = ["previous"]
    app.issue([10, 5], storage)
    assert storage == ["previous", "Total: 18.15 EUR"]


def design_boundaries(app):
    """Invoice delega el formato y el guardado | Invoice delegates formatting and storage"""
    assert not any(
        hasattr(app.Invoice, name) for name in ("render", "save", "_render", "_save")
    )


def design_collaborators(app):
    """issue usa InvoicePrinter e InvoiceStore | issue uses InvoicePrinter and InvoiceStore"""
    printer, store = app.InvoicePrinter, app.InvoiceStore
    storage = []

    class Stamp:
        def render(self, invoice):
            return f"#{invoice.subtotal()}"

    class Archive:
        def save(self, text, storage):
            storage.append(("archive", text))

    try:
        app.InvoicePrinter, app.InvoiceStore = Stamp, Archive
        app.issue([2, 5], storage)
        assert storage == [("archive", "#7")]
    finally:
        app.InvoicePrinter, app.InvoiceStore = printer, store
