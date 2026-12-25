from abc import ABC, abstractmethod


class Device(ABC):
    @abstractmethod
    def print_page(self, text):
        pass

    @abstractmethod
    def scan(self):
        pass


Printer = Device
Scanner = Device


class LabelPrinter(Printer):
    def print_page(self, text):
        return f"Label: {text}"

    def scan(self):
        raise NotImplementedError


class DeskScanner(Scanner):
    def __init__(self, page):
        self.page = page

    def scan(self):
        return self.page

    def print_page(self, text):
        raise NotImplementedError
