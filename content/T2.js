// Unit T2: binary, denary and hexadecimal (syllabus 1.2.1, 1.2.2). The root of the theory units:
// two's complement (T3), data units (T1), logic gates (T4) and addresses in networks (T6) build on it.
// Done when: converts between the three bases both ways without a calculator and can describe
// the method in words, as Paper 1 asks. Step ids start with t2.
(function(){
const {L,nums}=G3;
const py=s=>s.replace(/^\n/,"");
const snip=s=>`<pre class="snip">${s}</pre>`;
const lastLine=p=>{const ls=p.trim().split("\n");return ls[ls.length-1].trim();};

const bin=(n,w)=>n.toString(2).padStart(w||0,"0");
const hex=n=>n.toString(16).toUpperCase();
const sp=b=>b.replace(/\B(?=(.{4})+$)/g," ");      // 10110110 -> 1011 0110, 1001001 -> 100 1001 (fours from the right)
const code=s=>`<code>${s}</code>`;
// The worked method for each kind of conversion, shown with the answer.
const howToDen=b=>{const bits=b.split("");const parts=bits.map((d,i)=>d==="1"?2**(bits.length-1-i):0).filter(Boolean);
  return `Add the place values under each 1: ${parts.join(" + ")} = ${parts.reduce((a,x)=>a+x,0)}.`;};
const howToBin=n=>{const parts=[];let r=n;for(let p=2**Math.floor(Math.log2(n));p>=1;p/=2)if(r>=p){parts.push(p);r-=p;}
  return `${n} = ${parts.join(" + ")}, so put a 1 under each of those place values.`;};
const howHexDen=h=>{const ds=h.split("").map(c=>parseInt(c,16));
  return ds.length===1?`${h} is ${ds[0]}.`:`${h[0]} is ${ds[0]}, ${h[1]} is ${ds[1]}: ${ds[0]} × 16 + ${ds[1]} = ${ds[0]*16+ds[1]}.`;};
const howDenHex=n=>`${n} ÷ 16 = ${Math.floor(n/16)} remainder ${n%16}, so the digits are ${hex(Math.floor(n/16))} and ${hex(n%16)}.`;
const howBinHex=b=>{const g=b.padStart(Math.ceil(b.length/4)*4,"0").match(/.{4}/g);
  return `Split into groups of four from the right: ${g.join(" ")} → ${g.map(x=>hex(parseInt(x,2))).join(" ")}.`;};
const howHexBin=h=>`Each hex digit becomes four bits: ${h.split("").map(c=>`${c} → ${bin(parseInt(c,16),4)}`).join(", ")}.`;

// Question makers, shared by the drills below. Each answer is cross-checked in Python by the checker.
const Q={
  toDen:(b)=>G3.ask(`Convert the binary number ${code(sp(b))} to denary.`,parseInt(b,2),"num",`print(int("${b}", 2))`,howToDen(b)),
  toBin:(n,w)=>G3.ask(`Convert ${n} to binary${w?` as ${w} bits`:""}.`,bin(n,w),"bin",`print(format(${n}, "${w?"0"+w:""}b"))`,howToBin(n)),
  hexToDen:(h)=>G3.ask(`Convert the hexadecimal number ${code(h)} to denary.`,parseInt(h,16),"num",`print(int("${h}", 16))`,howHexDen(h)),
  denToHex:(n)=>G3.ask(`Convert ${n} to hexadecimal.`,hex(n),"hex",`print(format(${n}, "X"))`,howDenHex(n)),
  binToHex:(b)=>G3.ask(`Convert the binary number ${code(sp(b))} to hexadecimal.`,hex(parseInt(b,2)),"hex",`print(format(int("${b}", 2), "X"))`,howBinHex(b)),
  hexToBin:(h)=>G3.ask(`Convert the hexadecimal number ${code(h)} to binary.`,bin(parseInt(h,16),h.length*4),"bin",`print(format(int("${h}", 16), "b"))`,howHexBin(h)),
  most:(w)=>G3.ask(`What is the largest denary number that ${w} bits can hold?`,2**w-1,"num",`print(2 ** ${w} - 1)`,`${w} ones: 2<sup>${w}</sup> − 1 = ${2**w-1}.`),
  values:(w)=>G3.ask(`How many different values can ${w} bits hold?`,2**w,"num",`print(2 ** ${w})`,`Each extra bit doubles the count: 2<sup>${w}</sup> = ${2**w}.`),
};
const randBin=(r,w)=>bin(r.int(2**(w-1),2**w-1));   // w bits, leading 1
const randHex=r=>hex(r.int(17,255)).padStart(2,"0");

const PLACES=`<div class="tablewrap"><table class="ref"><tr><th>Value</th><td>128</td><td>64</td><td>32</td><td>16</td><td>8</td><td>4</td><td>2</td><td>1</td></tr><tr><th>Power</th><td>2<sup>7</sup></td><td>2<sup>6</sup></td><td>2<sup>5</sup></td><td>2<sup>4</sup></td><td>2<sup>3</sup></td><td>2<sup>2</sup></td><td>2<sup>1</sup></td><td>2<sup>0</sup></td></tr><tr><th>Bits</th><td>1</td><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td><td>1</td><td>0</td></tr></table></div>`;
const NIBBLES=`<div class="tablewrap"><table class="ref"><tr><th>Hex</th><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td></tr><tr><th>Binary</th><td>0000</td><td>0001</td><td>0010</td><td>0011</td><td>0100</td><td>0101</td><td>0110</td><td>0111</td></tr><tr><th>Hex</th><td>8</td><td>9</td><td>A</td><td>B</td><td>C</td><td>D</td><td>E</td><td>F</td></tr><tr><th>Binary</th><td>1000</td><td>1001</td><td>1010</td><td>1011</td><td>1100</td><td>1101</td><td>1110</td><td>1111</td></tr><tr><th>Denary</th><td colspan="8">A = 10, B = 11, C = 12, D = 13, E = 14, F = 15</td></tr></table></div>`;

G3.units.push({id:"T2",sessions:[
{name:"Counting in binary",short:"Binary",steps:[
 L("t2s1-1","Everything is ones and zeros",`<p>Inside a computer, every number, letter, picture and sound is stored as <b>bits</b>. A bit has only two states, like a switch that is off or on, and we write them as <b>0</b> and <b>1</b>. Two states are easy to build reliably in electronics, which is why computers count in <b>binary</b> (base 2) instead of the <b>denary</b> (base 10) we use.</p><p>Each extra bit doubles the number of patterns:</p><ul><li>1 bit: 0, 1 (2 patterns)</li><li>2 bits: 00, 01, 10, 11 (4 patterns)</li><li>3 bits: 8 patterns, from 000 to 111</li></ul><p>So <i>n</i> bits give 2<sup><i>n</i></sup> patterns. Counting from 0, they hold the numbers 0 to 2<sup><i>n</i></sup> − 1. Eight bits (a <b>byte</b>) hold 0 to 255.</p>`),
 L("t2s1-2","Place values",`<p>In denary each place is worth ten times the one to its right: ones, tens, hundreds. In binary each place is worth <b>twice</b> the one to its right.</p>${PLACES}<p>To turn binary into denary, add up the place values that have a 1 under them:</p><p>${code("1011 0110")} = 128 + 32 + 16 + 4 + 2 = <b>182</b></p><div class="note">Write the place values above the bits first. Most mistakes come from lining them up wrongly, so start from 1 on the right.</div><p>Python can check your working: <code>int("10110110", 2)</code> reads text as a base 2 number.</p>`,
 {code:py(`
print(int("10110110", 2))
print(int("1011", 2))
print(2 ** 8 - 1)
`)}),
 {id:"t2s1-3",type:"drill",topic:"Binary to denary",outcomes:["1.2.1","1.2.2"],review:["t2s1-2"],title:"Binary to denary",
  prompt:`<p>Work each one out on paper, then type the denary number. Press <b>New questions</b> for a fresh set.</p>`,
  make:r=>[Q.toDen(randBin(r,4)),Q.toDen(randBin(r,5)),Q.toDen(randBin(r,8)),Q.toDen(randBin(r,8)),
    r.next()<.5?Q.most(r.pick([4,5,6,7,8,10,16])):Q.values(r.pick([3,4,5,6,8,10]))],
  why:`Each 1 adds its place value; a 0 adds nothing.`},
 {id:"t2s1-q",type:"quiz",title:"Session 1 quiz",items:[
  {t:"Bits",r:"t2s1-1",q:"Why do computers store data in binary?",o:["Binary numbers are shorter","Their circuits only need to tell two states apart, which is simple and reliable","Binary was invented by computer makers","Denary cannot store large numbers"],a:1,w:"Two states (off and on) are easy to build and hard to confuse, even with electrical noise."},
  {t:"Bits",r:"t2s1-1",q:"How many different patterns can 4 bits make?",o:["4","8","15","16"],a:3,w:"2 × 2 × 2 × 2 = 16, from 0000 to 1111."},
  {t:"Place values",r:"t2s1-2",q:"In an 8-bit number, what is the place value of the leftmost bit?",o:["8","64","128","256"],a:2,w:"From the right: 1, 2, 4, 8, 16, 32, 64, 128."},
  {t:"Binary to denary",r:"t2s1-2",q:"What is <code>0001 0001</code> in denary?",o:["2","11","17","34"],a:2,w:"16 + 1 = 17."},
  {t:"Place values",r:"t2s1-2",q:"Adding a 0 to the right of a binary number (1011 becomes 10110) does what to its value?",o:["Adds 1","Doubles it","Multiplies it by 10","Nothing"],a:1,w:"Every bit moves to a place worth twice as much, so the value doubles: 11 becomes 22."}]}
]},

{name:"Denary to binary",short:"To binary",steps:[
 L("t2s2-1","Take away the place values",`<p>To turn a denary number into binary, work from the biggest place value down. For each one, ask: <i>does it fit into what is left?</i> If yes, write 1 and take it away. If no, write 0.</p><p>Converting <b>75</b>:</p><div class="tablewrap"><table class="ref"><tr><th>Value</th><td>64</td><td>32</td><td>16</td><td>8</td><td>4</td><td>2</td><td>1</td></tr><tr><th>Left</th><td>75</td><td>11</td><td>11</td><td>11</td><td>3</td><td>3</td><td>1</td></tr><tr><th>Bit</th><td>1</td><td>0</td><td>0</td><td>1</td><td>0</td><td>1</td><td>1</td></tr></table></div><p>So 75 = 64 + 8 + 2 + 1 = <b>1001011</b>. As 8 bits, add a 0 at the front: <b>0100 1011</b>.</p><div class="note">Check by converting back: the place values under the 1s should add up to the number you started with.</div>`),
 L("t2s2-2","Or keep dividing by 2",`<p>A second method works for any size of number. Divide by 2 and write down the remainder. Keep dividing the answer until you reach 0. The remainders, read from the <b>last to the first</b>, are the binary number.</p><div class="tablewrap"><table class="ref"><tr><th>Divide</th><th>Answer</th><th>Remainder</th></tr><tr><td>75 ÷ 2</td><td>37</td><td>1</td></tr><tr><td>37 ÷ 2</td><td>18</td><td>1</td></tr><tr><td>18 ÷ 2</td><td>9</td><td>0</td></tr><tr><td>9 ÷ 2</td><td>4</td><td>1</td></tr><tr><td>4 ÷ 2</td><td>2</td><td>0</td></tr><tr><td>2 ÷ 2</td><td>1</td><td>0</td></tr><tr><td>1 ÷ 2</td><td>0</td><td>1</td></tr></table></div><p>Reading up: <b>1001011</b>, the same answer.</p><p>Exam questions often ask you to <b>describe the technique</b>. A good answer names the steps in order: <i>“Divide the number by 2 and record the remainder. Repeat with the result until it is 0. The remainders read from last to first give the binary number.”</i></p>`,
 {code:py(`
n = 75
print(n // 2, n % 2)
print(format(75, "b"))
print(format(75, "08b"))
`)}),
 {id:"t2s2-3",type:"drill",topic:"Denary to binary",outcomes:["1.2.1","1.2.2"],review:["t2s2-1","t2s2-2"],title:"Denary to binary",
  prompt:`<p>Use either method. Leading zeros are fine. Press <b>New questions</b> for a fresh set.</p>`,
  make:r=>[Q.toBin(r.int(5,15)),Q.toBin(r.int(17,31)),Q.toBin(r.int(33,127)),Q.toBin(r.int(129,255)),Q.toBin(r.int(3,60),8)],
  why:`Convert one back to check: the place values under the 1s add up to the number.`},
 {id:"t2s2-4",review:["t2s2-2","w2s2-1"],type:"code",title:"Make Python do the dividing",optional:true,outcomes:["1.2.2","2.3.12"],
  prompt:`<p>Write a program that asks for a positive whole number and prints it in binary, using the dividing method: no <code>bin()</code> or <code>format()</code>.</p><p>Build the answer as a string. Each new remainder goes on the <b>front</b>: <code>bits = str(n % 2) + bits</code>.</p>`,
  starter:`n = int(input("Number: "))\nbits = ""\n# keep dividing by 2 while n is above 0\n\nprint(bits)\n`,
  tests:[["75","1001011"],["8","1000"],["1","1"],["255","11111111"]].map(([n,want])=>({label:`Typed ${n}`,inputs:[n],check:p=>lastLine(p)===want?true:`Expected ${want} on the last line.`})),
  hints:[`Use <code>while n &gt; 0:</code>. Inside it, add the remainder to the front of <code>bits</code>, then divide.`,`Divide with <code>n = n // 2</code>, so <code>n</code> is a whole number each time.`],
  answer:py(`
n = int(input("Number: "))
bits = ""
while n > 0:
    bits = str(n % 2) + bits
    n = n // 2
print(bits)
`)},
 {id:"t2s2-q",type:"quiz",title:"Session 2 quiz",items:[
  {t:"Denary to binary",r:"t2s2-1",q:"What is 13 in binary?",o:["1011","1101","1110","0111"],a:1,w:"13 = 8 + 4 + 1."},
  {t:"Denary to binary",r:"t2s2-1",q:"What is 64 in 8-bit binary?",o:["0100 0000","0010 0000","1000 0000","0110 0100"],a:0,w:"64 is one place value on its own: the seventh bit from the right."},
  {t:"Describing the method",r:"t2s2-2",q:"In the dividing method, which way do you read the remainders?",o:["First to last","Last to first","Largest to smallest","It does not matter"],a:1,w:"The first remainder is the 1s bit, so it goes on the right. Read from the last remainder to the first."},
  {t:"Bits",r:"t2s1-1",q:"What is the smallest number of bits needed to store 200?",o:["7","8","9","200"],a:1,w:"7 bits hold up to 127 and 8 bits hold up to 255."},
  {t:"Place values",r:"t2s1-2",q:"How can you tell a binary number is odd?",o:["It has more 1s than 0s","Its leftmost bit is 1","Its rightmost bit is 1","It has an odd number of bits"],a:2,w:"Every place value except the 1s place is even, so the last bit decides odd or even."}]}
]},

{name:"Hexadecimal",short:"Hex",steps:[
 L("t2s3-1","Base 16",`<p><b>Hexadecimal</b> (hex) has sixteen digits: 0 to 9, then A to F for 10 to 15. Its place values go up in sixteens: ones, then sixteens, then 256s.</p><p>${code("2F")} = 2 × 16 + 15 = <b>47</b></p><p>To go the other way, divide by 16: 47 ÷ 16 = 2 remainder 15, so the digits are 2 and F.</p><p>Why bother? One hex digit stands for exactly four bits, so a long binary number shrinks to a quarter of the length and is much easier for people to read, type and check. You will see hex in:</p><ul><li>colour codes in web pages, such as ${code("#FF8800")} (red FF, green 88, blue 00)</li><li>memory addresses and error codes</li><li>MAC addresses on network cards (unit T6)</li></ul><div class="note">Computers do not store hex. It is a shorthand for people; underneath it is still binary.</div>`,
 {code:py(`
print(int("2F", 16))
print(format(47, "X"))
print(int("FF", 16))
`)}),
 L("t2s3-2","Four bits per hex digit",`<p>Since 16 = 2<sup>4</sup>, every hex digit matches one group of four bits (a <b>nibble</b>). You can convert straight between hex and binary, without going through denary.</p>${NIBBLES}<p><b>Binary to hex:</b> split into fours from the right, then change each group. ${code("1011 0110")} → B and 6 → <b>B6</b>.</p><p><b>Hex to binary:</b> write four bits for each digit. ${code("3C")} → 0011 and 1100 → <b>0011 1100</b>.</p><div class="note">If the leftmost group is short, pad it with zeros on the left: 101101 is 0010 1101, which is 2D.</div>`),
 {id:"t2s3-3",type:"drill",topic:"Hexadecimal",outcomes:["1.2.2"],review:["t2s3-1","t2s3-2"],title:"Hex conversions",
  prompt:`<p>Type each answer. Hex answers may be in capitals or small letters. Press <b>New questions</b> for a fresh set.</p>`,
  make:r=>[Q.hexToDen(randHex(r)),Q.denToHex(r.int(17,255)),Q.binToHex(randBin(r,8)),Q.binToHex(randBin(r,r.int(5,7))),Q.hexToBin(randHex(r))],
  why:`For hex and binary, go four bits at a time. For denary, use sixteens and ones.`},
 {id:"t2s3-q",type:"quiz",title:"Session 3 quiz",items:[
  {t:"Hexadecimal",r:"t2s3-1",q:"Which denary number is the hex digit <code>C</code>?",o:["11","12","13","16"],a:1,w:"A is 10, B is 11, C is 12."},
  {t:"Hexadecimal",r:"t2s3-1",q:"What is <code>FF</code> in denary?",o:["30","150","255","256"],a:2,w:"15 × 16 + 15 = 255, the largest number one byte holds."},
  {t:"Hex and binary",r:"t2s3-2",q:"How many bits does one hex digit stand for?",o:["2","4","8","16"],a:1,w:"16 = 2<sup>4</sup>, so four bits."},
  {t:"Why hex",r:"t2s3-1",q:"Why do programmers write colour codes and addresses in hex instead of binary?",o:["Hex takes less memory","Hex is shorter and easier for people to read and check","Computers store hex directly","Binary cannot store colours"],a:1,w:"The computer still stores binary. Hex is a shorter way for people to write it, with fewer mistakes."},
  {t:"Hex and binary",r:"t2s3-2",q:"What is <code>1010 0011</code> in hex?",o:["A3","103","53","AC"],a:0,w:"1010 is A and 0011 is 3."}]}
]},

{name:"Mixed practice",short:"Practice",steps:[
 {id:"t2s4-1",type:"drill",topic:"Number conversions",outcomes:["1.2.1","1.2.2"],review:["t2s1-2","t2s2-1","t2s3-2"],title:"Any base to any base",
  prompt:`<p>A mix of every conversion in this unit, as Paper 1 asks them. Work on paper, then type the answers.</p>`,
  make:r=>{const all=[()=>Q.toDen(randBin(r,8)),()=>Q.toBin(r.int(20,250)),()=>Q.hexToDen(randHex(r)),()=>Q.denToHex(r.int(17,255)),
      ()=>Q.binToHex(randBin(r,8)),()=>Q.hexToBin(randHex(r)),()=>Q.toBin(r.int(2,60),8),()=>Q.most(r.pick([6,7,8,12,16]))];
    const order=all.map((f,i)=>[r.next(),i]).sort((a,b)=>a[0]-b[0]).slice(0,6).map(x=>x[1]).sort((a,b)=>a-b);
    return order.map(i=>all[i]());},
  why:`That is the whole of 1.2.1 and 1.2.2. Two's complement (unit T3) builds on this.`},
 {id:"t2s4-q",type:"quiz",title:"Unit quiz",items:[
  {t:"Number conversions",r:"t2s3-2",q:"Which of these is the largest?",o:["1111 1110 (binary)","FF (hex)","250 (denary)","1000 0000 (binary)"],a:1,w:"FF is 255. 1111 1110 is 254, and 1000 0000 is 128."},
  {t:"Bits",r:"t2s1-1",q:"A sensor reading is stored in 10 bits. What is the largest value it can hold?",o:["10","512","1023","1024"],a:2,w:"2<sup>10</sup> = 1024 patterns, from 0 to 1023."},
  {t:"Describing the method",r:"t2s3-2",q:"Which describes converting binary to hex?",o:["Divide the binary number by 16","Split the bits into groups of four from the right and replace each group with its hex digit","Split the bits into groups of four from the left","Add up the place values, then divide by 4"],a:1,w:"Groups start from the right, so a short group on the left gets padded with zeros."},
  {t:"Hexadecimal",r:"t2s3-1",q:"What comes straight after <code>2F</code> when counting in hex?",o:["2G","30","210","3F"],a:1,w:"F is the last digit, so it rolls over to 0 and the sixteens digit goes up: 30."},
  {t:"Place values",r:"t2s1-2",q:"A binary number has its leftmost bit changed from 0 to 1. In an 8-bit number, how much does its value go up?",o:["1","8","128","255"],a:2,w:"The leftmost of 8 bits has place value 128."}]},
 {id:"t2s4-9",type:"checklist",title:"How did that go?",
  body:`<p>Tick what you can do without a calculator.</p>`,
  items:["I can turn binary into denary using place values","I can turn denary into binary with either method","I can describe a conversion method in words","I can convert between hex and binary four bits at a time","I can convert between hex and denary"],
  end:`<p>Next in the theory strand: data units such as kilobytes and kibibytes (unit T1), then two's complement for negative numbers (unit T3).</p>`}
]}
]});
G3.tag(G3.units[G3.units.length-1],{
  "t2s1-1":["1.2.1"],"t2s1-2":["1.2.1","1.2.2"],"t2s1-q":["1.2.1","1.2.2"],
  "t2s2-1":["1.2.1","1.2.2"],"t2s2-2":["1.2.2"],"t2s2-q":["1.2.1","1.2.2"],
  "t2s3-1":["1.2.2"],"t2s3-2":["1.2.2"],"t2s3-q":["1.2.2"],"t2s4-q":["1.2.1","1.2.2"]
});
})();
