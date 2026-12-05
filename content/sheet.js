// A small spreadsheet engine for the spreadsheet units (S1-S4): enough of Excel's formulas to
// check what a student types. No DOM here, so tests/check_content.js can run it under node.
//
// G3.sheet.evalGrid(cells)          -> {A1: value, ...} for every cell (formulas worked out)
// G3.sheet.copyFormula(f, dr, dc)   -> the formula as Excel would copy it dr rows down and dc across
// G3.sheet.show(v)                  -> a value as the cell would display it
// G3.sheet.parse(f)                 -> the syntax tree, or throws Error(message)
//
// A cell is a number, text, or text starting with "=" (a formula). A value is a number, text, a
// boolean, null (blank) or an error {err: "#DIV/0!"}. Operators follow Excel: negation binds
// tightest, then %, ^, * and /, + and -, & (join), and the comparisons last.
// Functions so far: IF AND OR NOT, SUM AVERAGE MIN MAX COUNT COUNTA COUNTBLANK MEDIAN LARGE SMALL,
// ROUND SQRT MOD POWER QUOTIENT, LEN LEFT RIGHT MID CONCAT FIND SEARCH. Later units add more.
G3.sheet=(()=>{
  const colName=n=>{let s="";n++;while(n>0){s=String.fromCharCode(65+(n-1)%26)+s;n=Math.floor((n-1)/26);}return s;};
  const colIdx=s=>s.split("").reduce((a,c)=>a*26+c.charCodeAt(0)-64,0)-1;
  const REF=/^(\$?)([A-Z]{1,3})(\$?)(\d+)$/;
  const refName=(c,r)=>colName(c)+(r+1);
  const err=e=>({err:e});
  const isErr=v=>v!==null&&typeof v==="object"&&"err" in v;

  // ---------- tokens and syntax tree ----------
  const tokenize=src=>{const t=[];let i=0;
    while(i<src.length){const c=src[i];
      if(/\s/.test(c)){i++;continue;}
      if(c==='"'){let s="";i++;while(i<src.length&&!(src[i]==='"'&&src[i+1]!=='"')){if(src[i]==='"'){s+='"';i+=2;}else s+=src[i++];}
        if(i>=src.length)throw new Error("A piece of text is missing its closing quote.");i++;t.push({k:"str",v:s});continue;}
      if(/[0-9.]/.test(c)){const m=/^(\d+\.?\d*|\.\d+)(E[+-]?\d+)?/i.exec(src.slice(i));if(!m)throw new Error(`Cannot read "${c}".`);t.push({k:"num",v:parseFloat(m[0])});i+=m[0].length;continue;}
      if(/[A-Za-z_$]/.test(c)){const m=/^\$?[A-Za-z_][A-Za-z_0-9.]*(\$?\d+)?/.exec(src.slice(i));let w=m[0];
        const up=w.toUpperCase();
        if(REF.test(up)&&src[i+w.length]!=="(")t.push({k:"ref",v:up});
        else t.push({k:src[i+w.length]==="("?"fn":"name",v:up});
        i+=w.length;continue;}
      const two=src.slice(i,i+2);
      if(["<>","<=",">="].includes(two)){t.push({k:"op",v:two});i+=2;continue;}
      if("+-*/^&=<>%(),:".includes(c)){t.push({k:"op",v:c});i++;continue;}
      throw new Error(`Cannot read "${c}" in this formula.`);}
    return t;};
  const toRef=s=>{const m=REF.exec(s);return {ac:!!m[1],c:colIdx(m[2]),ar:!!m[3],r:+m[4]-1};};
  const parse=f=>{
    const src=String(f).replace(/^=/,"");const t=tokenize(src);let k=0;
    const peek=()=>t[k],isOp=v=>t[k]&&t[k].k==="op"&&t[k].v===v;
    const eat=v=>{if(isOp(v)){k++;return true;}return false;};
    const need=v=>{if(!eat(v))throw new Error(v===")"?"A bracket is not closed.":`Expected "${v}".`);};
    const cmp=()=>{let l=cat();while(t[k]&&t[k].k==="op"&&["=","<>","<",">","<=",">="].includes(t[k].v)){const op=t[k++].v;l=["bin",op,l,cat()];}return l;};
    const cat=()=>{let l=add();while(isOp("&")){k++;l=["bin","&",l,add()];}return l;};
    const add=()=>{let l=mul();while(isOp("+")||isOp("-")){const op=t[k++].v;l=["bin",op,l,mul()];}return l;};
    const mul=()=>{let l=pow();while(isOp("*")||isOp("/")){const op=t[k++].v;l=["bin",op,l,pow()];}return l;};
    const pow=()=>{let l=unary();while(isOp("^")){k++;l=["bin","^",l,unary()];}return l;};
    const unary=()=>{if(isOp("-")){k++;return ["neg",unary()];}if(isOp("+")){k++;return unary();}return post();};
    const post=()=>{let e=prim();while(isOp("%")){k++;e=["pct",e];}return e;};
    const prim=()=>{const x=t[k++];if(!x)throw new Error("The formula stops too soon.");
      if(x.k==="num")return ["num",x.v];if(x.k==="str")return ["str",x.v];
      if(x.k==="ref"){const a=toRef(x.v);if(isOp(":")){k++;const y=t[k++];if(!y||y.k!=="ref")throw new Error("A range needs a cell after the colon, like A1:B5.");return ["range",a,toRef(y.v)];}return ["ref",a];}
      if(x.k==="name"){if(x.v==="TRUE")return ["bool",true];if(x.v==="FALSE")return ["bool",false];return ["name",x.v];}
      if(x.k==="fn"){need("(");const args=[];if(!isOp(")")){do{args.push(isOp(",")||isOp(")")?["blank"]:cmp());}while(eat(","));}need(")");return ["call",x.v,args];}
      if(x.k==="op"&&x.v==="("){const e=cmp();need(")");return e;}
      throw new Error(`Did not expect "${x.v}" there.`);};
    const e=cmp();if(k<t.length)throw new Error(`Did not expect "${t[k].v}" there.`);return e;};

  // ---------- evaluation ----------
  // Dates are serial numbers, as in Excel (days since 1899-12-30). Text like "2026-12-25" is read as a date.
  const dateSerial=t=>{const m=/^\s*(\d{4})-(\d{1,2})-(\d{1,2})\s*$/.exec(t);if(!m)return null;
    const ms=Date.UTC(+m[1],+m[2]-1,+m[3]);return new Date(ms).getUTCMonth()===+m[2]-1?ms/864e5+25569:null;};
  const dateShow=n=>new Date(Math.floor(n-25569)*864e5).toISOString().slice(0,10);
  const clock=()=>new Date();
  const rank=v=>typeof v==="number"?0:typeof v==="string"?1:2;
  const toNum=v=>{if(isErr(v))return v;if(v===null)return 0;if(typeof v==="number")return v;if(typeof v==="boolean")return v?1:0;
    const s=v.trim();if(s!==""&&!isNaN(+s))return +s;const d=dateSerial(s);return d===null?err("#VALUE!"):d;};
  const toBool=v=>{if(isErr(v))return v;if(v===null)return false;if(typeof v==="boolean")return v;if(typeof v==="number")return v!==0;
    const s=String(v).toUpperCase();if(s==="TRUE")return true;if(s==="FALSE")return false;return err("#VALUE!");};
  const toText=v=>v===null?"":typeof v==="boolean"?(v?"TRUE":"FALSE"):typeof v==="number"?show(v):String(v);
  const compare=(a,b)=>{if(a===null)a=typeof b==="string"?"":typeof b==="boolean"?false:0;if(b===null)b=typeof a==="string"?"":typeof a==="boolean"?false:0;
    if(rank(a)!==rank(b))return rank(a)-rank(b);
    if(typeof a==="string"){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0;}
    return a<b?-1:a>b?1:0;};
  const show=v=>{if(v===null||v===undefined)return "";if(isErr(v))return v.err;if(typeof v==="boolean")return v?"TRUE":"FALSE";
    if(typeof v==="number")return String(+v.toPrecision(12));return String(v);};

  const flat=(args,ev,strict)=>{ // numbers from arguments: a range gives its numbers only, a direct argument is converted
    const out=[];for(const a of args){
      if(a[0]==="range"||(a[0]==="ref")){const m=ev(a);const cells=a[0]==="range"?m.flat():[m];
        for(const v of cells){if(isErr(v))return v;if(typeof v==="number")out.push(v);}}
      else{const v=ev(a);if(isErr(v))return v;if(v===null&&a[0]==="blank"){out.push(0);continue;}const n=toNum(v);if(isErr(n))return n;out.push(n);}}
    return out;};
  const cellsOf=(args,ev)=>{const out=[];for(const a of args){if(a[0]==="range")out.push(...ev(a).flat());else out.push(ev(a));}return out;};
  const round=(x,d)=>{const m=Math.pow(10,d);return Math.sign(x)*Math.round(Math.abs(x)*m+1e-9)/m;};

  const fix=v=>+v.toPrecision(12);
  // A SUMIF-style criterion: a number or text, optionally starting with a comparison (">50", "<>Yes",
  // "=Ana"); text may use * and ? as wildcards. Returns a test for one cell value.
  const criterion=c=>{
    if(typeof c==="number")return v=>typeof v==="number"&&v===c;
    if(typeof c==="boolean")return v=>v===c;
    const m=/^(<=|>=|<>|<|>|=)?([\s\S]*)$/.exec(String(c)),op=m[1]||"=",rest=m[2],num=rest.trim()!==""&&!isNaN(+rest)?+rest:null;
    const wild=new RegExp("^"+rest.replace(/[.+^${}()|[\]\\]/g,"\\$&").replace(/\*/g,".*").replace(/\?/g,".")+"$","i");
    return v=>{
      if(num!==null){if(typeof v!=="number"&&!(op==="="||op==="<>"))return false;
        if(typeof v==="number"){const d=v-num;return {"=":d===0,"<>":d!==0,"<":d<0,">":d>0,"<=":d<=0,">=":d>=0}[op];}
        return op==="<>"?true:op==="="?String(v).toLowerCase()===rest.trim().toLowerCase():false;}
      if(rest===""){return op==="="?v===null||v==="":op==="<>"?!(v===null||v===""):false;}
      if(v===null)return op==="<>";
      const t=toText(v);
      if(op==="=")return wild.test(t);if(op==="<>")return !wild.test(t);
      const x=t.toLowerCase(),y=rest.toLowerCase();return {"<":x<y,">":x>y,"<=":x<=y,">=":x>=y}[op];};};
  // pairs of [matches the criterion, the value in the sum/average range] for each cell
  const ifCells=(a,ev)=>{if(a.length<2)return {err:err("#VALUE!")};
    const r=ev(a[0]);if(!Array.isArray(r))return {err:err("#VALUE!")};
    const c=ev(a[1]);if(isErr(c))return {err:c};const test=criterion(c===null?"":c);
    const sr=a[2]?ev(a[2]):r;if(!Array.isArray(sr))return {err:err("#VALUE!")};
    const rf=r.flat(),sf=sr.flat();return {pairs:rf.map((v,i)=>[test(v),sf[i]===undefined?null:sf[i]])};};
  // Lookups. Exact: first cell equal to the value (same kind, text ignores capitals). Approximate: the last cell
  // that is not larger than the value, assuming the list is sorted (ascending, or descending for MATCH type -1).
  const exactPos=(x,v)=>v.findIndex(c=>c!==null&&rank(c)===rank(x)&&compare(c,x)===0);
  const approxPos=(x,v,dir)=>{let best=-1;for(let i=0;i<v.length;i++){const c=v[i];if(c===null||rank(c)!==rank(x))continue;
    const d=compare(c,x)*dir;if(d<=0)best=i;else break;}return best;};
  const lookup=(a,ev,vert)=>{const x=ev(a[0]),t=ev(a[1]),n=toNum(ev(a[2])),ap=a[3]?toBool(ev(a[3])):true;
    if(isErr(x))return x;if(!Array.isArray(t))return err("#N/A");if(isErr(n))return n;if(isErr(ap))return ap;
    const h=t.length,w=t[0].length;if(n<1||n>(vert?w:h))return err("#REF!");
    const key=vert?t.map(r=>r[0]):t[0];const i=ap?approxPos(x,key,1):exactPos(x,key);if(i<0)return err("#N/A");
    return vert?t[i][n-1]:t[n-1][i];};
  const FN={
    IF:(a,ev)=>{if(a.length<2||a.length>3)return err("#VALUE!");const c=toBool(ev(a[0]));if(isErr(c))return c;
      if(c)return ev(a[1]);return a.length>2?(a[2][0]==="blank"?0:ev(a[2])):false;},
    AND:(a,ev)=>{const v=logicals(a,ev);return isErr(v)?v:v.every(Boolean);},
    OR:(a,ev)=>{const v=logicals(a,ev);return isErr(v)?v:v.some(Boolean);},
    NOT:(a,ev)=>{if(a.length!==1)return err("#VALUE!");const b=toBool(ev(a[0]));return isErr(b)?b:!b;},
    SUM:(a,ev)=>{const n=flat(a,ev);return isErr(n)?n:n.reduce((x,y)=>x+y,0);},
    AVERAGE:(a,ev)=>{const n=flat(a,ev);return isErr(n)?n:n.length?n.reduce((x,y)=>x+y,0)/n.length:err("#DIV/0!");},
    MIN:(a,ev)=>{const n=flat(a,ev);return isErr(n)?n:n.length?Math.min(...n):0;},
    MAX:(a,ev)=>{const n=flat(a,ev);return isErr(n)?n:n.length?Math.max(...n):0;},
    COUNT:(a,ev)=>{const n=flat(a,ev);return isErr(n)?n:n.length;},
    COUNTA:(a,ev)=>cellsOf(a,ev).filter(v=>v!==null&&v!=="").length,
    COUNTBLANK:(a,ev)=>cellsOf(a,ev).filter(v=>v===null||v==="").length,
    MEDIAN:(a,ev)=>{const n=flat(a,ev);if(isErr(n))return n;if(!n.length)return err("#NUM!");n.sort((x,y)=>x-y);const m=n.length>>1;return n.length%2?n[m]:(n[m-1]+n[m])/2;},
    LARGE:(a,ev)=>{const n=a[0]&&flat([a[0]],ev),k=toNum(ev(a[1]));if(isErr(n))return n;if(isErr(k))return k;n.sort((x,y)=>y-x);return k>=1&&k<=n.length?n[Math.floor(k)-1]:err("#NUM!");},
    SMALL:(a,ev)=>{const n=a[0]&&flat([a[0]],ev),k=toNum(ev(a[1]));if(isErr(n))return n;if(isErr(k))return k;n.sort((x,y)=>x-y);return k>=1&&k<=n.length?n[Math.floor(k)-1]:err("#NUM!");},
    ROUND:(a,ev)=>{const x=toNum(ev(a[0])),d=a[1]?toNum(ev(a[1])):0;return isErr(x)?x:isErr(d)?d:round(x,Math.trunc(d));},
    SQRT:(a,ev)=>{const x=toNum(ev(a[0]));return isErr(x)?x:x<0?err("#NUM!"):Math.sqrt(x);},
    MOD:(a,ev)=>{const x=toNum(ev(a[0])),y=toNum(ev(a[1]));if(isErr(x))return x;if(isErr(y))return y;return y===0?err("#DIV/0!"):x-y*Math.floor(x/y);},
    POWER:(a,ev)=>{const x=toNum(ev(a[0])),y=toNum(ev(a[1]));return isErr(x)?x:isErr(y)?y:Math.pow(x,y);},
    QUOTIENT:(a,ev)=>{const x=toNum(ev(a[0])),y=toNum(ev(a[1]));if(isErr(x))return x;if(isErr(y))return y;return y===0?err("#DIV/0!"):Math.trunc(x/y);},
    LEN:(a,ev)=>{const v=ev(a[0]);return isErr(v)?v:toText(v).length;},
    LEFT:(a,ev)=>{const v=ev(a[0]),n=a[1]?toNum(ev(a[1])):1;return isErr(v)?v:isErr(n)?n:n<0?err("#VALUE!"):toText(v).slice(0,Math.trunc(n));},
    RIGHT:(a,ev)=>{const v=ev(a[0]),n=a[1]?toNum(ev(a[1])):1;if(isErr(v))return v;if(isErr(n))return n;if(n<0)return err("#VALUE!");const s=toText(v);return n===0?"":s.slice(-Math.trunc(n));},
    MID:(a,ev)=>{const v=ev(a[0]),s=toNum(ev(a[1])),n=toNum(ev(a[2]));if(isErr(v))return v;if(isErr(s))return s;if(isErr(n))return n;return s<1||n<0?err("#VALUE!"):toText(v).substr(Math.trunc(s)-1,Math.trunc(n));},
    CONCAT:(a,ev)=>{const c=cellsOf(a,ev);for(const v of c)if(isErr(v))return v;return c.map(toText).join("");},
    "CEILING.MATH":(a,ev)=>{const x=toNum(ev(a[0])),g=a[1]?toNum(ev(a[1])):1,m=a[2]?toNum(ev(a[2])):0;if(isErr(x))return x;if(isErr(g))return g;if(isErr(m))return m;
      const k=Math.abs(g);if(k===0)return 0;return x>=0||!m?fix(Math.ceil(x/k-1e-12)*k):fix(-Math.ceil(-x/k-1e-12)*k);},
    "FLOOR.MATH":(a,ev)=>{const x=toNum(ev(a[0])),g=a[1]?toNum(ev(a[1])):1,m=a[2]?toNum(ev(a[2])):0;if(isErr(x))return x;if(isErr(g))return g;if(isErr(m))return m;
      const k=Math.abs(g);if(k===0)return 0;return x>=0||!m?fix(Math.floor(x/k+1e-12)*k):fix(-Math.floor(-x/k+1e-12)*k);},
    RAND:()=>Math.random(),
    RANDBETWEEN:(a,ev)=>{const lo=toNum(ev(a[0])),hi=toNum(ev(a[1]));if(isErr(lo))return lo;if(isErr(hi))return hi;return hi<lo?err("#NUM!"):Math.ceil(lo)+Math.floor(Math.random()*(Math.floor(hi)-Math.ceil(lo)+1));},
    SUMIF:(a,ev)=>{const hit=ifCells(a,ev);return hit.err?hit.err:hit.pairs.filter(p=>p[0]&&typeof p[1]==="number").reduce((t,p)=>t+p[1],0);},
    COUNTIF:(a,ev)=>{const hit=ifCells([a[0],a[1]],ev);return hit.err?hit.err:hit.pairs.filter(p=>p[0]).length;},
    AVERAGEIF:(a,ev)=>{const hit=ifCells(a,ev);if(hit.err)return hit.err;const n=hit.pairs.filter(p=>p[0]&&typeof p[1]==="number").map(p=>p[1]);return n.length?n.reduce((x,y)=>x+y,0)/n.length:err("#DIV/0!");},
    "MODE.SNGL":(a,ev)=>{const n=flat(a,ev);if(isErr(n))return n;const c=new Map();n.forEach(x=>c.set(x,(c.get(x)||0)+1));let best=null,bc=1;for(const [x,k] of c)if(k>bc){best=x;bc=k;}return best===null?err("#N/A"):best;},
    "RANK.EQ":(a,ev)=>{const x=toNum(ev(a[0])),n=flat([a[1]],ev),o=a[2]?toNum(ev(a[2])):0;if(isErr(x))return x;if(isErr(n))return n;if(isErr(o))return o;
      return n.includes(x)?1+n.filter(y=>o?y<x:y>x).length:err("#N/A");},
    DAYS:(a,ev)=>{const e=toNum(ev(a[0])),b=toNum(ev(a[1]));return isErr(e)?e:isErr(b)?b:Math.trunc(e)-Math.trunc(b);},
    TODAY:()=>{const d=clock();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5+25569;},
    NOW:()=>{const d=clock();return (d.getTime()-d.getTimezoneOffset()*6e4)/864e5+25569;},
    VLOOKUP:(a,ev)=>lookup(a,ev,true),HLOOKUP:(a,ev)=>lookup(a,ev,false),
    MATCH:(a,ev)=>{const x=ev(a[0]),r=ev(a[1]),t=a[2]?toNum(ev(a[2])):1;if(isErr(x))return x;if(!Array.isArray(r))return err("#N/A");if(isErr(t))return t;
      const v=r.flat();if(r.length>1&&r[0].length>1)return err("#N/A");
      const i=t===0?exactPos(x,v):t>0?approxPos(x,v,1):approxPos(x,v,-1);return i<0?err("#N/A"):i+1;},
    INDEX:(a,ev)=>{const r=ev(a[0]),i=toNum(ev(a[1])),j=a[2]?toNum(ev(a[2])):null;if(!Array.isArray(r))return err("#VALUE!");if(isErr(i))return i;if(isErr(j))return j;
      const h=r.length,w=r[0].length;let row,col;
      if(j===null){if(h===1){row=1;col=i;}else if(w===1){row=i;col=1;}else return err("#REF!");}else{row=i;col=j;}
      if(row<1||col<1||row>h||col>w)return err("#REF!");return r[row-1][col-1];},
    FIND:(a,ev)=>find(a,ev,true),SEARCH:(a,ev)=>find(a,ev,false)};
  const logicals=(a,ev)=>{const out=[];for(const x of a){
    if(x[0]==="range"){for(const v of ev(x).flat()){if(isErr(v))return v;if(typeof v==="boolean")out.push(v);else if(typeof v==="number")out.push(v!==0);}}
    else{const v=ev(x);if(isErr(v))return v;if(typeof v==="string"&&!/^(TRUE|FALSE)$/i.test(v))return err("#VALUE!");const b=toBool(v);if(isErr(b))return b;out.push(b);}}
    return out.length?out:err("#VALUE!");};
  const find=(a,ev,exact)=>{const needle=toText(ev(a[0])),hay=toText(ev(a[1])),st=a[2]?toNum(ev(a[2])):1;if(isErr(st))return st;
    const i=exact?hay.indexOf(needle,st-1):hay.toLowerCase().indexOf(needle.toLowerCase(),st-1);return st<1||i<0?err("#VALUE!"):i+1;};

  const evalTree=(node,getCell,here)=>{
    const ev=n=>{switch(n[0]){
      case "num":case "str":case "bool":return n[1];
      case "blank":return null;
      case "ref":return getCell(n[1].c,n[1].r);
      case "range":{const a=n[1],b=n[2],rows=[];for(let r=Math.min(a.r,b.r);r<=Math.max(a.r,b.r);r++){const row=[];for(let c=Math.min(a.c,b.c);c<=Math.max(a.c,b.c);c++)row.push(getCell(c,r));rows.push(row);}return rows;}
      case "name":return err("#NAME?");
      case "neg":{const x=toNum(ev(n[1]));return isErr(x)?x:-x;}
      case "pct":{const x=toNum(ev(n[1]));return isErr(x)?x:x/100;}
      case "call":{const f=FN[n[1]];if(!f)return err("#NAME?");const r=f(n[2],ev);return r===undefined?err("#VALUE!"):r;}
      case "bin":{const op=n[1];let l=ev(n[2]),r=ev(n[3]);
        if(Array.isArray(l)||Array.isArray(r))return err("#VALUE!");
        if(isErr(l))return l;if(isErr(r))return r;
        if(op==="&")return toText(l)+toText(r);
        if(["=","<>","<",">","<=",">="].includes(op)){const c=compare(l,r);return {"=":c===0,"<>":c!==0,"<":c<0,">":c>0,"<=":c<=0,">=":c>=0}[op];}
        const x=toNum(l),y=toNum(r);if(isErr(x))return x;if(isErr(y))return y;
        if(op==="+")return x+y;if(op==="-")return x-y;if(op==="*")return x*y;
        if(op==="/")return y===0?err("#DIV/0!"):x/y;
        if(op==="^")return Math.pow(x,y);}}
      return err("#VALUE!");};
    const v=ev(node);return Array.isArray(v)?err("#VALUE!"):v;};

  // cells: {A1: 5, B1: "text", C1: "=A1*2"}; returns every cell's value
  const evalGrid=cells=>{const cache={},busy=new Set(),trees={};
    const get=(c,r)=>{if(c<0||r<0)return err("#REF!");const key=refName(c,r);if(key in cache)return cache[key];
      const raw=cells[key];if(raw===undefined||raw===null||raw==="")return null;
      if(typeof raw!=="string"||raw[0]!=="=")return (cache[key]=raw);
      if(busy.has(key))return err("#CIRC!");busy.add(key);
      let v;try{v=evalTree(trees[key]||(trees[key]=parse(raw)),get,key);}catch(e){v=err("#NAME?");}
      busy.delete(key);return (cache[key]=v);};
    const out={};for(const k of Object.keys(cells))out[k]=get(...(m=>[colIdx(m[2]),+m[4]-1])(REF.exec(k)));
    return out;};
  // Copy a formula dr rows down and dc columns across, shifting relative parts only ($ parts stay).
  const copyFormula=(f,dr,dc)=>{
    const parts=String(f).split(/("(?:[^"]|"")*")/);
    return parts.map((p,i)=>i%2?p:p.replace(/(?<![A-Za-z_0-9.$])(\$?)([A-Z]{1,3})(\$?)(\d+)(?![A-Za-z_0-9(.])/g,(m,a,col,b,row)=>{
      const c=a?colIdx(col):colIdx(col)+dc,r=b?+row-1:+row-1+dr;
      if(c<0||r<0)return "#REF!";return (a?"$":"")+colName(c)+(b?"$":"")+(r+1);})).join("");};
  const rangeCells=range=>{const [a,b]=range.split(":"),A=toRef(a),B=toRef(b||a),out=[];
    for(let r=Math.min(A.r,B.r);r<=Math.max(A.r,B.r);r++)for(let c=Math.min(A.c,B.c);c<=Math.max(A.c,B.c);c++)out.push(refName(c,r));return out;};
  const same=(a,b)=>{if(isErr(a)||isErr(b))return isErr(a)&&isErr(b)&&a.err===b.err;if(a===null)a="";if(b===null)b="";
    if(typeof a==="number"&&typeof b==="number")return Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));return a===b;};
  // The normal form of a typed formula, for comparing: spaces out (outside quotes), capitals.
  const norm=f=>String(f).trim().replace(/^=/,"").split(/("(?:[^"]|"")*")/).map((p,i)=>i%2?p:p.replace(/\s+/g,"").toUpperCase()).join("");

  // ---------- checking a student's formula for a task ----------
  // A task: {label, target: "D2", fill: "D2:D6", answer: "=B2*C2", vary?: [{F1: 0.1}], uses?: ["$F$1"], usesMsg?}.
  // The student's formula goes in `target` and is copied over `fill`. For every cell there it must
  // give what the reference answer gives, with the other tasks at their reference answers. Each
  // `vary` changes some input cells and repeats the test, so a typed-in constant that happens to
  // work is caught. `uses` lists text the formula must contain (written in normal form).
  const offsets=t=>{const o=toRef(t.target);return rangeCells(t.fill).map(k=>{const r=toRef(k);return [k,r.r-o.r,r.c-o.c];});};
  const put=(g,t,f)=>{offsets(t).forEach(([k,dr,dc])=>{g[k]=copyFormula(f,dr,dc);});};
  const refGrid=(st,v)=>{const g={...st.cells,...v};st.tasks.forEach(t=>put(g,t,t.answer));return g;};
  const check=(st,k,f)=>{const t=st.tasks[k],res={ok:true,cells:{},msg:""};f=String(f).trim();
    if(!f)return {ok:false,cells:{},msg:"Type a formula for this cell."};
    if(f[0]!=="=")return {ok:false,cells:{},msg:"A formula starts with ="};
    try{parse(f);}catch(e){return {ok:false,cells:{},msg:"That formula can't be read: "+e.message};}
    const vs=[{}].concat(t.vary||[]);
    for(const [vi,v] of vs.entries()){
      const gr=refGrid(st,v),want=evalGrid(gr),g={...gr};put(g,t,f);const got=evalGrid(g);
      for(const c of rangeCells(t.fill)){const good=same(got[c],want[c]);
        if(vi===0)res.cells[c]=good;
        if(!good&&res.ok){res.ok=false;const off=offsets(t).find(o=>o[0]===c);
          res.msg=vi?`If ${Object.entries(v).map(([a,b])=>`${a} were ${b}`).join(" and ")}, ${c} should show ${show(want[c])} but shows ${show(got[c])}. Use cell references, not typed-in numbers, for values that can change.`
            :`${c} should show ${show(want[c])}, but shows ${show(got[c])}. The formula copied into ${c} is ${copyFormula(f,off[1],off[2])}`;}}}
    if(res.ok&&t.uses){const n=norm(f),miss=t.uses.filter(u=>!n.includes(u));if(miss.length){res.ok=false;res.msg=t.usesMsg||`Use ${miss.join(", ")} in the formula.`;}}
    return res;};
  return {dateShow,dateSerial,offsets,put,refGrid,check,colName,colIdx,refName,toRef,parse,evalGrid,copyFormula,rangeCells,same,show,norm,isErr};
})();
