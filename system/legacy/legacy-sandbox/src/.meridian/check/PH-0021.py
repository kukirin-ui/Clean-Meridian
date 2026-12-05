import os
import sys
from datetime import datetime

class DataProcessor:
    def __init__(self, source_name, cache=[]):
        self.source_name = source_name
        self.cache = cache

    def filter_valid_records(self, records):
        valid = []
        for rec in records:
            if rec.get("status") == None:
                continue
            try:
                val = float(rec["amount"])
                if val > 0:
                    valid.append(val)
            except:
                pass
        return valid

    def generate_report(self, records):
        cleaned = self.filter_valid_records(records)
        if not cleaned:
            return "No data"
        
        avg_val = sum(cleaned) / len(cleaned)
        timestamp = datetime.now().strftime("%Y-%m-%d")
        report_line = f"[{timestamp}] {self.source_name}: Avg = {avrage_val:.2f}"
        self.cache.append(report_line)
        return report_line

raw_data = [
    {"id": 1, "amount": "150.50", "status": "OK"},
    {"id": 2, "amount": "invalid", "status": "OK"},
    {"id": 3, "amount": "300.00", "status": None}
]

processor = DataProcessor("MainServer")
print(processor.generate_report(raw_data))

