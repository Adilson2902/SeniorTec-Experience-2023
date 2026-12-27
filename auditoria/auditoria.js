// Núcleo independente para uso local no navegador ou Node.js.
"use strict";
const laboratorio = (() => {
  const spec = {
    "id": "auditoria",
    "example": "{\"nbformat\": 4, \"cells\": [{\"cell_type\": \"markdown\", \"source\": [\"# Estudo de exemplo\"]}, {\"cell_type\": \"code\", \"source\": [\"%pip install exemplo\\n\", \"import exemplo\\n\"], \"execution_count\": 3, \"outputs\": [{\"output_type\": \"stream\", \"text\": \"exemplo\"}]}, {\"cell_type\": \"code\", \"source\": [\"from teste import modulo\\n\", \"device = \\\"cuda\\\"\\n\"], \"execution_count\": 2, \"outputs\": [{\"output_type\": \"error\", \"ename\": \"Exemplo\"}]}, {\"cell_type\": \"code\", \"source\": [\"import exemplo\\n\"], \"execution_count\": null, \"outputs\": []}]}",
    "params": [
      [
        "heavy",
        "Saída grande (KiB)",
        128,
        1,
        65536,
        1
      ],
      [
        "length",
        "Linhas por célula",
        40,
        1,
        10000,
        1
      ]
    ],
    "measure": 2,
    "max": 67108864
  };
  function check(ok, message) {
    if (!ok) throw new Error(message);
  }
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const fold = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  function number(x, min=-1e9, max=1e9, integer=false) {
    const text=String(x).trim().replace(",",".");
    const n=Number(text);
    check(/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) && n>=min && n<=max && (!integer || Number.isInteger(n)),
      "Informe "+(integer?"um inteiro":"um número")+" de "+min+" a "+max+".");
    return n;
  }

  function compute(input, p) {
    let notebook;
    try { notebook=JSON.parse(input); } catch { throw Error("Arquivo JSON inválido."); }
    check(notebook?.nbformat===4&&Array.isArray(notebook.cells)&&notebook.cells.length>0&&notebook.cells.length<=3000,
      "Use notebook v4 de 1 a 3000 células.");
    const encoder=new TextEncoder(), modules=new Set(), counts=new Set();
    let last=0, bytes=0, failures=0, runs=0, gpu=0, media=0;
    const rows=notebook.cells.map((cell,i)=>{
      const type=cell?.cell_type;
      check(["code","markdown","raw"].includes(type),"Tipo inválido na célula "+(i+1)+".");
      const source=cell.source;
      check(typeof source==="string" || (Array.isArray(source)&&source.every(x=>typeof x==="string")),
        "Fonte inválida na célula "+(i+1)+".");
      const text=Array.isArray(source)?source.join(""):source;
      const parts=text?text.replace(/\r?\n$/,"").split(/\r?\n/):[];
      const flags=[];
      if(parts.length>p.length) flags.push("Longa");
      let size=0, imported=0, repeated=0, magics=0, installs=0, multimedia=0;
      if(type==="code") {
        const k=cell.execution_count;
        if(k==null) flags.push("Sem execução");
        else {
          check(Number.isSafeInteger(k)&&k>=0,"Contador inválido na célula "+(i+1)+".");
          if(counts.has(k)) flags.push("Contador repetido");
          if(k<last) flags.push("Ordem invertida");
          if(k>last+1) flags.push("Lacuna");
          counts.add(k);last=k;runs++;
        }
        let accelerator=false;
        for(const line of parts) {
          const s=line.trim();
          if(s.startsWith("#")) continue;
          const match=s.match(/^(?:from|import)\s+([A-Za-z_]\w*)/);
          if(match) {
            imported++;
            if(modules.has(match[1])) repeated++;
            modules.add(match[1]);
          }
          if(/^[%!]/.test(s)) magics++;
          if(/^[%!]*\s*(?:pip3?|conda)\s+install\b/.test(s)) installs++;
          if(/\b(?:cuda|gpu|nvidia|xformers|autocast)\b/i.test(s)) accelerator=true;
        }
        if(accelerator) { gpu++;flags.push("GPU"); }
        const outputs=cell.outputs??[];
        check(Array.isArray(outputs)&&outputs.every(x=>x&&typeof x==="object"&&!Array.isArray(x)),"Saídas inválidas na célula "+(i+1)+".");
        if(outputs.length) size=encoder.encode(JSON.stringify(outputs)).length;
        bytes+=size;
        if(size>=p.heavy*1024) flags.push("Saída grande");
        if(outputs.some(x=>x.output_type==="error")) {failures++;flags.push("Erro salvo");}
        multimedia=outputs.filter(x=>Object.keys(x.data||{}).some(t=>/^(image|audio|video)\//.test(t))).length;
        media+=multimedia;
      }
      return [i+1,type,size,parts.length,type==="code"?cell.execution_count??"—":"—",imported,repeated,magics,installs,multimedia,flags.join(", ")||"—"];
    });
    const total=type=>rows.filter(x=>x[1]===type).length;
    return {metrics:{"Saídas (KiB)":round(bytes/1024),"Código":total("code"),"Markdown":total("markdown"),"Sem execução":total("code")-runs,
      "Com erro":failures,"Com GPU":gpu},cols:["Posição","Tipo","Bytes","Linhas","Execução","Imports","Repetidos","Especiais","Instalações","Mídia","Sinais"],rows,
      note:modules.size+" módulos distintos, "+media+" resultados multimídia e "+total("raw")+" células raw. As contagens são estáticas. Revise o código antes de executar qualquer notebook."};
  }

  function run(input=spec.example, options={}) {
    check(typeof input==="string" && input.trim().length>0 && input.length<=spec.max,
      "Informe dados de entrada dentro do limite indicado.");
    const p={};
    for (const [key,label,value,lo,hi,step] of spec.params) {
      const raw=options[key] ?? value;
      if (Array.isArray(lo)) {
        check(lo.includes(raw),"Escolha uma opção para "+label+".");
        p[key]=raw;
      } else if (typeof value==="number") {
        p[key]=number(raw,lo,hi,step===1);
      } else {
        p[key]=String(raw).trim();
        check(p[key].length<=100,"Reduza o campo "+label+".");
      }
    }
    const output=compute(input.trim(),p);
    check(output.rows.length && output.rows.length<=5000,"A análise deve produzir de 1 a 5000 linhas.");
    check(output.rows.every(row=>row.length===output.cols.length),"A tabela tem dimensões inconsistentes.");
    check([...Object.values(output.metrics), ...output.rows.flat()].every(v=>typeof v!=="number" || Number.isFinite(v)),
      "Os valores ultrapassaram a precisão disponível.");
    return output;
  }
  function csv(cols,rows) {
    const cell=v=>{
      let s=String(v);
      if(typeof v==="string" && /^[\s\uFEFF]*[=+@-]/u.test(s)) s="'"+s;
      return '"'+s.replaceAll('"','""')+'"';
    };
    return "\uFEFF"+[cols,...rows].map(row=>row.map(cell).join(";")).join("\r\n");
  }
  function select(rows,term="",column=-1,direction=1) {
    const wanted=fold(term.trim());
    const filtered=rows.filter(row=>row.some(value=>fold(value).includes(wanted)));
    if(column>=0) filtered.sort((a,b)=>direction * (typeof a[column]==="number" && typeof b[column]==="number"
      ? a[column]-b[column] : String(a[column]).localeCompare(String(b[column]),"pt-BR",{numeric:true})));
    return filtered;
  }
  return {spec,run,csv,select};
})();
if (typeof module !== "undefined") module.exports=laboratorio;
