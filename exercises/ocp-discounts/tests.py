def test_regular(app):
    """Regular conserva el precio | Regular keeps the full price"""
    assert app.DiscountCalculator().price(50, app.Regular()) == 50


def test_premium(app):
    """Premium descuenta un 20 % | Premium gets 20% off"""
    assert app.DiscountCalculator().price(75, app.Premium()) == 60


def design_new_customer(app):
    """Admite otro cliente con apply(amount) | Accepts a new customer with apply(amount)"""

    class Voucher:
        def apply(self, amount):
            return max(0, amount - 17)

    assert app.DiscountCalculator().price(30, Voucher()) == 13


def design_strategies(app):
    """Cada cliente implementa su descuento | Each customer implements its discount"""
    assert app.Regular().apply(10) == 10
    assert app.Premium().apply(10) == 8
