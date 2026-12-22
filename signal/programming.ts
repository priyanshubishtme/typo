// Original, single-line drills for the Veyra project courses.
export const programming=[
 {name:'Python',examples:[
 'names = ["Mira", "Kai"]','print("Hello", name)','items = sorted(counts.keys())',
 'for line in logs: print(line.strip())','count = len(records)','print(sum([3, 5, 8]))',
 'def greet(name): return "Hello " + name','status = "ready" if ok else "retry"',
 'words = message.lower().split()','level = line.split(",")[0]','counts[key] = counts.get(key, 0) + 1'
 ]},
 {name:'Linux shell',examples:[
 'pwd','ls -la','echo orbit | tr a-z A-Z','cat notes.txt | sort','wc -w notes.txt',
 'python3 hello.py','uname -a','printf "hello"','echo sky | wc -c','head -n 5 stars.txt',
 'grep -i moon sky.txt','ls | sort | head','date +%Y-%m-%d','cd /home/student'
 ]},
 {name:'HTML & CSS',examples:[
 '<main>Station log</main>','<button>Start</button>','<h1>Night shift</h1>',
 '<input type="email">','<p>Welcome home.</p>','<label>Name<input></label>',
 '<section><h2>Orbit</h2></section>','body { margin: 0; }','nav { display: flex; gap: 1rem; }',
 'button:hover { color: coral; }','<meter max="100" value="42"></meter>'
 ]},
 {name:'Redis & gRPC',examples:[
 'SET stars 9','INCR stars','GET stars','DEL stars','PING','EXPIRE stars 30',
 'message Request { string name = 1; }','rpc Hello (Request) returns (Greeting);',
 'syntax = "proto3";','package lab;','reply = stub.Hello(request, timeout=5)'
 ]}
]
