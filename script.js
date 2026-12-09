(function(){
var app=document.getElementById('app');
// Tabelas oficiais do The Resistance: [membros da Resistência, impostores] e jogadores por missão
var TEAMS={5:[3,2],6:[4,2],7:[4,3],8:[5,3],9:[6,3],10:[6,4]};
var SIZES={5:[2,3,2,3,3],6:[2,3,4,3,4],7:[2,3,3,4,4],8:[3,4,4,5,5],9:[3,4,4,5,5],10:[3,4,4,5,5]};
var MAX_REF=5;
var KEY='resistance-state';
var st={step:'count',n:5,missions:[null,null,null,null,null],refusals:0,i:0,votes:[],sel:null,arm:false,last:null,names:[],roles:[],started:false,ri:0};
try{
 var sv=JSON.parse(localStorage.getItem(KEY)||'null');
 if(sv&&sv.n>=5&&sv.n<=10&&sv.missions&&sv.missions.length===5){
  st.n=sv.n;st.missions=sv.missions;st.refusals=sv.refusals||0;
  if(sv.names&&sv.names.length===sv.n)st.names=sv.names;
  if(sv.roles&&sv.roles.length===sv.n&&sv.started){st.roles=sv.roles;st.started=true;st.step='board'}
 }
}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify({n:st.n,missions:st.missions,refusals:st.refusals,names:st.names,roles:st.roles,started:st.started}))}catch(e){}}
function h(html){app.innerHTML=html}
function $(id){return document.getElementById(id)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function sizes(){return SIZES[st.n]}
function needFails(k){return (st.n>=7&&k===3)?2:1}
function count(v){return st.missions.filter(function(m){return m===v}).length}
function cur(){return st.missions.indexOf(null)}
function spiesWinByRefusal(){return st.refusals>=MAX_REF}
function over(){return count('s')>=3||count('f')>=3||spiesWinByRefusal()||cur()===-1}
function resistanceWon(){return !spiesWinByRefusal()&&count('s')>=3}
function total(){return sizes()[cur()]}
function reset(){st.missions=[null,null,null,null,null];st.refusals=0;st.arm=false;st.roles=[];st.started=false;st.ri=0;save();st.step='count'}
function boardHtml(){
 var c=cur(),o='<div class="board">';
 for(var k=0;k<5;k++){
  var m=st.missions[k];
  o+='<div class="ms '+(m||'')+(k===c&&!over()?' cur':'')+'"><div class="num">Missão '+(k+1)+'</div><div class="ico">'+(m==='s'?'✔':m==='f'?'✖':'')+'</div><div class="ppl">'+sizes()[k]+' pessoas</div>'+(needFails(k)===2?'<div class="x">exige 2 falhas</div>':'')+'</div>';
 }
 o+='</div><div class="score"><div class="a">'+count('s')+'<small>Resistência</small></div><div>×</div><div class="b">'+count('f')+'<small>Espiões</small></div></div>';
 o+='<div class="ref"><div class="lbl">Equipes recusadas em sequência ('+st.refusals+' de '+MAX_REF+')</div><div class="rd">';
 for(var r=0;r<MAX_REF;r++)o+='<div class="rdot'+(r<st.refusals?' on':'')+'">'+(r<st.refusals?'✖':'')+'</div>';
 return o+'</div></div>';
}
function render(){
 if(st.step==='count'){
  var t=TEAMS[st.n];
  h('<h1>🕵️ Resistance</h1><p>Quantos jogadores vão participar?</p>'+
   '<div class="row stepper"><button id="m" aria-label="Menos">−</button><div class="n">'+st.n+'</div><button id="p" aria-label="Mais">+</button></div>'+
   '<p><b>'+t[0]+'</b> Agentes da Resistência · <b>'+t[1]+'</b> Impostores</p>'+
   '<button class="btn" id="go">Continuar</button>');
  $('m').onclick=function(){if(st.n>5){st.n--;render()}};
  $('p').onclick=function(){if(st.n<10){st.n++;render()}};
  $('go').onclick=function(){st.step='names';render()};
 }
 else if(st.step==='names'){
  var inp='';
  for(var k=0;k<st.n;k++)inp+='<input class="in" id="n'+k+'" maxlength="16" value="'+esc(st.names[k]||('Jogador '+(k+1)))+'" aria-label="Jogador '+(k+1)+'">';
  h('<h1>Nomes dos jogadores</h1><p>Digite os '+st.n+' nomes. Serão sorteados '+TEAMS[st.n][0]+' Agentes da Resistência e '+TEAMS[st.n][1]+' Impostores.</p><div class="names">'+inp+'</div><div class="row2"><button class="btn alt sm" id="bk" style="width:90px">Voltar</button><button class="btn" id="dr">Sortear papéis</button></div>');
  $('bk').onclick=function(){st.step='count';render()};
  $('dr').onclick=function(){
   var nm=[];
   for(var k=0;k<st.n;k++){var v=$('n'+k).value.trim();nm.push(v||('Jogador '+(k+1)))}
   for(var a=0;a<st.n;a++)for(var b=a+1;b<st.n;b++)if(nm[a].toLowerCase()===nm[b].toLowerCase())nm[b]=nm[b]+' ('+(b+1)+')';
   st.names=nm;
   var r=[];
   for(var x=0;x<TEAMS[st.n][0];x++)r.push('r');
   for(var y=0;y<TEAMS[st.n][1];y++)r.push('i');
   for(var u=r.length-1;u>0;u--){var w=Math.floor(Math.random()*(u+1));var tmp=r[u];r[u]=r[w];r[w]=tmp}
   st.roles=r;st.started=false;st.ri=0;st.missions=[null,null,null,null,null];st.refusals=0;st.arm=false;save();
   st.step='rpass';render();
  };
 }
 else if(st.step==='rpass'){
  var nm2=st.names[st.ri];
  h('<p>Sorteio de papéis · '+(st.ri+1)+' de '+st.n+'</p><h2>Passe o celular para<br>'+esc(nm2)+'</h2><p>Só toque quando estiver com o aparelho e ninguém estiver olhando.</p><button class="btn" id="see">Sou '+esc(nm2)+', ver meu papel</button>');
  $('see').onclick=function(){st.step='rshow';render()};
 }
 else if(st.step==='rshow'){
  var body;
  if(st.roles[st.ri]==='i'){
   var others=[];for(var q=0;q<st.n;q++)if(q!==st.ri&&st.roles[q]==='i')others.push(esc(st.names[q]));
   body='<div class="res f"><div class="big sm">IMPOSTOR</div><p style="color:#fff">'+(others.length===1?'O outro impostor é':'Os outros impostores são')+'<br><b>'+others.join(', ')+'</b></p></div><p>Nas missões, você pode votar sucesso ou falha.</p>';
  } else {
   body='<div class="res s"><div class="big sm">AGENTE DA RESISTÊNCIA</div><p style="color:#fff">Nas missões, vote sempre sucesso.</p></div>';
  }
  h('<h2>'+esc(st.names[st.ri])+', seu papel secreto</h2>'+body+'<button class="btn" id="hide">Entendi, esconder</button>');
  $('hide').onclick=function(){st.ri++;st.step=st.ri>=st.n?'rdone':'rpass';render()};
 }
 else if(st.step==='rdone'){
  h('<h1>✅ Papéis distribuídos</h1><p>Todos já sabem o seu papel. Boa partida!</p><button class="btn" id="stt">Começar partida</button>');
  $('stt').onclick=function(){st.started=true;save();st.step='board';render()};
 }
 else if(st.step==='board'){
  if(over()){
   var win=resistanceWon();
   var impNames=[];for(var z=0;z<st.n;z++)if(st.roles[z]==='i')impNames.push(st.names[z]);
   var why=spiesWinByRefusal()?'5 equipes recusadas':(win?'3 missões com sucesso':'3 missões falharam');
   h(boardHtml()+'<div class="res '+(win?'s':'f')+'"><div class="big">'+(win?'A RESISTÊNCIA VENCEU':'OS ESPIÕES VENCERAM')+'</div><p style="color:#fff">'+why+'</p></div>'+
    '<div class="grp"><div class="gl">'+(impNames.length===1?'O impostor era':'Os impostores eram')+'</div><div class="imps">'+impNames.map(function(n2){return '<span class="imp">🕵️ '+esc(n2)+'</span>'}).join('')+'</div></div>'+
    '<div class="row2"><button class="btn alt" id="undo">Desfazer última</button><button class="btn" id="nw" style="padding:14px;font-size:1rem">Novo jogo</button></div>');
   $('nw').onclick=function(){reset();render()};
   $('undo').onclick=function(){
    if(spiesWinByRefusal()){st.refusals=MAX_REF-1}
    else{var k=cur()===-1?4:cur()-1;if(k>=0)st.missions[k]=null}
    save();render();
   };
   return;
  }
  var c=cur();
  h('<h1>🗳️ Resistance</h1>'+boardHtml()+
   '<button class="btn" id="go">Votar na missão '+(c+1)+' ('+sizes()[c]+' pessoas'+(needFails(c)===2?' · 2 falhas para falhar':'')+')</button>'+
   '<div class="row2"><button class="btn alt" id="rf">Equipe recusada (+1)</button><button class="btn alt sm" id="rm"'+(st.refusals===0?' disabled':'')+'>−1</button></div>'+
   '<div class="row2"><button class="btn alt" id="undo"'+(c===0?' disabled':'')+'>Desfazer missão</button><button class="btn alt" id="rs">'+(st.arm?'Toque de novo':'Novo jogo')+'</button></div>');
  $('go').onclick=function(){st.i=0;st.votes=[];st.arm=false;st.step='pass';render()};
  $('rf').onclick=function(){st.refusals++;st.arm=false;save();render()};
  $('rm').onclick=function(){if(st.refusals>0){st.refusals--;save();render()}};
  $('undo').onclick=function(){var k=cur()===-1?4:cur()-1;if(k>=0){st.missions[k]=null;save();st.arm=false;render()}};
  $('rs').onclick=function(){if(st.arm){reset()}else st.arm=true;render()};
 }
 else if(st.step==='pass'){
  var dots='';for(var k2=0;k2<total();k2++)dots+='<div class="dot'+(k2<st.i?' on':'')+'"></div>';
  h('<div class="dots">'+dots+'</div><p>Missão '+(cur()+1)+' · Voto '+(st.i+1)+' de '+total()+'</p><h2>Passe o celular para o próximo jogador</h2><p>Só toque quando estiver com o aparelho e ninguém estiver olhando.</p><button class="btn" id="show">Sou eu, mostrar opções</button>');
  $('show').onclick=function(){st.sel=null;st.step='vote';render()};
 }
 else if(st.step==='vote'){
  h('<h2>Seu voto é secreto</h2><div class="votes"><button class="vote s'+(st.sel==='s'?' sel':'')+'" id="vs">✔<br>Sucesso</button><button class="vote f'+(st.sel==='f'?' sel':'')+'" id="vf">✖<br>Falha</button></div>'+
   '<button class="btn" id="ok"'+(st.sel?'':' disabled')+'>Confirmar voto</button>');
  $('vs').onclick=function(){st.sel='s';render()};
  $('vf').onclick=function(){st.sel='f';render()};
  $('ok').onclick=function(){
   if(!st.sel)return;
   st.votes.push(st.sel);st.sel=null;st.i++;
   if(navigator.vibrate)try{navigator.vibrate(40)}catch(e){}
   st.step=st.i>=total()?'ready':'pass';render();
  };
 }
 else if(st.step==='ready'){
  h('<h1>✅ Todos votaram</h1><p>Quando o grupo estiver pronto, revele o resultado.</p><button class="btn" id="rv">Revelar resultado</button>');
  $('rv').onclick=function(){
   var fails=st.votes.filter(function(v){return v==='f'}).length;
   var need=needFails(cur());
   st.last={ok:fails<need,fails:fails,need:need,succ:st.votes.length-fails,n:cur()+1};
   st.missions[cur()]=st.last.ok?'s':'f';
   st.refusals=0;
   save();st.step='result';render();
  };
 }
 else if(st.step==='result'){
  var r=st.last;
  var grp=function(cls,ico,label,n){
   var c2='';for(var k3=0;k3<n;k3++)c2+='<div class="card '+cls+'">'+ico+'</div>';
   return '<div class="grp"><div class="gl">'+label+': '+n+'</div><div class="cards">'+(n?c2:'<span class="none">nenhuma</span>')+'</div></div>';
  };
  h('<p>Missão '+r.n+'</p><div class="res '+(r.ok?'s':'f')+'"><div class="big">'+(r.ok?'SUCESSO':'FALHA')+'</div><p style="color:#fff">'+r.fails+(r.fails===1?' voto de falha':' votos de falha')+(r.need===2?' · esta missão exige 2 falhas':'')+'</p></div>'+
   grp('s','✔','Cartas de sucesso',r.succ)+grp('f','✖','Cartas de falha',r.fails)+
   '<p>As cartas aparecem agrupadas, sem ordem, para não revelar quem votou o quê.</p>'+
   '<button class="btn" id="bk">'+(over()?'Ver resultado final':'Voltar ao placar')+'</button>');
  $('bk').onclick=function(){st.step='board';render()};
 }
}
render();
})();
