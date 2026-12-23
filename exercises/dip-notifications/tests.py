def test_email(app):
    """Email devuelve el mensaje con su prefijo | Email prefixes the message"""
    assert app.Email().send("Hello") == "email: Hello"


def test_confirmation(app):
    """Confirma el pedido por correo | Confirms an order by email"""
    service = app.OrderService(app.Email())
    assert service.confirm(42) == "email: Order 42"
    assert service.confirm("B7") == "email: Order B7"


def design_new_channel(app):
    """Usa el canal recibido una sola vez | Uses the injected channel exactly once"""
    calls = []

    class Inbox:
        def send(self, message):
            calls.append(message)
            return "received"

    assert app.OrderService(Inbox()).confirm(17) == "received"
    assert calls == ["Order 17"]


def design_contract(app):
    """El contrato del notificador define send | The notifier contract defines send"""
    from typing import get_type_hints

    annotations = get_type_hints(app.OrderService.__init__)
    assert callable(getattr(annotations.get("notifier"), "send", None))
