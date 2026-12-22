"""A text pipeline interpreter with builtins. No host or external commands."""
import shlex

def run(line):
    value = ""
    lexer = shlex.shlex(line, posix=True, punctuation_chars="|")
    lexer.whitespace_split = True
    lexer.commenters = ""
    stage = []
    for token in list(lexer) + ["|"]:
        if token != "|":
            stage.append(token)
            continue
        match stage:
            case ["echo", *words]:
                value = " ".join(words)
            case ["upper"]:
                value = value.upper()
            case ["wc", "-w"]:
                value = str(len(value.split()))
            case ["length"]:
                value = str(len(value))
            case _:
                raise ValueError("Use echo, upper, length or wc -w")
        stage = []
    return value

if __name__ == "__main__":
    assert run("echo sky | upper") == "SKY"
    assert run("echo 'night sky' | wc -w") == "2"
    print("Try echo night sky | upper or exit. Next: add a lower filter.")
    while True:
        try:
            line = input("mini $ ")
            if line == "exit":
                break
            print(run(line))
        except ValueError as error:
            print(error)
        except EOFError:
            break
