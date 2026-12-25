from abc import ABC, abstractmethod


class Printer(ABC):
    @abstractmethod
    def print_page(self, text):
        pass


class Scanner(ABC):
    @abstractmethod
    def scan(self):
        pass


class LabelPrinter(Printer):
    def print_page(self, text):
        return f"Label: {text}"


class DeskScanner(Scanner):
    def __init__(self, page):
        self.page = page

    def scan(self):
        return self.page
