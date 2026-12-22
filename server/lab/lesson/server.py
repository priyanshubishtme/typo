"""A one-request client/server demonstration, completely inside the VM."""
from http.server import BaseHTTPRequestHandler, HTTPServer
from threading import Thread
from urllib.request import urlopen

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.end_headers()
        self.wfile.write(b"Hello from the Linux server!")

with HTTPServer(("127.0.0.1", 8080), Handler) as server:
    Thread(target=server.handle_request, daemon=True).start()
    print(urlopen("http://127.0.0.1:8080/", timeout=5).read().decode())
