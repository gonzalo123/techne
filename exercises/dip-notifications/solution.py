from typing import Protocol


class Notifier(Protocol):
    def send(self, message: str) -> str: ...


class Email:
    def send(self, message):
        return f"email: {message}"


class OrderService:
    def __init__(self, notifier: Notifier):
        self.notifier = notifier

    def confirm(self, order_id):
        return self.notifier.send(f"Order {order_id}")
