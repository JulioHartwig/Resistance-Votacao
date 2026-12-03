(function(){
var app=document.getElementById('app');
var SIZES=[2,3,2,3,3];
var MAX_REF=5;
var KEY='resistance-state';
var st={step:'names',missions:[null,null,null,null,null],refusals:0,i:0,votes:[],sel:null,arm:false,last:null,
 names:['Jogador 1','Jogador 2','Jogador 3','Jogador 4','Jogador 5'],roles:[],started:false,ri:0};
try{
 var sv=JSON.parse(localStorage.getItem(KEY)||'null');
 if(sv&&sv.missions&&sv.missions.length===5){
  st.missions=sv.missions;st.refusals=sv.refusals||0;
  if(sv.names&&sv.names.length===5)st.names=sv.names;
  if(sv.roles&&sv.roles.length===5&&sv.started){st.roles=sv.roles;st.started=true;st.step='board'}
 }
}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify({missions:st.missions,refusals:st.refusals,names:st.names,roles:st.roles,started:st.started}))}catch(e){}}
function h(html){app.innerHTML=html}
function $(id){return document.getElementById(id)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function count(v){return st.missions.filter(function(m){return m===v}).length}
function cur(){return st.missions.indexOf(null)}
function spiesWinByRefusal(){return st.refusals>=MAX_REF}
function over(){return count('s')>=3||count('f')>=3||spiesWinByRefusal()||cur()===-1}
function resistanceWon(){return !spiesWinByRefusal()&&count('s')>=3}
function total(){return SIZES[cur()]}
function reset(){st.missions=[null,null,null,null,null];st.refusals=0;st.arm=false;st.roles=[];st.started=false;st.ri=0;save();st.step='names'}
function boardHtml(){
 var c=cur(),o='<div class="board">';
 for(var k=0;k<5;k++){
  var m=st.missions[k];
  o+='<div class="ms '+(m||'')+(k===c&&!over()?' cur':'')+'"><div class="num">Missão '+(k+1)+'</div><div class="ico">'+(m==='s'?'✔':m==='f'?'✖':'')+'</div><div class="ppl">'+SIZES[k]+' pessoas</div></div>';
 }
 o+='</div><div class="score"><div class="a">'+count('s')+'<small>Resistência</small></div><div>×</div><div class="b">'+count('f')+'<small>Espiões</small></div></div>';
 o+='<div class="ref"><div class="lbl">Equipes recusadas em sequência ('+st.refusals+' de '+MAX_REF+')</div><div class="rd">';
 for(var r=0;r<MAX_REF;r++)o+='<div class="rdot'+(r<st.refusals?' on':'')+'">'+(r<st.refusals?'✖':'')+'</div>';
 return o+'</div></div>';
}
function render(){
 if(st.step==='names'){
  var inp='';
  for(var k=0;k<5;k++)inp+='<input class="in" id="n'+k+'" maxlength="16" value="'+esc(st.names[k])+'" aria-label="Jogador '+(k+1)+'">';
  h('<h1>🕵️ Resistance</h1><p>Digite os nomes dos 5 jogadores. Serão sorteados 3 Agentes da Resistência e 2 Impostores.</p><div class="names">'+inp+'</div><button class="btn" id="dr">Sortear papéis</button>');
  $('dr').onclick=function(){
   for(var k=0;k<5;k++){var v=$('n'+k).value.trim();st.names[k]=v||('Jogador '+(k+1))}
   for(var a=0;a<5;a++)for(var b=a+1;b<5;b++)if(st.names[a].toLowerCase()===st.names[b].toLowerCase())st.names[b]=st.names[b]+' ('+(b+1)+')';
   var r=['r','r','r','i','i'];
   for(var x=r.length-1;x>0;x--){var y=Math.floor(Math.random()*(x+1));var t=r[x];r[x]=r[y];r[y]=t}
   st.roles=r;st.started=false;st.ri=0;st.missions=[null,null,null,null,null];st.refusals=0;st.arm=false;save();
   st.step='rpass';render();
  };
 }
 else if(st.step==='rpass'){
  var nm=st.names[st.ri];
  h('<p>Sorteio de papéis · '+(st.ri+1)+' de 5</p><h2>Passe o celular para<br>'+esc(nm)+'</h2><p>Só toque quando estiver com o aparelho e ninguém estiver olhando.</p><button class="btn" id="see">Sou '+esc(nm)+', ver meu papel</button>');
  $('see').onclick=function(){st.step='rshow';render()};
 }
 else if(st.step==='rshow'){
  var body;
  if(st.roles[st.ri]==='i'){
   var other='';for(var q=0;q<5;q++)if(q!==st.ri&&st.roles[q]==='i')other=st.names[q];
   body='<div class="res f"><div class="big sm">IMPOSTOR</div><p style="color:#fff">O outro impostor é<br><b>'+esc(other)+'</b></p></div><p>Nas missões, você pode votar sucesso ou falha.</p>';
  } else {
   body='<div class="res s"><div class="big sm">AGENTE DA RESISTÊNCIA</div><p style="color:#fff">Nas missões, vote sempre sucesso.</p></div>';
  }
  h('<h2>'+esc(st.names[st.ri])+', seu papel secreto</h2>'+body+'<button class="btn" id="hide">Entendi, esconder</button>');
  $('hide').onclick=function(){st.ri++;st.step=st.ri>=5?'rdone':'rpass';render()};
 }
 else if(st.step==='rdone'){
  h('<h1>✅ Papéis distribuídos</h1><p>Todos já sabem o seu papel. Boa partida!</p><button class="btn" id="stt">Começar partida</button>');
  $('stt').onclick=function(){st.started=true;save();st.step='board';render()};
 }
 else if(st.step==='board'){
  if(over()){
   var win=resistanceWon();
   var why=spiesWinByRefusal()?'5 equipes recusadas':(win?'3 missões com sucesso':'3 missões falharam');
   h(boardHtml()+'<div class="res '+(win?'s':'f')+'"><div class="big">'+(win?'A RESISTÊNCIA VENCEU':'OS ESPIÕES VENCERAM')+'</div><p style="color:#fff">'+why+'</p></div>'+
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
   '<button class="btn" id="go">Votar na missão '+(c+1)+' ('+SIZES[c]+' pessoas)</button>'+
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
   st.last={ok:fails<1,fails:fails,succ:st.votes.length-fails,n:cur()+1};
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
  h('<p>Missão '+r.n+'</p><div class="res '+(r.ok?'s':'f')+'"><div class="big">'+(r.ok?'SUCESSO':'FALHA')+'</div><p style="color:#fff">'+r.fails+(r.fails===1?' voto de falha':' votos de falha')+'</p></div>'+
   grp('s','✔','Cartas de sucesso',r.succ)+grp('f','✖','Cartas de falha',r.fails)+
   '<p>As cartas aparecem agrupadas, sem ordem, para não revelar quem votou o quê.</p>'+
   '<button class="btn" id="bk">'+(over()?'Ver resultado final':'Voltar ao placar')+'</button>');
  $('bk').onclick=function(){st.step='board';render()};
 }
}
render();
})();
