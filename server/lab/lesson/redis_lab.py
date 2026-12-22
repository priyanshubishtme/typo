"""One-client RESP2 subset. Loopback only. Run python3 redis_lab.py."""
from socket import create_connection
from socketserver import StreamRequestHandler, TCPServer
from threading import Thread

END = b"\r\n"

def bulk(data):
    if data is None:
        return b"$-1\r\n"
    return b"$%d\r\n" % len(data) + data + END

def request(*words):
    return b"*%d\r\n" % len(words) + b"".join(bulk(w.encode()) for w in words)

def receive(stream):
    head = stream.readline(80)
    if not head:
        return []
    if not head.startswith(b"*") or not 1 <= int(head[1:]) <= 8:
        raise ValueError("Expected a small array")
    args = []
    for _ in range(int(head[1:])):
        line = stream.readline(80)
        if not line.startswith(b"$") or not 0 <= int(line[1:]) <= 4096:
            raise ValueError("Expected a small bulk string")
        data = stream.read(int(line[1:]))
        if stream.read(2) != END:
            raise ValueError("Missing end of frame")
        args.append(data)
    return args

def dispatch(db, command, *args):
    match command.upper(), args:
        case b"PING", []:
            return b"+PONG\r\n"
        case b"SET", [key, value]:
            db[key] = value
            return b"+OK\r\n"
        case b"GET", [key]:
            return bulk(db.get(key))
        case b"DEL", [key]:
            return b":1\r\n" if db.pop(key, None) is not None else b":0\r\n"
        case _:
            return b"-ERR unknown command or argument count\r\n"

class Handler(StreamRequestHandler):
    def handle(self):
        self.connection.settimeout(5)
        memory = {}
        while args := receive(self.rfile):
            self.wfile.write(dispatch(memory, *args))

if __name__ == "__main__":
    with TCPServer(("127.0.0.1", 0), Handler) as server:
        thread = Thread(target=server.handle_request, daemon=True)
        thread.start()
        with create_connection(server.server_address, 5) as client, client.makefile("rb") as stream:
            for words, want in [
                (["PING"], b"+PONG\r\n"),
                (["SET", "moon", "blue sky"], b"+OK\r\n"),
                (["GET", "moon"], b"$8\r\nblue sky\r\n"),
                (["DEL", "moon"], b":1\r\n"),
                (["GET", "moon"], b"$-1\r\n"),
            ]:
                client.sendall(request(*words))
                got = stream.read(len(want))
                print(words, "->", got)
                assert got == want
        thread.join(5)
    print("5 wire checks passed. Next: implement EXISTS using a RESP integer.")
