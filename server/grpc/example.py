"""Compile a .proto, run a real gRPC server and check a client on loopback."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
import sys
import grpc
from grpc_tools import protoc

def run():
    source = Path(__file__).resolve().parent
    with TemporaryDirectory() as build:
        args = ["protoc", "-I" + str(source), "--python_out=" + build,
                "--grpc_python_out=" + build, str(source / "greeter.proto")]
        if protoc.main(args):
            raise RuntimeError("Check the schema")
        sys.path.insert(0, build)
        import greeter_pb2 as msg
        import greeter_pb2_grpc as rpc

        class Greeter(rpc.GreeterServicer):
            def Hello(self, request, context):
                if not request.name.strip():
                    context.abort(grpc.StatusCode.INVALID_ARGUMENT, "Name is required")
                return msg.Greeting(message="Hello " + request.name)

            def Welcome(self, request, context):
                for name in request.names:
                    yield self.Hello(msg.Request(name=name), context)

        with ThreadPoolExecutor(max_workers=2) as workers:
            server = grpc.server(workers)
            rpc.add_GreeterServicer_to_server(Greeter(), server)
            port = server.add_insecure_port("127.0.0.1:0")
            server.start()
            try:
                with grpc.insecure_channel(f"127.0.0.1:{port}") as channel:
                    stub = rpc.GreeterStub(channel)
                    result = stub.Hello(msg.Request(name="Mira"), timeout=5)
                    assert result.message == "Hello Mira"
                    print("Unary →", result.message)
                    try:
                        stub.Hello(msg.Request(name=" "), timeout=5)
                    except grpc.RpcError as err:
                        assert err.code() == grpc.StatusCode.INVALID_ARGUMENT
                        print("Blank request →", err.code().name)
                    else:
                        raise AssertionError("Blank name accepted")
                    replies = stub.Welcome(msg.Group(names=["Kai", "Ada"]), timeout=5)
                    values = [item.message for item in replies]
                    assert values == ["Hello Kai", "Hello Ada"]
                    print("Stream →", values)
            finally:
                server.stop(0).wait()

if __name__ == "__main__":
    run()
