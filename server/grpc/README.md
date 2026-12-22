# From a message contract to a running gRPC service

Academy → Courses → gRPC teaches five pieces of the protocol through JavaScript models. This follow-up uses real Protocol Buffers, a generated Python stub, a server on a temporary local port and an HTTP/2 client. It requires Python with package installation access on your own machine. The disposable Linux lab has no external network.

1. Inspect [the schema](greeter.proto). Find the service name, RPC names, message types and field numbers. Predict the path of Hello.
2. Create a virtual environment in this folder with `python -m venv .venv`. Activate it, then run `python -m pip install -r requirements.txt` and `python example.py`. No server remains running after the checks.
3. Follow [the implementation](example.py). The compiler produces the classes used by both parties, the server registers a handler, then the client calls it with a deadline. This local demo uses an insecure channel solely on loopback.
4. Compare the results. The unary call for Mira returns Hello Mira. A blank name returns INVALID_ARGUMENT. The streamed call for Kai and Ada returns two separate messages in order.
5. Extend the service. Add a string field called language using field 2 of Request. Send "es" from the client. Return Hola Mira for that request, preserve the default greeting and keep the invalid-name test passing. Run again to regenerate the bindings.

Study the [gRPC Python quickstart](https://grpc.io/docs/languages/python/quickstart/) and [core concepts](https://grpc.io/docs/what-is-grpc/core-concepts/).
