"""Build a transient Linux teaching image without mount privileges."""
from pathlib import Path
import gzip, hashlib, stat, tarfile, sys, urllib.request

src = Path(__file__).parent
dest = Path(sys.argv[1])
dest.mkdir(exist_ok=True, parents=True)
base = "https://dl-cdn.alpinelinux.org/alpine/v3.25/"
files = {}

for line in (src / "downloads.sha256").read_text().splitlines():
    digest, name = line.split()
    path = dest / name
    if not path.exists():
        sub = "main/x86_64/" if name.endswith(".apk") else "releases/x86_64/"
        if name == "vmlinuz-virt":
            sub += "netboot/"
        path.write_bytes(urllib.request.urlopen(base + sub + name, timeout=90).read())
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        sys.exit("Review updated upstream release before repinning " + name)
    if name == "vmlinuz-virt":
        continue
    with tarfile.open(path, ignore_zeros=True) as tar:
        for entry in tar:
            key = entry.name.removeprefix("./")
            if not key or key.startswith((".", "/")) or ".." in Path(key).parts:
                continue
            if entry.isdir():
                files[key] = (stat.S_IFDIR | entry.mode, b"")
            elif entry.issym():
                files[key] = (stat.S_IFLNK | 0o777, entry.linkname.encode())
            elif entry.isfile():
                files[key] = (stat.S_IFREG | entry.mode, tar.extractfile(entry).read())

files["lesson"] = (0o40755, b"")
for path in [src / "init", *(src / "lesson").glob("*.py")]:
    files[path.relative_to(src).as_posix()] = (0o100755, path.read_bytes().replace(b"\r\n", b"\n"))
files["TRAILER!!!"] = (0, b"")

with gzip.open(dest / "root.gz", "wb", compresslevel=3) as out:
    for index, (name, (mode, body)) in enumerate(files.items(), 1):
        filename = name.encode() + b"\0"
        fields = [index, mode, 0, 0, 1, 0, len(body), 0, 0, 0, 0, len(filename), 0]
        for block in (b"070701" + "".join("%08x" % n for n in fields).encode() + filename, body):
            out.write(block + bytes(-len(block) % 4))
