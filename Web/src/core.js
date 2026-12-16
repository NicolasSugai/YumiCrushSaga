// Núcleo puro do match-3 (testável em Node, sem DOM)
export const FOODS=[
 {id:'acai',name:'Açaí',emoji:'🫐',color:'#6d28a8',light:'#a855f7'},
 {id:'tacaca',name:'Tacacá',emoji:'🍲',color:'#d97706',light:'#fbbf24'},
 {id:'jambu',name:'Jambu',emoji:'🌿',color:'#15803d',light:'#4ade80'},
 {id:'pato',name:'Pato no tucupi',emoji:'🦆',color:'#b45309',light:'#f59e0b'},
 {id:'cupuacu',name:'Cupuaçu',emoji:'🍈',color:'#65a30d',light:'#a3e635'},
 {id:'castanha',name:'Castanha-do-pará',emoji:'🌰',color:'#92400e',light:'#d97706'},
 {id:'pupunha',name:'Pupunha',emoji:'🍒',color:'#dc2626',light:'#f87171'},
 {id:'vatapa',name:'Vatapá',emoji:'🥘',color:'#ea580c',light:'#fb923c'},
];
export const LEVELS=[
 {city:'Belém',x:78,y:30,moves:22,target:6000,collect:{id:'acai',n:18},types:5},
 {city:'Ananindeua',x:74,y:36,moves:22,target:7000,collect:{id:'tacaca',n:20},types:5},
 {city:'Castanhal',x:70,y:33,moves:21,target:8000,collect:{id:'castanha',n:20},types:5},
 {city:'Bragança',x:88,y:28,moves:21,target:9000,collect:{id:'pupunha',n:22},types:6},
 {city:'Salinópolis',x:84,y:20,moves:20,target:10000,collect:{id:'cupuacu',n:22},types:6},
 {city:'Soure · Marajó',x:66,y:22,moves:20,target:11000,collect:{id:'pato',n:24},types:6},
 {city:'Abaetetuba',x:72,y:42,moves:20,target:12000,collect:{id:'jambu',n:24},types:6},
 {city:'Cametá',x:68,y:50,moves:19,target:13000,collect:{id:'acai',n:28},types:6},
 {city:'Tucuruí',x:62,y:58,moves:19,target:14500,collect:{id:'vatapa',n:26},types:7},
 {city:'Marabá',x:58,y:72,moves:18,target:16000,collect:{id:'castanha',n:28},types:7},
 {city:'Santarém',x:34,y:38,moves:18,target:18000,collect:{id:'cupuacu',n:30},types:7},
 {city:'Alter do Chão',x:30,y:44,moves:17,target:20000,collect:{id:'acai',n:34},types:7},
];
export function findMatches(b,rows,cols){
 const hit=new Set();
 for(let r=0;r<rows;r++){let run=1;for(let c=1;c<=cols;c++){
   if(c<cols&&b[r][c]!==null&&b[r][c]===b[r][c-1])run++;
   else{if(run>=3)for(let k=1;k<=run;k++)hit.add(r+','+(c-k));run=1;}}}
 for(let c=0;c<cols;c++){let run=1;for(let r=1;r<=rows;r++){
   if(r<rows&&b[r][c]!==null&&b[r][c]===b[r-1][c])run++;
   else{if(run>=3)for(let k=1;k<=run;k++)hit.add((r-k)+','+c);run=1;}}}
 return [...hit].map(s=>s.split(',').map(Number));
}
export function hasMoves(b,rows,cols){
 const dirs=[[0,1],[1,0]];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)for(const[dr,dc]of dirs){
  const r2=r+dr,c2=c+dc;if(r2>=rows||c2>=cols)continue;
  [b[r][c],b[r2][c2]]=[b[r2][c2],b[r][c]];
  const ok=findMatches(b,rows,cols).length>0;
  [b[r][c],b[r2][c2]]=[b[r2][c2],b[r][c]];
  if(ok)return[[r,c],[r2,c2]];
 }return null;
}
export function createBoard(rows,cols,types,rng=Math.random){
 for(let attempt=0;attempt<200;attempt++){
  const b=[];
  for(let r=0;r<rows;r++){b.push([]);for(let c=0;c<cols;c++){
   let v;do{v=Math.floor(rng()*types);}
   while((c>=2&&b[r][c-1]===v&&b[r][c-2]===v)||(r>=2&&b[r-1][c]===v&&b[r-2][c]===v));
   b[r].push(v);}}
  if(hasMoves(b,rows,cols))return b;
 }
 throw new Error('sem tabuleiro válido');
}
export function collapse(b,rows,cols,types,rng=Math.random){
 for(let c=0;c<cols;c++){
  const stack=[];
  for(let r=rows-1;r>=0;r--)if(b[r][c]!==null)stack.push(b[r][c]);
  for(let r=rows-1,i=0;r>=0;r--,i++)b[r][c]=i<stack.length?stack[i]:Math.floor(rng()*types);
 }
 return b;
}
export function scoreFor(count,combo){return count*60*combo+(count>3?(count-3)*120*combo:0);}
