"""Serve this checkout at the path of a GitHub Pages project site."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class PagesHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith("/techne/"):
            return self.send_error(404)
        self.path = self.path.removeprefix("/techne")
        try:
            super().do_GET()
        except (BrokenPipeError, ConnectionResetError):
            # Browser closes during the next worker warm-up.
            pass

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8272), PagesHandler).serve_forever()
