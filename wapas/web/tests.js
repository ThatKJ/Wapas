// Public browser test page: runs the shared fixture suite against the shipped engine.
import { assess } from "./engine/index.js";

const fixtures = await (await fetch("./fixtures/cases.json")).json();
let pass = 0;
const failures = [];
for (const c of fixtures.cases) {
  const profile = fixtures.profiles[c.profile];
  const { asOf: setAsOf, ...set } = c.set ?? {};
  const asOf = setAsOf ?? c.asOf ?? profile.asOf;
  const result = assess({ ...profile.facts, ...set }, asOf);
  const problems = [];
  for (const [id, exp] of Object.entries(c.expect.p ?? {})) {
    const p = result.pathways.find(x => x.id === id);
    if (!p) { problems.push(`missing pathway ${id}`); continue; }
    if (exp.s !== undefined && p.status !== exp.s) problems.push(`${id}: status ${p.status} ≠ ${exp.s}`);
    if (exp.a !== undefined && p.amountPaise !== (exp.a ?? undefined)) problems.push(`${id}: amount ${p.amountPaise} ≠ ${exp.a}`);
  }
  for (const [id, exp] of Object.entries(c.expect.d ?? {})) {
    const d = result.deadlines.find(x => x.id === id);
    if (!d) { problems.push(`missing deadline ${id}`); continue; }
    if (exp.due !== undefined && d.dueDate !== exp.due) problems.push(`${id}: due ${d.dueDate} ≠ ${exp.due}`);
    if (exp.state !== undefined && d.state !== exp.state) problems.push(`${id}: state ${d.state} ≠ ${exp.state}`);
  }
  for (const id of c.expect.g ?? []) if (!result.gaps.some(g => g.id === id)) problems.push(`missing gap ${id}`);
  if (c.expect.cv !== undefined && result.pathways.some(p => p.regime && p.citeVerified !== c.expect.cv)) problems.push("citeVerified mismatch");
  if (c.expect.allGuidance && !["freeze_restoration", "ombudsman"].every(id => result.pathways.some(p => p.id === id && p.status === "guidance"))) problems.push("missing guidance path");
  if (problems.length) failures.push({ id: c.id, problems }); else pass++;
}
const total = fixtures.cases.length;
document.querySelector("#summary").innerHTML = `<span class="amount">${pass} / ${total}</span><span class="state">fixture cases pass in this browser · source: engine/rules/packs.json</span>`;
document.querySelector("#results").innerHTML = failures.map(f =>
  `<div class="card"><b>${f.id}</b><pre class="packet">${f.problems.join("\n")}</pre></div>`).join("") ||
  `<div class="card">No failures. Golden, boundary and contradiction suites all match the expected answers.</div>`;
