// The course as units, and the orders schools teach them in. See plan.md ("Units", "Dependencies").
//
// G3.catalogue lists every unit, built or not: id, strand ("py" Python, "ss" spreadsheets,
// "th" theory), title, a short name, the units it needs (hard links only), and its syllabus
// outcomes ("2.3.1-2.3.3" is a range). A unit is built once a content file does
// G3.units.push({id, sessions}).
//
// G3.pathways gives, per school, the units for each school term. "default" is our best guess at
// the typical order. A school's own order goes beside it, built from its test scope notices.
// tests/check_content.js checks that every pathway has every unit exactly once, never before a
// unit it needs, and that the units together cover every syllabus outcome.
G3.strands = {py: "Python", ss: "Spreadsheets", th: "Theory"};
G3.catalogue = [
  ["P1", "py", "Variables, input, numbers and decisions", "Python basics", [], "2.2.1, 2.3.1-2.3.3, 2.3.5-2.3.7, 2.3.11, 2.4.6-2.4.9"],
  ["P2", "py", "Loops and strings", "Loops and strings", ["P1"], "2.3.8, 2.3.12, 2.4.1, 2.4.3, 2.5.1"],
  ["P3", "py", "Lists and list algorithms by hand", "Lists", ["P2"], "2.3.9, 2.5.1"],
  ["P4", "py", "Dictionaries and functions", "Functions", ["P3"], "2.3.10, 2.3.13, 2.3.14, 2.5.2"],
  ["P5", "py", "Text files", "Files", ["P4"], "2.3.4"],
  ["P6", "py", "Problem solving, testing and debugging", "Testing", ["P4"], "2.1.1, 2.4.1-2.4.9, 2.5.3-2.5.5"],
  ["P7", "py", "How programs are developed", "Development", ["P6"], "2.6.1, 2.6.2"],
  ["P8", "py", "Lab paper practice", "Lab practice", ["P5", "P6", "S3"], ""],
  ["S1", "ss", "Cell references and logical functions", "IF and references", ["P1"], "3.1.1, 3.2.1"],
  ["S2", "ss", "Maths, statistics, text and date functions", "Formulas", ["S1"], "3.2.2, 3.2.3, 3.2.5"],
  ["S3", "ss", "Lookups", "Lookups", ["S1"], "3.2.4"],
  ["S4", "ss", "Goal Seek and conditional formatting", "Goal Seek", ["S2"], "3.1.2, 3.1.3"],
  ["T1", "th", "Data units and hardware", "Hardware", ["T2"], "1.1.1-1.1.5"],
  ["T2", "th", "Binary, denary and hex", "Binary and hex", [], "1.2.1, 1.2.2"],
  ["T3", "th", "Two's complement and ASCII", "Two's complement", ["T2"], "1.2.3, 1.2.4"],
  ["T4", "th", "Logic gates and truth tables", "Logic gates", ["T2", "P1"], "1.3.1-1.3.3, 1.3.5"],
  ["T5", "th", "Simplifying Boolean statements", "Boolean algebra", ["T4"], "1.3.4"],
  ["T6", "th", "Networks", "Networks", ["T2"], "4.1.1-4.1.8"],
  ["T7", "th", "Home networks and the internet", "Home networks", ["T6"], "4.2.1-4.2.6"],
  ["T8", "th", "Security and privacy", "Security", ["T7"], "4.3.1-4.3.13"],
  ["T9", "th", "Impact: uses, intellectual property, falsehoods", "Impact", [], "5.1.1, 5.2.1-5.2.5, 5.3.1, 5.3.2"],
  ["T10", "th", "AI and nearest neighbour", "AI", ["P1"], "5.4.1-5.4.5"],
].map(([id, strand, title, short, needs, outcomes]) => ({id, strand, title, short, needs, outcomes}));

G3.pathways = {
  default: {name: "Typical school order (best guess)", terms: [
    {label: "Sec 3 Term 1", test: "WA1", units: ["P1", "P2", "T2", "T1"]},
    {label: "Sec 3 Term 2", test: "WA2, mid-year", units: ["P3", "T3", "T4"]},
    {label: "Sec 3 Term 3", test: "", units: ["P4", "P5", "S1", "S2", "S3", "T5"]},
    {label: "Sec 3 Term 4", test: "End-of-year, then mini project", units: ["P6", "S4"]},
    {label: "Sec 4 Term 1", test: "WA1", units: ["P7", "T6", "T7"]},
    {label: "Sec 4 Term 2", test: "Mid-year", units: ["P8", "T8", "T9"]},
    {label: "Sec 4 Terms 3 and 4", test: "Prelims, then the national exam", units: ["T10"]},
  ]},
};

// "2.4.6-2.4.9, 2.5.1" -> ["2.4.6", "2.4.7", "2.4.8", "2.4.9", "2.5.1"]; P8 (lab practice) spans
// Module 2 and lists none of its own. Needs content/syllabus.js loaded first.
G3.outcomesOf = spec => {
  const all = ((G3.syllabus || {}).outcomes || []).map(o => o[0]), key = s => s.split(".").map(Number);
  const out = [];
  String(spec).split(",").map(s => s.trim()).filter(Boolean).forEach(part => {
    const [a, b = a] = part.split("-").map(key);
    all.forEach(id => {const k = key(id); if (k[0] === a[0] && k[1] === a[1] && k[2] >= a[2] && k[2] <= b[2]) out.push(id);});
  });
  return out;
};
