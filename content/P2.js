// Unit P2 (was week 2): loops and strings (for/while, range, indexing, slicing, string methods, split).
// Done when: writes a password checker or word counter (plan.md). Checkpoint: a loop over a
// string from a blank file with only a short hint.
// Step ids are prefixed w2 so they never collide with unit P1's. `outcomes` lists syllabus
// 7155 outcome numbers; the engine ignores it for now, it is there for gap tracking later.
(function(){
const {L,nums,hasNum,low}=G3;

// Code blocks are written flush-left; this drops the newline after the opening backtick.
const py=s=>s.replace(/^\n/,"");
const lastNum=p=>{const n=nums(p);return n.length?n[n.length-1]:null;};
const lastLine=p=>{const ls=p.trim().split("\n");return ls[ls.length-1].trim();};
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const count=(p,re)=>(p.match(re)||[]).length;
const prompts=r=>r.events.filter(e=>e[0]==="prompt").length;
const cap=s=>s[0].toUpperCase()+s.slice(1);
const snip=s=>`<pre class="snip">${s}</pre>`;
// "last number printed is n" test
const endsWith=(label,inputs,n)=>({label,inputs,check:p=>lastNum(p)===n?true:`Expected ${n} at the end of the output.`});

const GUESS_FLOW=`<svg class="flow" viewBox="0 0 440 450" role="img" aria-label="Flowchart of guess the number: start, pick a random secret from 1 to 20 and set guesses to 0, input a guess, add 1 to guesses, then if the guess equals the secret print Correct and the number of guesses and end. Otherwise, if the guess is less than the secret print Too low, else print Too high, and in both cases go back to input a guess.">
<defs><marker id="ah2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--ink)"/></marker></defs>
<rect class="shape" x="100" y="8" width="100" height="32" rx="16"/><text x="150" y="24">Start</text>
<path class="arrow" d="M150 40 V60" marker-end="url(#ah2)"/>
<rect class="shape" x="45" y="60" width="210" height="46"/><text x="150" y="76">secret = randint(1, 20)</text><text x="150" y="93">guesses = 0</text>
<path class="arrow" d="M150 106 V128" marker-end="url(#ah2)"/>
<polygon class="shape" points="85,128 235,128 215,162 65,162"/><text x="150" y="145">input guess</text>
<path class="arrow" d="M150 162 V184" marker-end="url(#ah2)"/>
<rect class="shape" x="45" y="184" width="210" height="32"/><text x="150" y="200">guesses = guesses + 1</text>
<path class="arrow" d="M150 216 V240" marker-end="url(#ah2)"/>
<polygon class="shape" points="150,240 242,280 150,320 58,280"/><text x="150" y="280">guess == secret?</text>
<path class="arrow" d="M150 320 V350" marker-end="url(#ah2)"/><text class="lbl" x="164" y="335">yes</text>
<polygon class="shape" points="58,350 262,350 242,386 38,386"/><text x="150" y="368">print Correct, guesses</text>
<path class="arrow" d="M150 386 V408" marker-end="url(#ah2)"/>
<rect class="shape" x="100" y="408" width="100" height="32" rx="16"/><text x="150" y="424">End</text>
<path class="arrow" d="M242 280 H262" marker-end="url(#ah2)"/><text class="lbl" x="252" y="270">no</text>
<polygon class="shape" points="340,240 420,280 340,320 262,280"/><text x="341" y="280">guess &lt; secret?</text>
<path class="arrow" d="M340 240 V218" marker-end="url(#ah2)"/><text class="lbl" x="354" y="230">yes</text>
<polygon class="shape" points="280,184 420,184 405,216 265,216"/><text x="342" y="200">print Too low</text>
<path class="arrow" d="M342 184 V145 H230" marker-end="url(#ah2)"/>
<path class="arrow" d="M340 320 V350" marker-end="url(#ah2)"/><text class="lbl" x="352" y="335">no</text>
<polygon class="shape" points="280,350 420,350 405,386 265,386"/><text x="342" y="368">print Too high</text>
<path class="arrow" d="M413 368 H432 V145 H342"/>
</svg>`;

// Guess-the-number checks: the secret is random, so the scripted guesses sweep 1..20 upwards
// (or 20..1 downwards). Whatever the secret was, the number of prompts tells us when the
// program should have said Correct, and every guess before that must be Too low (or Too high).
const UP=Array.from({length:20},(_,k)=>String(k+1));
const DOWN=UP.slice().reverse();
const sweep=(dir)=>(p,v,c,r)=>{
  const asked=prompts(r);
  const right=dir==="up"?/too low/gi:/too high/gi, wrong=dir==="up"?/too high/gi:/too low/gi;
  const word=dir==="up"?"Too low":"Too high";
  if(!/correct/i.test(p))return "Expected Correct! once the guess is right.";
  if(count(p,wrong))return `Guessing ${dir==="up"?"upwards from 1":"downwards from 20"}, no guess should be ${dir==="up"?"too high":"too low"}.`;
  if(count(p,right)!==asked-1)return `Every wrong guess should print ${word}. There were ${asked-1} wrong guesses and ${word} showed ${count(p,right)} times.`;
  if(!nums(p.split(/correct/i).pop()).includes(asked))return `It took ${asked} guesses, so print ${asked} after Correct!`;
  return true;
};

// Limited tries: the secret is watched, so the check knows it.
const limited=(guesses)=>(p,v,c,r)=>{
  const s=Number(v.secret);
  if(!Number.isInteger(s))return "Keep the secret in a variable called secret.";
  const at=guesses.slice(0,5).indexOf(String(s));
  if(at>=0){
    if(prompts(r)!==at+1)return `The secret was ${s}, so the game should stop after guess ${at+1}.`;
    return /correct/i.test(p)?true:"Expected Correct! when the guess is right.";
  }
  if(prompts(r)!==5)return `The secret was ${s} and no guess hit it, so the game should ask exactly 5 times. It asked ${prompts(r)}.`;
  if(!/out of guesses/i.test(p))return "After 5 wrong guesses, print Out of guesses.";
  return hasNum(p.split(/out of guesses/i).pop(),s)?true:`Also show the secret (${s}) after Out of guesses.`;
};

// Password checker: `want` lists the rules this password breaks.
const RULES=[["too short",/too short/i],["needs a digit",/needs a digit/i],["needs a capital letter",/needs a capital/i]];
const pw=(password,want)=>({label:`${password}`+(want.length?"":" (strong)"),inputs:[password],check:p=>{
  const strong=/strong/i.test(p);
  if(!want.length)return strong&&RULES.every(([,re])=>!re.test(p))?true:"Expected only: Strong password";
  if(strong)return "This password breaks a rule, so it is not strong.";
  for(const [name,re] of RULES){
    const shown=re.test(p);
    if(want.includes(name)&&!shown)return `Expected: ${cap(name)}`;
    if(!want.includes(name)&&shown)return `${cap(name)} should not show for this password.`;
  }
  return true;
}});

const noBuiltin=(c,name,how)=>new RegExp("\\b"+name+"\\s*\\(").test(c)?how:null;

G3.units.push({id:"P2",sessions:[

{name:"Repeating with for",short:"For loops",steps:[
 L("w2s1-1","Repeat with for",`<p>A <code>for</code> loop runs the indented lines once for each value it is given. <code>range()</code> makes the values.</p><div class="tablewrap"><table class="ref"><tr><th>Code</th><th>Values</th><th>Why</th></tr><tr><td><code>range(5)</code></td><td>0 1 2 3 4</td><td>starts at 0, stops <b>before</b> 5</td></tr><tr><td><code>range(1, 6)</code></td><td>1 2 3 4 5</td><td>start, then stop before</td></tr><tr><td><code>range(0, 20, 5)</code></td><td>0 5 10 15</td><td>third number is the step</td></tr><tr><td><code>range(5, 0, -1)</code></td><td>5 4 3 2 1</td><td>a negative step counts down</td></tr></table></div><p>Only the indented lines repeat. <code>Done</code> prints once because it is not indented.</p>`,
 {code:py(`
for i in range(5):
    print("Lap", i)
print("Done")
for n in range(0, 20, 5):
    print(n)
`)}),
 {id:"w2s1-2",topic:"range()",type:"drill",outcomes:["2.3.7","2.3.12"],review:["w2s1-1"],title:"Where does it stop?",
  prompt:`<p>Each loop prints one number per line. Work it out before you run anything. Blanks need a whole number that makes the loop print exactly what is shown. Press <b>New questions</b> for a fresh set.</p>`,
  make:r=>{
    const loop=(args)=>`for n in range(${args}):\n    print(n)`;
    const a=r.int(0,5),b=a+r.int(3,12);
    const s=r.int(1,6),c=r.int(2,5),e=s+c*r.int(3,6)+r.int(0,c-1);
    const s2=r.int(0,4),c2=r.int(2,4),e2=s2+c2*r.int(3,6)+r.int(1,c2);
    const hi=r.int(10,20),lo=r.int(0,3),down=r.int(2,4);
    const bs=r.int(1,5),bc=r.int(2,5),bn=r.int(3,5);
    return [G3.predict(loop(`${a}, ${b}`),"What is the last number it prints?","last"),
      G3.predict(loop(`${s}, ${e}, ${c}`),"What is the last number it prints?","last"),
      G3.predict(loop(`${s2}, ${e2}, ${c2}`),"How many lines does it print?","count"),
      G3.predict(loop(`${hi}, ${lo}, -${down}`),"What is the last number it prints?","last"),
      G3.blank(loop(`${bs}, __, ${bc}`),bs+bc*(bn-1)+1)];},
  why:`<code>range</code> always stops <b>before</b> the end value, so the end value itself is never printed.`},

 L("w2s1-3","Keep a running total",`<p>To add things up in a loop, make a variable <b>before</b> the loop, add to it <b>inside</b> the loop and print it <b>after</b> the loop. This running total is how you find a sum or an average without <code>sum()</code>.</p>`,
 {code:py(`
total = 0
for n in range(1, 5):
    total = total + n
    print("added", n, "and total is now", total)
print("Final total:", total)
`)}),
 {id:"w2s1-4",review:["w2s1-1"],type:"code",title:"Times table",outcomes:["2.3.12"],
  prompt:`<p>Ask for a number. Print its times table from 1 to 10, one line each, like <code>7 x 3 = 21</code>.</p>`,
  starter:`# Ask for a number, then print its times table from 1 to 10.\n`,
  tests:[7,12].map(n=>({label:`Table of ${n}`,inputs:[String(n)],check:p=>{
    const ls=p.trim().split("\n");
    if(ls.length!==10)return `Expected 10 lines, one for each of 1 to 10. Got ${ls.length}.`;
    for(let k=1;k<=10;k++){const x=nums(ls[k-1]);if(x[x.length-1]!==n*k)return `Line ${k} should end with ${n*k}.`;}
    return true;}})),
  hints:[`<code>for k in range(1, 11):</code> gives 1 to 10.`,`Inside the loop: <code>print(n, "x", k, "=", n * k)</code>.`],
  answer:py(`
n = int(input("Number: "))
for k in range(1, 11):
    print(n, "x", k, "=", n * k)
`)},
 {id:"w2s1-5",review:["w2s1-3","w2s1-1"],type:"code",title:"Add up 1 to n",outcomes:["2.3.12","2.5.1"],
  prompt:`<p>Ask for a whole number <code>n</code>. Print the total of 1 + 2 + ... + n. Use a loop and a running total, not <code>sum()</code>.</p>`,
  starter:`# Ask for n, then add up 1 to n with a loop.\n`,
  tests:[[10,55],[5,15],[100,5050]].map(([n,t])=>({label:`n = ${n}`,inputs:[String(n)],check:(p,v,c)=>noBuiltin(c,"sum","Do it with a loop and a running total, not sum().")||(lastNum(p)===t?true:`Expected ${t} at the end of the output.`)})),
  hints:[`Set <code>total = 0</code> before the loop.`,`<code>range(1, n + 1)</code> includes n itself. <code>range(1, n)</code> stops one short.`],
  answer:py(`
n = int(input("n: "))
total = 0
for k in range(1, n + 1):
    total = total + k
print(total)
`)},
 {id:"w2s1-6",review:["w2s1-1"],type:"code",title:"Countdown",outcomes:["2.3.7","2.3.12"],
  prompt:`<p>Ask for a starting number. Count down to 1, one number per line, then print <code>Liftoff!</code>.</p>`,
  starter:`# Ask for a start number, count down to 1, then print Liftoff!\n`,
  tests:[5,3].map(n=>({label:`Start at ${n}`,inputs:[String(n)],check:p=>{
    const want=Array.from({length:n},(_,k)=>n-k);
    if(!same(nums(p),want))return `Expected ${want.join(", ")}, one per line.`;
    return /liftoff/i.test(lastLine(p))?true:"Print Liftoff! last, after the loop.";}})),
  hints:[`<code>range()</code> counts down with a step of <code>-1</code>.`,`<code>range(start, 0, -1)</code> stops before 0, so 1 is the last value.`],
  answer:py(`
start = int(input("Start: "))
for n in range(start, 0, -1):
    print(n)
print("Liftoff!")
`)},
 {id:"w2s1-7",review:["w2s1-3","s2-6"],type:"code",title:"Average mark",outcomes:["2.3.12","2.5.1"],
  prompt:`<p>Ask how many marks there are. Then ask for each mark in turn. Print the average, rounded to 2 decimal places.</p>`,
  starter:`# Ask how many marks, then ask for each one.\n# Print the average to 2 decimal places.\n`,
  tests:[{label:"3 marks: 70, 80, 90",inputs:["3","70","80","90"],check:p=>hasNum(p,80)?true:"Expected an average of 80."},
         {label:"4 marks: 50, 61, 72, 90",inputs:["4","50","61","72","90"],check:p=>hasNum(p,68.25)?true:"Expected an average of 68.25."},
         {label:"1 mark: 42",inputs:["1","42"],check:p=>hasNum(p,42)?true:"Expected an average of 42."}],
  hints:[`The <code>input()</code> for each mark goes <b>inside</b> the loop, and the loop runs <code>range(count)</code> times.`,`The average is <code>total / count</code>, worked out after the loop.`],
  answer:py(`
count = int(input("How many marks? "))
total = 0
for k in range(count):
    mark = float(input("Mark: "))
    total = total + mark
print("Average:", round(total / count, 2))
`)},
 {id:"w2s1-q",type:"quiz",title:"Session 1 quiz",items:[
  {t:"range()",r:"w2s1-1",q:"Which values does <code>range(3)</code> give?",o:["1, 2, 3","0, 1, 2","0, 1, 2, 3","3"],a:1,w:"It starts at 0 and stops before 3."},
  {t:"range()",r:"w2s1-1",q:"How many times does the body of <code>for i in range(2, 8):</code> run?",o:["8","7","6","5"],a:2,w:"It runs for 2, 3, 4, 5, 6 and 7, which is six values."},
  {t:"Running total",r:"w2s1-3",q:"What does this print?"+snip("total = 0\nfor n in range(1, 4):\n    total = total + n\nprint(total)"),o:["3","1 3 6","10","6"],a:3,w:"1 + 2 + 3 = 6. The print is not indented, so it runs once, after the loop."},
  {t:"range()",r:"w2s1-1",q:"Which gives 10, 8, 6, 4, 2?",o:["range(10, 0, -2)","range(10, 2, -2)","range(2, 10, 2)","range(10, 1, 2)"],a:0,w:"<code>range(10, 2, -2)</code> stops before 2. A stop of 0 lets 2 in."},
  {t:"Running total",r:"w2s1-3",q:"Why does <code>total = 0</code> go before the loop?",o:["Python needs all variables at the top","Inside the loop it would reset to 0 on every pass","It makes the loop faster","It does not matter where it goes"],a:1,w:"Anything inside the loop runs every pass, so the total would be wiped each time."}]}
]},

{name:"Repeating with while",short:"While loops",steps:[
 L("w2s2-1","Repeat while something is true",`<p>A <code>while</code> loop checks its condition before every pass and keeps going while it is <code>True</code>. Use it when you do not know in advance how many passes you need. Use <code>for</code> when you do.</p><div class="note">Something inside the loop must change the condition, or the loop never ends.</div><p>How many days does it take to pass 100 if the amount doubles every day?</p>`,
 {code:py(`
amount = 1
days = 0
while amount < 100:
    amount = amount * 2
    days = days + 1
print("Over 100 after", days, "days:", amount)
`)}),
 {id:"w2s2-2",topic:"while loops",review:["w2s2-1"],type:"choice",title:"Predict before you run",outcomes:["2.3.12"],
  prompt:`<p>What does this print?</p>`,code:"n = 10\nwhile n > 0:\n    n = n - 3\nprint(n)",
  options:["0","1","-2","It never stops"],answer:2,
  why:`<code>n</code> goes 10, 7, 4, 1, -2. The condition is checked before each pass, so the loop runs once more at 1 and stops when <code>n</code> is -2.`},
 L("w2s2-3","Ask again until it is valid",`<p>Programs check typed input before using it. This is <b>validation</b>. When the input comes from the keyboard, the right thing to do with a bad value is to ask again. A <code>while</code> loop does that:</p><ol><li>Ask once before the loop.</li><li>Loop while the answer is invalid: print a message and ask again.</li><li>After the loop, the value is good.</li></ol><p>Checking that a number is between two limits is called a <b>range check</b>. Try 0, 200 and then 15.</p>`,
 {code:py(`
age = int(input("Age (1-120): "))
while age < 1 or age > 120:
    print("That is not a valid age.")
    age = int(input("Age (1-120): "))
print("Thanks, age", age)
`)}),
 {id:"w2s2-4",review:["w2s2-3","s3-1"],type:"code",title:"Valid mark",outcomes:["2.3.12","2.4.6","2.4.7"],
  prompt:`<p>Ask for a mark. While it is below 0 or above 100, print <code>Invalid mark</code> and ask again. Then print <code>Mark accepted:</code> followed by the mark.</p>`,
  starter:`# Ask for a mark until it is between 0 and 100.\n`,
  tests:[[["75"],0,75],[["150","-2","75"],2,75],[["101","100"],1,100],[["-1","0"],1,0]].map(([ins,bad,ok])=>({label:"Typed "+ins.join(" then "),inputs:ins,check:p=>{
    const k=count(p,/invalid/gi);
    if(k!==bad)return `Expected Invalid mark ${bad} time${bad===1?"":"s"}, but it showed ${k}.`;
    return /accepted/i.test(p)&&hasNum(p.split(/accepted/i).pop(),ok)?true:`Expected Mark accepted: ${ok}`;}})),
  hints:[`Ask once before the loop, and ask again as the last line inside the loop.`,`The loop condition is the invalid test from unit P1: <code>mark &lt; 0 or mark &gt; 100</code>.`],
  answer:py(`
mark = int(input("Mark: "))
while mark < 0 or mark > 100:
    print("Invalid mark")
    mark = int(input("Mark: "))
print("Mark accepted:", mark)
`)},
 {id:"w2s2-5",type:"flow",title:"Guess the number, as a flowchart",outcomes:["2.2.1"],svg:GUESS_FLOW,
  body:`<p>This is the game you will write next. The computer picks a secret number and you keep guessing. An arrow that goes back <b>up</b> the chart is a loop.</p>`,
  after:`<p>Follow it with your finger: the secret is 12 and you guess 5, then 15, then 12. Which lines get printed, and what is <code>guesses</code> at the end?</p>`,
  tick:`I traced the flowchart for guesses 5, 15 and 12 and wrote down each output (Too low, Too high, Correct with 3 guesses).`},
 {id:"w2s2-6",review:["w2s2-5","w2s2-1","s3-3"],type:"code",title:"Guess the number",outcomes:["2.3.5","2.3.7","2.3.12"],
  prompt:`<p>Write the game from the flowchart. The secret is a whole number from 1 to 20, picked with <code>random.randint(1, 20)</code>. Keep asking for a guess and print <code>Too low</code> or <code>Too high</code> after each wrong one. When the guess is right, print <code>Correct!</code> and the number of guesses, like <code>Correct! You took 4 guesses.</code></p>`,
  starter:`import random\nsecret = random.randint(1, 20)\n# Keep asking until the guess is right.\n`,
  tests:[{label:"Uses a random secret",inputs:UP,check:(p,v,c)=>/randint\s*\(\s*1\s*,\s*20\s*\)/.test(c)?true:"Pick the secret with random.randint(1, 20)."},
         {label:"Guessing 1, 2, 3 and upwards",inputs:UP,check:sweep("up")},
         {label:"Guessing 20, 19, 18 and downwards",inputs:DOWN,check:sweep("down")}],
  hints:[`Start with <code>guess = 0</code> so <code>while guess != secret:</code> runs at least once.`,`Inside the loop: ask, add 1 to <code>guesses</code>, then <code>if</code>/<code>elif</code> for too low and too high.`,`Print <code>Correct!</code> after the loop. The loop only ends when the guess is right.`],
  answer:py(`
import random
secret = random.randint(1, 20)
guesses = 0
guess = 0
while guess != secret:
    guess = int(input("Your guess: "))
    guesses = guesses + 1
    if guess < secret:
        print("Too low")
    elif guess > secret:
        print("Too high")
print("Correct! You took", guesses, "guesses.")
`)},
 {id:"w2s2-7",review:["w2s2-1","s3-1"],type:"code",title:"Only five tries",optional:true,outcomes:["2.3.6","2.3.12"],
  prompt:`<p>Stretch. Change the game so you only get 5 guesses. If they run out, print <code>Out of guesses. It was</code> and the secret. Keep the secret in a variable called <code>secret</code>.</p>`,
  starter:`import random\nsecret = random.randint(1, 20)\n# Same game, but stop after 5 guesses.\n`,watch:["secret"],
  tests:[{label:"Guessing 10 five times",inputs:["10","10","10","10","10"],check:limited(["10","10","10","10","10"])},
         {label:"Guessing 1, 2, 3 and upwards",inputs:UP,check:limited(UP)}],
  hints:[`Give the <code>while</code> a second condition: <code>and guesses &lt; 5</code>.`,`After the loop, check whether the last guess was right to decide which message to print.`],
  answer:py(`
import random
secret = random.randint(1, 20)
guesses = 0
guess = 0
while guess != secret and guesses < 5:
    guess = int(input("Your guess: "))
    guesses = guesses + 1
    if guess < secret:
        print("Too low")
    elif guess > secret:
        print("Too high")
if guess == secret:
    print("Correct! You took", guesses, "guesses.")
else:
    print("Out of guesses. It was", secret)
`)},
 {id:"w2s2-q",type:"quiz",title:"Session 2 quiz",items:[
  {t:"for or while",r:"w2s2-1",q:"When is <code>while</code> a better choice than <code>for</code>?",o:["When counting from 1 to 10","When you do not know in advance how many passes you need","When looping over the letters of a word","Never"],a:1,w:"<code>for</code> suits a known number of passes. <code>while</code> keeps going until a condition changes."},
  {t:"while loops",r:"w2s2-1",q:"What does this print?"+snip("n = 1\nwhile n &lt; 20:\n    n = n * 3\nprint(n)"),o:["9","20","27","81"],a:2,w:"<code>n</code> goes 1, 3, 9, 27. At 9 the condition is still True, so it runs once more."},
  {t:"Endless loops",r:"w2s2-1",q:"What goes wrong here?"+snip("count = 0\nwhile count &lt; 3:\n    print(\"hi\")"),o:["It prints hi 3 times","It never stops, because count never changes","It prints nothing","It is a syntax error"],a:1,w:"Nothing inside the loop changes <code>count</code>, so the condition stays True forever."},
  {t:"Validation checks",r:"w2s2-3",q:"A program asks for a mark again until it is between 0 and 100. Which check is that?",o:["Length check","Presence check","Range check","Format check"],a:2,w:"Checking a value sits between two limits is a range check."},
  {t:"while loops",r:"w2s2-1",q:"Which loop body runs zero times?",o:["for i in range(1, 2):","x = 1, then while x &lt; 3:","for i in range(3):","x = 5, then while x &lt; 3:"],a:3,w:"<code>5 &lt; 3</code> is False the first time it is checked, so the body never runs."}]}
]},

{name:"Strings",short:"Strings",steps:[
 L("w2s3-1","Characters have positions",`<p>Each character in a string has a position called an <b>index</b>, counting from 0. Negative indexes count from the end.</p><div class="tablewrap"><table class="ref"><tr><th>Character</th><td>P</td><td>Y</td><td>T</td><td>H</td><td>O</td><td>N</td></tr><tr><th>Index</th><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr><tr><th>From the end</th><td>-6</td><td>-5</td><td>-4</td><td>-3</td><td>-2</td><td>-1</td></tr></table></div><ul><li><code>word[0]</code> is one character.</li><li><code>word[1:4]</code> is a <b>slice</b>: from index 1 up to, but not including, 4.</li><li>Leave out a number to go from the start or to the end: <code>word[:2]</code>, <code>word[3:]</code>.</li><li><code>len(word)</code> is the number of characters.</li></ul>`,
 {code:py(`
word = "PYTHON"
print(word[0])
print(word[-1])
print(word[1:4])
print(word[:2])
print(word[3:])
print(len(word))
`)}),
 {id:"w2s3-2",topic:"Indexing and slicing",type:"drill",outcomes:["2.3.8"],review:["w2s3-1"],title:"Predict the pieces",
  prompt:`<p>Type what each one prints. For a blank, find the index that gives the piece shown. Press <b>New questions</b> for a fresh set.</p>`,
  make:r=>{
    const w=r.pick(["COMPUTER","KEYBOARD","NETWORK","MONITOR","PROGRAM","STORAGE","PRINTER","SCANNER","ROUTER","LAPTOP","BINARY","PYTHON"]);
    const L=w.length,set=`word = "${w}"\n`;
    const i=r.int(0,L-1),k=r.int(1,3),si=r.int(1,3),sj=Math.min(L,si+r.int(2,4)),cut=r.int(2,L-2);
    const bi=r.int(1,L-4),bj=bi+r.int(2,3);
    return [G3.predict(set+`print(word[${i}])`),G3.predict(set+`print(word[-${k}])`),
      G3.predict(set+`print(word[${si}:${sj}])`),
      r.next()<.5?G3.predict(set+`print(word[:${cut}])`):G3.predict(set+`print(word[${cut}:])`),
      G3.predict(set+`print(len(word))`),
      G3.blank(set+`print(word[__:${bj}])`,bi)];},
  why:`Indexes start at 0, negative ones count from the end, and a slice stops <b>before</b> its end index.`},

 L("w2s3-3","String tools",`<p>A loop can visit each character in turn: <code>for ch in word:</code>. These tools are worth knowing:</p><div class="tablewrap"><table class="ref"><tr><th>Code</th><th>Gives</th></tr><tr><td><code>s.upper()</code>, <code>s.lower()</code></td><td>a copy in capitals or small letters</td></tr><tr><td><code>ch.isdigit()</code>, <code>ch.isalpha()</code></td><td>True for a digit, or a letter</td></tr><tr><td><code>ch.isupper()</code>, <code>ch.islower()</code></td><td>True for a capital, or a small letter</td></tr><tr><td><code>"th" in s</code></td><td>True if the text appears inside s</td></tr><tr><td><code>s.find("on")</code></td><td>the index where it starts, or -1</td></tr><tr><td><code>s.startswith("Py")</code></td><td>True or False (also <code>endswith</code>)</td></tr><tr><td><code>ord("A")</code>, <code>chr(66)</code></td><td>65, and "B" (ASCII codes)</td></tr></table></div>`,
 {code:py(`
word = "Python3"
print(word.upper())
print("th" in word)
print(word.find("on"))
for ch in word:
    if ch.isdigit():
        print(ch, "is a digit")
    elif ch.isupper():
        print(ch, "is a capital")
`)}),
 {id:"w2s3-4",review:["w2s3-3"],type:"code",title:"Count the vowels",outcomes:["2.3.8","2.3.12"],
  prompt:`<p>Ask for a word. Print how many vowels (a, e, i, o, u) it has. Capital vowels count too.</p>`,
  starter:`# Ask for a word, then count its vowels.\n`,
  tests:[endsWith("banana",["banana"],3),endsWith("Rhythm",["Rhythm"],0),endsWith("EDUCATION",["EDUCATION"],5)],
  hints:[`Loop over the characters with <code>for ch in word:</code> and keep a count.`,`<code>ch in "aeiou"</code> is True for a vowel. Use <code>.lower()</code> so capitals count.`],
  answer:py(`
word = input("Word: ")
count = 0
for ch in word.lower():
    if ch in "aeiou":
        count = count + 1
print(count)
`)},
 {id:"w2s3-5",review:["w2s3-3","w2s3-1"],type:"code",title:"Palindrome",outcomes:["2.3.8","2.3.12"],
  prompt:`<p>A palindrome reads the same backwards, like <code>level</code>. Ask for a word and print <code>Palindrome</code> or <code>Not a palindrome</code>. Ignore capitals, so <code>Level</code> counts. Try building the reversed word with a loop.</p>`,
  starter:`# Ask for a word and say whether it is a palindrome.\n`,
  tests:[["level","palindrome"],["Level","palindrome"],["racecar","palindrome"],["python","not a palindrome"],["abca","not a palindrome"]].map(([w,x])=>({label:w,inputs:[w],check:p=>low(p)===x?true:`Expected: ${cap(x)}`})),
  hints:[`Start with <code>backwards = ""</code>.`,`Put each new character in front: <code>backwards = ch + backwards</code>. Then compare it with the word.`],
  answer:py(`
word = input("Word: ").lower()
backwards = ""
for ch in word:
    backwards = ch + backwards
if word == backwards:
    print("Palindrome")
else:
    print("Not a palindrome")
`)},
 {id:"w2s3-6",review:["w2s3-3","s3-1"],type:"code",title:"Password checker",outcomes:["2.3.8","2.3.12","2.4.7"],
  prompt:`<p>Ask for a password. If it has at least 8 characters, at least one digit and at least one capital letter, print <code>Strong password</code>. Otherwise print one line for <b>each</b> rule it breaks: <code>Too short</code>, <code>Needs a digit</code>, <code>Needs a capital letter</code>.</p>`,
  starter:`# Ask for a password and check the three rules.\n`,
  tests:[pw("Sunshine7",[]),pw("abc",["too short","needs a digit","needs a capital letter"]),pw("sunshine77",["needs a capital letter"]),pw("SUNSHINES",["needs a digit"]),pw("Abcdef1",["too short"]),pw("Abcdefg1",[])],
  hints:[`Use flags: <code>has_digit = False</code> before the loop, set it to <code>True</code> when you find a digit. Same for a capital.`,`<code>len(pw)</code> gives the length.`,`Use separate <code>if</code>s for the three messages, not <code>elif</code>, so every broken rule gets its own line.`],
  answer:py(`
pw = input("Password: ")
has_digit = False
has_capital = False
for ch in pw:
    if ch.isdigit():
        has_digit = True
    if ch.isupper():
        has_capital = True
if len(pw) >= 8 and has_digit and has_capital:
    print("Strong password")
else:
    if len(pw) < 8:
        print("Too short")
    if not has_digit:
        print("Needs a digit")
    if not has_capital:
        print("Needs a capital letter")
`)},
 {id:"w2s3-7",review:["w2s3-3"],type:"code",title:"ASCII codes",optional:true,outcomes:["2.3.8"],
  prompt:`<p>Every character is stored as a number, its ASCII code. Ask for a word and print the code of each character, one per line.</p>`,
  starter:`# Ask for a word, then print each character's ASCII code.\n`,
  tests:[{label:"Hi!",inputs:["Hi!"],check:p=>same(nums(p),[72,105,33])?true:"Expected 72, 105 and 33."},
         {label:"AZ az",inputs:["AZ az"],check:p=>same(nums(p),[65,90,32,97,122])?true:"Expected 65, 90, 32, 97 and 122. A space is a character too."}],
  hints:[`<code>ord(ch)</code> gives the code for one character.`],
  answer:py(`
word = input("Word: ")
for ch in word:
    print(ord(ch))
`)},
 {id:"w2s3-q",type:"quiz",title:"Session 3 quiz",items:[
  {t:"Indexing",r:"w2s3-1",q:"With <code>s = \"SCHOOL\"</code>, what is <code>s[1]</code>?",o:["S","C","H","An error"],a:1,w:"Indexes start at 0, so index 1 is the second character."},
  {t:"Slicing",r:"w2s3-1",q:"With <code>s = \"SCHOOL\"</code>, what is <code>s[2:4]</code>?",o:["HOO","CHO","HO","CH"],a:2,w:"From index 2 up to, but not including, 4: H and O."},
  {t:"String methods",r:"w2s3-3",q:"What does <code>\"Python\".find(\"z\")</code> give?",o:["0","None","An error","-1"],a:3,w:"<code>find</code> gives -1 when the text is not there."},
  {t:"String methods",r:"w2s3-3",q:"Which of these is True?",o:["\"7\".isdigit()","\"a7\".isdigit()","\"A\".islower()","\"7\".isalpha()"],a:0,w:"<code>isdigit()</code> is True only when every character is a digit."},
  {t:"len()",r:"w2s3-1",q:"What does <code>len(\"hi there\")</code> give?",o:["2","7","8","9"],a:2,w:"The space counts: h, i, space, t, h, e, r, e."}]}
]},

{name:"Words and debugging",short:"Words",steps:[
 L("w2s4-1","Splitting text into words",`<p><code>split()</code> breaks text at the spaces and gives a <b>list</b> of the pieces. Extra spaces are ignored. <code>split(",")</code> breaks at commas instead. <code>len()</code> counts the pieces, and a <code>for</code> loop visits each one.</p><div class="note">A list is a row of values in square brackets. Week 3 covers lists properly.</div>`,
 {code:py(`
sentence = "the quick  brown fox"
words = sentence.split()
print(words)
print(len(words))
for w in words:
    print(w.upper())
data = "Ana,80,B"
parts = data.split(",")
print(parts[0], "scored", parts[1])
`)}),
 {id:"w2s4-2",review:["w2s4-1"],type:"code",title:"Word counter",outcomes:["2.3.8","2.3.9"],
  prompt:`<p>Ask for a sentence. Print how many words it has.</p>`,
  starter:`# Ask for a sentence and count its words.\n`,
  tests:[endsWith("the quick brown fox",["the quick brown fox"],4),endsWith("Extra spaces",["  lots   of   spaces  "],3),endsWith("One word",["Hello"],1)],
  hints:[`<code>split()</code> with nothing in the brackets also copes with extra spaces.`],
  answer:py(`
sentence = input("Sentence: ")
print(len(sentence.split()))
`)},
 {id:"w2s4-3",review:["w2s4-1","w2s3-1"],type:"code",title:"Longest word",outcomes:["2.3.8","2.3.12","2.5.1"],
  prompt:`<p>Ask for a sentence and print its longest word. If two words tie, print the first one. Find it with a loop, not <code>max()</code>.</p>`,
  starter:`# Ask for a sentence and print the longest word.\n`,
  tests:[["I love computing class","computing"],["cat dog emu","cat"],["hippopotamus","hippopotamus"]].map(([s,w])=>({label:s,inputs:[s],check:(p,v,c)=>noBuiltin(c,"max","Find it with a loop that keeps the best so far, not max().")||(lastLine(p).toLowerCase()===w?true:`Expected: ${w}`)})),
  hints:[`Keep the best so far in a variable, starting with <code>longest = ""</code>.`,`Use <code>&gt;</code>, not <code>&gt;=</code>, so a tie keeps the first word.`],
  answer:py(`
sentence = input("Sentence: ")
longest = ""
for w in sentence.split():
    if len(w) > len(longest):
        longest = w
print(longest)
`)},
 {id:"w2s4-4",review:["w2s2-1","s4-1"],type:"code",title:"Bug D: the loop that never ends",outcomes:["2.4.8"],
  prompt:`<p>This should print 1 to 5 and then <code>Done</code>. Run it and see what happens, then fix it. What kind of error is it?</p>`,
  starter:py(`
count = 1
while count <= 5:
    print(count)
print("Done")
`),
  tests:[{label:"Prints 1 to 5, then Done",inputs:[],check:p=>same(nums(p),[1,2,3,4,5])&&/done/i.test(lastLine(p))?true:"Expected 1, 2, 3, 4, 5 and then Done."}],
  hints:[`What changes <code>count</code> inside the loop?`,`Add <code>count = count + 1</code> inside the loop, indented like the print.`],
  answer:py(`
count = 1
while count <= 5:
    print(count)
    count = count + 1
print("Done")
`)},
 {id:"w2s4-5",review:["w2s1-1","s4-1"],type:"code",title:"Bug E: one short",outcomes:["2.4.8","2.3.7"],
  prompt:`<p>This runs with no error, but the answer is wrong. Fix it. What kind of error is it?</p>`,
  starter:py(`
total = 0
for n in range(1, 10):
    total = total + n
print("Sum of 1 to 10 is", total)
`),
  tests:[{label:"Sum of 1 to 10",inputs:[],check:p=>lastNum(p)===55?true:"Expected 55."}],
  hints:[`Which numbers does <code>range(1, 10)</code> give? Is 10 one of them?`],
  answer:py(`
total = 0
for n in range(1, 11):
    total = total + n
print("Sum of 1 to 10 is", total)
`)},
 {id:"w2s4-6",review:["w2s3-1","s4-1"],type:"code",title:"Bug F: off the end",outcomes:["2.4.8","2.3.8"],
  prompt:`<p>This should print the first and last letter of a word. It crashes. Read the error, fix it, and name the kind of error.</p>`,
  starter:py(`
word = input("Word: ")
print("First letter:", word[0])
print("Last letter:", word[len(word)])
`),
  tests:[["python","p","n"],["a","a","a"]].map(([w,f,l])=>({label:w,inputs:[w],check:p=>new RegExp("first letter:\\s*"+f,"i").test(p)&&new RegExp("last letter:\\s*"+l,"i").test(p)?true:`Expected First letter: ${f} and Last letter: ${l}`})),
  hints:[`A word of length 6 has indexes 0 to 5. What is <code>len(word)</code> for it?`],
  answer:py(`
word = input("Word: ")
print("First letter:", word[0])
print("Last letter:", word[-1])
`)},
 {id:"w2s4-7",review:["w2s4-1","w2s3-1"],type:"code",title:"Challenge A: acronym",optional:true,outcomes:["2.3.8","2.3.12"],
  prompt:`<p>Ask for a phrase and print its acronym in capitals. <code>portable network graphics</code> gives <code>PNG</code>. Do A or B, or both.</p>`,
  starter:`# Acronym maker\n`,
  tests:[["portable network graphics","PNG"],["as soon as possible","ASAP"],["  central   processing unit","CPU"]].map(([s,a])=>({label:s.trim(),inputs:[s],check:p=>lastLine(p)===a?true:`Expected: ${a}`})),
  hints:[`Split into words, then take <code>w[0]</code> from each and make it upper case.`],
  answer:py(`
phrase = input("Phrase: ")
result = ""
for w in phrase.split():
    result = result + w[0].upper()
print(result)
`)},
 {id:"w2s4-8",review:["w2s3-3","w2s1-3"],type:"code",title:"Challenge B: digit adder",optional:true,outcomes:["2.3.8","2.3.7"],
  prompt:`<p>Ask for some text and print the total of all the digits in it. <code>a1b2c3</code> gives 6.</p>`,
  starter:`# Digit adder\n`,
  tests:[endsWith("a1b2c3",["a1b2c3"],6),endsWith("no digits",["no digits"],0),endsWith("2026",["2026"],10)],
  hints:[`<code>ch.isdigit()</code> finds the digits, and <code>int(ch)</code> turns one into a number.`],
  answer:py(`
text = input("Text: ")
total = 0
for ch in text:
    if ch.isdigit():
        total = total + int(ch)
print(total)
`)},
 {id:"w2s4-q",type:"quiz",title:"Session 4 quiz",items:[
  {t:"split()",r:"w2s4-1",q:"What does <code>len(\"the cat sat\".split())</code> give?",o:["11","3","9","1"],a:1,w:"<code>split()</code> gives three words, so the list has 3 items."},
  {t:"split()",r:"w2s4-1",q:"What does <code>\"a,b,c\".split(\",\")</code> give?",o:["['a,b,c']","abc","['a', 'b', 'c']","['a', ',', 'b', ',', 'c']"],a:2,w:"It breaks at each comma and drops the commas."},
  {t:"Kinds of error",r:"s4-1",q:"A loop prints 1 to 9 when it should print 1 to 10. What kind of error is it?",o:["Syntax","Run-time","Logic","None"],a:2,w:"It runs without a message but gives the wrong result."},
  {t:"Indexing",r:"w2s3-1",q:"With <code>word = \"cat\"</code>, what does <code>print(word[3])</code> do?",o:["Prints t","Prints c","Prints nothing","Stops with an IndexError"],a:3,w:"The indexes are 0, 1 and 2. Index 3 does not exist, so it is a run-time error."},
  {t:"Looping over a string",r:"w2s3-3",q:"What is <code>total</code> at the end?"+snip("total = 0\nfor ch in \"a1b2\":\n    if ch.isdigit():\n        total = total + int(ch)"),o:["0","2","3","12"],a:2,w:"Only 1 and 2 are digits, and 1 + 2 = 3."}]},
 {id:"w2s4-9",type:"checklist",title:"How did that go?",
  body:`<p>Tick what you did on your own.</p>`,
  items:["I chose for when I knew how many passes, and while when I did not","I set up a running total or a flag before a loop","I used indexing or slicing without looking it up","I fixed a loop that never ended","I finished guess the number with no more than two hints"],
  end:`<p>The aim for this unit: write a loop over a string from a blank file with only a short hint. If that still feels hard, redo Sessions 1 and 3 before moving on to lists.</p>`}
]}
]});
G3.tag(G3.units[G3.units.length-1],{
  "w2s1-1":["2.3.7","2.3.12"],"w2s1-3":["2.3.12","2.5.1"],"w2s1-q":["2.3.12"],"w2s2-1":["2.3.12"],"w2s2-3":["2.4.6","2.4.7"],
  "w2s2-q":["2.3.12"],"w2s3-1":["2.3.8"],"w2s3-3":["2.3.8"],"w2s3-q":["2.3.8"],"w2s4-1":["2.3.8","2.3.9"],"w2s4-q":["2.3.8","2.4.8"]
});
})();
