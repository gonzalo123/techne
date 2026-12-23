class Regular:
    pass


class Premium:
    pass


class DiscountCalculator:
    def price(self, amount, customer):
        if isinstance(customer, Regular):
            return amount
        elif isinstance(customer, Premium):
            return amount * 0.8
        raise ValueError("Unknown customer")
