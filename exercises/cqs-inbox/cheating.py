class Inbox:
    def __init__(self, notices):
        self.notices = list(notices)

    def preview(self):
        if self.notices:
            return self.notices[0]
        return None

    def dismiss(self):
        if self.notices:
            return self.notices.pop(0)
