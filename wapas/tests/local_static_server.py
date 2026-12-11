"""Serve ES module bursts for local Chromium tests."""
from http.server import ThreadingHTTPServer


class BrowserTestServer(ThreadingHTTPServer):
    request_queue_size = 128
