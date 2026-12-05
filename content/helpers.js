// Shared by every content file and by the engine in index.html.
// Plain script (no modules) so the page still works when opened from file://.
var G3 = {units: []};
G3.L = (id,title,body,example)=>({id,type:"learn",title,body,example});
// Syllabus tags for steps defined elsewhere in a unit file (learn steps from G3.L, quizzes):
// G3.tag(unit, {stepId: ["2.3.1", ...]}) adds to each step's `outcomes`.
G3.tag=(unit,map)=>unit.sessions.forEach(se=>se.steps.forEach(st=>{
  if(map[st.id])st.outcomes=[...new Set([...(st.outcomes||[]),...map[st.id]])];}));
G3.nums=s=>(String(s).match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
G3.hasNum=(s,n)=>G3.nums(s).some(x=>Math.abs(x-n)<0.005);
G3.low=s=>String(s).trim().toLowerCase();
G3.assigns=code=>code.split("\n").filter(l=>/^[A-Za-z_]\w*\s*=[^=]/.test(l.trim())).length;
// Seeded random numbers for drills, so a set of questions survives a reload (mulberry32).
G3.rng=seed=>{let a=seed>>>0;const next=()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
  const int=(lo,hi)=>lo+Math.floor(next()*(hi-lo+1));
  return {next,int,pick:arr=>arr[int(0,arr.length-1)]};};
// Drill item kinds. The answer is always found by running `code` in Python (a blank "__" is
// filled with `solution` first), and `pick` says what to compare: the whole output, its last
// line, or how many lines there are.
G3.predict=(code,ask="What does it print?",pick)=>({code,ask,pick});
G3.blank=(code,solution,ask="Fill the blank with a whole number so it prints exactly what is shown.",pick)=>({code,solution:String(solution),ask,pick});
// A worked question with no code (theory drills: number conversions and the like). The generator
// works the answer out; `as` says how a typed answer is compared ("bin": spaces and leading zeros
// ignored, "hex": also case and a 0x prefix, "num": spaces and commas ignored, "case": trimmed only,
// so A and a differ, "formula": a spreadsheet formula, with spaces, a leading = and case ignored outside quotes, "word": letters only, ignoring case, hyphens, spaces and a final s (cookie, Cookies), "bits" and "logic": see G3.same; otherwise trimmed and lower-cased). `py`, if given, is Python that prints the answer: tests/check_content.js runs
// it so every generated answer is checked independently of the JavaScript that made it. `how`
// (HTML) is the worked method, shown with the answer.
G3.ask=(ask,answer,as,py,how)=>({ask,answer:String(answer),as,py,how});
G3.norm=(as,v)=>{v=String(v).trim();
  if(as==="bin")return v.replace(/\s+/g,"").replace(/^0+(?=.)/,"");
  if(as==="hex")return v.replace(/\s+/g,"").replace(/^0x/i,"").toUpperCase().replace(/^0+(?=.)/,"");
  if(as==="num")return v.replace(/[\s,]+/g,"").replace(/^(-?)0+(?=\d)/,"$1");
  if(as==="case")return v;
  if(as==="bits")return v.replace(/\s+/g,"");
  if(as==="formula")return v.replace(/^=/,"").split(/("(?:[^"]|"")*")/).map((p,i)=>i%2?p:p.replace(/\s+/g,"").toUpperCase()).join("");
  if(as==="word")return v.toLowerCase().replace(/[^a-z]/g,"").replace(/s$/,"");
  return v.toLowerCase();};
// "bits": a truth-table column, read top to bottom (spaces ignored, every digit counts).
// "logic": a typed Boolean statement; any statement with the same truth table is right, as long
// as it has the shape the question asks for (it.form, see G3.logic.misfit).
G3.same=(it,v)=>it.as==="logic"?G3.logic.same(v,it.answer)&&!G3.logic.misfit(G3.logic.parse(v),it.form):G3.norm(it.as,v)===G3.norm(it.as,it.answer);

// Logic gates (unit T4 and later). An expression is a tree: an input is a letter ("A"), a gate is
// [op, x] for NOT or [op, x, y] for AND, OR, XOR, NAND, NOR. From one tree we get its value, its
// truth-table column, the Boolean statement in exam notation (A · B, A + B, A ⊕ B, a bar for NOT),
// the typed form students use here (A.B, A + B, A XOR B, NOT(...)), a Python expression for the
// content checker, and a circuit diagram (SVG). parse() reads what a student types, so any
// statement with the same truth table counts as right.
G3.logic=(()=>{
  const BIN={AND:(a,b)=>a&b,OR:(a,b)=>a|b,XOR:(a,b)=>a^b,NAND:(a,b)=>1-(a&b),NOR:(a,b)=>1-(a|b)};
  const isIn=e=>typeof e==="string";
  const ev=(e,env)=>isIn(e)?(e in env?env[e]:+e):e[0]==="NOT"?1-ev(e[1],env):BIN[e[0]](ev(e[1],env),ev(e[2],env));
  const vars=e=>isIn(e)?(/^[01]$/.test(e)?[]:[e]):[...new Set(e.slice(1).flatMap(vars))].sort();
  // every row of a table over vs, counting up in binary with the first letter as the biggest place
  const rows=vs=>Array.from({length:2**vs.length},(_,r)=>Object.fromEntries(vs.map((v,k)=>[v,r>>(vs.length-1-k)&1])));
  const col=(e,vs=vars(e))=>rows(vs).map(env=>ev(e,env)).join("");
  // A gate's input needs brackets when it is a two-input gate without a bar over it that would
  // otherwise read wrongly: AND binds tighter than OR (A · B + C needs none), a chain of the same
  // gate needs none, and anything inside an XOR gets them, as exam papers write it.
  const bare=e=>!isIn(e)&&["AND","OR","XOR"].includes(e[0]);
  const needs=(op,x)=>bare(x)&&(op==="XOR"||x[0]==="XOR"||((op==="AND"||op==="NAND")&&x[0]==="OR"));
  const SYM={AND:"·",OR:"+",XOR:"⊕",NAND:"·",NOR:"+"};
  const html=e=>{if(isIn(e))return e;
    if(e[0]==="NOT")return `<span class="ob">${html(e[1])}</span>`;
    const p=x=>needs(e[0],x)?`(${html(x)})`:html(x),s=`${p(e[1])} ${SYM[e[0]]} ${p(e[2])}`;
    return e[0]==="NAND"||e[0]==="NOR"?`<span class="ob">${s}</span>`:s;};
  const TY={AND:".",OR:" + ",XOR:" XOR ",NAND:".",NOR:" + "};
  const typed=e=>{if(isIn(e))return e;
    if(e[0]==="NOT")return isIn(e[1])?`NOT ${e[1]}`:`NOT(${typed(e[1]).replace(/^\((.*)\)$/,"$1")})`;
    const p=x=>needs(e[0],x)?`(${typed(x)})`:typed(x),s=`${p(e[1])}${TY[e[0]]}${p(e[2])}`;
    return e[0]==="NAND"||e[0]==="NOR"?`NOT(${s})`:s;};
  const PY={AND:"&",OR:"|",XOR:"^"};
  const py=e=>isIn(e)?e:e[0]==="NOT"?`(1 - ${py(e[1])})`:e[0] in PY?`(${py(e[1])} ${PY[e[0]]} ${py(e[2])})`
    :`(1 - (${py(e[1])} ${e[0]==="NAND"?"&":"|"} ${py(e[2])}))`;
  // Python that prints the column of e over vs, for the content checker
  const pyCol=(e,vs=vars(e))=>`from itertools import product\nfor ${vs.join(", ")} in product((0, 1), repeat=${vs.length}):\n    print(${py(e)}, end="")\nprint()`;

  // Reads a typed statement: letters are inputs; NOT, ~, !, ¬ or a ' after it for NOT; . · * & AND
  // or two letters side by side for AND; + | OR for OR; XOR ⊕ ^ for XOR; NAND and NOR between two
  // inputs. AND binds tighter than XOR, which binds tighter than OR. Returns null if it can't.
  const parse=src=>{
    const toks=[];const s=String(src).toUpperCase().replace(/\s+/g," ");let i=0;
    while(i<s.length){const c=s[i];if(c===" "){i++;continue;}
      const w=/^(NAND|NOR|XOR|AND|OR|NOT)(?![A-Z])/.exec(s.slice(i))||/^(NAND|NOR|XOR|AND|NOT)/.exec(s.slice(i));
      if(w){toks.push(w[1]);i+=w[1].length;continue;}
      if(/[A-Z01]/.test(c)){toks.push("v"+c);i++;continue;}
      const m={".":"AND","·":"AND","*":"AND","&":"AND","∧":"AND","+":"OR","|":"OR","∨":"OR","⊕":"XOR","^":"XOR","~":"NOT","!":"NOT","¬":"NOT","'":"'","’":"'","(":"(",")":")"}[c];
      if(!m)return null;toks.push(m);i++;}
    let k=0;const peek=()=>toks[k];
    const factor=()=>{const t=toks[k++];let e;
      if(t==="NOT"){e=factor();if(!e)return null;e=["NOT",e];}
      else if(t==="("){e=or();if(!e||toks[k++]!==")")return null;}
      else if(t&&t[0]==="v")e=t.slice(1);else return null;
      while(peek()==="'"){k++;e=["NOT",e];}
      return e;};
    const startsFactor=t=>t==="NOT"||t==="("||(t&&t[0]==="v");
    const and=()=>{let e=factor();while(e&&(peek()==="AND"||peek()==="NAND"||startsFactor(peek()))){
      const op=peek()==="NAND"?"NAND":"AND";if(!startsFactor(peek()))k++;const f=factor();e=f&&[op,e,f];}return e;};
    const xor=()=>{let e=and();while(e&&peek()==="XOR"){k++;const f=and();e=f&&["XOR",e,f];}return e;};
    const or=()=>{let e=xor();while(e&&(peek()==="OR"||peek()==="NOR")){const op=toks[k++];const f=xor();e=f&&[op,e,f];}return e;};
    const e=toks.length?or():null;return e&&k===toks.length?e:null;};
  const equal=(x,y)=>{const vs=[...new Set([...vars(x),...vars(y)])].sort();return col(x,vs)===col(y,vs);};
  const same=(a,b)=>{const x=parse(a),y=parse(b);return !!x&&!!y&&equal(x,y);};
  // The shape of a statement, for questions where the truth table alone can't tell (the question
  // itself has the right table): form.bars, bars over single letters only (no NAND or NOR);
  // form.expand, no AND with an OR inside it; form.max, at most that many letters in all.
  const leaves=e=>isIn(e)?1:e.slice(1).reduce((n,x)=>n+leaves(x),0);
  const has=(e,ops)=>!isIn(e)&&(ops.includes(e[0])||e.slice(1).some(x=>has(x,ops)));
  const barsOk=e=>isIn(e)||(e[0]==="NOT"?isIn(e[1]):e[0]!=="NAND"&&e[0]!=="NOR"&&e.slice(1).every(barsOk));
  const expandOk=e=>isIn(e)||(e[0]==="AND"&&has(e,["OR","NOR","XOR"])?false:e.slice(1).every(expandOk));
  const misfit=(e,f={})=>f.bars&&!barsOk(e)?"keep the bars over single letters only (NOT A, not NOT(A.B))"
    :f.expand&&!expandOk(e)?"multiply the brackets out, so no AND has an OR inside it"
    :f.max&&leaves(e)>f.max?`it can be shorter: ${f.max} letter${f.max>1?"s":""} in all is enough`:"";
  // Why a typed statement is marked wrong, when that can be said without giving the answer away.
  const hint=(it,v)=>{const e=parse(v);if(!e)return "That doesn't read as a statement. Use letters, . + XOR NOT and brackets.";
    const a=parse(it.answer);if(a&&equal(e,a)&&misfit(e,it.form))return `Same truth table, but ${misfit(e,it.form)}.`;return "";};

  // Circuit diagram: inputs on the left (each gate input labelled with its letter), gates in
  // columns by how far they are from the inputs, output on the right. Wires are drawn square.
  const RH=40,CW=92,X0=36,OUTW={AND:48,OR:48,XOR:48,NAND:56,NOR:56,NOT:36},INSET={OR:4,XOR:4,NOR:4};
  const shape=(op,x,y)=>{const t=y-20;
    const and=`M${x} ${t}h28a20 20 0 0 1 0 40h-28z`,or=`M${x} ${t}q12 20 0 40q32 0 48-20q-16-20-48-20z`;
    const bub=cx=>`<circle cx="${cx}" cy="${y}" r="4"/>`;
    if(op==="NOT")return `<path d="M${x} ${y-12}L${x+28} ${y}L${x} ${y+12}z"/>${bub(x+32)}`;
    if(op==="AND")return `<path d="${and}"/>`;if(op==="NAND")return `<path d="${and}"/>${bub(x+52)}`;
    if(op==="OR")return `<path d="${or}"/>`;if(op==="NOR")return `<path d="${or}"/>${bub(x+52)}`;
    return `<path d="${or}"/><path d="M${x-7} ${t}q12 20 0 40" fill="none"/>`;};
  const svg=(e,out="X",label)=>{let n=0;const parts=[],wires=[];
    // an input's label sits level with the gate input it feeds, so its wire is straight
    const lay=e=>{if(isIn(e))return {col:0,y:n++*RH+RH/2,leaf:e};
      const kids=(e[0]==="NOT"?[e[1]]:[e[1],e[2]]).map(lay);const col=1+Math.max(...kids.map(k=>k.col));
      const y=kids.length===1?kids[0].y:(kids[0].y+kids[1].y)/2,x=X0+(col-1)*CW;
      kids.forEach((k,j)=>{const py=kids.length===1?y:y+(j?12:-12),px=x+(INSET[e[0]]||0),mx=x-12-8*j;
        if(k.leaf){parts.push(`<text x="6" y="${py+5}">${k.leaf}</text>`);wires.push(`M20 ${py}H${px}`);}
        else wires.push(k.y===py?`M${k.ox} ${py}H${px}`:`M${k.ox} ${k.y}H${mx}V${py}H${px}`);});
      parts.push(shape(e[0],x,y));return {col,y,ox:x+OUTW[e[0]]};};
    const r=lay(e);const w=r.ox+30,h=n*RH;
    wires.push(`M${r.ox} ${r.y}H${r.ox+14}`);parts.push(`<text x="${r.ox+17}" y="${r.y+5}">${out}</text>`);
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label||"Logic circuit"}" class="logic">`+
      `<path d="${wires.join("")}" fill="none" stroke="currentColor" stroke-width="2"/>`+
      `<g fill="none" stroke="currentColor" stroke-width="2" style="fill:var(--surface)">${parts.filter(p=>!p.startsWith("<text")).join("")}</g>`+
      `<g fill="currentColor" stroke="none" font-size="14" font-weight="600" font-family="var(--mono)">${parts.filter(p=>p.startsWith("<text")).join("")}</g></svg>`;};
  // A placeholder the page swaps for the diagram, so stored quiz records stay small.
  const tag=(e,out="X")=>`<span class="circ" data-e='${JSON.stringify(e)}' data-out="${out}"></span>`;
  // A truth table: inputs, optional working columns [[heading html, column]], and the output,
  // either filled in or as cells to complete (class tt-q).
  const table=(vs,out,col,work=[])=>{const rs=rows(vs);
    return `<div class="tablewrap"><table class="ref tt"><tr>${vs.map(v=>`<th>${v}</th>`).join("")}${work.map(w=>`<th>${w[0]}</th>`).join("")}<th>${out}</th></tr>`+
      rs.map((env,r)=>`<tr>${vs.map(v=>`<td>${env[v]}</td>`).join("")}${work.map(w=>`<td class="tt-w">${w[1][r]}</td>`).join("")}${col?`<td class="tt-a">${col[r]}</td>`:`<td class="tt-q"></td>`}</tr>`).join("")+`</table></div>`;};
  return {ev,vars,rows,col,html,typed,py,pyCol,parse,same,equal,leaves,misfit,hint,svg,tag,table,GATES:["AND","OR","NOT","NAND","NOR","XOR"]};
})();
