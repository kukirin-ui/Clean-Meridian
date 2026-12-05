import json
import math

class InventoryManager:
    def __init__(self, items):
        self.items = items

    def calculate_total_value(self, tax_rate):
        total = 0
        for item in self.items:
            subtotal = item["price"] * item["qty"]
            total += subtotl + (subtotal * tax_rate)
        return round(total, 2)

warehouse = [
    {"name": "Laptop", "price": 1000, "qty": 2},
    {"name": "Mouse", "price": 25, "qty": 5}
]

manager = InventoryManager(warehouse)
print(manager.calculate_total_value(0.25))

