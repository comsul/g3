// Unit T1: data units and hardware (syllabus 1.1.1-1.1.5): bits to pebibytes, the processor,
// main memory and secondary storage, data and address buses, USB / HDMI / PCI Express, and
// magnetic, optical and solid-state storage. Needs T2 (powers of two). Step ids start with t1.
// Done when: does unit calculations both ways (decimal kB and binary KiB) and can compare storage
// media and interfaces in the terms the syllabus uses (durability, portability, capacity, cost, speed).
(function(){
const {L}=G3;
const py=s=>s.replace(/^\n/,"");
const fmt=n=>n.toLocaleString("en-GB");

// Unit questions. Decimal prefixes go up in 1000s, binary (…bi) prefixes in 1024s.
const DEC=["bytes","kB","MB","GB","TB","PB"],BIN=["bytes","KiB","MiB","GiB","TiB","PiB"];
const U={
  bits:(n)=>G3.ask(`How many bits are there in ${n} bytes?`,n*8,"num",`print(${n} * 8)`,`1 byte is 8 bits: ${n} × 8 = ${n*8}.`),
  down:(n,k,bin)=>{const f=bin?1024:1000,T=bin?BIN:DEC;
    return G3.ask(`How many ${T[k-1]} are there in ${n} ${T[k]}?`,n*f,"num",`print(${n} * ${f})`,`Each step down multiplies by ${fmt(f)}: ${n} × ${fmt(f)} = ${fmt(n*f)}.`);},
  up:(n,k,bin)=>{const f=bin?1024:1000,T=bin?BIN:DEC;
    return G3.ask(`Write ${fmt(n*f)} ${T[k-1]} in ${T[k]}.`,n,"num",`print(${n*f} // ${f})`,`Each step up divides by ${fmt(f)}: ${fmt(n*f)} ÷ ${fmt(f)} = ${n}.`);},
  bytesOf:(n,bin)=>{const f=bin?1024:1000,u=bin?"KiB":"kB";
    return G3.ask(`How many bytes are there in ${n} ${u}?`,n*f,"num",`print(${n} * ${f})`,`1 ${u} is ${fmt(f)} bytes: ${n} × ${fmt(f)} = ${fmt(n*f)}.`);},
  fit:(cap,size)=>G3.ask(`A ${cap} GB memory card is empty. How many whole ${size} MB videos fit on it?`,Math.floor(cap*1000/size),"num",
    `print(${cap} * 1000 // ${size})`,`${cap} GB is ${fmt(cap*1000)} MB, and ${fmt(cap*1000)} ÷ ${size} = ${(cap*1000/size).toFixed(2).replace(/\.?0+$/,"")}, so ${Math.floor(cap*1000/size)} whole videos.`),
  image:(w,h,b)=>G3.ask(`A picture is ${w} × ${h} pixels and each pixel takes ${b} byte${b>1?"s":""}. What is its size in kB?`,w*h*b/1000,"num",
    `print(${w} * ${h} * ${b} // 1000)`,`${w} × ${h} × ${b} = ${fmt(w*h*b)} bytes, and ÷ 1000 gives ${fmt(w*h*b/1000)} kB.`),
  text:(chars,pages)=>G3.ask(`A story has ${pages} pages of ${fmt(chars)} characters, stored with 1 byte per character. How many kB is that?`,chars*pages/1000,"num",
    `print(${chars} * ${pages} // 1000)`,`${pages} × ${fmt(chars)} = ${fmt(chars*pages)} bytes, and ÷ 1000 gives ${fmt(chars*pages/1000)} kB.`),
  locations:(n)=>G3.ask(`A computer's address bus has ${n} lines. How many memory locations can it address?`,2**n,"num",`print(2 ** ${n})`,`Each line is one bit of the address, so there are 2<sup>${n}</sup> = ${fmt(2**n)} different addresses.`),
  lines:(n)=>G3.ask(`What is the smallest number of address lines needed to reach ${fmt(2**n)} memory locations?`,n,"num",`print(len(format(${2**n} - 1, "b")))`,`2<sup>${n}</sup> = ${fmt(2**n)}, so ${n} lines.`),
};

// A comparison as one small table per item, so it stacks on a phone instead of scrolling sideways.
const compare=(names,rows)=>names.map((n,i)=>`<div class="tablewrap"><table class="ref cmp"><tr><th colspan="2">${n}</th></tr>${rows.map(([k,...v])=>`<tr><th>${k}</th><td>${v[i]}</td></tr>`).join("")}</table></div>`).join("");
const STORAGE=compare(["Magnetic (hard disk)", "Optical (CD, DVD, Blu-ray)", "Solid state (SSD, USB drive, SD card)"],[
  ["How it stores","Magnetised spots on spinning platters, read by a moving head","Pits and flat areas on a disc, read by a laser","Electric charges in flash memory chips, no moving parts"],
  ["Durability","Moving parts can be damaged by knocks; strong magnets can harm it","Scratches and heat damage it, but it is not affected by magnets","Shrugs off knocks; each cell wears out after very many writes"],
  ["Portability","Heavier and bulkier","Thin and light, but needs a drive to read it","Smallest and lightest"],
  ["Typical capacity","Large: 1 to 20 TB","Small: CD 700 MB, DVD 4.7 GB, Blu-ray 25 to 100 GB","Middle to large: 32 GB to several TB"],
  ["Cost per GB","Low","Lowest per disc, but small","Higher"],
  ["Speed","Medium (waits for the disk to spin)","Slowest","Fastest"]]);
const PORTS=compare(["USB", "HDMI", "PCI Express"],[
  ["Typical use","Keyboards, mice, printers, flash drives, phones, charging","Sending video and sound to a monitor, TV or projector","Cards inside the computer: graphics cards, fast SSDs, network cards"],
  ["Connector","Outside the case. USB-A (flat, one way up) and USB-C (small, oval, fits either way up)","Outside the case. A flat plug with sloping sides; also mini and micro sizes","Inside the case: slots on the motherboard, in sizes x1, x4, x8 and x16 (more lanes, more speed)"],
  ["Speed","From 480 Mbit/s (USB 2.0) to tens of Gbit/s in newer versions","Fast enough for high-resolution video, tens of Gbit/s","Fastest: each lane is several Gbit/s, and an x16 slot has 16 lanes"]]);

G3.units.push({id:"T1",sessions:[
{name:"Bits, bytes and bigger",short:"Data units",steps:[
 L("t1s1-1","From bits to bytes",`<p>A <b>bit</b> is a single 0 or 1. Eight bits make a <b>byte</b>, which is enough for one character of text or a number from 0 to 255 (unit T2).</p><p>Files are far bigger than one byte, so we use prefixes. There are <b>two sets</b>, and the syllabus uses both:</p><div class="tablewrap"><table class="ref"><tr><th>Decimal</th><th>Size</th><th>Binary</th><th>Size</th></tr><tr><td>kilobyte (kB)</td><td>1000 bytes</td><td>kibibyte (KiB)</td><td>1024 bytes (2<sup>10</sup>)</td></tr><tr><td>megabyte (MB)</td><td>1000 kB</td><td>mebibyte (MiB)</td><td>1024 KiB</td></tr><tr><td>gigabyte (GB)</td><td>1000 MB</td><td>gibibyte (GiB)</td><td>1024 MiB</td></tr><tr><td>terabyte (TB)</td><td>1000 GB</td><td>tebibyte (TiB)</td><td>1024 GiB</td></tr><tr><td>petabyte (PB)</td><td>1000 TB</td><td>pebibyte (PiB)</td><td>1024 TiB</td></tr></table></div><p>The binary prefixes have <b>bi</b> in their names and an <b>i</b> in their symbols. They step in 1024s because 1024 = 2<sup>10</sup>, which suits memory built from bits.</p><div class="note">Going to a <b>smaller</b> unit, multiply (there are more of them). Going to a <b>bigger</b> unit, divide. Never mix the two sets in one step.</div>`,
 {code:py(`
print(5 * 8, "bits in 5 bytes")
print(3 * 1024, "bytes in 3 KiB")
print(3 * 1000, "bytes in 3 kB")
print(2 * 1024 * 1024, "KiB in 2 GiB")
`)}),
 L("t1s1-2","Why your new drive looks smaller",`<p>A drive sold as <b>1 TB</b> holds 1,000,000,000,000 bytes. Some computers count storage in binary units and report it as about <b>931 GiB</b>, even when they label it “GB”. Nothing is missing: it is the same number of bytes, divided by 1024 three times instead of 1000.</p><p>Working out sizes is multiplying and dividing:</p><ul><li><b>Text:</b> 1 byte per character in 8-bit ASCII, so 2,000 characters take 2,000 bytes, or 2 kB.</li><li><b>Pictures:</b> width × height × bytes per pixel. A 1000 × 500 picture at 3 bytes a pixel is 1,500,000 bytes, or 1.5 MB.</li><li><b>Will it fit?</b> Turn both sizes into the same unit, divide, and keep the whole number.</li></ul>`,
 {code:py(`
print(1000 ** 4 / 1024 ** 3, "GiB in 1 TB")
print(1000 * 500 * 3 / 1000 / 1000, "MB for the picture")
print(32 * 1000 // 700, "700 MB films on a 32 GB card")
`)}),
 {id:"t1s1-3",type:"drill",topic:"Data units",outcomes:["1.1.1"],review:["t1s1-1","t1s1-2"],title:"Unit calculations",
  prompt:`<p>Work them out on paper (a calculator is fine for big numbers). Type whole numbers; commas are fine. Press <b>New questions</b> for a fresh set.</p>`,
  make:r=>{const k=r.int(1,5),bin=r.next()<.5;
    return [U.bits(r.int(3,64)),U.bytesOf(r.int(2,16),r.next()<.5),U.down(r.int(2,12),k,bin),U.up(r.int(2,12),r.int(1,5),!bin),
      r.next()<.5?U.fit(r.pick([4,8,16,32,64]),r.pick([150,200,250,400,700])):U.image(r.int(2,12)*100,r.int(3,9)*100,r.int(1,4)),
      U.text(r.pick([1000,2000,3000,4000,5000]),r.int(2,40))];},
  why:`Multiply to go to a smaller unit, divide to go to a bigger one, and keep to 1000s or to 1024s.`},
 {id:"t1s1-q",type:"quiz",title:"Session 1 quiz",items:[
  {t:"Data units",r:"t1s1-1",q:"How many bytes are in 1 KiB?",o:["1000","1024","8","8192"],a:1,w:"The binary prefix kibi means 2<sup>10</sup> = 1024."},
  {t:"Data units",r:"t1s1-1",q:"Which is the biggest?",o:["1 GB","1 GiB","1000 MB","1000 MiB"],a:1,w:"1 GiB is 1024 MiB, which is more than 1000 MiB, and MiB are bigger than MB."},
  {t:"Data units",r:"t1s1-1",q:"Put these in order from smallest to largest.",o:["MB, PB, GB, TB","GB, MB, TB, PB","MB, GB, TB, PB","TB, GB, MB, PB"],a:2,w:"Mega, giga, tera, peta: each one is 1000 times the last."},
  {t:"Data units",r:"t1s1-2",q:"A 500 GB drive is shown by a computer as about 465 GiB. Why?",o:["Some space is broken","The computer counts in 1024s, so the same bytes come out as a smaller number","The files are compressed","GiB are smaller than GB"],a:1,w:"Same bytes, bigger unit: dividing by 1024 three times gives a smaller number than dividing by 1000 three times."},
  {t:"File sizes",r:"t1s1-2",q:"A message has 250 characters in 8-bit ASCII. How many bits does it take?",o:["250","500","1000","2000"],a:3,w:"250 bytes × 8 bits = 2000 bits."}]}
]},

{name:"Inside the computer",short:"Components",steps:[
 L("t1s2-1","Processor, memory and storage",`<p>Every computer system has three key parts:</p><ul><li><b>Processor</b> (CPU): fetches instructions one after another and carries them out, doing the calculations and making the decisions. It works only on data that is in main memory.</li><li><b>Main memory</b> (RAM): holds the programs that are running and the data they are using right now, so the processor can reach it quickly. It is <b>volatile</b>: its contents are lost when the power goes off.</li><li><b>Secondary storage</b> (hard disk, SSD, USB drive): keeps programs and files when the power is off, so it is <b>non-volatile</b>. It is bigger and cheaper per GB than main memory, but slower. To run a program or open a file, it is first copied into main memory.</li></ul><div class="note">Exam answers mix these up most often. Main memory is for what is in use <b>now</b>; secondary storage is for keeping things <b>long term</b>.</div>`),
 L("t1s2-2","Buses: how data moves",`<p>The processor and main memory are joined by sets of parallel wires called <b>buses</b>. Memory is a long row of numbered locations, and each number is an <b>address</b>.</p><ul><li>The <b>address bus</b> carries the address of the location to use. It goes one way: from the processor to memory.</li><li>The <b>data bus</b> carries the data itself. It goes both ways: to memory when writing, to the processor when reading.</li></ul><p><b>Reading:</b> the processor puts the address on the address bus and signals a read. Memory puts the contents of that location on the data bus, and the processor takes it.</p><p><b>Writing:</b> the processor puts the address on the address bus and the data on the data bus, and signals a write. Memory stores the data at that location.</p><p>Each wire of the address bus carries one bit, so <b>an address bus with <i>n</i> lines can reach 2<sup><i>n</i></sup> locations</b>. A wider data bus moves more bits at a time.</p>`),
 {id:"t1s2-3",type:"drill",topic:"Address bus",outcomes:["1.1.3"],review:["t1s2-2"],title:"How far can an address bus reach?",
  prompt:`<p>Powers of two again (unit T2). Press <b>New questions</b> for a fresh set.</p>`,
  make:r=>[U.locations(r.int(4,8)),U.locations(r.int(10,16)),U.lines(r.int(5,10)),U.lines(r.int(11,16))],
  why:`n lines make n-bit addresses, and n bits have 2<sup>n</sup> patterns.`},
 {id:"t1s2-q",type:"quiz",title:"Session 2 quiz",items:[
  {t:"Components",r:"t1s2-1",q:"Which part carries out the instructions of a program?",o:["Main memory","The processor","Secondary storage","The data bus"],a:1,w:"The processor fetches each instruction from main memory and carries it out."},
  {t:"Components",r:"t1s2-1",q:"Why is an essay you have not saved lost in a power cut?",o:["It was in secondary storage","Main memory is volatile","The processor deleted it","The data bus was full"],a:1,w:"Unsaved work is only in main memory, which loses its contents without power."},
  {t:"Components",r:"t1s2-1",q:"Which is true of secondary storage compared with main memory?",o:["It is faster","It loses data when switched off","It is larger and cheaper per GB, but slower","The processor runs programs straight from it"],a:2,w:"Programs are copied into main memory to run, because secondary storage is slower."},
  {t:"Buses",r:"t1s2-2",q:"Which bus carries data in both directions?",o:["The address bus","The data bus","Both","Neither"],a:1,w:"Data goes to memory when writing and to the processor when reading. Addresses only go from the processor."},
  {t:"Buses",r:"t1s2-2",q:"When the processor writes to memory, what is on the address bus?",o:["The data to be stored","The location where it will be stored","The program","Nothing"],a:1,w:"The address bus says where; the data bus carries what."}]}
]},

{name:"Ports and storage media",short:"Ports, storage",steps:[
 L("t1s3-1","USB, HDMI and PCI Express",`<p>Interfaces connect devices to the computer. The syllabus asks about three, in terms of what they are used for, their connectors and their speed.</p>${PORTS}<div class="note">Speeds are in bits per second (bit/s), not bytes: 480 Mbit/s is 60 MB/s. Faster versions of each interface keep appearing, so learn the ranking (PCI Express fastest, USB slowest of the three for its common versions) rather than exact numbers.</div>`),
 L("t1s3-2","Magnetic, optical and solid state",`<p>Secondary storage comes in three kinds, compared here the way exam questions do: durability, portability, typical capacity, cost and speed.</p>${STORAGE}<p>To choose, match the kind to the job: lots of cheap space for backups (magnetic); handing out copies cheaply, or keeping a copy that magnets cannot harm (optical); fast and tough in a laptop or phone, or carried in a pocket (solid state).</p>`),
 {id:"t1s3-q",type:"quiz",title:"Session 3 quiz",items:[
  {t:"Interfaces",r:"t1s3-1",q:"Which interface connects a laptop to a projector for a presentation with sound?",o:["USB-A","HDMI","PCI Express","Ethernet"],a:1,w:"HDMI carries video and sound together to a display."},
  {t:"Interfaces",r:"t1s3-1",q:"Where would you find a PCI Express slot?",o:["On the side of a laptop","On the motherboard inside the case","On a TV","On a USB hub"],a:1,w:"PCI Express connects cards such as graphics cards and fast SSDs inside the computer."},
  {t:"Interfaces",r:"t1s3-1",q:"Which connector can be plugged in either way up?",o:["USB-A","USB-C","HDMI","PCI Express x16"],a:1,w:"USB-C is the small oval connector that fits both ways."},
  {t:"Storage media",r:"t1s3-2",q:"A cyclist wants a camera that survives being dropped. Which storage suits it best?",o:["Magnetic","Optical","Solid state","Any of them"],a:2,w:"With no moving parts, solid-state storage copes best with knocks."},
  {t:"Storage media",r:"t1s3-2",q:"A school wants 20 TB of cheap backup space. Which is the best choice?",o:["Hard disks","Blu-ray discs","SSDs","USB flash drives"],a:0,w:"Magnetic hard disks give the most space for the money. Blu-ray holds far less per disc, and SSDs cost more per GB."}]},
 {id:"t1s3-r",type:"quiz",title:"Unit quiz",items:[
  {t:"Data units",r:"t1s1-1",q:"How many KiB are in 3 MiB?",o:["3000","3072","3","24"],a:1,w:"3 × 1024 = 3072."},
  {t:"Storage media",r:"t1s3-2",q:"Which storage is read with a laser?",o:["Magnetic","Optical","Solid state","Main memory"],a:1,w:"CDs, DVDs and Blu-ray discs are optical."},
  {t:"Address bus",r:"t1s2-2",q:"An address bus grows from 16 to 17 lines. What happens to the number of memory locations it can reach?",o:["It goes up by 1","It doubles","It goes up by 16","It stays the same"],a:1,w:"One more bit doubles the number of patterns: 2<sup>17</sup> = 2 × 2<sup>16</sup>."},
  {t:"Components",r:"t1s2-1",q:"Opening a file copies it from where to where?",o:["Main memory to secondary storage","Secondary storage to main memory","The processor to the data bus","The address bus to main memory"],a:1,w:"The processor can only work on what is in main memory."},
  {t:"Interfaces",r:"t1s3-1",q:"Which is the fastest of these interfaces?",o:["USB 2.0","HDMI","PCI Express x16","They are all the same"],a:2,w:"An x16 slot has 16 fast lanes, which is why graphics cards use it."}]},
 {id:"t1s3-9",type:"checklist",title:"How did that go?",
  body:`<p>Tick what you can do.</p>`,
  items:["I can convert between units in 1000s and in 1024s, and know which is which","I can work out the size of a text or a picture","I can say what the processor, main memory and secondary storage each do","I can describe how the address and data buses read and write memory","I can choose a storage medium or interface for a job and give reasons"],
  end:`<p>Next in the theory strand: two's complement for negative numbers, and how text is stored as ASCII (unit T3).</p>`}
]}
]});
G3.tag(G3.units[G3.units.length-1],{
  "t1s1-1":["1.1.1"],"t1s1-2":["1.1.1"],"t1s1-q":["1.1.1"],"t1s2-1":["1.1.2"],"t1s2-2":["1.1.3"],"t1s2-q":["1.1.2","1.1.3"],
  "t1s3-1":["1.1.4"],"t1s3-2":["1.1.5"],"t1s3-q":["1.1.4","1.1.5"],"t1s3-r":["1.1.1","1.1.2","1.1.3","1.1.4","1.1.5"]
});
})();
