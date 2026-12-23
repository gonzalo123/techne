class Regular:
    def apply(self, amount):
        return amount


class Premium:
    def apply(self, amount):
        return amount * 0.8


class DiscountCalculator:
    def price(self, amount, customer):
        return customer.apply(amount)
