def test_print(app):
    """La impresora imprime dos etiquetas | The printer prints two labels"""
    printer = app.LabelPrinter()
    assert printer.print_page("Ada") == "Label: Ada"
    assert printer.print_page("Lin") == "Label: Lin"


def test_scan(app):
    """El escáner devuelve el texto de la página | The scanner returns the page text"""
    scanner = app.DeskScanner("Python")
    assert scanner.scan() == "Python"


def design_printer_only(app):
    """Solo imprimir basta para crear otra impresora | Printing alone is enough for a new printer"""

    class ReceiptPrinter(app.Printer):
        def print_page(self, text):
            return text.upper()

    assert ReceiptPrinter().print_page("tea") == "TEA"


def design_scanner_only(app):
    """Solo escanear basta para crear otro escáner | Scanning alone is enough for a new scanner"""

    class PocketScanner(app.Scanner):
        def scan(self):
            return "OK"

    assert PocketScanner().scan() == "OK"


def design_unused_operations(app):
    """Ningún dispositivo ofrece una operación que no soporta | Neither device exposes an unsupported operation"""
    assert not hasattr(app.Printer, "scan")
    assert not hasattr(app.LabelPrinter(), "scan")
    assert not hasattr(app.Scanner, "print_page")
    assert not hasattr(app.DeskScanner("A"), "print_page")


def design_abstract_roles(app):
    """Cada clase abstracta exige solo su operación | Each abstract class requires only its own operation"""
    assert app.Printer.__abstractmethods__ == {"print_page"}
    assert app.Scanner.__abstractmethods__ == {"scan"}
    assert isinstance(app.LabelPrinter(), app.Printer)
    assert isinstance(app.DeskScanner("A"), app.Scanner)
