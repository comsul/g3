// Unit P1 (was week 1): variables, input/print, numbers, if/elif/else.
(function(){
const {L,nums,hasNum,low,assigns}=G3;
const FLOW=`<svg class="flow" viewBox="0 0 360 450" role="img" aria-label="Flowchart of the grade program: start, input mark, if mark is at least 75 print A, otherwise if mark is at least 60 print B, otherwise print Needs work, then end.">
<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--ink)"/></marker></defs>
<rect class="shape" x="130" y="8" width="100" height="32" rx="16"/><text x="180" y="24">Start</text>
<path class="arrow" d="M180 40 V68" marker-end="url(#ah)"/>
<polygon class="shape" points="125,68 255,68 235,102 105,102"/><text x="180" y="85">input mark</text>
<path class="arrow" d="M180 102 V132" marker-end="url(#ah)"/>
<polygon class="shape" points="180,132 262,168 180,204 98,168"/><text x="180" y="168">mark &gt;= 75 ?</text>
<path class="arrow" d="M262 168 H292" marker-end="url(#ah)"/><text class="lbl" x="277" y="158">yes</text>
<polygon class="shape" points="298,150 356,150 348,186 290,186"/><text x="323" y="168">print A</text>
<path class="arrow" d="M323 186 V206" marker-end="url(#ah)"/>
<rect class="shape" x="298" y="206" width="50" height="26" rx="13"/><text x="323" y="219">End</text>
<path class="arrow" d="M180 204 V244" marker-end="url(#ah)"/><text class="lbl" x="192" y="226">no</text>
<polygon class="shape" points="180,244 262,280 180,316 98,280"/><text x="180" y="280">mark &gt;= 60 ?</text>
<path class="arrow" d="M262 280 H292" marker-end="url(#ah)"/><text class="lbl" x="277" y="270">yes</text>
<polygon class="shape" points="298,262 356,262 348,298 290,298"/><text x="323" y="280">print B</text>
<path class="arrow" d="M323 298 V318" marker-end="url(#ah)"/>
<rect class="shape" x="298" y="318" width="50" height="26" rx="13"/><text x="323" y="331">End</text>
<path class="arrow" d="M180 316 V356" marker-end="url(#ah)"/><text class="lbl" x="192" y="338">no</text>
<polygon class="shape" points="105,356 255,356 245,392 95,392"/><text x="175" y="374">print Needs work</text>
<path class="arrow" d="M175 392 V410" marker-end="url(#ah)"/>
<rect class="shape" x="150" y="410" width="50" height="26" rx="13"/><text x="175" y="423">End</text>
</svg>`;
G3.units.push({id:"P1",
sessions:[
{name:"Variables, input, print",short:"Variables",steps:[
 L("s1-1","Variables hold values",`<p>A <b>variable</b> is a name attached to a value. The <code>=</code> sign means "store this value under that name". It does not mean "is equal to".</p><p>A <b>literal</b> is a value written straight into the code, like <code>"Alex"</code> or <code>80</code>. Here <code>name</code> and <code>score</code> are variables, and <code>"Alex"</code> and <code>80</code> are literals.</p><p>Variable names use letters, digits and underscores, never start with a digit, and capitals matter: <code>Score</code> and <code>score</code> are different.</p><p>Run it, then change the values and run it again.</p>`,
 {code:`name = "Alex"\nscore = 80\nprint(name)\nprint("Hello,", name)\nprint("Score:", score)\n`}),
 L("s1-2","Asking questions with input()",`<p><code>input()</code> shows a message, waits for you to type, and hands back what you typed. Whatever you type comes back as <b>text</b>, even if it looks like a number. That matters in Session 2.</p><p>When the program asks, type an answer in the box and press Enter.</p>`,
 {code:`food = input("Favourite food? ")\nprint("I like", food, "too!")\n`}),
 {id:"s1-3",topic:"Assignment",review:["s1-1"],type:"choice",title:"Predict before you run",
  prompt:`<p>What does this program print? Decide first, then check.</p>`,code:`x = 5\ny = x\nx = 10\nprint(y)`,
  options:["5","10","15","It crashes"],answer:0,
  why:`<code>y = x</code> copies the value 5 into <code>y</code> at that moment. Changing <code>x</code> afterwards does not change <code>y</code>.`},
 {id:"s1-4",review:["s1-1"],type:"code",title:"Three variables, one sentence",
  prompt:`<p>Store your name, your school and your favourite subject in three variables. Then print one sentence that uses all three.</p>`,
  starter:`# Make three variables, then print one sentence using all of them.\n`,
  tests:[{label:"Runs and prints a sentence",inputs:[],check:(p,v,c)=>assigns(c)<3?"Use at least three variables.":(p.trim().length<10?"Print a whole sentence.":true)}],
  hints:[`Start with lines like <code>school = "..."</code>, one for each thing.`,`<code>print()</code> can take several things separated by commas, mixing variables and text.`],
  answer:`name = "Alex"\nschool = "My School"\nsubject = "Computing"\nprint(name, "studies", subject, "at", school)`},
 {id:"s1-5",review:["s1-1"],type:"code",title:"Swap two variables",
  prompt:`<p>Swap the values of <code>a</code> and <code>b</code> using a third variable, so that <code>a</code> ends up as 7 and <code>b</code> as 3. Then print both.</p>`,
  starter:`a = 3\nb = 7\n# swap them here, then print a and b\n`,watch:["a","b"],
  tests:[{label:"a is 7 and b is 3",inputs:[],check:(p,v)=>v.a==="7"&&v.b==="3"?(hasNum(p,7)&&hasNum(p,3)?true:"Print a and b too."):`After your code, a is ${v.a} and b is ${v.b}.`}],
  hints:[`If you write <code>a = b</code> straight away, the old value of <code>a</code> is lost.`,`Save <code>a</code> into a third variable first, for example <code>temp = a</code>.`],
  answer:`a = 3\nb = 7\ntemp = a\na = b\nb = temp\nprint(a)\nprint(b)`},
 {id:"s1-6",review:["s1-2"],type:"code",title:"Silly sentence",
  prompt:`<p>Ask for an animal first, then an adjective. Print a silly sentence that uses both.</p>`,
  starter:`# Ask for an animal, then an adjective, then print a sentence.\n`,
  tests:[{label:"Uses an animal and an adjective",inputs:["zebra","purple"],check:p=>/zebra/.test(p)&&/purple/.test(p)?true:"Your sentence should include both answers."},
         {label:"Works with other answers",inputs:["owl","sleepy"],check:p=>/owl/.test(p)&&/sleepy/.test(p)?true:"Your sentence should include both answers."}],
  hints:[`Each <code>input("...")</code> goes into its own variable.`,`Then <code>print("The", adjective, animal, "ate my homework.")</code> style.`],
  answer:`animal = input("An animal: ")\nadjective = input("An adjective: ")\nprint("The", adjective, animal, "ate my homework.")`},
 {id:"s1-q",type:"quiz",title:"Session 1 quiz",items:[{t:"Assignment",r:"s1-1","q": "Which line stores the value 80 in a variable called <code>score</code>?", "o": ["score = 80", "80 = score", "score == 80", "store score 80"], "a": 0, "w": "<code>=</code> stores the value on the right under the name on the left."}, {t:"input()",r:"s1-2","q": "What does <code>input()</code> always give back?", "o": ["A whole number", "Text", "True or False", "Nothing"], "a": 1, "w": "Everything typed into <code>input()</code> is text, even digits."}, {t:"Assignment",r:"s1-1","q": "After <code>a = 4</code>, <code>b = a</code>, <code>a = 9</code>, what is <code>b</code>?", "o": ["4", "9", "13", "An error"], "a": 0, "w": "<code>b = a</code> copied 4 at that moment. Changing <code>a</code> later does not change <code>b</code>."}, {t:"Variable names",r:"s1-1","q": "Which is a valid variable name?", "o": ["2nd_score", "my score", "my_score", "my-score"], "a": 2, "w": "Names use letters, digits and underscores, with no spaces, and cannot start with a digit."}, {t:"Literals",r:"s1-1","q": "In <code>print(\"Hello,\", name)</code>, what is <code>\"Hello,\"</code>?", "o": ["A variable", "A literal", "A function", "An operator"], "a": 1, "w": "A literal is a value written straight into the code."}]}
]},
{name:"Numbers and conversion",short:"Numbers",steps:[
 L("s2-1","Numbers and operators",`<p>Python has whole numbers (<code>int</code>) and decimals (<code>float</code>).</p><div class="tablewrap"><table class="ref"><tr><th>Operator</th><th>Meaning</th><th>Example</th><th>Result</th></tr><tr><td><code>+ - *</code></td><td>add, subtract, multiply</td><td><code>6 * 7</code></td><td>42</td></tr><tr><td><code>/</code></td><td>divide, always a float</td><td><code>17 / 5</code></td><td>3.4</td></tr><tr><td><code>//</code></td><td>whole-number division</td><td><code>17 // 5</code></td><td>3</td></tr><tr><td><code>%</code></td><td>remainder</td><td><code>17 % 5</code></td><td>2</td></tr><tr><td><code>**</code></td><td>power</td><td><code>2 ** 3</code></td><td>8</td></tr></table></div><p>Run the examples and try your own numbers.</p>`,
 {code:`print(17 + 5)\nprint(17 / 5)\nprint(17 // 5)\nprint(17 % 5)\nprint(2 ** 3)\n`}),
 {id:"s2-2",topic:"Arithmetic operators",type:"drill",review:["s2-1"],title:"Predict the results",
  prompt:`<p>Work each one out in your head, then type what Python prints. Some have a blank: fill it so the code prints what is shown. Press <b>New questions</b> any time for a fresh set.</p>`,
  make:r=>{
    const a=r.int(13,59),b=r.int(3,9),q=r.pick([2,4,5]),fa=r.int(5,40)*q+r.int(1,q-1);
    const c=r.int(10,40),m=r.int(3,7),n=r.int(20,60),d=r.int(3,9);
    return [G3.predict(`print(${a} // ${b})`),G3.predict(`print(${a} % ${b})`),
      r.next()<.5?G3.predict(`print(${fa} / ${q})`):G3.predict(`print(${r.int(2,5)} ** ${r.int(2,3)})`),
      G3.blank(`print(__ % ${m})`,c),G3.blank(`print(${n} // __)`,d)];},
  why:`<code>//</code> keeps the whole part of a division and <code>%</code> keeps the remainder. <code>/</code> always gives a float.`},

 L("s2-3","Text is not a number",`<p><code>input()</code> always gives back text. Adding two pieces of text sticks them together instead of adding them. <code>int()</code> and <code>float()</code> convert text to numbers, and <code>str()</code> converts a number to text.</p><p>Run this and type 5 and 5.</p>`,
 {code:`a = input("First number: ")\nb = input("Second number: ")\nprint(a + b)\nprint(int(a) + int(b))\n`}),
 {id:"s2-4",review:["s2-3","s2-1"],type:"code",title:"Age calculator",
  prompt:`<p>Ask for the birth year first, then the current year. Print the age on one line and the age in 5 years on the next.</p>`,
  starter:`# Ask for birth year, then current year.\n# Print the age, then the age in 5 years.\n`,
  tests:[{label:"Born 2010, now 2026",inputs:["2010","2026"],check:p=>hasNum(p,16)&&hasNum(p,21)?true:"Expected 16 and 21 somewhere in the output."},
         {label:"Born 2000, now 2026",inputs:["2000","2026"],check:p=>hasNum(p,26)&&hasNum(p,31)?true:"Expected 26 and 31 somewhere in the output."}],
  hints:[`Convert each answer with <code>int(input(...))</code> so you can subtract.`,`age = now - birth. The age in 5 years is <code>age + 5</code>.`],
  answer:`birth = int(input("Birth year: "))\nnow = int(input("Current year: "))\nage = now - birth\nprint("Age:", age)\nprint("In 5 years:", age + 5)`},
 {id:"s2-5",review:["s2-1"],type:"code",title:"Minutes to hours",
  prompt:`<p>Ask for a number of minutes. Print only the hours and the leftover minutes, like <code>2 hours 15 minutes</code>.</p>`,
  starter:`# Ask for total minutes, then print hours and minutes.\n`,
  tests:[{label:"135 minutes",inputs:["135"],check:p=>{const n=nums(p);return n.length===2&&n[0]===2&&n[1]===15?true:"Expected 2 hours and 15 minutes. Print just those two numbers with words.";}},
         {label:"60 minutes",inputs:["60"],check:p=>{const n=nums(p);return n.length===2&&n[0]===1&&n[1]===0?true:"Expected 1 hours and 0 minutes.";}},
         {label:"45 minutes",inputs:["45"],check:p=>{const n=nums(p);return n.length===2&&n[0]===0&&n[1]===45?true:"Expected 0 hours and 45 minutes.";}}],
  hints:[`Two operators do all the work: <code>//</code> and <code>%</code>.`,`Hours are <code>total // 60</code>. Minutes left over are <code>total % 60</code>.`],
  answer:`total = int(input("Total minutes: "))\nprint(total // 60, "hours", total % 60, "minutes")`},
 L("s2-6","Rounding and square roots",`<p><code>round(x, 2)</code> rounds to 2 decimal places. Rounding up and down, and square roots, live in the <code>math</code> module. Use <code>import math</code> first, then <code>math.sqrt(16)</code>, <code>math.ceil(2.1)</code> and <code>math.floor(2.9)</code>.</p><div class="note">Surprise to try: <code>round(2.5)</code> gives 2 and <code>round(3.5)</code> gives 4. Python rounds exact halves to the nearest even number.</div>`,
 {code:`import math\nprint(round(3.14159, 2))\nprint(math.sqrt(16))\nprint(math.ceil(2.1))\nprint(math.floor(2.9))\nprint(round(2.5))\nprint(round(3.5))\n`}),
 {id:"s2-7",review:["s2-6","s2-3"],type:"code",title:"Square root",
  prompt:`<p>Ask for a number and print its square root rounded to 2 decimal places.</p>`,
  starter:`import math\n# Ask for a number, print its square root to 2 decimal places.\n`,
  tests:[{label:"Square root of 16",inputs:["16"],check:p=>hasNum(p,4)?true:"Expected 4 (or 4.0)."},
         {label:"Square root of 2",inputs:["2"],check:p=>/(^|[^\d])1\.41(?!\d)/.test(p)?true:"Expected 1.41, rounded to 2 decimal places."}],
  hints:[`Use <code>float(input(...))</code> so decimals work.`,`<code>round(math.sqrt(n), 2)</code>`],
  answer:`import math\nn = float(input("Number: "))\nprint(round(math.sqrt(n), 2))`},
 {id:"s2-8",review:["s2-3","s2-6"],type:"code",title:"Discount calculator",
  prompt:`<p>Ask for a price first, then a discount percentage. Print the final price rounded to 2 decimal places.</p>`,
  starter:`# Ask for the price, then the discount %.\n# Print the final price to 2 decimal places.\n`,
  tests:[{label:"80 with 25% off",inputs:["80","25"],check:p=>hasNum(p,60)?true:"Expected 60."},
         {label:"19.99 with 10% off",inputs:["19.99","10"],check:p=>/(^|[^\d])17\.99(?!\d)/.test(p)?true:"Expected 17.99, rounded to 2 decimal places."},
         {label:"50 with 0% off",inputs:["50","0"],check:p=>hasNum(p,50)?true:"Expected 50."}],
  hints:[`The discount amount is <code>price * discount / 100</code>.`,`Final price is the price minus the discount amount. Round that last number.`],
  answer:`price = float(input("Price: "))\ndiscount = float(input("Discount %: "))\nfinal = price - price * discount / 100\nprint("Final price:", round(final, 2))`},
 {id:"s2-9",review:["s2-3"],type:"fields",title:"Text times a number",optional:true,
  prompt:`<p>One more prediction, just for fun. What do these print?</p>`,
  items:[{label:`print("5" * 3)`,answer:["555"]},{label:"print(5 * 3)",answer:["15"]}],
  why:`Multiplying text repeats it, so <code>"5" * 3</code> is <code>555</code>. The same symbol does different things on different types.`},
 {id:"s2-q",type:"quiz",title:"Session 2 quiz",items:[{t:"Arithmetic operators",r:"s2-1","q": "What is <code>17 % 5</code>?", "o": ["3", "2", "3.4", "12"], "a": 1, "w": "<code>%</code> gives the remainder. 17 = 3 &times; 5 + 2."}, {t:"Data types",r:"s2-1","q": "What type of value is <code>17 / 5</code>?", "o": ["int", "float", "str", "bool"], "a": 1, "w": "The <code>/</code> operator always gives a float, here 3.4."}, {t:"Text and numbers",r:"s2-3","q": "What does <code>\"5\" + \"5\"</code> give?", "o": ["10", "55", "5", "An error"], "a": 1, "w": "Adding two pieces of text sticks them together."}, {t:"Type conversion",r:"s2-3","q": "Which turns the text from <code>input()</code> into a whole number?", "o": ["str()", "int()", "round()", "print()"], "a": 1, "w": "<code>int()</code> converts text such as \"14\" into the number 14."}, {t:"round()",r:"s2-6","q": "What does <code>round(7.846, 1)</code> give?", "o": ["7.8", "7.9", "8", "7.85"], "a": 0, "w": "One decimal place, and the next digit (4) is below 5, so it stays 7.8."}]}
]},
{name:"Making decisions",short:"Decisions",steps:[
 L("s3-1","True, False and comparisons",`<p>A comparison gives <code>True</code> or <code>False</code>. The comparison signs are <code>==</code> (equal), <code>!=</code> (not equal), <code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code> and <code>&gt;=</code>. Remember: <code>=</code> stores a value, <code>==</code> asks a question.</p><div class="tablewrap"><table class="ref"><tr><th>A</th><th>B</th><th>A and B</th><th>A or B</th><th>not A</th></tr><tr><td>True</td><td>True</td><td>True</td><td>True</td><td>False</td></tr><tr><td>True</td><td>False</td><td>False</td><td>True</td><td>False</td></tr><tr><td>False</td><td>True</td><td>False</td><td>True</td><td>True</td></tr><tr><td>False</td><td>False</td><td>False</td><td>False</td><td>True</td></tr></table></div>`,
 {code:`print(5 > 3 and 2 > 4)\nprint(not (3 == 3))\nprint(10 % 2 == 0 or 7 < 1)\n`}),
 {id:"s3-2",review:["s3-1"],type:"fields",title:"True or False?",
  prompt:`<p>Decide before running anything. Type True or False.</p>`,
  items:[{label:"5 > 3 and 2 > 4",answer:["false"]},{label:"not (3 == 3)",answer:["false"]},{label:"10 % 2 == 0 or 7 < 1",answer:["true"]}],
  why:`<code>and</code> needs both sides True. <code>or</code> needs only one. <code>not</code> flips the answer.`},
 L("s3-3","if, elif and else",`<p>An <code>if</code> block runs only when its condition is <code>True</code>. Python checks from the top and stops at the first one that is True, so <b>order matters</b>.</p><ul><li>End each <code>if</code>, <code>elif</code> and <code>else</code> line with a colon.</li><li>Indent the code inside by four spaces.</li></ul><p>Try marks of 90, 65 and 20.</p>`,
 {code:`mark = int(input("Mark: "))\nif mark >= 75:\n    print("A")\nelif mark >= 60:\n    print("B")\nelse:\n    print("Needs work")\n`}),
 {id:"s3-4",type:"flow",svg:FLOW,title:"Draw it as a flowchart",
  body:`<p>This flowchart is the program you just ran. Each decision diamond is one <code>if</code> or <code>elif</code>, with a yes exit and a no exit.</p>`,
  after:`<p>Shapes: rounded box for start and end, slanted box for input or output, diamond for a yes/no decision.</p>`,
  tick:`I drew a flowchart for the ticket pricer on paper before coding it (the next-but-one exercise).`},
 {id:"s3-5",review:["s3-3","s3-1"],type:"code",title:"Positive, negative or zero",
  prompt:`<p>Ask for a number. Print <code>positive</code>, <code>negative</code> or <code>zero</code>.</p>`,
  starter:`# Ask for a number and say which kind it is.\n`,
  tests:[{label:"5",inputs:["5"],check:p=>low(p)==="positive"?true:"Expected: positive"},
         {label:"-3",inputs:["-3"],check:p=>low(p)==="negative"?true:"Expected: negative"},
         {label:"0",inputs:["0"],check:p=>low(p)==="zero"?true:"Expected: zero"}],
  hints:[`You need <code>if</code>, <code>elif</code> and <code>else</code>.`,`Check zero with <code>==</code>, not <code>=</code>.`],
  answer:`n = float(input("Number: "))\nif n > 0:\n    print("positive")\nelif n < 0:\n    print("negative")\nelse:\n    print("zero")`},
 {id:"s3-6",review:["s3-3"],type:"code",title:"Ticket pricer",
  prompt:`<p>Ask for an age. Print exactly one of: <code>Free</code> (under 7), <code>Child</code> (7 to 12), <code>Adult</code> (13 to 59) or <code>Senior</code> (60 and above).</p>`,
  starter:`# Ask for an age and print the ticket type.\n`,
  tests:[[5,"free"],[7,"child"],[12,"child"],[13,"adult"],[59,"adult"],[60,"senior"]].map(([a,w])=>({label:`Age ${a}`,inputs:[String(a)],check:p=>low(p)===w?true:`Expected: ${w[0].toUpperCase()+w.slice(1)}`})),
  hints:[`Test the smallest group first: <code>if age &lt; 7</code>.`,`Each <code>elif</code> only runs if the ones above were False, so you only need an upper limit.`],
  answer:`age = int(input("Age: "))\nif age < 7:\n    print("Free")\nelif age <= 12:\n    print("Child")\nelif age <= 59:\n    print("Adult")\nelse:\n    print("Senior")`},
 {id:"s3-7",review:["s3-1","s3-3"],type:"code",title:"Login check",
  prompt:`<p>Ask for a username first, then a password. Print <code>Welcome</code> only if the username is <code>alex</code> and the password is <code>py123</code>. Otherwise print something else.</p>`,
  starter:`# Ask for a username, then a password.\n`,
  tests:[{label:"Correct login",inputs:["alex","py123"],check:p=>/welcome/i.test(p)?true:"Expected Welcome."},
         {label:"Wrong password",inputs:["alex","wrong"],check:p=>/welcome/i.test(p)?"Welcome should not show for a wrong password.":true},
         {label:"Wrong username",inputs:["bob","py123"],check:p=>/welcome/i.test(p)?"Welcome should not show for a wrong username.":true}],
  hints:[`Join the two checks with <code>and</code>.`,`Compare text with <code>==</code> and put the text in quotes.`],
  answer:`user = input("Username: ")\npw = input("Password: ")\nif user == "alex" and pw == "py123":\n    print("Welcome")\nelse:\n    print("Access denied")`},
 {id:"s3-8",review:["s3-3","s3-4"],type:"code",title:"Grade checker",
  prompt:`<p>Ask for a mark. Print exactly one of: <code>A</code> (75 and above), <code>B</code> (60 to 74), <code>C</code> (50 to 59) or <code>Needs work</code> (below 50). Draw the flowchart first.</p>`,
  starter:`# Ask for a mark and print the grade.\n`,
  tests:[[80,"a"],[75,"a"],[74,"b"],[60,"b"],[59,"c"],[50,"c"],[49,"needs work"]].map(([m,w])=>({label:`Mark ${m}`,inputs:[String(m)],check:p=>low(p)===w?true:`Expected: ${w==="needs work"?"Needs work":w.toUpperCase()}`})),
  hints:[`Start from the highest grade and work down, one <code>elif</code> per boundary.`,`Use <code>&gt;=</code> so 75 itself counts as an A.`],
  answer:`mark = int(input("Mark: "))\nif mark >= 75:\n    print("A")\nelif mark >= 60:\n    print("B")\nelif mark >= 50:\n    print("C")\nelse:\n    print("Needs work")`},
 {id:"s3-9",review:["s3-1","s2-1"],type:"code",title:"Leap year",optional:true,
  prompt:`<p>Stretch. Ask for a year and print <code>Leap year</code> or <code>Not a leap year</code>. A year is a leap year when divisible by 4, except years divisible by 100, unless they are also divisible by 400.</p>`,
  starter:`# Ask for a year and say whether it is a leap year.\n`,
  tests:[[2024,"leap year"],[2023,"not a leap year"],[1900,"not a leap year"],[2000,"leap year"]].map(([y,w])=>({label:`Year ${y}`,inputs:[String(y)],check:p=>low(p)===w?true:`Expected: ${w[0].toUpperCase()+w.slice(1)}`})),
  hints:[`Divisible by 4 is <code>year % 4 == 0</code>.`,`Use brackets to group the "except" part: <code>(year % 100 != 0 or year % 400 == 0)</code>.`],
  answer:`year = int(input("Year: "))\nif year % 4 == 0 and (year % 100 != 0 or year % 400 == 0):\n    print("Leap year")\nelse:\n    print("Not a leap year")`},
 {id:"s3-q",type:"quiz",title:"Session 3 quiz",items:[{t:"Comparison",r:"s3-1","q": "Which sign asks &ldquo;are these two values equal?&rdquo;", "o": ["=", "==", "!=", "=>"], "a": 1, "w": "<code>==</code> compares. A single <code>=</code> stores a value."}, {t:"Boolean logic",r:"s3-1","q": "What does <code>not (3 == 3)</code> give?", "o": ["True", "False", "3", "An error"], "a": 1, "w": "<code>3 == 3</code> is True, and <code>not</code> flips it to False."}, {t:"Boolean logic",r:"s3-1","q": "What does <code>4 > 2 and 3 > 5</code> give?", "o": ["True", "False", "Both", "An error"], "a": 1, "w": "<code>and</code> needs both sides True, and <code>3 > 5</code> is False."}, {t:"if, elif, else",r:"s3-3","q": "With <code>mark = 70</code>, this prints what?<br><code>if mark >= 50: print(\"Pass\")</code><br><code>elif mark >= 60: print(\"Merit\")</code>", "o": ["Pass", "Merit", "Both", "Nothing"], "a": 0, "w": "Python stops at the first True condition. 70 is at least 50, so the elif never runs."}, {t:"if, elif, else",r:"s3-3","q": "What must the end of an <code>if</code> line have?", "o": ["A colon", "A semicolon", "A closing bracket", "A full stop"], "a": 0, "w": "<code>if</code>, <code>elif</code> and <code>else</code> lines all end with a colon."}]}
]},
{name:"Debug and challenge",short:"Debug",steps:[
 L("s4-1","Three kinds of bug",`<p>Every bug is one of three kinds.</p><ul><li><b>Syntax error:</b> Python cannot read the line, so nothing runs.</li><li><b>Run-time error:</b> the program starts, then crashes on a line.</li><li><b>Logic error:</b> it runs without any error but gives the wrong answer. These are the sneaky ones.</li></ul><p>Read the error message first. It names a line number and a kind of error.</p>`),
 {id:"s4-2",review:["s4-1","s1-2"],type:"code",title:"Bug A",
  prompt:`<p>Fix this program so it prints a greeting that includes the name. What kind of error is it?</p>`,
  starter:`name = input("Name: ")\nprint("Hi " name)\n`,
  tests:[{label:"Greets Alex",inputs:["Alex"],check:p=>/hi/i.test(p)&&/alex/i.test(p)?true:"Print Hi followed by the name."}],
  hints:[`Run it and read the message. Something is missing between two things in <code>print()</code>.`],
  answer:`name = input("Name: ")\nprint("Hi", name)`},
 {id:"s4-3",review:["s4-1","s2-3"],type:"code",title:"Bug B",
  prompt:`<p>This should print the age plus one. It crashes. Fix it. What kind of error is it?</p>`,
  starter:`age = input("Age: ")\nprint(age + 1)\n`,
  tests:[{label:"Age 14 gives 15",inputs:["14"],check:p=>hasNum(p,15)?true:"Expected 15."},
         {label:"Age 9 gives 10",inputs:["9"],check:p=>hasNum(p,10)?true:"Expected 10."}],
  hints:[`Remember what <code>input()</code> gives back.`],
  answer:`age = int(input("Age: "))\nprint(age + 1)`},
 {id:"s4-4",review:["s4-1","s3-3"],type:"code",title:"Bug C",
  prompt:`<p>This runs with no error, but a mark of 80 never prints Distinction. Fix it so 75 and above is <code>Distinction</code>, 50 to 74 is <code>Pass</code> and below 50 is <code>Fail</code>.</p>`,
  starter:`mark = int(input("Mark: "))\nif mark >= 50:\n    print("Pass")\nelif mark >= 75:\n    print("Distinction")\nelse:\n    print("Fail")\n`,
  tests:[[80,"distinction"],[75,"distinction"],[60,"pass"],[50,"pass"],[30,"fail"]].map(([m,w])=>({label:`Mark ${m}`,inputs:[String(m)],check:p=>low(p)===w?true:`Expected: ${w[0].toUpperCase()+w.slice(1)}`})),
  hints:[`With a mark of 80, which condition does Python meet first?`,`Put the strictest condition first.`],
  answer:`mark = int(input("Mark: "))\nif mark >= 75:\n    print("Distinction")\nelif mark >= 50:\n    print("Pass")\nelse:\n    print("Fail")`},
 {id:"s4-5",review:["s3-3","s2-6"],type:"code",title:"Challenge A: discount shop",optional:true,
  prompt:`<p>No hints needed. Ask for a price, then ask <code>Member? (yes/no)</code>. Members get 10% off. If the price after that is above 100, take a further 5 off. Print what to pay, rounded to 2 decimal places. Do A or B, or both.</p>`,
  starter:`# Discount shop\n`,
  tests:[{label:"100, member",inputs:["100","yes"],check:p=>hasNum(p,90)?true:"Expected 90."},
         {label:"200, not a member",inputs:["200","no"],check:p=>hasNum(p,195)?true:"Expected 195."},
         {label:"120, member",inputs:["120","yes"],check:p=>hasNum(p,103)?true:"Expected 103."},
         {label:"50, not a member",inputs:["50","no"],check:p=>hasNum(p,50)?true:"Expected 50."}],
  hints:[`Do the member discount first, then test the new price for the extra 5 off.`,`Two separate <code>if</code> blocks work better than one <code>if/elif</code> here.`],
  answer:`price = float(input("Price: "))\nmember = input("Member? (yes/no): ")\nif member == "yes":\n    price = price * 0.9\nif price > 100:\n    price = price - 5\nprint("Pay:", round(price, 2))`},
 {id:"s4-6",review:["s3-3","s3-1"],type:"code",title:"Challenge B: grade report",optional:true,
  prompt:`<p>Ask for a name, then a mark. If the mark is below 0 or above 100, print <code>Invalid mark</code>. Otherwise print the name and the grade from Session 3 (A, B, C or Needs work).</p>`,
  starter:`# Grade report\n`,
  tests:[{label:"Ana, 80",inputs:["Ana","80"],check:p=>/Ana/.test(p)&&/(^|\W)A(\W|$)/.test(p)?true:"Expected the name and the grade A."},
         {label:"Ana, 60",inputs:["Ana","60"],check:p=>/Ana/.test(p)&&/(^|\W)B(\W|$)/.test(p)?true:"Expected the name and the grade B."},
         {label:"Ana, 40",inputs:["Ana","40"],check:p=>/Ana/.test(p)&&/needs work/i.test(p)?true:"Expected the name and Needs work."},
         {label:"Ana, 120",inputs:["Ana","120"],check:p=>/invalid mark/i.test(p)?true:"Expected Invalid mark."},
         {label:"Ana, -5",inputs:["Ana","-5"],check:p=>/invalid mark/i.test(p)?true:"Expected Invalid mark."}],
  hints:[`Check for an invalid mark first, then grade the valid ones in the <code>else</code> part.`],
  answer:`name = input("Name: ")\nmark = int(input("Mark: "))\nif mark < 0 or mark > 100:\n    print("Invalid mark")\nelif mark >= 75:\n    print(name, "A")\nelif mark >= 60:\n    print(name, "B")\nelif mark >= 50:\n    print(name, "C")\nelse:\n    print(name, "Needs work")`},
 {id:"s4-q",type:"quiz",title:"Session 4 quiz",items:[{t:"Kinds of error",r:"s4-1","q": "A program starts, prints two lines, then crashes with a TypeError on line 3. What kind of error is it?", "o": ["Syntax", "Run-time", "Logic", "None"], "a": 1, "w": "A run-time error happens while the program is running. A syntax error stops it from starting."}, {t:"Kinds of error",r:"s4-1","q": "A program runs with no error but prints the wrong answer. What kind of error is it?", "o": ["Syntax", "Run-time", "Logic", "Hardware"], "a": 2, "w": "Logic errors give no message, so you find them by checking results."}, {t:"Kinds of error",r:"s4-1","q": "A line is missing its closing quote. What kind of error is it?", "o": ["Syntax", "Run-time", "Logic", "None"], "a": 0, "w": "Python cannot read the line, so it refuses to run the program."}, {t:"Test cases","q": "A program passes marks of 50 or more. Which test input is a boundary case?", "o": ["50", "75", "99", "abc"], "a": 0, "w": "Boundary tests sit right on the edge, such as 50 and 49. The text &ldquo;abc&rdquo; is an error case."}, {t:"Trace tables","q": "What is a trace table used for?", "o": ["Recording variable values at each step of a manual dry run", "Making the program faster", "Formatting the output", "Drawing a flowchart"], "a": 0, "w": "You step through the code by hand and write down each variable after each line."}]},
 {id:"s4-7",type:"checklist",title:"How did that go?",
  body:`<p>Tick what you did on your own.</p>`,
  items:["I converted input to the right type before calculating","I picked the right operator without looking it up","I put my elif conditions in a sensible order","I read an error message and fixed the line it pointed to","I finished a challenge with no more than two hints"],
  end:`<p>If you needed a lot of hints, go back through Sessions 2 and 3 again before starting loops. That is normal and worth doing.</p>`}
]}
]
});
G3.tag(G3.units[G3.units.length-1],{
  "s1-1":["2.3.1","2.3.2"],"s1-2":["2.3.3"],"s1-3":["2.3.1","2.3.3"],"s1-4":["2.3.1","2.3.3"],"s1-5":["2.3.1"],"s1-6":["2.3.3","2.3.8"],
  "s1-q":["2.3.1","2.3.2","2.3.3"],
  "s2-1":["2.3.7"],"s2-2":["2.3.7"],"s2-3":["2.3.7","2.3.8"],"s2-4":["2.3.3","2.3.7"],"s2-5":["2.3.7"],"s2-6":["2.3.5","2.3.7"],
  "s2-7":["2.3.5","2.3.7"],"s2-8":["2.3.7"],"s2-9":["2.3.8"],"s2-q":["2.3.7","2.3.8"],
  "s3-1":["2.3.6"],"s3-2":["2.3.6"],"s3-3":["2.3.11"],"s3-4":["2.2.1","2.3.11"],"s3-5":["2.3.11"],"s3-6":["2.3.11"],
  "s3-7":["2.3.6","2.3.11"],"s3-8":["2.3.11"],"s3-9":["2.3.6","2.3.11"],"s3-q":["2.3.6","2.3.11"],
  "s4-1":["2.4.8"],"s4-2":["2.4.3","2.4.8"],"s4-3":["2.4.3","2.4.8"],"s4-4":["2.4.3","2.4.8"],"s4-5":["2.3.11","2.5.2"],"s4-6":["2.3.11","2.5.2"],
  "s4-q":["2.4.1","2.4.8","2.4.9"]
});
})();
