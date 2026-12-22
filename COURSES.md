# Learning in Veyra

[Enter Courses](https://priyanshubishtme.github.io/typo/nightshift/studio/#app/courses) with a tester invitation, or open Courses from your desktop. Use [the owner guide](SYSTEM.md) to choose between the hosted preview and managed desktop.

## A daily routine

1. In Academy, start Today. Read the example and predict the output before opening Code. Run checks, inspect differences, then install. The 90 daily builds progressively assemble your second desktop. Creator can inspect the finished system. Managed learner downloads follow the server’s UTC calendar.
2. In Courses, choose a side project. Read the diagram and the study guide. Each lesson has an editable task, examples, hints and checks. The first exercise of each project is open. After passing, the next one becomes available on a later local day. Review earlier work at any time. These 30 exercises are separate from Academy. Their locks are local, including on the managed desktop.
3. Spend the last few minutes reproducing one change from memory. Back up your work in Settings. In the Linux VM save separate projects under Drive and run `sync`. A desktop export does not back up Linux disks.

| Project and reference | Five steps | Watch |
|---|---|---|
| [Python](https://docs.python.org/3/tutorial/) | Clean a name, parse a line, filter levels, count events, report | [CS50P](https://www.youtube.com/watch?v=JP7ITIXGpHk) |
| [Shell](https://app.codecrafters.io/courses/shell/overview) | Find commands, separate arguments, resolve builtins, split pipelines, apply filters | [MIT shell](https://www.youtube.com/watch?v=Z56Jmr9Z34Q) |
| [Redis protocol](https://redis.io/docs/latest/develop/reference/protocol-spec/) | Reply to PING, count bytes, encode strings, decode requests, dispatch batches | [Redis](https://www.youtube.com/watch?v=Hbt56gFj998) |
| [gRPC](https://grpc.io/docs/languages/python/quickstart/) | Define messages, route a call, implement a unary handler, validate, stream | [gRPC](https://www.youtube.com/watch?v=pMgty_RYIOc) |
| [OS internals](https://pages.cs.wisc.edu/~remzi/OSTEP/) | Admit processes, select a job, allocate time, requeue work, trace a scheduler | [Operating systems](https://www.youtube.com/watch?v=26QPDBe-NB8) |
| [Web development](https://developer.mozilla.org/en-US/docs/Learn_web_development) | Homepage, reading list, product, registration, dashboard | [Web development](https://www.youtube.com/watch?v=ciz2UaifaNM) |

## From examples to running programs

Python uses a browser runtime loaded on demand. The other five projects use JavaScript to model the behavior. Web projects preview markup in a restricted frame. The optional external readings and videos open on their respective sites and may require an account.

In the [Linux lab](server/lab/README.md), run `python3 shell_lab.py` and type `echo orbit | upper`. Expect `ORBIT`. Type `exit` to return to Alpine. Run `python3 redis_lab.py` for five checks against a small loopback RESP server. It implements a subset for study. For a real local gRPC client and server, follow [the Python example](server/grpc/README.md). That example needs a machine with Python package access.

