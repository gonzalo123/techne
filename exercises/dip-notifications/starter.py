class Email:
    def send(self, message):
        return f"email: {message}"


class OrderService:
    def __init__(self, notifier):
        self.notifier = Email()

    def confirm(self, order_id):
        return self.notifier.send(f"Order {order_id}")
