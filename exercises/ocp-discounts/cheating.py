class Regular:
    pass


class Premium:
    pass


class DiscountCalculator:
    def price(self, amount, customer):
        if type(customer) is Regular:
            return amount
        if type(customer) is Premium:
            return amount * 0.8
        return customer.apply(amount)
