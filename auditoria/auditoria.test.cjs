const { test } = require("node:test");
const assert = require("node:assert/strict");
const { run, spec, csv, select } = require("./auditoria.js");

test("cenário inicial e exportação do recorte", () => {
  const data=run();
  assert.equal(Object.keys(data.metrics).length,6);
  assert.ok(data.rows.some(row=>typeof row[spec.measure]==="number"));
  const original=structuredClone(data.rows);
  const sorted=select(data.rows,"",0,-1);
  assert.deepEqual(data.rows,original);
  assert.equal(sorted.length,original.length);
  assert.ok(csv(data.cols,sorted).startsWith("\uFEFF"));
  assert.match(csv(["A"],[["=teste"]]), /'=teste/);
  assert.deepEqual(select([["Árvore"],["Lago"]],"arvo"),[["Árvore"]]);
  assert.throws(()=>run(""));
});
test("sequência, fontes e comandos especiais",()=>{
  const r=run();
  assert.equal(r.rows[1][8],1);
  assert.equal(r.rows[3][6],1);
  assert.match(r.rows[2][10],/Ordem invertida/);
  assert.equal(r.metrics["Com erro"],1);
  assert.equal(r.metrics["Com GPU"],1);
});
test("resultados tratados como dados inertes",()=>{
  const data={nbformat:4,cells:[{cell_type:"code",source:"throw Error('conteudo')",
    outputs:[{data:{"image/png":"x".repeat(1200)}}]}]};
  const r=run(JSON.stringify(data),{heavy:1});
  assert.equal(r.rows[0][9],1);
  assert.match(r.rows[0][10],/Saída grande/);
  assert.doesNotMatch(JSON.stringify(r),/conteudo|xxxx/);
  assert.throws(()=>run('{"nbformat":3}'));
});
