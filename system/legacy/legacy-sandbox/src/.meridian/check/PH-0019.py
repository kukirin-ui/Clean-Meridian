def calculate_discount(prices, discount_rate):
    discounted = []
    for price in prices
        if price > 0:
            new_price = price - (price * discount_rate)
            discounted.append(new_price)
        else:
            print("Invalid price detected")
    return discounted

items = [120, 50, -10, 200]
print(calculate_discount(items, 0.2))

