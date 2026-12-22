// Testes das frases do assistente do Lume, com dados fictícios.
// Rodar: node financas/testes/frases.js  (precisa do Playwright instalado)
// Nada sai do computador: a página abre do arquivo local, sem banco e sem internet.
const {chromium}=require('playwright');
const path=require('path');

const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const dias=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};
const ano=new Date().getFullYear();

// [frase, gastos esperados [{valor, cat, data}], ou null quando nada deve ser lançado]
const CASOS=[
 ['gastei 30 no uber',[{valor:30,cat:'transporte',data:dias(0)}]],
 ['15/12 uber 30',[{valor:30,cat:'transporte',data:`${ano}-12-15`}]],
 ['uber 30 15/12',[{valor:30,cat:'transporte',data:`${ano}-12-15`}]],
 ['2 pizzas 80',[{valor:80,cat:'alimentacao',data:dias(0)}]],
 ['comprei 3 remédios por 45,90',[{valor:45.9,cat:'saude',data:dias(0)}]],
 ['uber 23,50 e mercado 180 ontem',[{valor:23.5,cat:'transporte',data:dias(1)},{valor:180,cat:'mercado',data:dias(1)}]],
 ['ontem: uber 12, ifood 40',[{valor:12,cat:'transporte',data:dias(1)},{valor:40,cat:'ifood',data:dias(1)}]],
 ['anteontem 80 no mercado',[{valor:80,cat:'mercado',data:dias(2)}]],
 ['paguei R$ 1.234,56 de aluguel',[{valor:1234.56,cat:'essenciais',data:dias(0)}]],
 ['25 reais no 99',[{valor:25,cat:'transporte',data:dias(0)}]],
 ['99 32,40',[{valor:32.4,cat:'transporte',data:dias(0)}]],
 ['3 cervejas 2 porções 95 reais',[{valor:95,cat:'lazer',data:dias(0)}]],
 ['10/11/2026 farmácia 60',[{valor:60,cat:'saude',data:'2026-11-10'}]],
 ['32/13 uber 30',null],
 ['31/02 mercado 50',null],
 ['quanto gastei com uber?',null],
];

(async()=>{
 const b=await chromium.launch();let falhas=0;
 for(const [frase,esperado] of CASOS){
  const p=await b.newPage();
  await p.route(/^https?:/,r=>r.abort());
  await p.goto('file://'+path.resolve(__dirname,'../index.html'));
  const got=await p.evaluate(f=>{const L=window.__lume;L.responder(f);return Object.values(L.S.gastos).sort((a,b)=>a.criado-b.criado).map(g=>({valor:g.valor,cat:g.cat,data:g.data}))},frase);
  const exp=esperado||[];
  const ok=JSON.stringify(got)===JSON.stringify(exp);
  if(!ok)falhas++;
  console.log(`${ok?'OK   ':'FALHA'} "${frase}"${ok?'':`\n      esperado ${JSON.stringify(exp)}\n      veio     ${JSON.stringify(got)}`}`);
  await p.close();
 }
 await b.close();
 console.log(`\n${CASOS.length-falhas} de ${CASOS.length} frases certas.`);
 process.exit(falhas?1:0);
})();
