const $=s=>document.querySelector(s);
const TERMO=`<p>Para participar do projeto social no Instituto DF e Entorno Esporte e Cidadania (I.D.E.), atletas e responsáveis precisam seguir as normas descritas a seguir:</p><ol class="termo-lista"><li>A inscrição só será aceita mediante apresentação da ficha de cadastro preenchida e assinada pelo responsável, junto com atestado médico comunicando que o aluno está apto ao esporte e declaração escolar;</li><li>O I.D.E. será o representante legal do atleta, autorizando a participar das atividades do projeto, podendo realizar os atos e procedimentos necessários para sua participação, inclusive em situações de emergência, sempre em nome e no interesse do atleta;</li><li>É proibida a atividade esportiva sem o mínimo exigido pelo I.D.E.;</li><li>É indispensável que o atleta (aluno) esteja estudando;</li><li>A frequência do aluno é controlada pelo I.D.E., mas fica a cargo do responsável pelo aluno zelar pela frequência do atleta nos treinamentos, e é obrigatório que o aluno esteja uniformizado;</li><li>É de responsabilidade dos responsáveis acompanhar os atletas nos treinos;</li><li><b>Objetos pessoais.</b> O I.D.E. não se responsabiliza por bens materiais. O atleta deverá zelar por seus pertences e evitar levar objetos de valor aos treinamentos. Considerando que as atividades são realizadas em espaço público e de livre circulação, o I.D.E. não oferece guarda ou serviço de vigilância de objetos pessoais, não se responsabilizando por perdas, esquecimentos ou extravios ocorridos sem participação ou responsabilidade legal do Instituto;</li><li><b>Segurança e acidentes.</b> O responsável declara estar ciente de que a prática esportiva envolve riscos inerentes, podendo ocorrer situações como lesões, contusões, machucados e torções, entre outros decorrentes da prática dos esportes oferecidos pelo Instituto. O I.D.E. compromete-se a adotar medidas razoáveis de prevenção, segurança e orientação durante as atividades, prestar os primeiros socorros dentro da capacidade de sua equipe e acionar os serviços de emergência quando necessário, comunicando o responsável;</li><li>É obrigatório o uso de boa conduta tanto dos atletas como dos pais para com a equipe de coordenação e também com os demais atletas do I.D.E. O não cumprimento das normas poderá resultar no desligamento das atividades;</li><li>Uso de imagem: o uso de imagens do atleta para fins de divulgação do projeto depende da autorização do responsável, marcada à parte (autorizo ou não autorizo).</li></ol><p>Ao aceitar este termo, o responsável solicita a inscrição do atleta no Instituto DF e Entorno Esporte e Cidadania (I.D.E.) e declara que leu e concorda com todas as informações acima.</p>`;
const STAFF=['admin','secretaria','financeiro','treinador','comunicacao'];
const CELULAR=matchMedia('(pointer:coarse)').matches,FS={};
let QZ={mats:[],mat:null,partida:null,perg:[],i:0,total:0,acertos:0,t0:0,tm:null,trava:false};
let RECOV=/[#&]type=recovery/.test(location.hash),OK=false,want='inicio',ME=null,PAPEL=null,sb=null,IS_ATLETA=false;
try{const C=window.IDE_CONFIG||{};if(C.SUPABASE_URL&&C.SUPABASE_KEY&&window.supabase)sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_KEY,{auth:{storage:window.sessionStorage}})}catch(x){}
function route(){let h=(location.hash||'#inicio').slice(1),nid=null;if(/^noticia\//.test(h)){nid=decodeURIComponent(h.slice(8));h='noticia'}if(RECOV)h='novasenha';if(['adm','atleta','quiz'].includes(h)&&!OK){want=h;h='login'}if(h==='adm'&&OK&&!STAFF.includes(PAPEL))h='inicio';if(h==='atleta'&&OK&&!IS_ATLETA&&STAFF.includes(PAPEL))h='adm';$('#nav-login').hidden=OK;$('#nav-sair').hidden=!OK;$('#nav a[href="#adm"]').hidden=!OK||!STAFF.includes(PAPEL);$('#nav a[href="#atleta"]').hidden=!OK||(STAFF.includes(PAPEL)&&!IS_ATLETA);{const qn=$('#nav a[href="#quiz"]');if(qn)qn.hidden=!OK||!(IS_ATLETA||STAFF.includes(PAPEL))}const v=document.getElementById('v-'+h)||$('#v-inicio');document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e===v));document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+v.id.slice(2)));document.querySelectorAll('#nav .ng').forEach(g=>{g.classList.toggle('on',!!g.querySelector('a.on'));g.open=false});scrollTo(0,0);if(h==='atleta')loadAt();if(h==='quiz')qzLoad();else clearTimeout(QZ.tm);if(h==='inicio')setTimeout(homeArea,0);setTimeout(()=>caoRota(h),0);if(h==='matricula')setTimeout(rascEntrar,0);if(h==='noticia')setTimeout(notRender,0);if(h==='inscricao')setTimeout(inscPrep,0);if(h==='voluntario')setTimeout(()=>{const m=$('#vo_m');if(m&&!$('#vo_bt').disabled)m.textContent=''},0);{const w=document.getElementById('wa-float');if(w)w.classList.toggle('off',['adm','atleta','login','quiz','matricula'].includes(h))}}
addEventListener('hashchange',route);route();
// Matrícula
const esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fd=v=>v?v.split('-').reverse().join('/'):'—';
// Documentos pedidos na matrícula. A chave vai em docs_paths; "cert" é só dos envios antigos.
const DOCS=[['rg_f','Identidade do atleta: frente','Atleta'],['rg_v','Identidade do atleta: verso','Atleta'],['res','Comprovante de residência','Atleta'],['saude','Atestado de saúde','Atleta'],['esc','Comprovante escolar','Atleta'],['pai_f','Identidade do pai: frente','Pai'],['pai_v','Identidade do pai: verso','Pai'],['mae_f','Identidade da mãe: frente','Mãe'],['mae_v','Identidade da mãe: verso','Mãe']];
const DOCS_ALL=[['foto','Foto do atleta','Atleta'],...DOCS],DOC_ANTIGO=['cert','Certidão ou RG (envio antigo)'];
const docNome=k=>({res:'residencia',esc:'escolaridade',foto:'foto'})[k]||k;
const docRz=(f,k)=>rz(f,k==='foto'?320:1400,k==='foto'?.8:.72);
const F=[['Dados do atleta',[['nome','Nome completo'],['nasc','Data de nascimento','date'],['rg','RG'],['cpf','CPF'],['cep','CEP'],['sexo','Sexo do atleta','sel',['Masculino','Feminino']],['foto','Foto do atleta (para a carteirinha)','img']]],
['Responsável',[['resp','Nome do responsável'],['zap','WhatsApp com DDD','tel'],['email','E-mail','email']]],
['Pai',[['pai','Nome do pai'],['paiRg','RG do pai'],['paiCpf','CPF do pai']]],
['Mãe',[['mae','Nome da mãe'],['maeRg','RG da mãe'],['maeCpf','CPF da mãe']]],
['Informações esportivas',[['pos','Posição'],['clube','Clube anterior (se houver)'],['cat','Categoria desejada','sel',[]]]],
['Documentos do atleta',DOCS.filter(d=>d[2]==='Atleta').map(d=>['d_'+d[0],d[1],'img'])],
['Documentos dos pais (só a identidade)',DOCS.filter(d=>d[2]!=='Atleta').map(d=>['d_'+d[0],d[1],'img'])],
['Consentimentos',[['c1','Li a <a href="#privacidade" target="_blank">Política de privacidade</a> e autorizo o tratamento dos dados do atleta (LGPD).','chk'],['c3','Li e aceito o <a href="#regulamento" target="_blank">Termo de compromisso do I.D.E.</a> (normas do projeto, objetos pessoais, segurança e acidentes).','chk'],['c2','Autorizo o uso de imagem do atleta para fins de divulgação do projeto (opcional).','chk']]],
['Confirmação',[]]];
const REQ={sexo:'o sexo do atleta',foto:'a foto do atleta',nome:'nome do atleta',nasc:'data de nascimento',rg:'RG',cpf:'CPF',resp:'nome do responsável',zap:'WhatsApp',c1:'o consentimento LGPD',c3:'o aceite do Termo de compromisso'};
let s=0,V={},CATN=[];
// CSV para Excel pt-BR (; e BOM). Células que começam com = + - @ ganham ' para não virarem fórmula.
function csv(nome,cols,rows){const q=v=>{v=v==null?'':String(v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
const t='\ufeff'+[cols.map(c=>q(c[0])),...rows.map(r=>cols.map(c=>q(r[c[1]])))].map(l=>l.join(';')).join('\r\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));a.download=nome+'-'+new Date().toISOString().slice(0,10)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)}
const MASK={cpf:v=>v.replace(/\D/g,'').slice(0,11).replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d{1,2})$/,'$1-$2'),
cep:v=>v.replace(/\D/g,'').slice(0,8).replace(/(\d{5})(\d)/,'$1-$2'),
zap:v=>v.replace(/\D/g,'').slice(0,11).replace(/^(\d{2})(\d)/,'($1) $2').replace(/(\d{4,5})(\d{4})$/,'$1-$2')};
const maskOf=k=>/cpf$/i.test(k)?'cpf':k==='cep'?'cep':k==='zap'?'zap':null;
const cpfOk=c=>{c=String(c).replace(/\D/g,'');if(c.length!==11||/^(\d)\1+$/.test(c))return false;for(let t=9;t<11;t++){let d=0;for(let i=0;i<t;i++)d+=c[i]*(t+1-i);d=(d*10)%11%10;if(+c[t]!==d)return false}return true};
const rz=(f,m,q)=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,m/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',q))};i.onerror=no;i.src=r.result};r.onerror=no;r.readAsDataURL(f)});
async function pick(k,el){const f=el.files[0];if(!f)return;const n=$('#n_'+k);try{V[k]=await docRz(f,k.replace(/^d_/,''));n.innerHTML='<img class="dp" src="'+V[k]+'" alt="Pré-visualização">Imagem anexada. Confira se está nítida.';rascImg(k)}catch(e){n.textContent='Não foi possível ler essa imagem. Tente outra.'}}
let _db;async function getDb(){if(_db)return _db;try{const c=window.claude&&await window.claude.use('db');if(c)_db=c}catch(e){}return _db}
function draw(){if(ME&&!V.email&&F[s][1].some(x=>x[0]==='email'))V.email=ME.email||'';$('#st').innerHTML=F.map((_,i)=>`<i class="${i<=s?'on':''}"></i>`).join('');
let h=`<h3>Etapa ${s+1} de ${F.length}: ${F[s][0]}</h3>`;if(F[s][0]==='Consentimentos')h+=`<div class="termo-box" tabindex="0" aria-label="Termo de compromisso do I.D.E."><h4>Termo de compromisso do I.D.E.</h4>${TERMO}</div>`;if(F[s][1].some(x=>/^d_/.test(x[0])))h+='<p class="note">Fotos nítidas, com o documento inteiro na imagem. Todos são opcionais agora: se não tiver em mãos, envie depois na Área do atleta.</p>';
F[s][1].forEach(([k,l,t,o])=>{if(t==='chk')h+=`<label><input type="checkbox" style="width:auto" ${V[k]?'checked':''} onchange="V.${k}=this.checked"> ${l}</label>`;
else if(t==='img')h+=`<div class="foto-campo"><span class="foto-l">${l}</span>${fotoBtns('fi_'+k,`pick('${k}',this)`)}</div><p class="note" id="n_${k}">${V[k]?'<img class="dp" src="'+V[k]+'" alt="Pré-visualização">Imagem anexada.':''}</p>`;
else if(t==='sel')h+=`<label>${l}<select onchange="V.${k}=this.value"><option value="">Selecione</option>${(k==='cat'?CATN:o).map(x=>`<option${V[k]===x?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`;
else{const mk=maskOf(k);h+=`<label>${l}<input type="${t||'text'}" ${mk?`inputmode="numeric" autocomplete="off" oninput="this.value=MASK.${mk}(this.value);V.${k}=this.value"`:`oninput="V.${k}=this.value"`} value="${esc(V[k])}"></label>`}});
if(s===F.length-1)h+=`<p>Atleta: <b>${esc(V.nome)}</b><br>Responsável: <b>${esc(V.resp)}</b></p><p class="note">Confira os dados. Ao enviar, você recebe um protocolo e abre a conversa com o WhatsApp do IDE já com os dados da matrícula.</p>${(sb&&!ME)?acessoCard():''}`;
$('#fs').innerHTML=h;$('#bp').style.visibility=s?'visible':'hidden';$('#bn').textContent=s===F.length-1?'Enviar pré-matrícula':'Continuar'}
function stepOk(){if(sb&&!ME&&F[s][1].some(x=>x[0]==='email')&&!V.email){$('#fm').textContent='Informe o e-mail: ele será o login da conta.';return false}
for(const [k] of F[s][1]){if(REQ[k]&&!V[k]){$('#fm').textContent='Preencha: '+REQ[k]+'.';return false}if(/cpf$/i.test(k)&&V[k]&&!cpfOk(V[k])){$('#fm').textContent='O CPF informado não é válido. Confira os números.';return false}}if(s===0&&V.nasc){const d=new Date(V.nasc),h=new Date();if(d>h||d.getFullYear()<h.getFullYear()-60){$('#fm').textContent='Confira a data de nascimento.';return false}}
if(V.zap&&!/^\d{10,11}$/.test(V.zap.replace(/\D/g,''))){$('#fm').textContent='WhatsApp: informe DDD e número (10 ou 11 dígitos).';return false}
if(V.cep&&V.cep.replace(/\D/g,'').length!==8){$('#fm').textContent='O CEP precisa ter 8 números.';return false}
if(V.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(V.email)){$('#fm').textContent='Confira o e-mail.';return false}
$('#fm').textContent='';return true}
function waMsg(proto){const g=k=>V[k]||'—';return `*Pré-matrícula IDE* ${proto}\nAtleta: ${g('nome')}\nSexo: ${g('sexo')}\nNascimento: ${fd(V.nasc)}\nRG: ${g('rg')} | CPF: ${g('cpf')} | CEP: ${g('cep')}\nResponsável: ${g('resp')} (${g('zap')}) ${V.email||''}\nPai: ${g('pai')} | RG ${g('paiRg')} | CPF ${g('paiCpf')}\nMãe: ${g('mae')} | RG ${g('maeRg')} | CPF ${g('maeCpf')}\nPosição: ${g('pos')} | Categoria: ${g('cat')} | Clube anterior: ${g('clube')}\nUso de imagem autorizado: ${V.c2?'sim':'não'}\nTermo de compromisso aceito: ${V.c3?'sim':'não'}\n\nVou enviar em seguida as fotos: identidade do atleta (frente e verso), comprovante de residência, atestado de saúde, comprovante escolar e identidade dos pais.`}
const toBlob=async d=>(await fetch(d)).blob();
const JAEXISTE='Este e-mail já tem conta. Entre com a sua senha: o que você preencheu fica salvo e você continua de onde parou.';
async function criaConta(){let ok=false,msg='';try{const {data,error}=await sb.functions.invoke('criar-conta',{body:{email:V.email,senha:V.senha}});
if(error){let j=null;try{j=await error.context.json()}catch(e){}if(j&&j.erro==='existe')throw new Error(JAEXISTE);if(j&&j.erro)throw new Error(j.erro);msg='fn'}else if(data&&data.ok)ok=true}catch(e){if(e.message!=='fn'&&e.message!==undefined&&!/Failed to send|fetch|not found|NOT_FOUND/i.test(e.message))throw e;msg='fn'}
if(ok){const r=await sb.auth.signInWithPassword({email:V.email,password:V.senha});if(r.error)throw r.error;await setMe(r.data.session);return}
const r=await sb.auth.signUp({email:V.email,password:V.senha});if(r.error){if(/registered|exists/i.test(r.error.message))throw new Error(JAEXISTE);throw r.error}if(r.data.session)await setMe(r.data.session)}
async function send(){const m=$('#fm');if(!sb){m.textContent=noSb;return}
if(!ME){if(!V.email){m.textContent='Informe o e-mail do responsável (etapa Responsável): ele será o seu login.';return}
if(V._temConta){if(!V.senhaE){m.textContent='Digite a sua senha para entrar e enviar a matrícula.';return}}else{if(!V.senha||V.senha.length<8){m.textContent='Crie uma senha de 8 ou mais caracteres.';return}
if(V.senha!==V.senha2){m.textContent='As senhas não conferem.';return}}}
if(ME){const dm=await dupMsg();if(dm){m.textContent=dm;return}}
m.textContent='Enviando…';
const proto='IDE-'+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase();
const msg=waMsg(proto),z=String(PAY.whats||'').replace(/\D/g,'');let saved=false,erro='';
if(sb){try{
if(!ME&&V._temConta){const r=await sb.auth.signInWithPassword({email:toEmail(V.email),password:V.senhaE});if(r.error)throw new Error('a senha não confere com o e-mail '+V.email+'. Confira ou toque em Esqueci a senha.');await setMe(r.data.session);const dm=await dupMsg();if(dm)throw new Error(dm)}
if(!ME){await criaConta();if(!ME){V._temConta=1;throw new Error('Conta criada. Confirme o e-mail recebido e depois entre no site: o que você preencheu fica salvo e você continua de onde parou.')}}
const uid=(await sb.auth.getUser()).data.user.id;
const up=async(k,nome)=>{if(!V[k])return null;const pa=`${uid}/${proto}-${nome}.jpg`;const {error}=await sb.storage.from('documentos').upload(pa,await toBlob(V[k]),{contentType:'image/jpeg',upsert:true});if(error)throw error;return pa};
const foto=await up('foto','foto'),dp={};for(const [k] of DOCS){const p=await up('d_'+k,docNome(k));if(p)dp[k]=p}
const {error}=await sb.from('matriculas').insert({protocolo:proto,nome:V.nome,nascimento:V.nasc,rg:V.rg,cpf:V.cpf,cep:V.cep||null,responsavel:V.resp,whatsapp:V.zap,email:V.email||null,pai:{nome:V.pai||null,rg:V.paiRg||null,cpf:V.paiCpf||null},mae:{nome:V.mae||null,rg:V.maeRg||null,cpf:V.maeCpf||null},categoria:V.cat||null,sexo:V.sexo||null,posicao:V.pos||null,clube_anterior:V.clube||null,foto_path:foto,docs_paths:dp,consentimento:!!V.c1,uso_imagem:!!V.c2,aceite_termo:V.c3?new Date().toISOString():null});
if(error)throw error;saved=true}catch(e){erro=e.message||'erro desconhecido'}}
if(sb&&!saved){if(!ME&&/já tem conta|Confirme o e-mail/.test(erro)&&!V._temConta){V._temConta=1;draw()}rascGrava();m.textContent='Não foi possível registrar a matrícula: '+erro+' Seus dados continuam salvos.';return}
V={};s=0;draw();if(saved){rascApagar();rascAviso();IS_ATLETA=true;route()}
const wa=z?`<br><a class="btn" target="_blank" rel="noopener" href="https://wa.me/55${z}?text=${encodeURIComponent(msg)}">${saved?'Avisar o IDE pelo WhatsApp':'Enviar matrícula ao IDE pelo WhatsApp'}</a>`:'';
if(saved){festa();}if(saved)m.innerHTML=`Matrícula registrada. Protocolo <b>${proto}</b>. A comissão técnica vai analisar e aceitar ou recusar. Sua conta já foi criada: entre com o e-mail e a senha que você escolheu para acompanhar o status. Depois da aprovação, o atleta recebe um login e uma senha próprios.<br><a class="btn" href="#atleta">Abrir a área do atleta</a>${wa}`;
else m.innerHTML=z?`Protocolo <b>${proto}</b>.${wa}<br>Toque no botão para mandar os dados e anexe as fotos na conversa. A matrícula só é validada após esse envio.`:`Protocolo <b>${proto}</b>. O WhatsApp do IDE ainda não foi cadastrado: avise a direção e envie este resumo:<div class="code">${esc(msg).replace(/\n/g,'<br>')}</div>`}
$('#bp').onclick=()=>{s--;$('#fm').textContent='';draw();rascSalvar()};
$('#bn').onclick=()=>{if(!stepOk())return;if(s<F.length-1){s++;draw();rascSalvar()}else send()};
draw();$('#f').addEventListener('input',rascSalvar);$('#f').addEventListener('change',rascSalvar);
// ADM
const TXT=[['hero_titulo','Início: título principal'],['hero_sub','Início: subtítulo'],['impacto','Início: texto "Muito além do futebol"'],['treino_home','Início: card de treinos'],['clube_historia','O Clube: História'],['clube_missao','O Clube: Missão e valores'],['clube_contato','O Clube: Contato (WhatsApp, e-mail, endereço)'],['info_local','Treinos: local'],['info_horario','Treinos: horário'],['info_quinta','Treinos: quintas-feiras'],['info_nota','Treinos: observação'],['info_mensal','Mensalidades'],['info_unif','Uniformes'],['socio_intro','Seja sócio: introdução'],['socio_1_nome','Sócio 1: nome do plano'],['socio_1','Sócio 1: valor e benefícios'],['socio_2_nome','Sócio 2: nome do plano'],['socio_2','Sócio 2: valor e benefícios'],['socio_3_nome','Sócio 3: nome do plano'],['socio_3','Sócio 3: valor e benefícios'],['ano_fundacao','Ano de fundação (conta os "anos de projeto" na página inicial)'],['num_titulos','Número de títulos conquistados (aparece como "23+ títulos" na página inicial)'],['instagram_ide','Instagram do IDE (@usuario) para o botão "Siga o IDE"'],['local_1_nome','Local de treino 1: nome'],['local_1_end','Local de treino 1: endereço completo para o mapa (rua, número, bairro, cidade)'],['local_2_nome','Local de treino 2: nome'],['local_2_end','Local de treino 2: endereço completo para o mapa'],['doacao_texto','Doação por Pix: texto da página inicial'],['patro_intro','Seja patrocinador: introdução'],['cota_1_nome','Cota 1: nome'],['cota_1','Cota 1: valor e contrapartidas'],['cota_2_nome','Cota 2: nome'],['cota_2','Cota 2: valor e contrapartidas'],['cota_3_nome','Cota 3: nome'],['cota_3','Cota 3: valor e contrapartidas'],['comunidades','Comunidades atendidas (separe por vírgula)'],['cidade_ide','Cidade/região onde o IDE atua'],['email_ide','E-mail do IDE (botão de contato em O Clube)']];
const DEF={};document.querySelectorAll('[data-txt]').forEach(e=>DEF[e.dataset.txt]=e.textContent.trim());
let TXM={};const tv=k=>String(TXM[k]??DEF[k]??'').trim();
function txApply(rows){const m=Object.fromEntries((rows||[]).map(r=>[r.chave,r.texto]));TXM=m;document.querySelectorAll('[data-txt]').forEach(e=>{e.textContent=m[e.dataset.txt]??DEF[e.dataset.txt]})}
async function txLoad(){const {data,error}=await sb.from('site_textos').select('*');if(error){$('#cx').innerHTML='<div class="empty"><b>Erro</b>'+esc(error.message)+'<br>Rode o SQL 14-textos-site.sql no Supabase.</div>';return}
const m=Object.fromEntries(data.map(r=>[r.chave,r.texto]));
$('#cx').innerHTML='<p class="note">Edite os textos fixos do site. Em branco ou "Restaurar" volta ao texto original.</p>'+TXT.map(([k,l])=>`<div class="card" style="margin-bottom:8px"><label>${l}<textarea id="tx_${k}" rows="2">${esc(m[k]??DEF[k]??'')}</textarea></label><div class="row"><button class="btn" onclick="txSave('${k}')">Salvar</button><button class="btn alt" onclick="txSave('${k}',1)">Restaurar</button><span class="note" id="txm_${k}" role="status"></span></div></div>`).join('')}
async function txSave(k,reset){const v=reset?'':$('#tx_'+k).value.trim(),n=$('#txm_'+k);const r=v?await sb.from('site_textos').upsert({chave:k,texto:v,atualizado:new Date().toISOString()}):await sb.from('site_textos').delete().eq('chave',k);
if(r.error){n.textContent='Erro: '+r.error.message;return}if(!v)$('#tx_'+k).value=DEF[k]||'';n.textContent=v?'Salvo.':'Restaurado.';pubLoad()}
// Recuperação de senha (só admin): pedidos feitos em "Esqueci a senha"
let PED=[],USR=[],MW={};
const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z ]/g,' ').split(/\s+/).filter(Boolean),
igualNome=(a,b)=>{const x=norm(a),y=norm(b);return x.length>1&&y.length>1&&x[0]===y[0]&&x[x.length-1]===y[y.length-1]},
dig=v=>String(v||'').replace(/\D/g,''),gerSenha=()=>{const c='abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from(crypto.getRandomValues(new Uint32Array(10)),x=>c[x%c.length]).join('')};
async function senhasLoad(ver){const [p,u,m]=await Promise.all([sb.from('pedidos_senha').select('*').order('criado',{ascending:false}).limit(60),sb.rpc('lista_usuarios'),sb.from('matriculas').select('dono,atleta_user,whatsapp,responsavel,nome')]);
if(p.error||u.error||!u.data){$('#cx').innerHTML='<div class="empty"><b>Sem acesso</b>Só o administrador vê os pedidos de senha (rode o SQL 20 no Supabase).</div>';return}
USR=u.data;MW={};(m.data||[]).forEach(x=>[x.dono,x.atleta_user].filter(Boolean).forEach(k=>{(MW[k]=MW[k]||[]).push(x)}));PED=p.data;senhasRender(ver)}
function senhasRender(ver){const pend=PED.filter(x=>x.status==='pendente'),res=PED.filter(x=>x.status!=='pendente');
const linha=p=>{const em=toEmail(p.identificador).toLowerCase(),c=USR.find(x=>x.email.toLowerCase()===em),ms=(c&&MW[c.id])||[],zm=ms[0]&&ms[0].whatsapp,igual=ms.some(x=>x.whatsapp&&dig(x.whatsapp).slice(-9)===dig(p.whatsapp).slice(-9)),nomes=[...new Set(ms.flatMap(x=>[x.responsavel,x.nome]).filter(Boolean))],nomeOk=!!p.nome&&nomes.some(n=>igualNome(n,p.nome));
let ac;if(p.status!=='pendente')ac='<span class="badge">resolvido</span>';
else if(!c)ac='<p class="note">Nenhuma conta com esse login ou e-mail. Confira com a pessoa ou dispense o pedido.</p><button class="btn alt" onclick="pedOk(\''+p.id+'\')">Dispensar</button>';
else if(c.protegido)ac='<p class="note">Conta do administrador principal: a senha só ele mesmo troca.</p><button class="btn alt" onclick="pedOk(\''+p.id+'\')">Dispensar</button>';
else ac=`<label>Nova senha (já vem uma automática; pode trocar)<input id="np_${p.id}" value="${gerSenha()}" autocomplete="off" spellcheck="false"></label><div class="row"><button type="button" class="btn alt" onclick="$('#np_${p.id}').value=gerSenha()">🎲 Gerar outra</button><button class="btn" onclick="pedSalvar('${p.id}','${c.id}')">Definir nova senha</button><button class="btn alt" onclick="pedOk('${p.id}')">Dispensar</button></div>`;
return `<div class="card" id="ped_${p.id}" style="margin-bottom:10px"><p><b>${esc(p.identificador)}</b> <span class="note">${dh(p.criado)}</span></p><p>Nome informado: <b>${esc(p.nome||'(não informado)')}</b></p><p>WhatsApp informado: <b>${esc(p.whatsapp)}</b></p>${c&&p.status==='pendente'?(ms.length?`<p class="note">Na matrícula: ${nomes.map(esc).join(' · ')||'—'} · WhatsApp ${esc(zm||'—')}</p>${nomeOk&&igual?'<p class="note"><b>Confere:</b> o nome e o WhatsApp batem com a matrícula.</p>':`<p class="note"><b>Atenção:</b> ${nomeOk?'':'o nome não bate com o da matrícula'}${!nomeOk&&!igual?' e ':''}${igual?'':'o WhatsApp é diferente do da matrícula'}. Confirme com o responsável antes de passar a senha.</p>`}`:'<p class="note">Esta conta não tem matrícula para conferir nome e WhatsApp. Confirme a identidade antes de passar a senha.</p>'):''}<div id="pa_${p.id}">${ac}</div></div>`};
$('#cx').innerHTML=(pend.length?pend.map(linha).join(''):'<div class="empty"><b>Nenhum pedido pendente</b>Quando alguém usar "Esqueci a senha" no site, o pedido aparece aqui.</div>')+(res.length?`<p style="margin-top:14px"><button class="btn alt" onclick="senhasRender(${ver?0:1})">${ver?'Ocultar':'Ver'} resolvidos (${res.length})</button></p>${ver?res.map(linha).join(''):''}`:'')+'<p class="note">Antes de passar uma senha nova, confirme que quem pediu é o dono da conta (ex.: ligue para o número da matrícula).</p>'}
async function pedOk(id){await sb.from('pedidos_senha').update({status:'resolvido',resolvido_em:new Date().toISOString()}).eq('id',id);senhasLoad();pend0()}
async function pedSalvar(id,uid){const sn=$('#np_'+id).value.trim(),p=PED.find(x=>x.id===id),box=$('#pa_'+id);if(sn.length<8){alert('A senha precisa ter 8 ou mais caracteres.');return}
box.innerHTML='<p class="note">Salvando…</p>';const r=await userFn({acao:'nova_senha',id:uid,senha:sn});if(r.erro){box.innerHTML='<p class="note">Erro: '+esc(r.erro)+'</p>';return}
await sb.from('pedidos_senha').update({status:'resolvido',resolvido_em:new Date().toISOString()}).eq('id',id);p.status='resolvido';
const msg='Olá! Sua nova senha de acesso ao site do IDE é: '+sn+' . Entre com ela. Não compartilhe com ninguém.';
box.innerHTML=`<p><b>Senha definida.</b> Passe para a pessoa agora: <b>${esc(sn)}</b></p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/55${dig(p.whatsapp)}?text=${encodeURIComponent(msg)}">Enviar pelo WhatsApp</a> <button class="btn alt" onclick="senhasLoad()">Concluir</button>`;pend0()}
const M=['Dashboard','Entradas e saídas','Atletas','Matrículas','Categorias','Comissão técnica','Chamada','Jogos','Notícias','Avisos','Galeria','Vitrine dos pais','Depoimentos','Vídeos','Revelações','Materiais para doação','Inscrições','Voluntários','Gols (artilharia)','Tabela dos campeonatos','Patrocinadores','Sócios','Pagamentos','Financeiro','Transparência','Loja','Eventos','Frases do carrossel','Textos do site','Usuários','Recuperação de senha','Auditoria'];
$('#side').innerHTML=M.map((m,i)=>`<button data-i="${i}">${m}</button>`).join('');
let cur=0,sel=null,MAT=[],unsub=null;
async function pend0(){if(!sb||!ME||PAPEL!=='admin')return;const r=await sb.from('pedidos_senha').select('id',{count:'exact',head:true}).eq('status','pendente');const b=document.querySelector('#side button[data-i="'+M.indexOf('Recuperação de senha')+'"]');if(b)b.textContent='Recuperação de senha'+(r.count?' ('+r.count+' pedido'+(r.count>1?'s':'')+')':'')}
async function pend(){pend0();if(!sb||!ME||!['admin','secretaria','treinador'].includes(PAPEL))return;const r=await sb.from('matriculas').select('id',{count:'exact',head:true}).in('status',['Recebida','Em análise']);const b=document.querySelector('#side button[data-i="'+M.indexOf('Matrículas')+'"]');if(b)b.textContent='Matrículas'+(r.count?' ('+r.count+' a decidir)':'')}
function adm(i){if(!STAFF.includes(PAPEL))return;pend();cur=i;document.querySelectorAll('#side button').forEach((b,j)=>b.classList.toggle('on',j==i));
let h=`<h3>${M[i]}</h3>`;
if(M[i]==='Dashboard'){h+='<div id="cx">Carregando…</div>';setTimeout(()=>cashLoad(dash),0)}
else if(M[i]==='Entradas e saídas'){h+='<div id="cx">Carregando…</div>';setTimeout(()=>cashLoad(cash),0)}
else if(M[i]==='Financeiro'){h+='<div id="cx">Carregando…</div>';setTimeout(()=>cashLoad(fin),0)}
else if(M[i]==='Chamada'){h+='<div id="cx">Carregando…</div>';setTimeout(chLoad,0)}
else if(M[i]==='Textos do site'){h+='<div id="cx">Carregando…</div>';setTimeout(txLoad,0)}
else if(M[i]==='Recuperação de senha'){h+='<div id="cx">Carregando…</div>';setTimeout(senhasLoad,0)}
else if(M[i]==='Usuários'){h+='<div id="cx">Carregando…</div>';setTimeout(usersLoad,0)}
else if(M[i]==='Auditoria'){h+='<div id="cx">Carregando…</div>';setTimeout(audLoad,0)}
else if(M[i]==='Pagamentos'){h+='<div id="cx">Carregando…</div>';setTimeout(payLoad,0)}
else if(M[i]==='Atletas'){h+='<div id="cx">Carregando…</div>';setTimeout(atLoad,0)}
else if(CMSM[M[i]]){h+='<div id="cms"></div>';setTimeout(()=>cmsOpen(CMSM[M[i]]),0)}
else if(M[i]==='Matrículas'){h+='<div class="empty">Carregando matrículas…</div>';setTimeout(loadMat,0)}
else h+=`<div class="empty"><b>Sem registros em ${M[i]}</b>Este módulo ainda não foi desenvolvido.</div>`;
$('#adp').innerHTML=h;admTopo()}
$('#side').onclick=e=>{if(e.target.dataset.i)adm(+e.target.dataset.i)};adm(0);
const ST=['Recebida','Em análise','Aguardando documentos','Aprovada','Recusada','Arquivada'];
let MF={q:'',arq:false};
const mapM=r=>{const p=r.pai||{},q=r.mae||{};return{dono:r.dono,id:r.id,proto:r.protocolo,status:r.status,nome:r.nome,nasc:r.nascimento,rg:r.rg,cpf:r.cpf,cep:r.cep,resp:r.responsavel,zap:r.whatsapp,email:r.email,pai:p.nome,paiRg:p.rg,paiCpf:p.cpf,mae:q.nome,maeRg:q.rg,maeCpf:q.cpf,pos:r.posicao,cat:r.categoria,sexo:r.sexo,clube:r.clube_anterior,c2:r.uso_imagem,fotoPath:r.foto_path,docs:r.docs_paths||{},login:r.login,atletaUser:r.atleta_user,criado:r.criado}};
const sUrl=async p=>{if(!sb||!p)return null;const {data}=await sb.storage.from('documentos').createSignedUrl(p,300);return data?data.signedUrl:null};
async function loadMat(){const el=$('#adp');if(!sb||!ME){el.innerHTML='<div class="empty"><b>Entre para ver as matrículas</b></div>';return}
if(!['admin','secretaria','treinador'].includes(PAPEL)){el.innerHTML='<div class="empty"><b>Sem permissão</b>Seu perfil não acessa as matrículas.</div>';return}
const {data,error}=await sb.from('matriculas').select('*').order('criado',{ascending:false});
if(error){el.innerHTML='<div class="empty"><b>Erro ao carregar</b>'+esc(error.message)+'</div>';return}MAT=data.map(mapM);renderMat()}
function renderMat(){const m=sel&&MAT.find(x=>x.id===sel);if(m)return det(m);sel=null;
$('#adp').innerHTML=`<h3>Matrículas</h3><div class="row" style="margin:0 0 10px;align-items:end"><label style="flex:1;min-width:180px">Buscar<input type="search" class="busca" value="${esc(MF.q)}" placeholder="Nome, protocolo ou categoria" oninput="MF.q=this.value;mRows()"></label><label style="width:auto"><input type="checkbox" style="width:auto" ${MF.arq?'checked':''} onchange="MF.arq=this.checked;renderMat()"> Ver arquivadas</label>${['admin','secretaria'].includes(PAPEL)?'<button class="btn alt" onclick="expM()">Exportar planilha</button><button class="btn alt" onclick="cartLote(this)">🖨️ Imprimir carteirinhas</button>':''}</div><div id="mrows"></div>`;mRows()}
function mRows(){const q=MF.q.toLowerCase(),L=MAT.filter(x=>(MF.arq?x.status==='Arquivada':x.status!=='Arquivada')&&(!q||(x.nome+' '+x.proto+' '+(x.cat||'')).toLowerCase().includes(q)));
$('#mrows').innerHTML=L.length?`<div class="scroll"><table><tr><th>Protocolo</th><th>Atleta</th><th>Categoria</th><th>Status</th></tr>${L.map(x=>`<tr style="cursor:pointer" onclick="sel='${esc(x.id)}';renderMat()"><td>${esc(x.proto)}</td><td>${esc(x.nome)}</td><td>${esc(x.cat||'—')}</td><td><span class="badge">${esc(x.status)}</span></td></tr>`).join('')}</table></div><p class="note">${L.length} matrícula(s). Toque em uma linha para ver os dados.</p>`:'<div class="empty"><b>Nenhuma matrícula</b>'+(MAT.length?'Nada encontrado com esse filtro.':'As pré-matrículas enviadas pelo formulário aparecem aqui.')+'</div>'}
function expM(){if(!confirm('A planilha contém CPF, RG e contatos de menores e responsáveis (dados pessoais protegidos pela LGPD). Guarde em local seguro e não compartilhe. Baixar?'))return;
csv('matriculas',[['Protocolo','proto'],['Status','status'],['Atleta','nome'],['Sexo','sexo'],['Nascimento','nasc'],['RG','rg'],['CPF','cpf'],['CEP','cep'],['Categoria','cat'],['Posição','pos'],['Clube anterior','clube'],['Responsável','resp'],['WhatsApp','zap'],['E-mail','email'],['Pai','pai'],['Mãe','mae']],MAT)}
function det(m){const z=String(m.zap||'').replace(/\D/g,'');
$('#adp').innerHTML=`<button class="btn alt" onclick="sel=null;renderMat()">Voltar</button><h3 style="margin-top:12px">${esc(m.nome)}</h3><div class="card"><p>Protocolo: <b>${esc(m.proto)}</b></p><label>Status<select onchange="setSt('${esc(m.id)}',this.value,this)">${ST.map(t=>`<option${t===m.status?' selected':''}>${t}</option>`).join('')}</select></label><div id="acs" style="margin:10px 0">${acessoH(m)}</div>
<p>Nascimento: ${fd(m.nasc)} · Sexo: ${esc(m.sexo||'—')}<br>RG: ${esc(m.rg)} · CPF: ${esc(m.cpf)} · CEP: ${esc(m.cep||'—')}</p>
<p>Responsável: ${esc(m.resp)} · ${esc(m.zap)} ${esc(m.email)}</p>
<p>Pai: ${esc(m.pai||'—')} · RG ${esc(m.paiRg||'—')} · CPF ${esc(m.paiCpf||'—')}<br>Mãe: ${esc(m.mae||'—')} · RG ${esc(m.maeRg||'—')} · CPF ${esc(m.maeCpf||'—')}</p>
<p>Posição: ${esc(m.pos||'—')} · Categoria: ${esc(m.cat||'—')} · Clube anterior: ${esc(m.clube||'—')}<br>Uso de imagem autorizado: ${m.c2?'sim':'não'}</p>
<div class="row"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/55${z}">WhatsApp</a>${m.email?`<a class="btn alt" href="mailto:${esc(m.email)}">E-mail</a>`:''}${['admin','secretaria'].includes(PAPEL)?`<button class="btn alt" onclick="editM()">Editar dados</button>`:''}<button class="btn alt" onclick="cart()">Carteirinha</button><button class="btn alt" onclick="vdocs()">Ver documentos</button>${m.status!=='Arquivada'?`<button class="btn alt" onclick="setSt('${esc(m.id)}','Arquivada')">Arquivar</button>`:''}${PAPEL==='admin'?`<button class="btn alt" onclick="delM()">Excluir</button>`:''}</div><div id="ext" style="margin-top:14px"></div></div>`;admTopo()}
const acessoH=m=>m.status!=='Aprovada'?cobrH(m)+'<p class="note">Quando o status virar Aprovada, o sistema cria a conta do atleta, com login e senha próprios. A conta do responsável não muda.</p>':(m.login?`<p>Login do atleta: <b>${esc(m.login)}</b></p><button class="btn alt" onclick="acessoForm('${esc(m.id)}','nova_senha')">Trocar a senha</button>`:`<p class="note">Aprovada, mas o atleta ainda não tem conta.</p><button class="btn" onclick="acessoForm('${esc(m.id)}','aprovar')">Gerar login e senha</button>`);
async function setSt(id,v,el){const x=MAT.find(y=>y.id===id),ant=x?x.status:null;
if(v==='Aprovada'){if(x&&!x.login){if(el&&ant)el.value=ant;acessoForm(id,'aprovar');return}const ok=await gerarAcesso(id,'aprovar');if(!ok&&el&&ant)el.value=ant;return}
const {error}=await sb.from('matriculas').update({status:v,atualizado:new Date().toISOString()}).eq('id',id);
if(error){alert('Não foi possível salvar o status: '+error.message);if(el&&ant)el.value=ant}else if(x){x.status=v;if(v==='Arquivada'){sel=null;renderMat();return}const b=$('#acs');if(b)b.innerHTML=acessoH(x)}}
async function gerarAcesso(id,acao,senha){const box=$('#acs'),x=MAT.find(y=>y.id===id);if(box)box.innerHTML='<p class="note">Aguarde…</p>';
const {data,error}=await sb.functions.invoke('aprovar-matricula',{body:senha?{matricula_id:id,acao,senha}:{matricula_id:id,acao}});
if(error||!data||data.erro){let msg=(data&&data.erro)||'erro desconhecido';if(error){try{const j=await error.context.json();msg=j.erro||error.message}catch(_){msg=error.message}}
if(box)box.innerHTML=`<p class="note">Não foi possível concluir: ${esc(msg)}</p>`+(x?acessoH(x):'');return false}
if(x){x.status='Aprovada';x.login=data.login}
if(!box)return true;
if(!data.senha){box.innerHTML=acessoH(x||{})+'<p class="note">O atleta já tinha conta. Use "Trocar a senha" se precisar de uma senha nova.</p>';return true}
const z=String((x&&x.zap)||'').replace(/\D/g,'');
const txt='Instituto DF e Entorno - acesso do atleta à Área do atleta\nLogin: '+data.login+'\nSenha: '+data.senha+'\nEntre em: '+location.origin+location.pathname+'#login';
box.innerHTML=`<div class="card"><h3>Acesso do atleta</h3><p>Login: <b>${esc(data.login)}</b><br>Senha: <b>${esc(data.senha)}</b></p><p class="note">Envie agora: a senha não fica salva e não aparece de novo. Se precisar, gere uma nova.</p><div class="row">${z?`<a class="btn" target="_blank" rel="noopener" href="https://wa.me/55${z}?text=${encodeURIComponent(txt)}">Enviar por WhatsApp</a>`:''}<button class="btn alt" onclick="navigator.clipboard&&navigator.clipboard.writeText(decodeURIComponent('${encodeURIComponent(txt)}'))">Copiar</button></div></div>`;return true}
// Escolher a senha do atleta: já vem uma automática, mas dá para gerar outra ou digitar a própria
function acessoForm(id,acao){const box=$('#acs'),x=MAT.find(y=>y.id===id);if(!box)return;const nova=acao==='nova_senha';
box.innerHTML=`<div class="card sen-f"><h3>${nova?'Nova senha do atleta':'Criar o acesso do atleta'}</h3><p class="note">${nova?'':'O login é criado automaticamente. '}A senha já vem gerada: pode usar ela, gerar outra ou apagar e digitar a que você quiser (8 ou mais caracteres).</p><label>Senha<input id="acs_s" type="text" value="${gerSenha()}" minlength="8" maxlength="72" autocomplete="off" spellcheck="false" autocapitalize="off" oninput="$('#acs_m').textContent=this.value.trim().length<8?'Faltam '+(8-this.value.trim().length)+' caracteres.':''"></label><p class="note" id="acs_m" role="status"></p><div class="row"><button type="button" class="btn" onclick="acessoOk('${esc(id)}','${acao}')">${nova?'Salvar nova senha':'Aprovar e criar acesso'}</button><button type="button" class="btn alt" onclick="$('#acs_s').value=gerSenha();$('#acs_m').textContent=''">🎲 Gerar outra</button><button type="button" class="btn alt" onclick="$('#acs').innerHTML=acessoH(MAT.find(y=>y.id==='${esc(id)}')||{})">Cancelar</button></div></div>`;
const i=$('#acs_s');i.focus();i.select()}
async function acessoOk(id,acao){const sn=($('#acs_s')?.value||'').trim();if(sn.length<8){$('#acs_m').textContent='A senha precisa ter 8 ou mais caracteres.';return}
if(sn.length>72){$('#acs_m').textContent='A senha pode ter no máximo 72 caracteres.';return}
const ok=await gerarAcesso(id,acao,sn);if(ok)document.querySelectorAll('select[onchange^="setSt("]').forEach(e=>{if(e.getAttribute('onchange').includes("'"+id+"'"))e.value='Aprovada'})}
async function cart(){const m=MAT.find(x=>x.id===sel);if(!m)return;if(m.fotoPath&&!m.foto)m.foto=await sUrl(m.fotoPath);$('#ext').innerHTML=cartH(m)}
function cartH(m){const bg=`--cart-esc:url('${esc(document.querySelector('.shield').src)}')`,ano=new Date().getFullYear(),cat=m.cat||'';
return `<div class="c2-par"><div class="cart cart2" style="${bg}"><span class="c2-wm" aria-hidden="true"></span><div class="c2-top"><img src="${document.querySelector('.shield').src}" alt=""><div><b>Instituto DF e Entorno</b><span>Carteirinha do atleta</span></div></div><div class="c2-body">${m.foto?`<img class="ph2" src="${m.foto}" alt="Foto de ${esc(m.nome)}">`:'<div class="ph2">Sem foto</div>'}<div class="c2-info"><h3>${esc(m.nome)}</h3><dl><dt>Nascimento</dt><dd>${fd(m.nasc)}</dd>${(m.rg||m.cpf)?`<dt>RG/CPF</dt><dd>${esc(m.rg||m.cpf)}</dd>`:''}</dl></div></div><div class="c2-foot"><span>${m.proto?'Matrícula '+esc(m.proto):'Atleta do IDE'}</span><span>ideesporte.com</span></div></div>${cartVerso(m)}</div>${cartReg(m)}`}
async function vdocs(){const m=MAT.find(x=>x.id===sel),o=[];
for(const [n,l,g] of [...DOCS,[DOC_ANTIGO[0],DOC_ANTIGO[1],'Atleta']]){const u=await sUrl(m.docs[n]);if(u)o.push(`<p><b>${l}</b></p><a href="${u}" target="_blank" rel="noopener"><img style="max-width:100%;border-radius:8px" src="${u}" alt="${l}"></a>`)}
const falta=DOCS.filter(d=>!m.docs[d[0]]).map(d=>d[1]);
$('#ext').innerHTML=(o.join('')||'<p class="note">Nenhum documento anexado.</p>')+(falta.length?`<p class="note" style="margin-top:10px"><b>Ainda não enviados:</b> ${falta.join(' · ')}. Use Editar dados para adicionar.</p>${cobrH(m,'d')}`:'')}
const MEF=[['nome','Nome completo'],['nasc','Data de nascimento','date'],['rg','RG'],['cpf','CPF'],['cep','CEP'],['resp','Responsável'],['zap','WhatsApp com DDD','tel'],['email','E-mail','email'],['pai','Nome do pai'],['paiRg','RG do pai'],['paiCpf','CPF do pai'],['mae','Nome da mãe'],['maeRg','RG da mãe'],['maeCpf','CPF da mãe'],['pos','Posição'],['cat','Categoria'],['sexo','Sexo','sel',['Masculino','Feminino']],['clube','Clube anterior']];
function editM(){const m=MAT.find(x=>x.id===sel);if(!m)return;
$('#adp').innerHTML=`<h3>Editar matrícula ${esc(m.proto)}</h3><div class="card">${MEF.map(([k,l,t,o])=>{const mk=maskOf(k);if(t==='sel')return `<label>${l}<select id="me_${k}"><option value=""></option>${o.map(x=>`<option${x===m[k]?' selected':''}>${x}</option>`).join('')}</select></label>`;return `<label>${l}<input id="me_${k}" type="${t||'text'}" ${mk?`inputmode="numeric" oninput="this.value=MASK.${mk}(this.value)"`:''} value="${esc(m[k]||'')}"></label>`}).join('')}<h4 style="margin:16px 0 4px">Documentos</h4><p class="note" style="margin:0 0 6px">Escolha só o que quer adicionar ou trocar. O que já foi enviado não muda se você não escolher outro arquivo.</p>${['Atleta','Pai','Mãe'].map(g=>DOCS_ALL.filter(d=>d[2]===g).map(([k,l])=>`<div class="foto-campo"><span class="foto-l">${l}${(k==='foto'?m.fotoPath:m.docs[k])?' <span class="badge">enviado</span>':''}</span>${fotoBtns('med_'+k)}</div>`).join('')).join('')}<div class="row"><button class="btn" onclick="saveM()">Salvar</button><button class="btn alt" onclick="renderMat()">Cancelar</button></div><p class="note" id="mem" role="status"></p></div>`}
async function saveM(){const m=MAT.find(x=>x.id===sel),g=k=>$('#me_'+k).value.trim(),n=$('#mem');
if(!g('nome')||!g('nasc')){n.textContent='Preencha o nome e a data de nascimento.';return}
for(const k of ['cpf','paiCpf','maeCpf'])if(g(k)&&!cpfOk(g(k))){n.textContent='CPF inválido: '+(k==='cpf'?'do atleta':k==='paiCpf'?'do pai':'da mãe')+'.';return}
if(g('zap')&&!/^\d{10,11}$/.test(g('zap').replace(/\D/g,''))){n.textContent='WhatsApp: informe DDD e número.';return}
if(g('cep')&&g('cep').replace(/\D/g,'').length!==8){n.textContent='O CEP precisa ter 8 números.';return}
const nv=g=>g||null,row={nome:g('nome'),nascimento:g('nasc'),rg:nv(g('rg')),cpf:nv(g('cpf')),cep:nv(g('cep')),responsavel:nv(g('resp')),whatsapp:nv(g('zap')),email:nv(g('email')),pai:{nome:nv(g('pai')),rg:nv(g('paiRg')),cpf:nv(g('paiCpf'))},mae:{nome:nv(g('mae')),rg:nv(g('maeRg')),cpf:nv(g('maeCpf'))},posicao:nv(g('pos')),categoria:nv(g('cat')),sexo:nv(g('sexo')),clube_anterior:nv(g('clube')),atualizado:new Date().toISOString()};
n.textContent='Salvando…';
const novos={};let foto=m.fotoPath,docs={...(m.docs||{})},qt=0;
try{for(const [k] of DOCS_ALL){const f=fotoDe('med_'+k);if(!f)continue;const d=await docRz(f,k),pa=`${m.dono}/${m.proto}-${docNome(k)}.jpg`;
const u=await sb.storage.from('documentos').upload(pa,await toBlob(d),{contentType:'image/jpeg',upsert:true});if(u.error)throw u.error;if(k==='foto')foto=pa;else docs[k]=pa;qt++}}
catch(e){n.textContent='Não foi possível enviar o arquivo: '+(e.message||e);return}
if(qt){row.foto_path=foto;row.docs_paths=docs}
const {error}=await sb.from('matriculas').update(row).eq('id',m.id);
if(error){n.textContent='Não foi possível salvar: '+error.message;return}
fotoLimpa('med_');if(qt){m.fotoPath=foto;m.docs=docs}
Object.assign(m,{nome:row.nome,nasc:row.nascimento,rg:row.rg,cpf:row.cpf,cep:row.cep,resp:row.responsavel,zap:row.whatsapp,email:row.email,pai:row.pai.nome,paiRg:row.pai.rg,paiCpf:row.pai.cpf,mae:row.mae.nome,maeRg:row.mae.rg,maeCpf:row.mae.cpf,pos:row.posicao,cat:row.categoria,sexo:row.sexo,clube:row.clube_anterior});renderMat()}
async function delM(){const m=MAT.find(x=>x.id===sel);if(!m||!confirm('Excluir esta matrícula? Isso não pode ser desfeito.'))return;const ps=[m.fotoPath,...Object.values(m.docs)].filter(Boolean);
const {error}=await sb.from('matriculas').delete().eq('id',m.id);if(error){alert('Não foi possível excluir: '+error.message);return}
if(ps.length)await sb.storage.from('documentos').remove(ps);MAT=MAT.filter(x=>x.id!==m.id);sel=null;renderMat()}
// Atletas (Adm): por categoria, com foto, ver / editar / excluir
let AT=[],AF={cat:'',sexo:'',q:'',arq:false},CATADM=[],AVU={};
const sem=v=>String(v||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const catDe=a=>(a.categorias&&a.categorias.nome)||'Sem categoria';
const sexoDe=a=>a.sexo||(a.matriculas&&a.matriculas.sexo)||'';
const idade=d=>{if(!d)return '';const n=new Date(d),h=new Date();let y=h.getFullYear()-n.getFullYear();if(h<new Date(h.getFullYear(),n.getMonth(),n.getDate()))y--;return y};
const catOrd=n=>{const m=/(\d+)/.exec(n);return n==='Sem categoria'?[3,0]:m?[0,+m[1]]:[1,0]};
const ordCat=l=>(l||[]).slice().sort((x,y)=>{const p=catOrd(x.nome),q=catOrd(y.nome);return p[0]-q[0]||p[1]-q[1]||x.nome.localeCompare(y.nome)});
const ICO={eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',trash:'<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
const ini=n=>String(n||'?').trim().split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
async function atLoad(){if(!sb||!ME){$('#cx').innerHTML='<div class="empty"><b>Entre para ver</b></div>';return}
const [r,cs]=await Promise.all([sb.from('atletas').select('id,nome_publico,sexo,posicao,camisa,foto_path,publicado,categoria_id,matricula_id,categorias(nome),matriculas(status,nascimento,foto_path,sexo)').order('nome_publico'),sb.from('categorias').select('id,nome').order('nome')]);
if(r.error){$('#cx').innerHTML='<div class="empty"><b>Erro ao carregar</b>'+esc(r.error.message)+'</div>';return}
AT=r.data;CATADM=ordCat(cs.data);AVU={};
// foto do atleta: a do elenco (pública) ou, se não houver, a da matrícula (link temporário)
const falta=AT.filter(x=>!x.foto_path&&x.matriculas&&x.matriculas.foto_path).map(x=>x.matriculas.foto_path);
if(falta.length){const s=await sb.storage.from('documentos').createSignedUrls(falta,3600);(s.data||[]).forEach(x=>{if(x.signedUrl)AVU[x.path]=x.signedUrl})}
atRender()}
const atFoto=a=>a.foto_path?pu(a.foto_path):(a.matriculas&&AVU[a.matriculas.foto_path])||'';
function atRender(){const cnt={};AT.forEach(a=>{const k=catDe(a);cnt[k]=(cnt[k]||0)+1});const ks=[...new Set([...CATADM.map(x=>x.nome),...Object.keys(cnt)])].sort((x,y)=>{const p=catOrd(x),q=catOrd(y);return p[0]-q[0]||p[1]-q[1]||x.localeCompare(y)});
$('#cx').innerHTML=`<div class="chips" role="group" aria-label="Filtrar por categoria"><button class="chip${AF.cat?'':' on'}" onclick="AF.cat='';atRender()">Todas <b>${AT.length}</b></button>${ks.map(k=>`<button class="chip${AF.cat===k?' on':''}${cnt[k]?'':' vazio'}" data-k="${esc(k)}" onclick="AF.cat=this.dataset.k;atRender()">${esc(k)} <b>${cnt[k]||0}</b></button>`).join('')}</div>
<div class="row" style="margin:0 0 12px;align-items:end"><label style="flex:2;min-width:170px">Buscar pelo nome<input type="search" class="busca" value="${esc(AF.q)}" oninput="AF.q=this.value;atRows()"></label><label style="flex:1;min-width:130px">Sexo<select onchange="AF.sexo=this.value;atRows()"><option value="">Todos</option><option${AF.sexo==='Masculino'?' selected':''}>Masculino</option><option${AF.sexo==='Feminino'?' selected':''}>Feminino</option><option value="-"${AF.sexo==='-'?' selected':''}>Não informado</option></select></label><label style="width:auto"><input type="checkbox" style="width:auto" ${AF.arq?'checked':''} onchange="AF.arq=this.checked;atRows()"> Recusadas e arquivadas</label></div>
<div class="row" style="margin:0 0 6px"><button class="btn" onclick="atEdit(null)">Adicionar atleta</button><button class="btn alt" onclick="atExp()">Exportar planilha</button><button class="btn alt" onclick="atLoad()">Atualizar</button></div><div id="atrows"></div>`;atRows()}
function atFiltrados(){const q=sem(AF.q);return AT.filter(a=>{const st=a.matriculas&&a.matriculas.status,sx=sexoDe(a);return(AF.arq||!['Recusada','Arquivada'].includes(st))&&(!AF.cat||catDe(a)===AF.cat)&&(!AF.sexo||(AF.sexo==='-'?!sx:sx===AF.sexo))&&(!q||sem(a.nome_publico).includes(q))})}
function atRows(){const L=atFiltrados(),G={};L.forEach(a=>(G[catDe(a)]=G[catDe(a)]||[]).push(a));
const ks=Object.keys(G).sort((x,y)=>{const p=catOrd(x),q=catOrd(y);return p[0]-q[0]||p[1]-q[1]||x.localeCompare(y)});
$('#atrows').innerHTML=ks.length?ks.map(k=>`<section class="agrp"><h3>${esc(k)} <span class="note">${G[k].length} atleta${G[k].length>1?'s':''}</span></h3>${G[k].map((a,n)=>atLinha(a,n+1)).join('')}</section>`).join(''):'<div class="empty"><b>Nenhum atleta'+(AF.cat?' em '+esc(AF.cat):'')+'</b>'+(AF.cat&&!AF.q&&!AF.sexo?'Toque em Adicionar atleta: a categoria já vem escolhida.':AT.length?'Nada encontrado com esse filtro.':'Quando uma matrícula é aprovada, o atleta aparece aqui. Você também pode adicionar manualmente.')+'</div>'}
function atLinha(a,n){const u=atFoto(a),sx=sexoDe(a),nas=a.matriculas&&a.matriculas.nascimento,st=a.matriculas&&a.matriculas.status;
return `<div class="al"><span class="an">${n}</span>${u?`<img class="av" src="${esc(u)}" alt="Foto de ${esc(a.nome_publico)}" loading="lazy">`:`<span class="av av0" aria-hidden="true">${esc(ini(a.nome_publico))}</span>`}<div class="anm"><b>${esc(String(a.nome_publico||'').trim())}</b><span class="note">${esc(String(a.posicao||'').trim()||'Posição não informada')}${a.camisa!=null?' · camisa '+a.camisa:''}${a.publicado?' · no elenco do site':''}</span><div class="ame"><span class="ach">${esc(catDe(a))}</span>${sx?`<span class="asx ${sx==='Feminino'?'f':'m'}">${sx==='Feminino'?'♀':'♂'} ${sx}</span>`:'<span class="asx">Sexo não informado</span>'}<span class="adt">${nas?fd(nas):'—'}</span>${st&&st!=='Aprovada'?`<span class="badge">${esc(st)}</span>`:''}</div></div><span class="aac"><button class="ib" onclick="atVer('${a.id}')" aria-label="Ver ${esc(a.nome_publico)}" title="Ver">${ic('eye')}</button><button class="ib" onclick="atEdit('${a.id}')" aria-label="Editar ${esc(a.nome_publico)}" title="Editar">${ic('pen')}</button><button class="ib danger" onclick="atDel('${a.id}')" aria-label="Excluir ${esc(a.nome_publico)}" title="Excluir">${ic('trash')}</button></span></div>`}
function atVer(id){const a=AT.find(x=>x.id===id);if(!a)return;const u=atFoto(a),m=a.matriculas||{},sx=sexoDe(a);
$('#cx').innerHTML=`<button class="btn alt" onclick="atRender()">Voltar</button><div class="card avd"><div class="avh">${u?`<img src="${esc(u)}" alt="Foto de ${esc(a.nome_publico)}">`:`<span class="av0 big">${esc(ini(a.nome_publico))}</span>`}<div><h3 style="margin:0">${esc(String(a.nome_publico||'').trim())}</h3><p class="note" style="margin:4px 0 0">${esc(catDe(a))}${sx?' · '+sx:''}</p></div></div><dl class="adl"><dt>Nascimento</dt><dd>${m.nascimento?fd(m.nascimento)+' ('+idade(m.nascimento)+' anos)':'—'}</dd><dt>Posição</dt><dd>${esc(String(a.posicao||'—').trim())}</dd><dt>Camisa</dt><dd>${a.camisa!=null?a.camisa:'—'}</dd><dt>Matrícula</dt><dd>${esc(m.status||'cadastro manual')}</dd><dt>No elenco do site</dt><dd>${a.publicado?'Sim':'Não'}</dd></dl><div class="row"><button class="btn" onclick="atEdit('${a.id}')">Editar</button>${a.matricula_id?`<button class="btn alt" onclick="sel='${a.matricula_id}';adm(M.indexOf('Matrículas'))">Abrir matrícula</button>`:''}<button class="btn alt" onclick="atDel('${a.id}')">Excluir</button></div></div>`;admTopo()}
async function atEdit(id){CROWS=AT;const cat=AF.cat;$('#adp').innerHTML='<h3>Atletas</h3><div id="cms"></div>';await cmsOpen('atletas',id);if(!id&&cat){const c=CATADM.find(x=>x.nome===cat),s=document.getElementById('cf_categoria_id');if(c&&s)s.value=c.id}}
function atBack(){adm(M.indexOf('Atletas'))}
async function atDel(id){const a=AT.find(x=>x.id===id);if(!a||!confirm('Excluir '+String(a.nome_publico||'').trim()+' da lista de atletas e do elenco do site?\n\nA matrícula não é apagada.'))return;
const {error}=await sb.from('atletas').delete().eq('id',id);if(error){alert('Não foi possível excluir: '+error.message);return}
if(a.foto_path)await sb.storage.from('publico').remove([a.foto_path]);AT=AT.filter(x=>x.id!==id);pubLoad();atRender()}
function atExp(){csv('atletas',[['Categoria','cat'],['Nome','nome'],['Sexo','sexo'],['Nascimento','nas'],['Posição','pos'],['Camisa','cam'],['Matrícula','st'],['No elenco do site','pub']],atFiltrados().map(a=>({cat:catDe(a),nome:String(a.nome_publico||'').trim(),sexo:sexoDe(a),nas:a.matriculas&&a.matriculas.nascimento||'',pos:String(a.posicao||'').trim(),cam:a.camisa,st:a.matriculas&&a.matriculas.status||'manual',pub:a.publicado?'sim':'não'})))}
// CMS: o painel ADM controla o conteúdo do site
const CMSM={'Atletas':'atletas','Categorias':'categorias','Comissão técnica':'comissao','Vitrine dos pais':'vitrine','Jogos':'jogos','Notícias':'noticias','Avisos':'avisos','Galeria':'galeria','Eventos':'eventos','Sócios':'socios','Loja':'loja','Transparência':'transp','Frases do carrossel':'frases','Patrocinadores':'patrocinadores','Depoimentos':'depoimentos','Vídeos':'videos','Revelações':'revelacoes','Materiais para doação':'necessidades','Inscrições':'inscricoes','Voluntários':'voluntarios','Tabela dos campeonatos':'classificacao','Gols (artilharia)':'gols'};
let ATLADM=[],JOGADM=[];
const DIAS=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
const PUB=['publicado','Publicar no site','bool'];
const VITCAT=['Alimentação','Beleza e estética','Serviços','Comércio e vendas','Saúde e bem-estar','Aulas e cursos','Outros'];
const CMS={
atletas:{n:'atletas',o:'nome_publico',r:'nome_publico',f:[['nome_publico','Nome (como aparece no site)'],['categoria_id','Categoria','catid'],['sexo','Sexo','sel',['Masculino','Feminino']],['camisa','Número da camisa','num'],['posicao','Posição','sel',['Goleiro','Defensor','Meio-campo','Atacante']],['foto_path','Foto','img'],['publicado','Publicar no elenco (só com autorização do responsável)','bool']]},
categorias:{n:'categorias',o:'nome',r:'nome',f:[['nome','Categoria (ex.: Sub-11)'],['treinador','Treinador'],['local_treino','Local de treino'],['horarios','Horários'],['ativa','Categoria ativa','bool']]},
comissao:{n:'comissao',o:'nome',r:'nome',f:[['nome','Nome'],['funcao','Função'],['foto_path','Foto','img'],PUB]},
vitrine:{n:'vitrine',o:'criado',r:'nome',desc:1,f:[['nome','Nome do negócio'],['categoria','Tipo','sel',VITCAT],['descricao','O que oferece (até 400 letras)','area'],['responsavel','Responsável (ex.: Maria, mãe do João · Sub-11)'],['whatsapp','WhatsApp com DDD'],['instagram','Instagram (@usuario)'],['bairro','Cidade ou bairro'],['foto_path','Foto ou logo','img'],['publicado','Aprovado e visível no site','bool']]},
treinos:{n:'treinos',o:'dia',r:'dia',f:[['dia','Dia da semana','sel',DIAS],['categoria','Categoria'],['horario','Horário (ex.: 18h50 às 22h00)'],['local','Local'],['obs','Observação'],PUB]},
jogos:{n:'jogos',o:'data_hora',r:'adversario',desc:1,f:[['adversario','Adversário'],['data_hora','Data e hora','dt'],['local','Local'],['competicao','Competição'],['placar_ide','Gols do IDE (só depois do jogo)','num'],['placar_adv','Gols do adversário','num'],PUB]},
noticias:{n:'noticias',o:'criado',r:'titulo',desc:1,f:[['titulo','Título'],['categoria','Categoria','sel',['Institucional','Futebol de base','Competições','Resultados','Eventos','Projetos sociais','Comunicados']],['texto','Texto','area'],['foto_path','Foto','img'],PUB]},
avisos:{n:'avisos',o:'criado',r:'titulo',desc:1,f:[['titulo','Título do aviso'],['texto','Aviso','area'],PUB]},
socios:{n:'socios',o:'nome',r:'nome',f:[['nome','Nome'],['contato','Contato (telefone ou e-mail)'],['plano','Plano','sel',['Apoiador','Colaborador','Benemérito']],['valor','Valor mensal (R$)','dec'],['status','Situação','sel',['ativo','inadimplente','cancelado']],['obs','Observação','area']]},
loja:{n:'loja_produtos',o:'criado',r:'nome',desc:1,f:[['nome','Produto'],['descricao','Descrição','area'],['preco','Preço (R$)','dec'],['tamanhos','Tamanhos (ex.: P, M, G, GG) para o pedido pelo WhatsApp'],['foto_path','Foto','img'],PUB]},
transp:{n:'transparencia_docs',o:'ano',r:'titulo',desc:1,f:[['titulo','Título do relatório'],['ano','Ano','num'],['link','Link do PDF (Drive, site...)'],PUB]},
frases:{n:'frases',o:'criado',r:'texto',f:[['texto','Frase (aparece no carrossel e nas faixas da página inicial)','area'],PUB]},
eventos:{n:'eventos',o:'data_hora',r:'titulo',desc:1,f:[['titulo','Nome do evento'],['data_hora','Data e hora','dt'],['local','Local'],['descricao','Descrição','area'],['inscricao_aberta','Inscrições abertas pelo site (peneira, torneio...)','bool'],['vagas','Vagas (opcional)','num'],PUB]},
inscricoes:{n:'inscricoes',o:'criado',r:'nome_atleta',desc:1,lab:r=>`${r.nome_atleta} · ${r.evento} · ${r.status}`,f:[['nome_atleta','Nome do atleta'],['evento','Inscrição para'],['nascimento','Data de nascimento','date'],['categoria','Posição ou categoria'],['responsavel','Responsável'],['whatsapp','WhatsApp do responsável'],['obs','Observação','area'],['status','Situação','sel',['nova','contatada','confirmada','cancelada']],['consentimento','Responsável autorizou o contato','bool']]},
voluntarios:{n:'voluntarios',o:'criado',r:'nome',desc:1,lab:r=>`${r.nome} · ${r.area} · ${r.status}`,f:[['nome','Nome'],['whatsapp','WhatsApp'],['email','E-mail'],['area','Como quer ajudar'],['disponibilidade','Disponibilidade'],['mensagem','Mensagem','area'],['status','Situação','sel',['novo','contatado','ativo','arquivado']],['consentimento','Autorizou o contato','bool']]},
classificacao:{n:'classificacao',o:'competicao',r:'equipe',lab:r=>`${r.competicao} · ${r.posicao?r.posicao+'º ':''}${r.equipe} · ${r.pontos||0} pts`,f:[['competicao','Campeonato (ex.: Copa Interclubes Sub-11 2026)'],['equipe','Equipe'],['eh_ide','Esta equipe é o IDE (fica destacada)','bool'],['posicao','Posição','num'],['pontos','Pontos','num'],['jogos','Jogos','num'],['vitorias','Vitórias','num'],['empates','Empates','num'],['derrotas','Derrotas','num'],['gols_pro','Gols marcados','num'],['gols_contra','Gols sofridos','num'],PUB]},
gols:{n:'gols',o:'criado',r:'atleta_id',desc:1,lab:r=>`${(ATLADM.find(a=>a.id===r.atleta_id)||{}).nome||'Atleta'} · ${r.quantidade} gol(s) · ${(JOGADM.find(j=>j.id===r.jogo_id)||{}).nome||'Jogo'}`,f:[['jogo_id','Jogo','jogoid'],['atleta_id','Atleta','atlid'],['quantidade','Gols marcados neste jogo','num']]},
depoimentos:{n:'depoimentos',o:'criado',r:'nome',desc:1,f:[['nome','Nome'],['relacao','Quem é','sel',['Mãe ou pai de atleta','Atleta','Ex-atleta','Voluntário','Patrocinador','Comunidade']],['texto','Depoimento (palavras da própria pessoa)','area'],['foto_path','Foto (opcional)','img'],['publicado','Publicar no site (só com autorização da pessoa ou do responsável)','bool']]},
videos:{n:'videos',o:'criado',r:'titulo',desc:1,f:[['titulo','Título'],['link','Link do Reels/post do Instagram ou do YouTube'],PUB]},
revelacoes:{n:'revelacoes',o:'criado',r:'nome',desc:1,f:[['nome','Nome do atleta'],['clube','Clube onde chegou'],['ano','Ano','num'],['texto','História curta','area'],['foto_path','Foto (só com autorização)','img'],PUB]},
necessidades:{n:'necessidades',o:'criado',r:'item',desc:1,f:[['item','Item (ex.: bolas de futsal)'],['detalhe','Detalhe (quantidade, tamanho...)'],['prioridade','Prioridade','sel',['Urgente','Importante','Bem-vindo']],PUB]},
galeria:{n:'galeria',o:'criado',r:'legenda',desc:1,f:[['legenda','Legenda'],['album','Álbum (ex.: Taça das Favelas 2026) para os filtros da galeria'],['foto_path','Foto','img'],['destaque','Usar como foto principal do topo da página inicial','bool'],['topo_ordem','Ordem no topo depois da principal (1, 2, 3…; vazio = não aparece)','num'],PUB]},
patrocinadores:{n:'patrocinadores',o:'nome',r:'nome',f:[['nome','Nome'],['nivel','Nível','sel',['master','oficial','institucional','apoiador']],['descricao','Descrição'],['whatsapp','WhatsApp com DDD'],['instagram','Instagram (@usuario ou link)'],['link','Site (opcional)'],['logo_path','Logo','img'],PUB]}};
let CK=null,CED=null,CROWS=[];
function cmsList(k,c){const im=c.f.find(x=>x[2]==='img'),bad=r=>(r.publicado===false||r.ativa===false)?`<span class="badge">${k==='vitrine'?'⏳ aguardando aprovação':'rascunho'}</span>`:'',
bt=r=>`<div class="row" style="margin:8px 0 0"><button class="btn alt" onclick="cmsOpen('${k}','${r.id}')">Editar</button><button class="btn alt" onclick="cmsDel('${r.id}')">Excluir</button></div>`;
if(im)return `<div class="grid">${CROWS.map(r=>`<div class="card">${r[im[0]]?`<img src="${pu(r[im[0]])}" alt="${esc(r[c.r]||'Foto')}" loading="lazy" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;margin-bottom:8px">`:'<div class="empty" style="aspect-ratio:4/3;display:grid;place-items:center;margin-bottom:8px">Sem foto</div>'}<b>${esc(r[c.r]||'(sem título)')}</b> ${bad(r)}${bt(r)}</div>`).join('')}</div>`;
return CROWS.map(r=>`<div class="card" style="margin-bottom:8px"><b>${esc(c.lab?c.lab(r):(r[c.r]||'(sem título)'))}</b> ${bad(r)}${bt(r)}</div>`).join('')}
function cmsField(f,l,t,o,v){const id='cf_'+f;
if(t==='catid')return `<label>${l}<select id="${id}"><option value="">Sem categoria</option>${CATADM.map(x=>`<option value="${x.id}"${x.id===v?' selected':''}>${esc(x.nome)}</option>`).join('')}</select></label>`;
if(t==='jogoid'||t==='atlid'){const L=t==='jogoid'?JOGADM:ATLADM;return `<label>${l}<select id="${id}"><option value=""></option>${L.map(x=>`<option value="${x.id}"${x.id===v?' selected':''}>${esc(x.nome)}</option>`).join('')}</select></label>`}
if(t==='date')return `<label>${l}<input id="${id}" type="date" value="${esc(v)}"></label>`;
if(t==='bool')return `<label><input id="${id}" type="checkbox" style="width:auto" ${v?'checked':''}> ${l}</label>`;
if(t==='area')return `<label>${l}<textarea id="${id}" rows="5">${esc(v)}</textarea></label>`;
if(t==='sel')return `<label>${l}<select id="${id}"><option value=""></option>${o.map(x=>`<option${x===v?' selected':''}>${x}</option>`).join('')}</select></label>`;
if(t==='img')return `${v?`<img src="${pu(v)}" alt="Foto atual" style="max-width:220px;width:100%;border-radius:8px;display:block;margin:8px 0">`:''}<label>${l}<input id="${id}" type="file" accept="image/*"></label>${v?'<p class="note">A foto atual continua se você não escolher outra.</p>':''}`;
if(t==='dt'){const d=v?new Date(v):null;const z=d?new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16):'';return `<label>${l}<input id="${id}" type="datetime-local" value="${z}"></label>`}
return `<label>${l}<input id="${id}" ${t==='num'?'type="number" inputmode="numeric"':t==='dec'?'inputmode="decimal"':''} value="${esc(v)}"></label>`}
async function cmsOpen(k,ed){CK=k;const c=CMS[k],el=$('#cms');if(k==='atletas'&&ed===undefined){atBack();return}
if(k==='gols'&&sb){const [a,j]=await Promise.all([sb.from('atletas').select('id,nome_publico').order('nome_publico'),sb.from('jogos').select('id,adversario,data_hora').order('data_hora',{ascending:false})]);ATLADM=(a.data||[]).map(x=>({id:x.id,nome:String(x.nome_publico||'').trim()}));JOGADM=(j.data||[]).map(x=>({id:x.id,nome:`IDE x ${x.adversario} (${dh(x.data_hora)})`}))}
if(k==='atletas'&&!CATADM.length){const q=await sb.from('categorias').select('id,nome').order('nome');CATADM=ordCat(q.data)}
if(!sb||!ME){el.innerHTML='<div class="empty"><b>Entre com o Supabase configurado</b>O conteúdo é salvo no banco de dados.</div>';return}
if(ed===undefined){const {data,error}=await sb.from(c.n).select('*').order(c.o,{ascending:!c.desc});
if(error){el.innerHTML='<div class="empty"><b>Erro ao carregar</b>'+esc(error.message)+'<br>Se a tabela não existe, rode o arquivo supabase/sql/04-complemento.sql no Supabase.</div>';return}
CROWS=data;
el.innerHTML=`<div class="row" style="margin:0 0 10px"><button class="btn" onclick="cmsOpen('${k}',null)">Adicionar</button>${CROWS.length?`<button class="btn alt" onclick="expC()">Exportar planilha</button>`:''}</div>`+(CROWS.length?cmsList(k,c):'<div class="empty"><b>Nada cadastrado ainda</b>Toque em Adicionar.</div>');return}
const r=ed?CROWS.find(x=>x.id===ed)||{}:{};CED=ed;
el.innerHTML=`<div class="card">${c.f.map(([f,l,t,o])=>cmsField(f,l,t,o,r[f])).join('')}<div class="row"><button class="btn" onclick="cmsSave()">Salvar</button><button class="btn alt" onclick="cmsOpen('${k}')">Cancelar</button></div><p class="note" id="cmsg" role="status"></p></div>`}
function expC(){const c=CMS[CK];csv(c.n,c.f.map(([f,l])=>[l.replace(/ \(.*\)/,''),f]),CROWS)}
async function cmsSave(){const c=CMS[CK],m=$('#cmsg');m.textContent='Salvando…';const row={};
try{for(const [f,l,t] of c.f){const e=$('#cf_'+f);
if(t==='bool')row[f]=e.checked;
else if(t==='img'){if(e.files[0]){const d=await rz(e.files[0],1280,.8);const pa=`${CK}/${Date.now()}-${Math.random().toString(36).slice(2,7)}.jpg`;const {error}=await sb.storage.from('publico').upload(pa,await toBlob(d),{contentType:'image/jpeg'});if(error)throw error;row[f]=pa;const o=(CROWS.find(x=>x.id===CED)||{})[f];if(o)await sb.storage.from('publico').remove([o])}}
else if(t==='dec')row[f]=e.value===''?null:parseFloat(e.value.replace(',','.'));
else if(t==='num')row[f]=e.value===''?null:parseInt(e.value,10);
else if(t==='dt')row[f]=e.value?new Date(e.value).toISOString():null;
else row[f]=e.value.trim()||null}
const f0=c.f[0][0];if(CK!=='galeria'&&!row[f0])throw new Error('Preencha o primeiro campo.');
if(CK==='galeria'&&!CED&&!row.foto_path)throw new Error('Escolha uma foto.');
if(!CED)for(const k in row)if(row[k]===null)delete row[k];
const {error}=await(CED?sb.from(c.n).update(row).eq('id',CED):sb.from(c.n).insert(row));if(error)throw error;
pubLoad();cmsOpen(CK)}catch(e){const x=/null value in column "(\w+)"/.exec(e.message||'');m.textContent=x?'Preencha o campo obrigatório: '+x[1].replace('_',' ')+'.':'Não foi possível salvar: '+(e.message||e)}}
async function cmsDel(id){if(!confirm('Excluir este item?'))return;const c=CMS[CK],r=CROWS.find(x=>x.id===id)||{};const {error}=await sb.from(c.n).delete().eq('id',id);if(error)alert('Não foi possível excluir: '+error.message);else{const fs=c.f.filter(x=>x[2]==='img').map(x=>r[x[0]]).filter(Boolean);if(fs.length)await sb.storage.from('publico').remove(fs);pubLoad();cmsOpen(CK)}}
// Conteúdo público vindo do banco
const pu=p=>p&&sb?sb.storage.from('publico').getPublicUrl(p).data.publicUrl:'';
const dh=v=>v?new Date(v).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'';
const fill=(id,h)=>{const e=document.getElementById(id);if(e&&h){e.className='';e.removeAttribute('style');e.innerHTML=h}};
let ELENCO=[],CATID={};
function renderElenco(){const pos=$('#fp').value,ct=$('#fc').value,l=ELENCO.filter(a=>(pos==='Todas'||String(a.posicao||'').trim()===pos)&&(ct==='Todas as categorias'||CATID[a.categoria_id]===ct));
fill('pub-elenco',l.length?`<p class="note">Toque na carta para virar.</p><div class="cartas">${l.map(a=>{const nm=String(a.nome_publico||'').trim(),ps=String(a.posicao||'').trim(),ct=CATID[a.categoria_id]||'',g=(ARTMAP[nm.toLowerCase()]||0);return `<button type="button" class="carta" aria-pressed="false" aria-label="Carta de ${esc(nm)}. Toque para virar." onclick="this.classList.toggle('vira');this.setAttribute('aria-pressed',this.classList.contains('vira'))"><span class="c-in"><span class="c-f">${a.foto_path?`<img src="${pu(a.foto_path)}" alt="" loading="lazy">`:`<span class="c-ini">${esc(nm.split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase())}</span>`}${a.camisa!=null?`<span class="c-num">${a.camisa}</span>`:''}<span class="c-nome">${esc(nm)}<small>${esc([ps,ct].filter(Boolean).join(' · '))}</small></span></span><span class="c-v"><span class="c-num">${a.camisa!=null?a.camisa:'IDE'}</span><b>${esc(nm)}</b><span>Posição<i>${esc(ps||'—')}</i></span><span>Categoria<i>${esc(ct||'—')}</i></span>${g?`<span>Gols<i>${g}</i></span>`:''}<small>Instituto DF e Entorno</small></span></span></button>`}).join('')}</div>`:'')}
async function pubLoad(){if(!sb)return;try{
const g=async(t,o,asc,f)=>{const r=await sb.from(t).select('*').eq(f||'publicado',true).order(o,{ascending:asc});return r.data||[]};
const [no,av,jo,at,pa,ca,tr,ga,ev,td,lj,rs,tx,fr,dp,vd,nu,rv,nd,ar,cl]=await Promise.all([g('noticias','criado',false),g('avisos','criado',false),g('jogos','data_hora',true),g('atletas','nome_publico',true),g('patrocinadores','nome',true),g('categorias','nome',true,'ativa'),g('vitrine','criado',false),g('galeria','criado',false),g('eventos','data_hora',true),g('transparencia_docs','ano',false),g('loja_produtos','criado',false),sb.rpc('resumo_transparencia'),sb.from('site_textos').select('*'),g('frases','criado',true),g('depoimentos','criado',false),g('videos','criado',false),sb.rpc('numeros_ide'),g('revelacoes','criado',false),g('necessidades','criado',false),sb.rpc('artilharia'),g('classificacao','posicao',true)]);
NOTS=no;const nc=n=>{const lk='#noticia/'+n.id,lg=String(n.texto||'').length>260;return `<div class="card not-c" style="margin-bottom:10px">${n.foto_path?`<a href="${lk}" class="not-img"><img src="${pu(n.foto_path)}" alt="" loading="lazy"></a>`:''}<span class="badge">${esc(n.categoria||'')}</span><h3><a href="${lk}">${esc(n.titulo)}</a></h3><p>${esc(lg?String(n.texto).slice(0,240).replace(/\s+\S*$/,'')+'…':n.texto)}</p><p class="note">${dh(n.criado)}</p><div class="row" style="margin-top:4px"><a class="btn mini" href="${lk}">${lg?'Ler notícia completa':'Abrir notícia'}</a>${shareBtn(n.titulo,'noticia/'+n.id)}</div></div>`};
fill('pub-noticias',no.map(nc).join(''));notCarrossel(no.slice(0,5));
avisosFaixa(av);
const jc=j=>`<div class="card" style="margin-bottom:8px">${resBadge(j)}<b>${j.placar_ide!=null&&j.placar_adv!=null?`IDE ${j.placar_ide} x ${j.placar_adv} ${esc(j.adversario)}`:'IDE x '+esc(j.adversario)}</b><p class="note">${dh(j.data_hora)} · ${esc(j.local||'')} ${esc(j.competicao||'')}</p><div class="row" style="margin-top:4px">${j.data_hora&&new Date(j.data_hora)>=Date.now()?agBtn('Jogo do IDE: IDE x '+j.adversario,j.data_hora,j.local,j.competicao):''}${shareBtn((j.placar_ide!=null&&j.placar_adv!=null?`IDE ${j.placar_ide} x ${j.placar_adv} ${j.adversario}`:`Jogo do IDE: IDE x ${j.adversario}`)+(j.data_hora&&new Date(j.data_hora)>=Date.now()?` · ${dh(j.data_hora)}`:''),'jogos')}</div></div>`;
const agora=Date.now(),prox=jo.filter(j=>new Date(j.data_hora)>=agora),ant=jo.filter(j=>new Date(j.data_hora)<agora).reverse();
fill('home-jogos',prox.slice(0,3).map(jc).join(''));proxJogo(prox[0]);
jogResumo(ant);tabelaCamp(cl);fill('pub-jogos',(prox.length?'<h3>Próximos jogos</h3>'+prox.map(jc).join(''):'')+(ant.length?'<h3 style="margin-top:14px">Resultados</h3>'+ant.map(jc).join(''):''));
CATID=Object.fromEntries(ca.map(x=>[x.id,x.nome]));{const fc=$('#fc'),cur=fc.value;fc.innerHTML='<option>Todas as categorias</option>'+[...new Set(at.map(x=>CATID[x.categoria_id]).filter(Boolean))].sort((x,y)=>(+(/\d+/.exec(x)||[0])[0])-(+(/\d+/.exec(y)||[0])[0])||x.localeCompare(y)).map(n=>`<option>${esc(n)}</option>`).join('');if([...fc.options].some(o=>o.value===cur))fc.value=cur}
ELENCO=at;renderElenco();$('#fp').onchange=renderElenco;$('#fc').onchange=renderElenco;
fill('pub-cat',ca.filter(x=>x.treinador||x.local_treino||x.horarios).map(x=>`<div class="card" style="margin-bottom:8px"><h3>${esc(x.nome)}</h3><p class="note">Treinador: ${esc(x.treinador||'a definir')} · ${esc(x.local_treino||'')} ${esc(x.horarios||'')}</p></div>`).join(''));
const pc=x=>{const n=String(x.whatsapp||'').replace(/\D/g,''),wa=n.length>=10?`https://wa.me/${n.length<=11?'55'+n:n}`:'',ig0=String(x.instagram||'').trim(),igu=ig0?(ig0.match(/instagram\.com\/([A-Za-z0-9._]+)/i)||[0,ig0.replace(/^@/,'')])[1]:'',ig=/^[A-Za-z0-9._]+$/.test(igu)?`https://www.instagram.com/${igu}/`:'',site=/^https?:\/\//i.test(x.link||'')&&!/instagram\.com/i.test(x.link)?x.link:'';return `<article class="card patro">${x.logo_path?`<div class="patro-logo"><img src="${pu(x.logo_path)}" alt="Logo de ${esc(x.nome)}" loading="lazy"></div>`:''}<div class="patro-info"><h3>${esc(x.nome)}</h3>${x.nivel?`<span class="badge">${esc(x.nivel)}</span>`:''}${x.descricao?`<p class="note">${esc(x.descricao)}</p>`:''}${wa||ig||site?`<div class="patro-ac">${wa?`<a class="btn mini" href="${wa}" target="_blank" rel="noopener">WhatsApp ${esc(x.whatsapp)}</a>`:''}${ig?`<a class="btn mini alt" href="${ig}" target="_blank" rel="noopener">Instagram @${esc(igu)}</a>`:''}${site?`<a class="btn mini alt" href="${esc(site)}" target="_blank" rel="noopener">Site</a>`:''}</div>`:''}</div></article>`};
fill('home-patro',pa.map(pc).join(''));faixaPatro(pa);
VIT=tr;vitRender();
EVS=ev;fill('home-eventos',ev.filter(e=>!e.data_hora||new Date(e.data_hora)>=Date.now()-864e5).map(e=>`<div class="card" style="margin-bottom:8px"><h3>${esc(e.titulo)}</h3><p class="note">${dh(e.data_hora)} ${esc(e.local||'')}</p><p>${esc(e.descricao||'')}</p><div class="row" style="margin-top:4px">${e.inscricao_aberta?`<a class="btn mini" href="#inscricao" onclick="INSC_EV=${esc(JSON.stringify(e.titulo))}">Fazer inscrição</a>`:''}${e.data_hora&&new Date(e.data_hora)>=Date.now()?agBtn(e.titulo,e.data_hora,e.local,e.descricao):''}</div></div>`).join(''));
txApply(tx&&tx.data);extras(dp,vd,nu&&nu.data&&nu.data[0]);extras2(rv,nd);artil(ar&&ar.data);if(location.hash.startsWith('#noticia/'))notRender();if(window.setFrases&&fr.length)setFrases(fr.map(x=>x.texto));CATN=ca.map(x=>x.nome).sort((p,q)=>((/\d+/.exec(p)||[99])[0]-(/\d+/.exec(q)||[99])[0])||p.localeCompare(q));if(F[s][1].some(x=>x[0]==='cat'))draw();
const rr=rs&&rs.data&&rs.data[0];
fill('pub-transp',`<div class="grid"><div class="card"><h3>Total arrecadado</h3><p>${brl(Number(rr?rr.entradas:0))}</p></div><div class="card"><h3>Total investido</h3><p>${brl(Number(rr?rr.saidas:0))}</p></div></div>`+(td.length?'<h3 style="margin-top:14px">Relatórios</h3>'+td.map(d=>`<div class="card" style="margin-bottom:8px"><b>${d.link?`<a href="${esc(d.link)}" target="_blank" rel="noopener">${esc(d.titulo)}</a>`:esc(d.titulo)}</b> <span class="note">${d.ano||''}</span></div>`).join(''):''));
fill('pub-loja',lj.length?`<div class="grid">${lj.map((p,i)=>`<div class="card">${p.foto_path?`<img src="${pu(p.foto_path)}" alt="${esc(p.nome)}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;margin-bottom:8px">`:''}<h3>${esc(p.nome)}</h3><p class="price">${p.preco!=null?brl(Number(p.preco)):'Consulte'}</p><p class="note">${esc(p.descricao||'')}</p>${lojaPed(p,i)}</div>`).join('')}</div>`:'');LOJA=lj;
const gal=document.querySelector('.gal');if(gal){gal.classList.add('mosaico');gal.querySelectorAll('.dyn').forEach(e=>e.remove());gal.insertAdjacentHTML('afterbegin',ga.map(x=>`<button type="button" class="gi dyn" data-al="${esc(String(x.album||'').trim())}" aria-label="Ampliar: ${esc(x.legenda||'foto do IDE')}"><img loading="lazy" src="${pu(x.foto_path)}" alt="${esc(x.legenda||'Foto do IDE')}">${x.legenda?`<span class="gi-l">${esc(x.legenda)}</span>`:''}</button>`).join(''));galFiltros(ga)}
heroFoto(ga.find(x=>x.destaque),ga);
}catch(e){console.error('pubLoad',e)}document.body.classList.remove('carregando');revela()}
// Novidades: compartilhar, números, locais, depoimentos, vídeos e doação
const SITE='https://www.ideesporte.com/';
const shareBtn=(t,h)=>`<a class="btn mini alt share" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t+'\n'+SITE+'#'+h)}">Compartilhar no WhatsApp</a>`;
function vidEmbed(l){l=String(l||'');let m=/instagram\.com\/(?:[A-Za-z0-9._]+\/)?(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i.exec(l);if(m)return {src:`https://www.instagram.com/${m[1].toLowerCase()==='reels'?'reel':m[1].toLowerCase()}/${m[2]}/embed`,ig:1};
m=/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([A-Za-z0-9_-]{6,})/i.exec(l);if(m)return {src:`https://www.youtube-nocookie.com/embed/${m[1]}`,yt:1};return null}
function extras(dp,vd,nu){
{const ano=parseInt(tv('ano_fundacao'),10),anos=ano>1900?new Date().getFullYear()-ano:0,tit=parseInt(tv('num_titulos'),10)||0,it=[[anos,anos===1?'ano de projeto':'anos de projeto'],[nu&&+nu.atletas,'atletas no projeto'],[nu&&+nu.categorias,'categorias'],[tit,'títulos','+']].filter(x=>x[0]>0);
const b=$('#home-num');b.hidden=!it.length;$('#num-g').innerHTML=it.map(([n,l,suf])=>`<div class="num"><b data-n="${n}" data-suf="${suf||''}">${n}${suf||''}</b><span>${l}</span></div>`).join('');contaNums()}
{const L=[1,2].map(i=>({n:tv(`local_${i}_nome`),e:tv(`local_${i}_end`)})).filter(x=>x.n&&x.e),mp=x=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x.n+', '+x.e);
$('#home-locais').innerHTML=L.map(x=>`<a class="btn mini alt" target="_blank" rel="noopener" href="${mp(x)}">Como chegar: ${esc(x.n)}</a>`).join('');
$('#info-mapa-s').hidden=!L.length;$('#info-mapa').innerHTML=L.map(x=>`<div class="card"><h3>${esc(x.n)}</h3><p class="note">${esc(x.e)}</p><iframe class="mapa" loading="lazy" title="Mapa: ${esc(x.n)}" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(x.n+', '+x.e)}&output=embed"></iframe><a class="btn mini" target="_blank" rel="noopener" href="${mp(x)}">Como chegar</a></div>`).join('')}
{const dc=d=>`<figure class="card dep"><blockquote>“${esc(d.texto||'')}”</blockquote><figcaption>${d.foto_path?`<img src="${pu(d.foto_path)}" alt="" loading="lazy">`:`<span class="dep-i">${esc(String(d.nome||'?').trim().charAt(0).toUpperCase())}</span>`}<span><b>${esc(d.nome)}</b>${d.relacao?`<small>${esc(d.relacao)}</small>`:''}</span></figcaption></figure>`,ok=(dp||[]).filter(d=>d.texto);
$('#home-dep-s').hidden=!ok.length;$('#home-dep').innerHTML=ok.slice(0,6).map(dc).join('')}
{const vc=v=>{const e=vidEmbed(v.link);return e?`<div class="card vid"><div class="vid-f${e.ig?' ig':''}"><iframe src="${e.src}" title="${esc(v.titulo)}" loading="lazy" allowfullscreen allow="encrypted-media; picture-in-picture"></iframe></div><h3>${esc(v.titulo)}</h3></div>`:''},ok=(vd||[]).filter(v=>vidEmbed(v.link)),
igu=tv('instagram_ide').replace(/^@/,'').replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/[/?].*$/,''),f=document.querySelector('.ig-follow');
if(/^[A-Za-z0-9._]+$/.test(igu)){f.hidden=false;f.firstChild.href=`https://www.instagram.com/${igu}/`;f.firstChild.textContent=`Siga o IDE no Instagram: @${igu}`}else f.hidden=true;
$('#home-vid-s').hidden=!ok.length&&f.hidden;$('#home-vid').innerHTML=ok.slice(0,3).map(vc).join('');$('#gal-vid-s').hidden=!ok.length;$('#gal-vid').innerHTML=ok.map(vc).join('')}}
let MATS=[];
function extras2(rv,nd){
{const ok=rv||[];$('#home-rev-s').hidden=!ok.length;$('#home-rev').innerHTML=ok.map(r=>`<div class="card rev">${r.foto_path?`<img src="${pu(r.foto_path)}" alt="Foto de ${esc(r.nome)}" loading="lazy">`:'<span class="rev-i" aria-hidden="true">⭐</span>'}<div><h3>${esc(r.nome)}</h3>${r.clube?`<p class="rev-c">${esc(r.clube)}${r.ano?' · '+r.ano:''}</p>`:''}${r.texto?`<p class="note">${esc(r.texto)}</p>`:''}</div></div>`).join('')}
{const cs=tv('comunidades').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean),cd=tv('cidade_ide');for(const p of ['home','clube']){$(`#${p}-com-s`).hidden=!cs.length;$(`#${p}-coms`).innerHTML=cs.map(c=>`<span class="com">📍 ${esc(c)}</span>`).join('');$(`#${p}-cidade`).textContent=cd}}
const P={Urgente:0,Importante:1,'Bem-vindo':2};MATS=(nd||[]).slice().sort((a,b)=>(P[a.prioridade]??3)-(P[b.prioridade]??3));renderMatDoa();renderCt()}
function renderMatDoa(){const z=String(PAY.whats||'').replace(/\D/g,''),el=$('#home-mat');if(!el)return;$('#home-mat-s').hidden=!MATS.length;
el.innerHTML=MATS.map(m=>{const t=`<b>${esc(m.item)}</b>${m.detalhe?`<small>${esc(m.detalhe)}</small>`:''}${m.prioridade?`<span class="badge${m.prioridade==='Urgente'?' falta':''}">${esc(m.prioridade)}</span>`:''}`;return z?`<a class="card mat" target="_blank" rel="noopener" href="https://wa.me/55${z}?text=${encodeURIComponent('Olá! Posso doar para o IDE: '+m.item+(m.detalhe?' ('+m.detalhe+')':''))}">${t}<span class="mat-go">Quero doar →</span></a>`:`<div class="card mat">${t}</div>`}).join('')}
function renderCt(){rodape();const z=String(PAY.whats||'').replace(/\D/g,''),em=tv('email_ide'),ig=tv('instagram_ide').replace(/^@/,'').replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/[/?].*$/,''),el=$('#clube-ct');if(!el)return;
el.innerHTML=(z?`<a class="btn mini" target="_blank" rel="noopener" href="https://wa.me/55${z}?text=${encodeURIComponent('Olá! Vim pelo site do IDE.')}">WhatsApp</a>`:'')+(/^\S+@\S+\.\S+$/.test(em)?`<a class="btn mini alt" href="mailto:${esc(em)}">E-mail</a>`:'')+(/^[A-Za-z0-9._]+$/.test(ig)?`<a class="btn mini alt" target="_blank" rel="noopener" href="https://www.instagram.com/${ig}/">Instagram</a>`:'')}
// Visual e funções (dez/2026)
let NOTS=[],NOTID=null,EVS=[],LOJA=[],INSC_EV=null,AG={},PXT=null;
function notRender(){const el=$('#not-art');if(!el)return;const n=NOTS.find(x=>x.id===decodeURIComponent(location.hash.slice(9)));if(!n){el.innerHTML=NOTS.length?'<p class="note">Notícia não encontrada. <a href="#noticias">Ver todas as notícias</a></p>':'<p class="note">Carregando notícia…</p>';return}
document.title=n.titulo+' · Instituto DF e Entorno';el.innerHTML=`${n.foto_path?`<img class="not-foto" src="${pu(n.foto_path)}" alt="">`:''}<span class="badge">${esc(n.categoria||'')}</span><h1 class="not-t">${esc(n.titulo)}</h1><p class="note">${dh(n.criado)}</p><div class="not-tx">${esc(n.texto||'').split(/\n{2,}/).map(p=>`<p>${p.replace(/\n/g,'<br>')}</p>`).join('')}</div><div class="row">${shareBtn(n.titulo,'noticia/'+n.id)}<a class="btn mini alt" href="#noticias">Mais notícias</a></div>`}
addEventListener('hashchange',()=>{if(!location.hash.startsWith('#noticia/'))document.title='Instituto DF e Entorno'});
const icsD=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
function agBtn(t,ini,loc,desc){const k='a'+Object.keys(AG).length,f=new Date(new Date(ini).getTime()+2*36e5);AG[k]={t,ini,f,loc:loc||'',desc:desc||''};
const g='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(t)+'&dates='+icsD(ini)+'/'+icsD(f)+'&location='+encodeURIComponent(loc||'')+'&details='+encodeURIComponent((desc?desc+'\n':'')+SITE);
return `<a class="btn mini alt" target="_blank" rel="noopener" href="${g}" data-ag="${k}">📅 Adicionar à agenda</a>`}
document.addEventListener('click',e=>{const a=e.target.closest('a[data-ag]');if(!a||!/iPhone|iPad|Macintosh/.test(navigator.userAgent))return;const x=AG[a.dataset.ag];if(!x)return;e.preventDefault();
const esc2=v=>String(v).replace(/[\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n'),ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//IDE//Site//PT','BEGIN:VEVENT','UID:'+icsD(x.ini)+'-'+a.dataset.ag+'@ideesporte.com','DTSTAMP:'+icsD(Date.now()),'DTSTART:'+icsD(x.ini),'DTEND:'+icsD(x.f),'SUMMARY:'+esc2(x.t),'LOCATION:'+esc2(x.loc),'DESCRIPTION:'+esc2(x.desc),'END:VEVENT','END:VCALENDAR'].join('\r\n');
const u=URL.createObjectURL(new Blob([ics],{type:'text/calendar'})),l=document.createElement('a');l.href=u;l.download='ide-agenda.ics';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4e3)});
function proxJogo(j){const el=$('#home-prox');if(!el)return;clearInterval(PXT);el.hidden=!j;if(!j)return;
el.innerHTML=`<div class="prox-tx"><span class="eyebrow">PRÓXIMO JOGO</span><h2 id="prox-t">IDE <small>x</small> ${esc(j.adversario)}</h2><p>${dh(j.data_hora)}${j.local?' · '+esc(j.local):''}${j.competicao?' · '+esc(j.competicao):''}</p><div class="row">${agBtn('Jogo do IDE: IDE x '+j.adversario,j.data_hora,j.local,j.competicao)}${shareBtn(`Jogo do IDE: IDE x ${j.adversario} · ${dh(j.data_hora)}`,'jogos')}</div></div><div class="prox-cd" id="prox-cd" aria-label="Tempo até o jogo"></div>`;
const t=()=>{const d=new Date(j.data_hora)-Date.now(),c=$('#prox-cd');if(!c)return;if(d<=0){c.innerHTML='<b>É hoje!</b>';clearInterval(PXT);return}const D=Math.floor(d/864e5),H=Math.floor(d%864e5/36e5),M=Math.floor(d%36e5/6e4),vs=[[D,'dias'],[H,'horas'],[M,'min']],bs=c.querySelectorAll('b');if(bs.length!==3){c.innerHTML=vs.map(([n,l])=>`<div><b>${n}</b><span>${l}</span></div>`).join('');return}vs.forEach(([n],i)=>{if(bs[i].textContent!==String(n)){bs[i].textContent=n;bs[i].classList.remove('tick');void bs[i].offsetWidth;bs[i].classList.add('tick')}})};t();PXT=setInterval(t,3e4)}
function contaNums(){const bs=[...document.querySelectorAll('#num-g b[data-n]')];if(!bs.length||matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
bs.forEach(b=>b.textContent='0'+(b.dataset.suf||''));const io=new IntersectionObserver(es=>{es.forEach(en=>{if(!en.isIntersecting)return;io.unobserve(en.target);const b=en.target,n=+b.dataset.n,t0=performance.now(),dur=1200;const st=now=>{const p=Math.min(1,(now-t0)/dur);b.textContent=Math.round(n*(1-Math.pow(1-p,3)))+(b.dataset.suf||'');if(p<1)requestAnimationFrame(st)};requestAnimationFrame(st)})},{threshold:.4});bs.forEach(b=>io.observe(b))}
function faixaPatro(pa){const f=$('#patro-faixa'),tr=$('#pf-track');if(!f||!tr)return;const L=(pa||[]).filter(x=>x.logo_path);f.hidden=!L.length;if(!L.length)return;
const it=x=>`<a href="#inicio" onclick="setTimeout(()=>document.getElementById('home-patro').scrollIntoView({behavior:'smooth'}),60)" title="${esc(x.nome)}"><img src="${pu(x.logo_path)}" alt="${esc(x.nome)}"></a>`,um=L.map(it).join('');let rep=um;while(rep.split('<a ').length-1<8)rep+=um;tr.innerHTML=rep+rep}
// Avisos no topo da página inicial: passam sem parar, como a faixa dos parceiros
let AVS=[];
function avisosFaixa(av){const el=$('#pub-avisos');if(!el)return;AVS=(av||[]).filter(a=>a.titulo||a.texto);if(!AVS.length){el.innerHTML='';el.className='';return}
const it=(a,i)=>`<button type="button" class="av-it" onclick="avisoVer(${i})"><b>📢 ${esc(a.titulo||'Aviso')}</b><span>${esc(a.texto||'')}</span></button>`;
const um=AVS.map(it).join('');let rep=um;while(rep.split('class="av-it"').length-1<6)rep+=um;
el.className='av-faixa';el.innerHTML=`<div class="av-tit">Avisos</div><div class="av-win"><div class="av-track" style="animation-duration:${Math.max(25,(rep.split('class="av-it"').length-1)*7)}s">${rep}<span class="av-dup" aria-hidden="true">${rep}</span></div></div>`;
el.querySelectorAll('.av-dup .av-it').forEach(b=>b.tabIndex=-1)}
function avisoVer(i){const a=AVS[i];if(!a)return;let d=document.getElementById('dlg-av');if(d)d.remove();d=document.createElement('dialog');d.id='dlg-av';d.className='dlg-rec';
d.innerHTML=`<h3>📢 ${esc(a.titulo||'Aviso')}</h3><p style="white-space:pre-line">${esc(a.texto||'')}</p><div class="row"><button class="btn" type="button" onclick="this.closest('dialog').close()">Fechar</button></div>`;document.body.appendChild(d);d.addEventListener('close',()=>d.remove());d.showModal()}
let HS={t:null,lista:[],i:0,cam:null};
function heroFoto(x,ga){const h=$('#hero');if(!h)return;clearTimeout(HS.t);h.querySelectorAll('.hb').forEach(e=>e.remove());h.style.removeProperty('--hero-img');
const fotos=(ga||[]).filter(g=>g.foto_path),prin=x&&x.foto_path?x:fotos[0];if(!prin){h.classList.remove('com-foto');h.style.backgroundImage='';return}
h.classList.add('com-foto');h.style.backgroundImage='none';window.HEROURL=pu(prin.foto_path);const esc_=fotos.filter(g=>g.topo_ordem!=null&&g.foto_path!==prin.foto_path).sort((a,b)=>a.topo_ordem-b.topo_ordem),outras=esc_.length?esc_:fotos.filter(g=>g.foto_path!==prin.foto_path);
HS.cam=[0,1].map(()=>{const d=document.createElement('div');d.className='hb';d.setAttribute('aria-hidden','true');h.prepend(d);return d});
HS.lista=outras;HS.i=0;let atual=0,seq=0;
const mostra=(f,ms)=>{const prox=HS.cam[1-atual];prox.style.backgroundImage=`url("${pu(f.foto_path)}")`;prox.classList.remove('on');void prox.offsetWidth;prox.classList.add('on');HS.cam[atual].classList.remove('on');atual=1-atual;
const nx=proxima();if(nx){const im=new Image();im.src=pu(nx.f.foto_path)}HS.t=setTimeout(()=>{const n=proxima(true);if(n)mostra(n.f,n.ms)},ms)};
const proxima=(av)=>{if(!MOV||!outras.length)return null;let r;if(HS.i>=outras.length){r={f:prin,ms:10000};if(av)HS.i=0}else{r={f:outras[HS.i],ms:2000};if(av)HS.i++}return r};
seq=1;mostra(prin,10000)}
function galFiltros(ga){const f=$('#gal-f');if(!f)return;const al=[...new Set(ga.map(x=>String(x.album||'').trim()).filter(Boolean))];f.hidden=al.length<2;if(al.length<2){f.innerHTML='';return}
f.innerHTML=['Todas',...al].map((a,i)=>`<button type="button" class="chip${i?'':' on'}" data-al="${i?esc(a):''}">${esc(a)}</button>`).join('');
f.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;f.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===b));const v=b.dataset.al;document.querySelectorAll('.gal .gi').forEach(g=>g.hidden=!!v&&g.dataset.al!==v)}}
function artil(L){L=L||[];ARTMAP=Object.fromEntries(L.map(x=>[String(x.nome||'').toLowerCase(),x.gols]));if(L.length&&ELENCO.length)renderElenco();const s=$('#artil-s');if(!s)return;s.hidden=!L.length;$('#artil').innerHTML=L.length?`<tr><th>#</th><th>Atleta</th><th>Categoria</th><th>Gols</th></tr>`+L.map((x,i)=>`<tr><td>${i+1}º</td><td>${esc(x.nome)}</td><td>${esc(x.categoria||'')}</td><td><b>${x.gols}</b></td></tr>`).join(''):''}
function lojaPed(p,i){const t=String(p.tamanhos||'').split(/[,;/]+/).map(x=>x.trim()).filter(Boolean);return `<div class="ped"><div class="ped-r">${t.length?`<label>Tamanho<select id="lj_t${i}">${t.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label>`:''}<label>Qtd.<input id="lj_q${i}" type="number" min="1" max="20" value="1" inputmode="numeric"></label></div><button type="button" class="btn mini" onclick="lojaPedir(${i})">Pedir pelo WhatsApp</button></div>`}
function lojaPedir(i){const p=LOJA[i],z=String(PAY.whats||'').replace(/\D/g,'');if(!p)return;if(!z){alert('O WhatsApp do IDE ainda não foi cadastrado. Fale com a secretaria.');return}
const q=Math.max(1,Math.min(20,parseInt(($('#lj_q'+i)||{}).value,10)||1)),t=$('#lj_t'+i),tm=t?t.value:'',v=p.preco!=null?Number(p.preco)*q:null;
open('https://wa.me/55'+z+'?text='+encodeURIComponent(`Olá! Quero fazer um pedido na loja do IDE:\n${q}x ${p.nome}${p.descricao?' ('+p.descricao+')':''}${tm?' · Tamanho '+tm:''}${v!=null?'\nTotal: '+brl(v):''}`),'_blank','noopener')}
function inscPrep(){const s=$('#in_ev');if(!s)return;const ab=(EVS||[]).filter(e=>e.inscricao_aberta&&(!e.data_hora||new Date(e.data_hora)>=Date.now()-864e5));
s.innerHTML=ab.map(e=>`<option>${esc(e.titulo)}${e.data_hora?' · '+esc(dh(e.data_hora)):''}</option>`).join('')+'<option>Lista de espera para a próxima peneira</option>';
if(INSC_EV){const o=[...s.options].find(o=>o.value.startsWith(INSC_EV));if(o)s.value=o.value;INSC_EV=null}
$('#insc-ev').innerHTML=ab.length?`<div class="card insc-ab"><b>Inscrições abertas</b>${ab.map(e=>`<p class="note" style="margin:4px 0 0">${esc(e.titulo)}${e.data_hora?' · '+dh(e.data_hora):''}${e.local?' · '+esc(e.local):''}${e.vagas?' · '+e.vagas+' vagas':''}</p>`).join('')}</div>`:'<div class="card insc-ab"><b>Nenhuma peneira com data marcada agora.</b><p class="note" style="margin:4px 0 0">Entre na lista de espera: avisamos quando abrir a próxima.</p></div>'}
async function inscEnviar(e){e.preventDefault();const m=$('#in_m'),b=$('#in_bt');if(!sb){m.textContent='Sem conexão com o banco de dados.';return false}
const row={evento:$('#in_ev').value,nome_atleta:$('#in_na').value.trim(),nascimento:$('#in_dn').value||null,categoria:$('#in_ct').value.trim()||null,responsavel:$('#in_rs').value.trim(),whatsapp:$('#in_wz').value.trim(),obs:$('#in_ob').value.trim()||null,consentimento:$('#in_ok').checked};
if(row.whatsapp.replace(/\D/g,'').length<10){m.textContent='Confira o WhatsApp com DDD.';return false}
b.disabled=true;m.textContent='Enviando…';const {error}=await sb.from('inscricoes').insert(row);b.disabled=false;
if(error){m.textContent='Não foi possível enviar agora. Tente de novo ou fale com o IDE pelo WhatsApp.';return false}
const z=String(PAY.whats||'').replace(/\D/g,'');$('#insc-f').reset();
festa();m.innerHTML=`<b>Inscrição enviada!</b> O IDE vai falar com você pelo WhatsApp.${z?`<br><a class="btn mini" target="_blank" rel="noopener" href="https://wa.me/55${z}?text=${encodeURIComponent(`Olá! Fiz a inscrição pelo site: ${row.nome_atleta} · ${row.evento}`)}">Avisar o IDE pelo WhatsApp</a>`:''}`;return false}
function rodape(){const z=String(PAY.whats||'').replace(/\D/g,''),em=tv('email_ide'),ig=tv('instagram_ide').replace(/^@/,'').replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/[/?].*$/,''),c=$('#ft-ct');
if(c)c.innerHTML=(z?`<a target="_blank" rel="noopener" href="https://wa.me/55${z}">WhatsApp ${esc(MASK.zap(z))}</a>`:'')+(/^\S+@\S+\.\S+$/.test(em)?`<a href="mailto:${esc(em)}">${esc(em)}</a>`:'')+(/^[A-Za-z0-9._]+$/.test(ig)?`<a target="_blank" rel="noopener" href="https://www.instagram.com/${ig}/">Instagram @${esc(ig)}</a>`:'');
{const fc=$('#ft-cid');if(fc)fc.textContent=tv('cidade_ide')}{const fa=$('#ft-ano');if(fa)fa.textContent=new Date().getFullYear()}
const w=$('#wa-float');if(w){w.hidden=!z;if(z)w.href='https://wa.me/55'+z+'?text='+encodeURIComponent('Olá! Vim pelo site do IDE.')}}
function doar(){showPix({nome:'Doação para o IDE',valor:''});const b=$('#pxcp');if(b&&b.onclick){const o=b.onclick;b.onclick=e=>{o(e);festa()}}}
// Pagamentos
const PAYDEF={chave:'',nome:'Instituto DF e Entorno',cidade:'',whats:'',itens:[{nome:'Mensalidade',valor:'',link:''},{nome:'Uniforme',valor:'',link:''},{nome:'Contribuição voluntária',valor:'',link:''}]};
let PAY=JSON.parse(JSON.stringify(PAYDEF));
async function payFetch(){if(!sb)return;const {data}=await sb.from('config_pagamentos').select('*').eq('id',1).maybeSingle();if(data)PAY={chave:data.chave||'',nome:data.nome||PAYDEF.nome,cidade:data.cidade||'',whats:data.whats||'',itens:data.itens&&data.itens.length?data.itens:PAYDEF.itens};if(data){PAY.mv=Number(data.mensal_valor)||35;PAY.md=Number(data.mensal_dia)||15}renderPay()}
async function payLoad(){await payFetch();$('#cx').innerHTML=payEd()}
const vNum=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)&&n>0?n:0};
const tlv=(i,v)=>i+String(v.length).padStart(2,'0')+v;
const asc=(t,n)=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9 ]/g,'').toUpperCase().slice(0,n)||'NA';
function crc(t){let c=0xFFFF;for(let i=0;i<t.length;i++){c^=t.charCodeAt(i)<<8;for(let j=0;j<8;j++)c=c&0x8000?((c<<1)^0x1021)&0xFFFF:(c<<1)&0xFFFF}return c.toString(16).toUpperCase().padStart(4,'0')}
function pixCode(valor){const v=vNum(valor);const q=tlv('00','01')+tlv('01','11')+tlv('26',tlv('00','br.gov.bcb.pix')+tlv('01',PAY.chave.trim()))+tlv('52','0000')+tlv('53','986')+(v?tlv('54',v.toFixed(2)):'')+tlv('58','BR')+tlv('59',asc(PAY.nome,25))+tlv('60',asc(PAY.cidade||'Brasilia',15))+tlv('62',tlv('05','***'))+'6304';return q+crc(q)}
function renderPay(){$('#paygrid').innerHTML=PAY.itens.map((x,i)=>{const v=vNum(x.valor);return `<div class="card"><h3>${esc(x.nome)}</h3><p class="price">${v?brl(v):'Valor a definir'}</p><div class="row"><button class="btn" onclick="showPix(${i})">Pagar com Pix</button>${x.link?`<a class="btn alt" target="_blank" rel="noopener" href="${esc(x.link)}">Cartão</a>`:''}</div></div>`}).join('');
{const z0=String(PAY.whats||'').replace(/\D/g,''),sw=$('#socio-wa');if(sw){sw.hidden=!z0;if(z0)sw.href='https://wa.me/55'+z0+'?text='+encodeURIComponent('Olá! Quero ser sócio do IDE.')}const pw=$('#patro-wa');if(pw){pw.hidden=!z0;if(z0)pw.href='https://wa.me/55'+z0+'?text='+encodeURIComponent('Olá! Quero ser patrocinador do IDE e conhecer as cotas.')}document.querySelectorAll('.doar-box').forEach(e=>e.hidden=!PAY.chave.trim());{const mi=PAY.itens.findIndex(x=>/mensal/i.test(x.nome)),mv=PAY.mv||(mi>=0?vNum(PAY.itens[mi].valor):0),e=$('#info-mval');if(e){e.hidden=!mv;e.innerHTML=mv?`<b>${brl(mv)} por mês</b>${PAY.md?`, vencimento todo dia ${PAY.md}`:''}. <a href="#pagamentos">Pagar mensalidade</a><br>`:''}}renderMatDoa();renderCt()}
$('#wz').innerHTML=PAY.whats?` pelo WhatsApp <a href="https://wa.me/55${PAY.whats.replace(/\D/g,'')}" target="_blank" rel="noopener">${esc(PAY.whats)}</a>`:''}
function showPix(i){const x=typeof i==='object'?i:PAY.itens[i],b=$('#pxcp');$('#pxt').textContent=x.nome+(vNum(x.valor)?' · '+brl(vNum(x.valor)):'');
if(!PAY.chave.trim()){$('#pxq').innerHTML='';$('#pxc').textContent='A chave Pix do IDE ainda não foi cadastrada. Fale com a direção.';b.hidden=true}
else{const c=pixCode(x.valor);$('#pxc').textContent=c;b.hidden=false;b.textContent='Copiar código';b.onclick=()=>{try{navigator.clipboard.writeText(c);b.textContent='Copiado'}catch(e){}};let q='';try{const r=qrcode(0,'M');r.addData(c);r.make();q=r.createSvgTag({scalable:true,margin:2})}catch(e){}
$('#pxq').innerHTML=q?`<div style="width:220px;margin:0 auto 10px;background:#fff;padding:6px;border-radius:8px">${q}</div>`:''}
const w=$('#pxw'),z=PAY.whats.replace(/\D/g,'');w.hidden=!z;if(z)w.href='https://wa.me/55'+z+'?text='+encodeURIComponent('Comprovante de pagamento: '+x.nome+(vNum(x.valor)?' - '+brl(vNum(x.valor)):''));$('#px').showModal()}
$('#pxx').onclick=()=>$('#px').close();
function payEd(){const r=PAY.itens.map((x,i)=>`<div class="card" style="margin-top:8px"><label>Nome<input data-i="${i}" data-k="nome" value="${esc(x.nome)}"></label><label>Valor (R$)<input data-i="${i}" data-k="valor" inputmode="decimal" value="${esc(x.valor)}"></label><label>Link de cartão (opcional)<input data-i="${i}" data-k="link" type="url" value="${esc(x.link)}"></label><div class="row"><button class="btn alt" onclick="payDel(${i})">Remover item</button></div></div>`).join('');
return `<div class="card"><label>Chave Pix do IDE<input data-g="chave" value="${esc(PAY.chave)}"></label><label>Nome do beneficiário<input data-g="nome" value="${esc(PAY.nome)}"></label><label>Cidade<input data-g="cidade" value="${esc(PAY.cidade)}"></label><label>WhatsApp do IDE com DDD, sem o 55 (matrículas e comprovantes)<input data-g="whats" inputmode="tel" value="${esc(PAY.whats)}"></label></div><h3 style="margin-top:14px">Itens de cobrança</h3>${r}<div class="row"><button class="btn alt" onclick="payAdd()">Adicionar item</button><button class="btn" onclick="paySave()">Salvar</button></div><p class="note" id="pmsg" role="status"></p>`}
function payRead(){document.querySelectorAll('#cx [data-g]').forEach(e=>PAY[e.dataset.g]=e.value.trim());document.querySelectorAll('#cx [data-k]').forEach(e=>PAY.itens[+e.dataset.i][e.dataset.k]=e.value.trim())}
async function paySave(){payRead();const {error}=await sb.from('config_pagamentos').update(PAY).eq('id',1);$('#pmsg').textContent=error?'Não foi possível salvar: '+error.message:'Salvo.';if(!error)renderPay()}
function payAdd(){payRead();PAY.itens.push({nome:'Novo item',valor:'',link:''});$('#cx').innerHTML=payEd()}
function payDel(i){payRead();PAY.itens.splice(i,1);$('#cx').innerHTML=payEd()}
// Caixa: lançamentos no banco (tabela lancamentos)
let caixa=[],MATN=0,EDC=null;
async function cashLoad(fn){if(!sb||!ME){$('#cx').innerHTML='<div class="empty"><b>Entre para ver</b></div>';return}
const {data,error}=await sb.from('lancamentos').select('*').order('data',{ascending:false});
if(error){$('#cx').innerHTML='<div class="empty"><b>Sem acesso</b>'+esc(error.message)+'<br>Só admin e financeiro acessam. Se a tabela não existe, rode o ATUALIZAR-SUPABASE.sql.</div>';return}
caixa=data.map(x=>({id:x.id,t:x.tipo==='entrada'?'e':'s',v:Number(x.valor),dt:x.data,d:x.descricao}));
if(fn===dash){const r=await sb.from('matriculas').select('id',{count:'exact',head:true}).eq('status','Recebida');MATN=r.count||0}
$('#cx').innerHTML=fn()}
const tot=()=>[caixa.filter(x=>x.t==='e').reduce((a,x)=>a+x.v,0),caixa.filter(x=>x.t==='s').reduce((a,x)=>a+x.v,0)];
const tri=(en,sa)=>`<div class="card"><h3>Entradas</h3><p>${brl(en)}</p></div><div class="card"><h3>Saídas</h3><p>${brl(sa)}</p></div><div class="card"><h3>Saldo</h3><p>${brl(en-sa)}</p></div>`;
function dash(){const [en,sa]=tot();return `<div class="grid">${tri(en,sa)}<div class="card"><h3>Matrículas novas</h3><p>${MATN}</p></div></div>`}
function fin(){setTimeout(msLoad,0);const [en,sa]=tot(),m={};caixa.forEach(x=>{const k=x.dt.slice(0,7);m[k]=m[k]||[0,0];m[k][x.t==='e'?0:1]+=x.v});const k=Object.keys(m).sort().reverse();
return `<div id="msx"><p class="note">Carregando mensalidades…</p></div><h3 style="margin-top:22px">Caixa por mês</h3><div class="grid">${tri(en,sa)}</div>`+(k.length?`<div class="scroll" style="margin-top:12px"><table><tr><th>Mês</th><th>Entradas</th><th>Saídas</th><th>Saldo</th></tr>${k.map(x=>`<tr><td>${x.slice(5)}/${x.slice(0,4)}</td><td>${brl(m[x][0])}</td><td>${brl(m[x][1])}</td><td>${brl(m[x][0]-m[x][1])}</td></tr>`).join('')}</table></div>`:'<div class="empty" style="margin-top:12px"><b>Sem lançamentos</b>Registre em Entradas e saídas.</div>')}
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function cash(){const [en,sa]=tot();
const rows=[...caixa].map(x=>`<tr><td>${x.dt.split('-').reverse().join('/')}</td><td>${esc(x.d)}</td><td>${x.t==='e'?'Entrada':'Saída'}</td><td>${x.t==='e'?'':'−'}${brl(x.v)}</td><td><button class="btn alt" style="padding:4px 10px" onclick="editC('${x.id}')">Editar</button> <button class="btn alt" style="padding:4px 10px" onclick="delC('${x.id}')">Remover</button></td></tr>`).join('');
return `<div class="grid">${tri(en,sa)}</div>
<form class="card" id="frmc" style="margin-top:12px" onsubmit="return addC(event)"><h3 id="frmct">Novo lançamento</h3><div class="grid"><div><label>Tipo<select name="t"><option value="e">Entrada</option><option value="s">Saída</option></select></label></div><div><label>Valor (R$)<input name="v" type="number" min="0.01" step="0.01" required></label></div><div><label>Data<input name="dt" type="date" required></label></div></div><label>Descrição<input name="d" required></label><div class="row"><button class="btn">Salvar lançamento</button><button type="button" class="btn alt" id="frmcx" hidden onclick="cashLoad(cash)">Cancelar edição</button></div></form>
${rows?`<div class="scroll" style="margin-top:12px"><table><tr><th>Data</th><th>Descrição</th><th>Tipo</th><th>Valor</th><th></th></tr>${rows}</table></div>`:'<div class="empty" style="margin-top:12px"><b>Nenhum lançamento</b>Registre a primeira entrada ou saída acima.</div>'}
<div class="row"><button class="btn alt" onclick="csv('lancamentos',[['Data','dt'],['Tipo','tp'],['Descrição','d'],['Valor','v']],caixa.map(x=>({...x,tp:x.t==='e'?'Entrada':'Saída',v:String(x.v).replace('.',',')})))">Exportar planilha</button></div><p class="note">Lançamentos salvos no banco de dados; só admin e financeiro veem.</p>`}
function editC(id){const x=caixa.find(y=>y.id===id);if(!x)return;EDC=id;const f=$('#frmc').elements;f.t.value=x.t;f.v.value=x.v;f.dt.value=x.dt;f.d.value=x.d;$('#frmct').textContent='Editar lançamento';$('#frmcx').hidden=false;$('#frmc').scrollIntoView({behavior:'smooth'})}
async function addC(e){e.preventDefault();const f=e.target.elements;const row={tipo:f.t.value==='e'?'entrada':'saida',valor:parseFloat(f.v.value),data:f.dt.value,descricao:f.d.value.trim()};const ed=EDC;EDC=null;const {error}=await(ed?sb.from('lancamentos').update(row).eq('id',ed):sb.from('lancamentos').insert(row));if(error)alert('Não foi possível salvar: '+error.message);else cashLoad(cash);return false}
async function delC(id){if(!confirm('Remover este lançamento?'))return;const {error}=await sb.from('lancamentos').delete().eq('id',id);if(error)alert(error.message);else cashLoad(cash)}
// Usuários (só admin): criar, trocar perfil, nova senha, excluir. O admin principal (protegido) é intocável.
const PAPEIS=['admin','secretaria','financeiro','treinador','comunicacao','atleta'];
let USERS=[];
async function userFn(body){const {data,error}=await sb.functions.invoke('gerenciar-usuario',{body});let m=error?error.message:(data&&data.erro);if(error&&error.context&&error.context.json){try{m=(await error.context.json()).erro||m}catch(e){}}return m?{erro:m}:data}
async function usersLoad(){const {data,error}=await sb.rpc('lista_usuarios');if(error||!data||!data.length){$('#cx').innerHTML='<div class="empty"><b>Sem acesso</b>Só o administrador gerencia usuários (rode os SQL 07 e 09 no Supabase).</div>';return}
USERS=data;
$('#cx').innerHTML=`<form class="card" onsubmit="return addU(event)"><h3>Novo usuário</h3><div class="grid"><div><label>E-mail<input name="e" type="email" required autocomplete="off"></label></div><div><label>Senha (8+ caracteres, já vem uma automática)<input name="s" type="text" minlength="8" required autocomplete="off" spellcheck="false" value="${gerSenha()}"></label><button type="button" class="btn alt mini" style="margin-top:6px" onclick="this.form.s.value=gerSenha()">🎲 Gerar outra</button></div><div><label>Perfil<select name="p">${PAPEIS.map(p=>`<option${p==='secretaria'?' selected':''}>${p}</option>`).join('')}</select></label></div></div><div class="row"><button class="btn">Criar usuário</button></div></form>
<div class="scroll" style="margin-top:12px"><table><tr><th>E-mail</th><th>Perfil</th><th></th></tr>${data.map(u=>{const eu=u.id===ME.id;return `<tr><td>${esc(u.email)}${u.protegido?' <span class="badge">principal</span>':''}${eu?' <span class="note">(você)</span>':''}</td><td><select ${eu||u.protegido?'disabled':''} onchange="setPapel('${u.id}',this.value)">${PAPEIS.map(p=>`<option${p===u.papel?' selected':''}>${p}</option>`).join('')}</select></td><td>${u.protegido&&!eu?'':`<button class="btn alt" style="padding:4px 10px" onclick="passU('${u.id}')">Nova senha</button>`} ${u.protegido||eu?'':`<button class="btn alt" style="padding:4px 10px" onclick="delU('${u.id}')">Excluir</button>`}</td></tr>`}).join('')}</table></div><p class="note" id="umsg" role="status">O administrador principal não pode ser excluído nem rebaixado. Você não altera o seu próprio perfil.</p>`}
async function addU(e){e.preventDefault();const f=e.target.elements;$('#umsg').textContent='Criando…';const r=await userFn({acao:'criar',email:f.e.value,senha:f.s.value,papel:f.p.value});if(r.erro)$('#umsg').textContent='Erro: '+r.erro;else{await usersLoad();$('#umsg').textContent='Usuário criado. Passe o e-mail e a senha a ele.'}return false}
async function delU(id){const u=USERS.find(x=>x.id===id);if(!confirm('Excluir '+u.email+'? Isso não pode ser desfeito.'))return;const r=await userFn({acao:'excluir',id});if(r.erro)$('#umsg').textContent='Erro: '+r.erro;else usersLoad()}
async function passU(id){const sn=(prompt('Nova senha (8 ou mais caracteres). Já vem uma automática: pode usar ou apagar e digitar a sua.',gerSenha())||'').trim();if(!sn)return;if(sn.length<8){alert('A senha precisa ter 8 ou mais caracteres.');return}const r=await userFn({acao:'nova_senha',id,senha:sn});$('#umsg').textContent=r.erro?'Erro: '+r.erro:'Senha alterada.'}
async function setPapel(id,p){const {error}=await sb.from('perfis').update({papel:p}).eq('id',id);$('#umsg').textContent=error?'Erro: '+error.message:'Perfil atualizado.';if(error)usersLoad()}
// Auditoria (só admin): últimas operações
async function audLoad(){const [a,u]=await Promise.all([sb.from('auditoria').select('*').order('quando',{ascending:false}).limit(100),sb.rpc('lista_usuarios')]);
if(a.error||!u.data){$('#cx').innerHTML='<div class="empty"><b>Sem acesso</b>Só o administrador vê o histórico (rode o SQL 09).</div>';return}
const em=Object.fromEntries(u.data.map(x=>[x.id,x.email])),op={INSERT:'criou',UPDATE:'alterou',DELETE:'excluiu'};
$('#cx').innerHTML=a.data.length?`<div class="scroll"><table><tr><th>Quando</th><th>Quem</th><th>O quê</th></tr>${a.data.map(x=>`<tr><td>${dh(x.quando)}</td><td>${esc(em[x.usuario]||'sistema')}</td><td>${op[x.operacao]||esc(x.operacao)} em ${esc(x.tabela)}</td></tr>`).join('')}</table></div>`:'<div class="empty"><b>Nada registrado ainda</b></div>'}
// Login da área ADM

function gate(){}
const lmsg=t=>{$('#le2').textContent=t};
const noSb='O Supabase ainda não está configurado (falta a chave em config.js).';
const LOGIN_DOMINIO='ide-atletas.com.br';const toEmail=v=>{v=String(v||'').trim().toLowerCase();return v.includes('@')?v:v+'@'+LOGIN_DOMINIO};
async function login2(e){e.preventDefault();if(!sb){lmsg(noSb);return false}
const {data,error}=await sb.auth.signInWithPassword({email:toEmail($('#lu2').value),password:$('#lp2').value});
if(error){lmsg('Login/e-mail ou senha incorretos.');return false}$('#lp2').value='';await setMe(data.session);const destino=want==='matricula'?'matricula':want==='atleta'?'atleta':want==='quiz'?'quiz':STAFF.includes(PAPEL)?'adm':'atleta';want='inicio';location.hash='#'+destino;route();return false}
function lmode(m){['login','signup','reset'].forEach(k=>{$('#lm-'+k).hidden=k!==m});lmsg('');const f=$('#lm-'+m).querySelector('input');if(f)f.focus()}
async function signup(e){if(e)e.preventDefault();if(!sb){lmsg(noSb);return false}const em=$('#su_e').value.trim().toLowerCase(),pw=$('#su_p').value;
if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){lmsg('Informe um e-mail válido.');return false}
if(pw.length<8){lmsg('A senha precisa ter 8 ou mais caracteres.');return false}
if(pw!==$('#su_p2').value){lmsg('As senhas não conferem.');return false}
lmsg('Criando a conta…');const {data,error}=await sb.auth.signUp({email:em,password:pw});
if(error){lmsg(/registered|exists/i.test(error.message)?'Este e-mail já tem conta. Toque em "Já tenho conta" e entre, ou use "Esqueci a senha".':'Não foi possível criar a conta: '+error.message);return false}
if(!data.session){lmsg('Conta criada. Confirme pelo link enviado ao seu e-mail e depois entre.');return false}
$('#su_p').value=$('#su_p2').value='';lmsg('');await setMe(data.session);location.hash='#matricula';route();return false}
async function pedirSenha(e){e.preventDefault();if(!sb){lmsg(noSb);return false}const nome=$('#rs_n').value.trim().replace(/\s+/g,' ').slice(0,120),id=$('#rs_e').value.trim().slice(0,120),z=$('#rs_z').value.trim();
if(nome.length<5||!nome.includes(' ')){lmsg('Informe o seu nome completo (nome e sobrenome).');return false}
if(id.length<3){lmsg('Informe o seu login ou e-mail.');return false}
if(!/^\d{10,11}$/.test(z.replace(/\D/g,''))){lmsg('Informe o WhatsApp com DDD: é por ele que a secretaria vai avisar você.');return false}
lmsg('Enviando…');const {error}=await sb.from('pedidos_senha').insert({identificador:id,whatsapp:z,nome});
if(error&&error.code!=='23505'){lmsg('Não foi possível enviar o pedido agora. Fale com o IDE pelo WhatsApp.');return false}
$('#rs_n').value=$('#rs_e').value=$('#rs_z').value='';lmsg('Pedido enviado! A secretaria vai definir uma nova senha e avisar você pelo WhatsApp informado.');return false}
async function novaSenha(e){e.preventDefault();const p=$('#ns_p').value,m=$('#ns_m');if(p.length<8){m.textContent='A senha precisa ter 8 ou mais caracteres.';return false}if(p!==$('#ns_p2').value){m.textContent='As senhas não conferem.';return false}
m.textContent='Salvando…';const {error}=await sb.auth.updateUser({password:p});if(error){m.textContent='Não foi possível trocar: '+error.message;return false}
RECOV=false;$('#ns_p').value=$('#ns_p2').value='';m.textContent='';const {data}=await sb.auth.getSession();await setMe(data.session);location.hash=STAFF.includes(PAPEL)?'#adm':'#atleta';route();return false}
function logout(){_meP=null;_meU=undefined;if(sb)sb.auth.signOut();ME=null;PAPEL=null;OK=false;IS_ATLETA=false;want='inicio';location.hash='#inicio';route()}
// Login: as chamadas repetidas (login + aviso do Supabase) esperam a mesma consulta e não apagam o perfil no meio do caminho
let _meP=null,_meU;
function setMe(ses){const u=ses?ses.user:null,id=u?u.id:null;if(_meP&&_meU===id)return _meP;_meU=id;
let p;p=_meP=(async()=>{await 0;let pa=null,at=false;if(u){const {data}=await sb.from('perfis').select('papel').eq('id',u.id).maybeSingle();pa=data?data.papel:'atleta';const r=await sb.from('matriculas').select('id').or('dono.eq.'+u.id+',atleta_user.eq.'+u.id).limit(1);at=!!(r.data&&r.data.length)}
if(_meP!==p)return;ME=u;PAPEL=pa;IS_ATLETA=at;OK=!!ME;if(u&&u.email&&!STAFF.includes(pa))try{localStorage.setItem('ide_ja_entrou',u.email.toLowerCase())}catch(e){}route()})();p.finally(()=>{if(_meP===p)_meP=null});return p}
async function initAuth(){if(!sb)return;const {data}=await sb.auth.getSession();await setMe(data.session);sb.auth.onAuthStateChange((ev,ses)=>{if(ev==='PASSWORD_RECOVERY')RECOV=true;setTimeout(()=>setMe(ses),0)})}
function docsForm(m){const ja=k=>k==='foto'?m.fotoPath:m.docs[k],gr=['Atleta','Pai','Mãe'];return `<details class="card" style="margin:8px 0" ${m.status==='Aguardando documentos'?'open':''}><summary><b>${m.status==='Aprovada'?'Atualizar documentos':'Enviar ou trocar documentos'}</b></summary>${m.status==='Aprovada'?'<p class="note">Algum documento venceu (atestado médico, declaração escolar, comprovante de residência) ou a foto ficou antiga? Envie o novo aqui: ele substitui o anterior e a secretaria vê na hora.</p>':''}${(()=>{const f=faltas(m);return f.length?`<p class="note"><b>Ainda falta enviar:</b> ${f.map(esc).join(' · ')}</p>`:''})()}${gr.map(g=>DOCS_ALL.filter(d=>d[2]===g).map(([k,l])=>`<div class="foto-campo"><span class="foto-l">${l}${ja(k)?' <span class="badge">enviado</span>':''}</span>${fotoBtns(`rd_${k}_${m.id}`)}</div>`).join('')).join('')}<div class="row"><button class="btn" onclick="reenviar('${m.id}')">Enviar</button></div><p class="note" id="rdm_${m.id}" role="status"></p></details>`}
async function reenviar(id){const n=$('#rdm_'+id),{data:r}=await sb.from('matriculas').select('protocolo,status,foto_path,docs_paths').eq('id',id).single();if(!r){n.textContent='Não foi possível abrir a matrícula.';return}
const docs={...(r.docs_paths||{})};let foto=r.foto_path,qt=0;n.textContent='Enviando…';
try{for(const [k] of DOCS_ALL){const f=fotoDe('rd_'+k+'_'+id);if(!f)continue;
const d=await docRz(f,k);const pa=`${ME.id}/${r.protocolo}-${docNome(k)}.jpg`;
const {error}=await sb.storage.from('documentos').upload(pa,await toBlob(d),{contentType:'image/jpeg',upsert:true});if(error)throw error;if(k==='foto')foto=pa;else docs[k]=pa;qt++}
if(!qt){n.textContent='Escolha pelo menos uma foto.';return}
const up={foto_path:foto,docs_paths:docs,atualizado:new Date().toISOString()};if(r.status==='Aguardando documentos')up.status='Em análise';
const {error}=await sb.from('matriculas').update(up).eq('id',id);if(error)throw error;fotoLimpa('rd_');n.textContent='Enviado! A comissão vai conferir.';setTimeout(loadAt,1200)}catch(e){n.textContent='Não foi possível enviar: '+(e.message||e)}}
let AT_M={};
async function loadAt(){const el=$('#atbox');if(!sb||!ME){el.innerHTML='<div class="empty"><b>Entre para ver a sua área</b></div>';return}el.textContent='Carregando…';
const {data,error}=await sb.from('matriculas').select('*').or('dono.eq.'+ME.id+',atleta_user.eq.'+ME.id).order('criado',{ascending:false});
if(error){el.innerHTML='<div class="empty"><b>Não foi possível carregar</b>Tente de novo em instantes.</div>';return}
const rc=await rascInfo(),em=String(ME.email||''),quem=em.endsWith('@'+LOGIN_DOMINIO)?em.split('@')[0]:em,resp=!data.length||data.some(r=>r.dono===ME.id);
let h=`<div class="card at-topo"><p>Conectado como <b>${esc(quem)}</b></p>${data.some(r=>r.status==='Aprovada')?'<p>🏆 <a href="#quiz"><b>Jogue o Quiz do IDE</b></a> e dispute o ranking com os outros atletas.</p>':''}${rc?`<p><b>Matrícula começada</b> (etapa ${rascEtapa(rc)}). O que você já preencheu está salvo: continue de onde parou.</p>`:''}${resp?`<div class="row">${rc?'<a class="btn" href="#matricula">Continuar matrícula</a>':`<a class="btn${data.length?' alt':''}" href="#matricula">${data.length?'Matricular outro atleta':'Fazer matrícula'}</a>`}</div>`:''}</div>`;
if(!data.length&&!rc)h+='<div class="empty" style="margin-top:12px"><b>Nenhuma matrícula nesta conta</b>Faça a pré-matrícula para começar.</div>';
const MSG={'Recebida':'Recebemos a matrícula. A comissão técnica vai analisar. Volte aqui para acompanhar.','Em análise':'A comissão técnica está analisando a matrícula.','Aguardando documentos':'Faltam documentos. Envie abaixo a foto ou os documentos que faltam e a comissão vai conferir de novo.','Recusada':'A matrícula não foi aceita. Fale com o IDE para saber o motivo.','Arquivada':'Esta matrícula foi arquivada.','Aprovada':'Matrícula aprovada! Veja abaixo a carteirinha do atleta.'};
AT_M={};for(const r of data){const m=mapM(r);AT_M[m.id]=m;m.foto=await sUrl(m.fotoPath);const meu=r.dono===ME.id,pend=PENDST.includes(m.status)&&meu,fl=pend?[...pendDados(m),...faltas(m)]:[];
h+=`<div class="card at-m"><p>Atleta <b>${esc(m.nome)}</b> · Protocolo <b>${esc(m.proto)}</b></p><p>Status: <span class="badge">${esc(m.status)}</span></p><p>${MSG[m.status]||''}</p>`
+(meu&&!r.aceite_termo&&!['Recusada','Arquivada'].includes(m.status)?termoAceite(m.id):'')+(pend?(fl.length?`<div class="pend-box"><b>O que falta para concluir</b><ul>${fl.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="note">Complete aqui mesmo, abaixo. Não precisa refazer a matrícula.</p></div>`:'<div class="pend-box ok"><b>Tudo enviado.</b> Agora é só aguardar a análise da comissão técnica.</div>')+dadosForm(m)+docsForm(m):'')
+(m.status==='Aprovada'?(m.login?`<p class="note">Login do atleta: <b>${esc(m.login)}</b>. A senha foi entregue pela secretaria.</p>`:'')+cartH(m)+(meu?docsForm(m)+dadosForm(m):'')+`<div id="ms_${m.id}"></div><div id="fq_${m.id}"></div>`:'')+'</div>'}
el.innerHTML=h+(data.some(r=>r.dono===ME.id)?'<div id="vit-meu"></div>':'')+'<p class="note">Treinos na Arena Ribamar, a partir das 18h50.</p>';vitMeu();data.filter(r=>r.status==='Aprovada').forEach(r=>{MSM[r.id]=mapM(r);meuMensal(r.id);minhaFreq(r.id)})}
document.querySelector('.gal').onclick=e=>{const b=e.target.closest('.gi');if(!b)return;const i=b.querySelector('img');$('#lbi').src=i.src;$('#lbi').alt=i.alt;$('#lb').showModal()};$('#lbx').onclick=()=>$('#lb').close();$('#lb').onclick=e=>{if(e.target.id==='lb')e.target.close()};
renderPay();
initAuth();pubLoad();payFetch();
window.__ide_ok=true;

// Pendências da matrícula: o que falta e a mensagem pronta para o WhatsApp do responsável
const PENDST=['Recebida','Em análise','Aguardando documentos'];
function faltas(m){const d=m.docs||{},l=[];if(!m.fotoPath)l.push('Foto do atleta');
DOCS.forEach(([k,n,g])=>{if(d[k])return;if((k==='rg_f'||k==='rg_v')&&d.cert)return;if(g==='Pai'&&!m.pai)return;if(g==='Mãe'&&!m.mae)return;l.push(n)});return l}
function cobrTxt(m){const f=faltas(m),n=String(m.resp||'').trim().split(/\s+/)[0];
return `Olá${n?', '+n:''}! Aqui é o Instituto DF e Entorno.\nA matrícula de ${m.nome} (protocolo ${m.proto}) está pendente`+(f.length?`. Ainda falta enviar:\n${f.map(x=>'• '+x).join('\n')}`:' e precisamos que você confira e reenvie os documentos.')+``+(pendDados(m).length?`\n\nDados para completar:\n${pendDados(m).map(x=>'• '+x).join('\n')}`:'')+`\n\nVocê não precisa refazer a matrícula. Complete pelo site, na Área do atleta:\n${location.origin+location.pathname}#atleta\nEntre com ${m.email&&!/@ide-atletas\.com\.br$/i.test(m.email)?'o e-mail '+m.email:'o e-mail usado na matrícula'} e a senha criada na matrícula. Esqueceu a senha? Toque em Entrar > Esqueci a senha.\nSe preferir, responda esta mensagem com as fotos. Obrigado!`}
function cobrH(m,sf){sf=sf||'';if(!PENDST.includes(m.status))return'';const z=dig(m.zap),f=faltas(m);if(!f.length&&m.status!=='Aguardando documentos')return'';
return `<div class="card cobr"><p><b>${f.length?'Faltando na matrícula':'Matrícula com pendência'}</b></p>${f.length?`<p class="note">${f.map(esc).join(' · ')}</p>`:''}<label for="cb${sf}_${m.id}">Mensagem para o responsável (pode editar)</label><textarea id="cb${sf}_${m.id}" rows="8">${esc(cobrTxt(m))}</textarea><div class="row">${z?`<button class="btn" type="button" onclick="cobrar('${esc(m.id)}','${sf}')">Enviar no WhatsApp</button>`:'<p class="note">Sem WhatsApp do responsável cadastrado. Use Editar dados para incluir.</p>'}</div></div>`}
function cobrar(id,sf){const m=MAT.find(x=>x.id===id),t=$('#cb'+(sf||'')+'_'+id);if(!m||!t)return;window.open('https://wa.me/55'+dig(m.zap)+'?text='+encodeURIComponent(t.value),'_blank','noopener')}

// Chamada: o treinador escolhe a categoria e a data e marca cada atleta (só treinador e admin).
// Frequência = presenças ÷ (presenças + faltas). A falta justificada não conta contra o atleta.
const PRES={presente:['P','Presente'],falta:['F','Falta'],justificada:['J','Justificada']};
let CH={cat:'',data:'',per:'mes',atl:[],marc:{},id:null,lista:[],rows:[],todos:[],freq:{},prom:null};
function hojeISO(){const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)}
function freqPct(p,f){return p+f?Math.round(p*100/(p+f)):null}
function freqCor(v){return v==null?'':v>=75?'ok':v>=50?'med':'baixo'}
function chDe(per){const d=new Date();if(per==='mes')d.setDate(1);else if(per==='3m')d.setMonth(d.getMonth()-3);else if(per==='ano'){d.setMonth(0);d.setDate(1)}else return null;d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)}
const nCat=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const SEMCAT='Sem categoria';
// Junta as duas fontes de atletas: a aba Atletas (categoria escolhida pela equipe) e as matrículas aprovadas (categoria da ficha)
async function chLoad(){const el=$('#cx');if(!el)return;if(!sb||!ME){el.innerHTML='<div class="empty"><b>Entre para fazer a chamada</b></div>';return}
if(!['admin','treinador'].includes(PAPEL)){el.innerHTML='<div class="empty"><b>Sem acesso</b>Só o treinador e o administrador fazem a chamada.</div>';return}
el.innerHTML='<p class="note">Carregando atletas…</p>';
const [c,m,a]=await Promise.all([sb.from('categorias').select('nome'),sb.from('matriculas').select('id,nome,categoria').eq('status','Aprovada'),sb.from('atletas').select('id,nome_publico,matricula_id,categorias(nome)')]);
if(m.error){el.innerHTML='<div class="empty"><b>Não foi possível carregar os atletas</b>'+esc(m.error.message)+'</div>';return}
const P=new Map();(m.data||[]).forEach(x=>P.set(x.id,{key:x.id,mat:x.id,atl:null,nome:x.nome,cat:String(x.categoria||'').trim()}));
(a.data||[]).forEach(x=>{const cn=String((x.categorias&&x.categorias.nome)||'').trim();if(x.matricula_id&&P.has(x.matricula_id)){const p=P.get(x.matricula_id);p.atl=x.id;if(cn)p.cat=cn}
else if(x.matricula_id)P.set(x.matricula_id,{key:x.matricula_id,mat:x.matricula_id,atl:x.id,nome:x.nome_publico,cat:cn});else P.set('a:'+x.id,{key:'a:'+x.id,mat:null,atl:x.id,nome:x.nome_publico,cat:cn})});
CH.todos=[...P.values()];const K={},qt={};
(c.data||[]).forEach(x=>{const k=nCat(x.nome);if(k&&!K[k])K[k]=String(x.nome).trim()});
CH.todos.forEach(p=>{const k=nCat(p.cat);if(!k){qt._sem=(qt._sem||0)+1;return}if(!K[k])K[k]=p.cat;p.cat=K[k];qt[k]=(qt[k]||0)+1});
const cats=ordCat(Object.values(K).map(nome=>({nome}))).map(x=>x.nome);if(qt._sem)cats.push(SEMCAT);
if(!CH.data)CH.data=hojeISO();if(!cats.includes(CH.cat))CH.cat=cats.find(x=>qt[nCat(x)])||cats[0]||'';
if(!cats.length){el.innerHTML='<div class="empty"><b>Nenhum atleta ainda</b>Aprove matrículas ou cadastre atletas na aba Atletas para fazer a chamada.</div>';return}
const nq=x=>x===SEMCAT?qt._sem:(qt[nCat(x)]||0);
el.innerHTML=`<div class="card"><p class="note" style="margin-top:0">Escolha a categoria e a data. Aparecem os atletas da aba Atletas e das matrículas aprovadas nessa categoria. <b>Cada marcação é salva na hora.</b></p><div class="grid"><label>Categoria<select id="ch_cat" onchange="CH.cat=this.value;chOpen()">${cats.map(x=>`<option value="${esc(x)}"${x===CH.cat?' selected':''}>${esc(x)} (${nq(x)} atleta${nq(x)===1?'':'s'})</option>`).join('')}</select></label><label>Data do treino<input id="ch_dt" type="date" value="${CH.data}" max="${hojeISO()}" onchange="if(this.value){CH.data=this.value;chOpen()}"></label></div>${qt._sem?`<p class="note">${qt._sem} atleta(s) estão sem categoria. Escolha "${SEMCAT}" para fazer a chamada deles, ou defina a categoria na aba Atletas.</p>`:''}</div><div id="chf" style="margin-top:12px"></div><div id="chs" style="margin-top:16px"></div><div id="chh" style="margin-top:16px"></div>`;chOpen()}
async function chOpen(){const b=$('#chf');if(!b)return;b.innerHTML='<p class="note">Carregando…</p>';
CH.atl=CH.todos.filter(p=>CH.cat===SEMCAT?!nCat(p.cat):nCat(p.cat)===nCat(CH.cat)).sort((x,y)=>String(x.nome).localeCompare(y.nome,'pt-BR'));
const c=await sb.from('chamadas').select('id,data').eq('categoria',CH.cat).order('data',{ascending:false});
if(c.error){b.innerHTML='<div class="empty"><b>Não foi possível abrir a chamada</b>'+esc(c.error.message)+'</div>';$('#chs').innerHTML='';$('#chh').innerHTML='';return}
CH.lista=c.data;const ex=c.data.find(x=>x.data===CH.data);CH.id=ex?ex.id:null;CH.marc={};CH.prom=null;
if(CH.id){const p=await sb.from('presencas').select('matricula_id,atleta_id,status').eq('chamada_id',CH.id);(p.data||[]).forEach(x=>{const k=x.matricula_id||('a:'+x.atleta_id);CH.marc[k]=x.status})}
await chFreq();chRender();chHist();chStats()}
// frequência de cada atleta em todos os treinos com chamada (no período escolhido), mesmo se mudou de categoria
async function chFreq(){CH.freq={};const de=chDe(CH.per),mats=CH.atl.filter(p=>p.mat).map(p=>p.mat),atls=CH.atl.filter(p=>!p.mat).map(p=>p.atl);
const q=(col,ids)=>{if(!ids.length)return Promise.resolve({data:[]});let r=sb.from('presencas').select('matricula_id,atleta_id,status,chamadas!inner(data)').in(col,ids);if(de)r=r.gte('chamadas.data',de);return r};
const [x,y]=await Promise.all([q('matricula_id',mats),q('atleta_id',atls)]);
[...(x.data||[]),...(y.data||[])].forEach(r=>{const k=r.matricula_id||('a:'+r.atleta_id),f=CH.freq[k]||(CH.freq[k]={p:0,f:0,j:0});f[r.status==='presente'?'p':r.status==='falta'?'f':'j']++})}
function chPc(k){const f=CH.freq[k];return f?freqPct(f.p,f.f):null}
function chRender(msg){const b=$('#chf');if(!b)return;
if(!CH.atl.length){b.innerHTML=`<div class="empty"><b>Nenhum atleta em ${esc(CH.cat)}</b>Defina a categoria dos atletas na aba Atletas ou na matrícula.</div>`;return}
const n=k=>CH.atl.filter(x=>CH.marc[x.key]===k).length,sem=CH.atl.filter(x=>!CH.marc[x.key]).length;
b.innerHTML=`<div class="card"><div class="row" style="margin:0 0 6px;align-items:center;justify-content:space-between"><h3 style="margin:0">Chamada · ${esc(CH.cat)} · ${fd(CH.data)}</h3>${CH.id?'<span class="badge">salva</span>':''}</div>
<p class="note">${CH.atl.length} atleta(s) · ${n('presente')} presente(s) · ${n('falta')} falta(s) · ${n('justificada')} justificada(s)${sem?` · <b>${sem} sem marcação</b>`:''}</p>
<div class="row" style="margin:6px 0 10px"><button class="btn alt" type="button" onclick="chTodos()">Marcar todos presentes</button></div>
<div class="chl">${CH.atl.map(x=>{const pc=chPc(x.key);return `<div class="chr"><span class="chn">${esc(x.nome)}${pc==null?'':` <small class="fq ${freqCor(pc)}" title="Frequência no período">${pc}%</small>`}</span><span class="seg" role="group" aria-label="Presença de ${esc(x.nome)}">${Object.entries(PRES).map(([k,[s,l]])=>`<button type="button" class="${k}${CH.marc[x.key]===k?' on':''}" aria-pressed="${CH.marc[x.key]===k}" title="${l}" onclick="chMark('${x.key}','${k}')">${s}<span> ${l}</span></button>`).join('')}</span></div>`}).join('')}</div>
${CH.id?'<div class="row"><button class="btn alt" type="button" onclick="chDel()">Apagar esta chamada</button></div>':''}<p class="note" id="chm" role="status">${esc(msg||'')}</p></div>`}
// cria a chamada do dia (uma vez só) e devolve o id
function chGarante(){if(CH.id)return Promise.resolve(CH.id);if(!CH.prom)CH.prom=(async()=>{const c=await sb.from('chamadas').upsert({categoria:CH.cat,data:CH.data,feita_por:ME.id,atualizado:new Date().toISOString()},{onConflict:'categoria,data'}).select('id').single();
if(c.error){CH.prom=null;throw c.error}CH.id=c.data.id;if(!CH.lista.some(x=>x.id===CH.id)){CH.lista.push({id:CH.id,data:CH.data});CH.lista.sort((p,q)=>q.data.localeCompare(p.data))}chHist();return CH.id})();return CH.prom}
async function chGrava(keys){const id=await chGarante(),ps=keys.map(k=>CH.atl.find(x=>x.key===k)).filter(Boolean);
const rm=ps.filter(p=>p.mat).map(p=>({chamada_id:id,matricula_id:p.mat,status:CH.marc[p.key]})),ra=ps.filter(p=>!p.mat).map(p=>({chamada_id:id,atleta_id:p.atl,status:CH.marc[p.key]}));
const rs=await Promise.all([rm.length?sb.from('presencas').upsert(rm,{onConflict:'chamada_id,matricula_id'}):{},ra.length?sb.from('presencas').upsert(ra,{onConflict:'chamada_id,atleta_id'}):{}]);
const e=rs.find(r=>r&&r.error);if(e)throw e.error;
await sb.from('chamadas').update({atualizado:new Date().toISOString()}).eq('id',id)}
let _chT=null;
async function chMark(key,k){const ant=CH.marc[key];CH.marc[key]=k;chRender('Salvando…');
try{await chGrava([key]);chRender('Salvo ✓');clearTimeout(_chT);_chT=setTimeout(async()=>{await chFreq();chRender('Salvo ✓');chStats()},800)}
catch(e){if(ant)CH.marc[key]=ant;else delete CH.marc[key];chRender('Não foi possível salvar: '+(e.message||e))}}
async function chTodos(){const ks=CH.atl.filter(x=>!CH.marc[x.key]).map(x=>x.key);if(!ks.length)return;ks.forEach(k=>CH.marc[k]='presente');chRender('Salvando…');
try{await chGrava(ks);await chFreq();chRender('Salvo ✓');chStats()}catch(e){ks.forEach(k=>delete CH.marc[k]);chRender('Não foi possível salvar: '+(e.message||e))}}
async function chDel(){if(!CH.id||!confirm('Apagar a chamada de '+CH.cat+' do dia '+fd(CH.data)+'? As presenças desse dia saem da frequência.'))return;
const {error}=await sb.from('chamadas').delete().eq('id',CH.id);if(error){$('#chm').textContent='Não foi possível apagar: '+error.message;return}chOpen()}
function chHist(){const h=$('#chh');if(!h)return;h.innerHTML=CH.lista.length?`<div class="card"><h3>Chamadas feitas · ${esc(CH.cat)}</h3><p class="note">Toque em uma data para ver ou corrigir.</p><div class="row" style="margin-top:6px">${CH.lista.slice(0,30).map(x=>`<button type="button" class="badge chd${x.data===CH.data?' on':''}" onclick="chDia('${x.data}')">${fd(x.data)}</button>`).join('')}</div></div>`:''}
function chDia(d){CH.data=d;const i=$('#ch_dt');if(i)i.value=d;chOpen()}
async function chStats(){const s=$('#chs');if(!s)return;if(!CH.atl.length){s.innerHTML='';return}const de=chDe(CH.per);let q=sb.from('chamadas').select('id',{count:'exact',head:true}).eq('categoria',CH.cat);if(de)q=q.gte('data',de);const c=await q;
CH.rows=CH.atl.map(a=>{const x=CH.freq[a.key]||{p:0,f:0,j:0};return{nome:a.nome,p:x.p,f:x.f,j:x.j,pc:freqPct(x.p,x.f)}});
s.innerHTML=`<div class="card"><div class="row" style="margin:0 0 8px;align-items:end;justify-content:space-between"><h3 style="margin:0">Frequência · ${esc(CH.cat)}</h3><label style="margin:0">Período<select onchange="CH.per=this.value;chFreq().then(()=>{chRender();chStats()})">${[['mes','Este mês'],['3m','Últimos 3 meses'],['ano','Este ano'],['tudo','Tudo']].map(([k,l])=>`<option value="${k}"${CH.per===k?' selected':''}>${l}</option>`).join('')}</select></label></div>
<p class="note">${c.count||0} treino(s) com chamada nesta categoria no período. Frequência = presenças ÷ (presenças + faltas), contando todos os treinos do atleta. A falta justificada não baixa a frequência.</p>
<div class="scroll"><table class="freq"><tr><th>Atleta</th><th title="Presenças">P</th><th title="Faltas">F</th><th title="Faltas justificadas">J</th><th>Frequência</th></tr>${CH.rows.map(x=>`<tr><td>${esc(x.nome)}</td><td>${x.p}</td><td>${x.f}</td><td>${x.j}</td><td class="nw">${x.pc==null?'<span class="note">sem chamadas</span>':`<span class="fb ${freqCor(x.pc)}"><i style="width:${x.pc}%"></i></span><b>${x.pc}%</b>`}</td></tr>`).join('')}</table></div><div class="row"><button class="btn alt" type="button" onclick="chCsv()">Exportar planilha</button></div></div>`}
function chCsv(){csv('frequencia-'+CH.cat.replace(/\W+/g,'-'),[['Atleta','nome'],['Presenças','p'],['Faltas','f'],['Faltas justificadas','j'],['Frequência (%)','pc']],CH.rows)}
// Área do atleta: frequência da própria matrícula
async function minhaFreq(id){const el=$('#fq_'+id);if(!el||!sb)return;
const {data,error}=await sb.from('presencas').select('status,chamadas(data)').eq('matricula_id',id);if(error)return;
if(!data.length){el.innerHTML='<div class="card freqbox"><h3>Frequência nos treinos</h3><p class="note">Ainda não há chamadas registradas.</p></div>';return}
const k=s=>data.filter(x=>x.status===s).length,p=k('presente'),f=k('falta'),j=k('justificada'),pc=freqPct(p,f);
const ult=data.filter(x=>x.chamadas&&PRES[x.status]).sort((a,b)=>b.chamadas.data.localeCompare(a.chamadas.data)).slice(0,10);
el.innerHTML=`<div class="card freqbox"><h3>Frequência nos treinos</h3><div class="fbig ${freqCor(pc)}">${pc==null?'—':pc+'%'}</div><span class="fb ${freqCor(pc)}"><i style="width:${pc||0}%"></i></span><p class="note">${p} presença(s) · ${f} falta(s) · ${j} falta(s) justificada(s). A falta justificada não baixa a frequência.</p>${ult.length?`<p class="note" style="margin:8px 0 0"><b>Últimos treinos</b></p><div class="row" style="margin-top:6px">${ult.map(x=>`<span class="badge st-${x.status}">${fd(x.chamadas.data)} · ${PRES[x.status][1]}</span>`).join('')}</div>`:''}${boletimMes(data)}<div class="row no-print" style="margin-top:10px"><button type="button" class="btn mini alt" onclick="imprimirBoletim(this)">Imprimir ou salvar boletim (PDF)</button></div></div>`}
function boletimMes(data){const M={};data.forEach(x=>{if(!x.chamadas||!PRES[x.status])return;const k=x.chamadas.data.slice(0,7),m=M[k]||(M[k]={p:0,f:0,j:0});m[x.status==='presente'?'p':x.status==='falta'?'f':'j']++});const ks=Object.keys(M).sort().reverse();if(!ks.length)return '';
return `<p class="note" style="margin:12px 0 4px"><b>Boletim por mês</b></p><div class="scroll"><table class="bol"><tr><th>Mês</th><th>Presenças</th><th>Faltas</th><th>Justificadas</th><th>Frequência</th></tr>${ks.map(k=>{const m=M[k],pc=freqPct(m.p,m.f);return `<tr><td>${MESES[+k.slice(5)-1]} de ${k.slice(0,4)}</td><td>${m.p}</td><td>${m.f}</td><td>${m.j}</td><td><b class="${freqCor(pc)}">${pc==null?'—':pc+'%'}</b></td></tr>`}).join('')}</table></div>`}
function imprimirBoletim(b){const c=b.closest('.freqbox');if(!c)return;const nm=null;c.classList.add('print-alvo');c.dataset.titulo='Boletim de frequência · Instituto DF e Entorno'+(nm?' · '+nm.textContent.trim():'')+' · '+new Date().toLocaleDateString('pt-BR');document.body.classList.add('printing');const fim=()=>{document.body.classList.remove('printing');c.classList.remove('print-alvo');removeEventListener('afterprint',fim)};addEventListener('afterprint',fim);print();setTimeout(fim,60000)}

// Contribuição mensal: cobrança do mês, lembrete por WhatsApp no 1º dia útil, comprovante pelo site e recibo
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const FERIADOS=['01-01','04-21','05-01','09-07','10-12','11-02','11-15','11-20','12-25'];
let MS={comp:'',rows:[],filtro:'todos'},MSM={};
function compAtual(){return hojeISO().slice(0,7)+'-01'}
function compNome(c){const [y,m]=String(c).split('-');return MESES[+m-1]+'/'+y}
function primeiroUtil(c){const d=new Date(c.slice(0,7)+'-01T12:00:00');while(d.getDay()===0||d.getDay()===6||FERIADOS.includes(d.toISOString().slice(5,10)))d.setDate(d.getDate()+1);return d.toISOString().slice(0,10)}
function msSt(x){if(x.status==='pago')return['pago','Pago'];if(x.status==='isento')return['isento','Isento'];if(x.status==='enviado')return['enviado','Comprovante enviado'];return x.vencimento<hojeISO()?['atrasado','Atrasado']:['pendente','Em aberto']}
function msMsg(x){const n=String(x.resp||'').trim().split(/\s+/)[0],at=msSt(x)[0]==='atrasado';
return `Olá${n?', '+n:''}! Aqui é o Instituto DF e Entorno.\n`+(at?`A contribuição mensal de ${compNome(x.competencia)} do atleta ${x.nome} (${brl(Number(x.valor))}) venceu em ${fd(x.vencimento)} e ainda está em aberto.`:`Lembrete da contribuição mensal de ${compNome(x.competencia)} do atleta ${x.nome}: ${brl(Number(x.valor))}, com vencimento até ${fd(x.vencimento)}.`)+`\nPague pelo Pix no site e envie o comprovante na Área do atleta: ${location.origin+location.pathname}#atleta\nSe já pagou, é só enviar o comprovante por lá. Obrigado!`}
async function msLoad(){const el=$('#msx');if(!el||!sb)return;if(!MS.comp)MS.comp=compAtual();
if(MS.comp===compAtual())await sb.rpc('gerar_mensalidades',{p_comp:MS.comp});
const {data,error}=await sb.from('mensalidades').select('*,matriculas(nome,categoria,responsavel,whatsapp)').eq('competencia',MS.comp);
if(error){el.innerHTML='<div class="empty"><b>Mensalidades indisponíveis</b>'+esc(error.message)+'<br>Se for a primeira vez, rode o arquivo supabase/sql/26-mensalidades.sql no Supabase.</div>';return}
MS.rows=data.map(x=>{const m=x.matriculas||{};return{...x,nome:m.nome||'—',cat:m.categoria||'',resp:m.responsavel||'',zap:m.whatsapp||''}}).sort((a,b)=>a.nome.localeCompare(b.nome));msRender()}
function msRender(){const el=$('#msx');if(!el)return;const R=MS.rows,cnt=k=>R.filter(x=>msSt(x)[0]===k),pg=cnt('pago'),hoje=hojeISO(),pu=primeiroUtil(MS.comp),atual=MS.comp===compAtual();
const comps=[];{const d=new Date(compAtual()+'T12:00:00');for(let i=0;i<12;i++){comps.push(d.toISOString().slice(0,10));d.setMonth(d.getMonth()-1)}}
const fila=R.filter(x=>['pendente','atrasado'].includes(msSt(x)[0])&&dig(x.zap)&&!x.lembrete_em);
const F={todos:R,aberto:R.filter(x=>['pendente','atrasado'].includes(msSt(x)[0])),enviado:cnt('enviado'),pago:pg},L=F[MS.filtro]||R;
el.innerHTML=`<div class="card"><div class="row" style="margin:0 0 6px;align-items:end;justify-content:space-between"><h3 style="margin:0">Contribuição mensal · ${compNome(MS.comp)}</h3><label style="margin:0">Mês<select onchange="MS.comp=this.value;msLoad()">${comps.map(c=>`<option value="${c}"${c===MS.comp?' selected':''}>${compNome(c)}</option>`).join('')}</select></label></div>
<p class="note">Atletas com matrícula aprovada · ${brl(PAY.mv||35)} por mês, vencimento dia ${PAY.md||15}. <a href="#" onclick="msCfg();return false">Alterar valor ou vencimento</a></p><div id="mscfg"></div>
${R.length?`<div class="grid mssum"><div class="card"><b>${pg.length}</b><span>pagos · ${brl(pg.reduce((a,x)=>a+Number(x.valor),0))}</span></div><div class="card"><b>${cnt('enviado').length}</b><span>comprovantes para conferir</span></div><div class="card"><b>${cnt('pendente').length}</b><span>em aberto</span></div><div class="card"><b>${cnt('atrasado').length}</b><span>atrasados</span></div></div>`:''}
${atual&&R.length?`<div class="card mslem${hoje>=pu&&fila.length?' on':''}"><h3 style="margin:0 0 4px">Lembrete do mês por WhatsApp</h3><p class="note" style="margin:0">${hoje===pu?'<b>Hoje é o 1º dia útil do mês: dia de enviar o lembrete.</b> ':hoje<pu?`O lembrete é do 1º dia útil: ${fd(pu)}. `:''}${fila.length?`Falta enviar para ${fila.length} responsável(is). Cada toque abre o WhatsApp com a mensagem pronta; é só enviar e voltar aqui para o próximo.`:'Todos os responsáveis em aberto já receberam o lembrete deste mês.'}</p>${fila.length?`<div class="row"><button class="btn" type="button" onclick="msProx()">Enviar próximo lembrete: ${esc(fila[0].nome)}</button></div>`:''}</div>`:''}
${R.length?`<div class="row" style="margin:12px 0 8px">${[['todos','Todos'],['aberto','Em aberto'],['enviado','Para conferir'],['pago','Pagos']].map(([k,l])=>`<button type="button" class="badge chd${MS.filtro===k?' on':''}" onclick="MS.filtro='${k}';msRender()">${l} (${F[k].length})</button>`).join('')}</div>
<div class="scroll"><table class="mst"><tr><th>Atleta</th><th>Responsável</th><th>Situação</th><th>Ações</th></tr>${L.map(x=>{const [k,l]=msSt(x);return `<tr><td><b>${esc(x.nome)}</b><br><span class="note">${esc(x.cat||'—')}</span></td><td>${esc(x.resp||'—')}<br><span class="note">${esc(x.zap||'sem WhatsApp')}</span></td><td><span class="badge ms-${k}">${l}</span>${x.recibo_num&&k==='pago'?`<br><span class="note">Recibo nº ${String(x.recibo_num).padStart(5,'0')}</span>`:''}${x.lembrete_em?`<br><span class="note">Lembrete enviado ${dh(x.lembrete_em)}</span>`:''}</td><td class="msac">${x.comprovante_path?`<button class="btn alt sm" type="button" onclick="msVer('${x.id}')">Ver comprovante</button>`:''}${k==='pago'?`<button class="btn alt sm" type="button" onclick="msRecibo('${x.id}')">Recibo</button>${dig(x.zap)?`<button class="btn alt sm" type="button" title="Enviar recibo pelo WhatsApp" onclick="msReciboZap('${x.id}')">📲 Recibo</button>`:''}<button class="btn alt sm" type="button" onclick="msDesf('${x.id}')">Desfazer</button>`:`<button class="btn sm" type="button" onclick="msConf('${x.id}')">Confirmar pagamento</button>${dig(x.zap)?`<button class="btn alt sm" type="button" onclick="msZap('${x.id}')">WhatsApp</button>`:''}`}</td></tr>`}).join('')}</table></div>
<div class="row"><button class="btn alt" type="button" onclick="msCsv()">Exportar planilha</button></div>`:(MS.comp<=compAtual()?`<div class="empty" style="margin-top:10px"><b>Nenhuma cobrança em ${compNome(MS.comp)}</b>${atual?'Ainda não há atletas com matrícula aprovada.':`<button class="btn alt" type="button" style="margin-top:8px" onclick="msGerar()">Gerar cobrança de ${compNome(MS.comp)}</button>`}</div>`:'')}</div>`}
async function msGerar(){const {error}=await sb.rpc('gerar_mensalidades',{p_comp:MS.comp});if(error)alert(error.message);msLoad()}
function msCfg(){const c=$('#mscfg');c.innerHTML=`<div class="grid" style="margin-top:8px"><label>Valor mensal (R$)<input id="mscv" inputmode="decimal" value="${String(PAY.mv||35).replace('.',',')}"></label><label>Dia do vencimento<input id="mscd" type="number" min="1" max="28" value="${PAY.md||15}"></label></div><div class="row"><button class="btn" type="button" onclick="msCfgSave()">Salvar</button></div><p class="note">Vale para as próximas cobranças. As que já foram geradas não mudam.</p>`}
async function msCfgSave(){const v=vNum($('#mscv').value),d=Math.min(28,Math.max(1,parseInt($('#mscd').value)||15));if(!v){alert('Informe o valor.');return}
const {error}=await sb.from('config_pagamentos').update({mensal_valor:v,mensal_dia:d}).eq('id',1);if(error){alert('Não foi possível salvar: '+error.message);return}PAY.mv=v;PAY.md=d;msRender()}
function msZapOpen(x){window.open('https://wa.me/55'+dig(x.zap)+'?text='+encodeURIComponent(msMsg(x)),'_blank','noopener');x.lembrete_em=new Date().toISOString();sb.from('mensalidades').update({lembrete_em:x.lembrete_em}).eq('id',x.id).then(()=>msRender())}
function msProx(){const x=MS.rows.find(x=>['pendente','atrasado'].includes(msSt(x)[0])&&dig(x.zap)&&!x.lembrete_em);if(x)msZapOpen(x)}
function msZap(id){const x=MS.rows.find(y=>y.id===id);if(x)msZapOpen(x)}
async function msVer(id){const x=MS.rows.find(y=>y.id===id);const w=window.open('','_blank');const u=await sUrl(x&&x.comprovante_path);if(u&&w)w.location=u;else{if(w)w.close();alert('Não foi possível abrir o comprovante.')}}
async function msConf(id){const {error}=await sb.rpc('confirmar_mensalidade',{p_id:id});if(error){alert('Não foi possível confirmar: '+error.message);return}await cashLoad(fin);for(let i=0;i<20&&!(MS.rows||[]).find(y=>y.id===id&&y.recibo_num);i++)await new Promise(r=>setTimeout(r,250));msPosBaixa(id)}
async function msDesf(id){if(!confirm('Desfazer a confirmação deste pagamento? A entrada sai do caixa.'))return;const {error}=await sb.rpc('desfazer_mensalidade',{p_id:id});if(error){alert(error.message);return}cashLoad(fin)}
function msCsv(){csv('mensalidades-'+MS.comp.slice(0,7),[['Atleta','nome'],['Categoria','cat'],['Responsável','resp'],['WhatsApp','zap'],['Valor','v'],['Vencimento','venc'],['Situação','st'],['Recibo','rec']],MS.rows.map(x=>({...x,v:String(x.valor).replace('.',','),venc:fd(x.vencimento),st:msSt(x)[1],rec:x.recibo_num||''})))}
function msRecibo(id){const x=MS.rows.find(y=>y.id===id);if(x)reciboAbrir(x,{zap:1})}
function msReciboZap(id){const x=MS.rows.find(y=>y.id===id);if(x)reciboZap(x)}
function msPosBaixa(id){const x=MS.rows.find(y=>y.id===id);if(!x||!x.recibo_num)return;const tem=!!dig(x.zap);let d=document.getElementById('dlg-rec');if(d)d.remove();d=document.createElement('dialog');d.id='dlg-rec';d.className='dlg-rec';
d.innerHTML=`<h3>✅ Pagamento confirmado</h3><p>Recibo nº <b>${recNum(x)}</b> de ${esc(x.nome)} · ${brl(Number(x.valor))} (${esc(compNome(x.competencia))}).</p>${tem?`<p class="note">Enviar agora o recibo para ${esc(x.resp||'o responsável')} pelo WhatsApp ${esc(x.zap)}?</p>`:'<p class="note">Este responsável não tem WhatsApp cadastrado.</p>'}<div class="row">${tem?`<button class="btn" type="button" onclick="msReciboZap('${x.id}');this.closest('dialog').close()">📲 Enviar recibo no WhatsApp</button>`:''}<button class="btn alt" type="button" onclick="msRecibo('${x.id}')">Ver recibo</button><button class="btn alt" type="button" onclick="this.closest('dialog').close()">Agora não</button></div>`;
document.body.appendChild(d);d.addEventListener('close',()=>d.remove());d.showModal()}
function extenso(v){const u=['','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove'],d=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'],c=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
const ate999=n=>{if(n===100)return'cem';const p=[];if(n>=100){p.push(c[Math.floor(n/100)]);n%=100}if(n>=20){p.push(d[Math.floor(n/10)]);n%=10;if(n)p.push(u[n])}else if(n)p.push(u[n]);return p.join(' e ')};
const num=n=>{if(!n)return'zero';const mil=Math.floor(n/1000),r=n%1000,p=[];if(mil)p.push(mil===1?'mil':ate999(mil)+' mil');if(r)p.push(ate999(r));return p.join(r&&(r<100||r%100===0)?' e ':' ')};
const re=Math.floor(v+1e-9),ce=Math.round((v-re)*100);return [re?num(re)+(re===1?' real':' reais'):'',ce?num(ce)+(ce===1?' centavo':' centavos'):''].filter(Boolean).join(' e ')||'zero reais'}
// Recibo profissional, assinado eletronicamente pelo IDE, com envio pelo WhatsApp
const RECIBO_AGR='Agradecemos de coração pela sua contribuição mensal! Ela mantém o IDE Esporte e Cidadania levando esporte, inclusão, lazer e oportunidades às nossas crianças e adolescentes. Juntos, transformamos vidas através do esporte! ⚽💙';
const recNum=x=>String(x.recibo_num||'').padStart(5,'0');
function recCod(x){let h=0;const t=String(x.id||'')+'|'+(x.recibo_num||'')+'|'+(x.pago_em||'');for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))>>>0;return ('IDE-'+recNum(x)+'-'+h.toString(36).toUpperCase().padStart(7,'0').slice(-7))}
function reciboZapTxt(x){const n=String(x.resp||'').trim().split(/\s+/)[0],dp=x.pago_em?new Date(x.pago_em):new Date();
return `Olá${n?', '+n:''}! Aqui é o IDE Esporte e Cidadania.\n\n✅ *RECIBO Nº ${recNum(x)}*\nAtleta: ${x.nome}${x.cat?' ('+x.cat+')':''}\nReferência: contribuição mensal de ${compNome(x.competencia)}\nValor: ${brl(Number(x.valor))} (${extenso(Number(x.valor))})\nPago em: ${dp.toLocaleDateString('pt-BR')}\nCódigo de verificação: ${recCod(x)}\n\n🙏 ${RECIBO_AGR}\n\nO recibo completo, assinado, fica na Área do atleta: ${location.origin+location.pathname}#atleta`}
function reciboZap(x){const z=dig(x.zap);if(!z){alert('Este responsável não tem WhatsApp cadastrado.');return}window.open('https://wa.me/55'+z+'?text='+encodeURIComponent(reciboZapTxt(x)),'_blank','noopener')}
function recLogo(){const im=document.querySelector('.shield');try{const c=document.createElement('canvas'),n=Math.min(256,im.naturalWidth||256);c.width=c.height=n;c.getContext('2d').drawImage(im,0,0,n,n);return c.toDataURL('image/png')}catch(e){return new URL(im.getAttribute('src'),location.href).href}}
function reciboAbrir(x,op){op=op||{};const w=window.open('','_blank');if(!w){alert('Permita janelas pop-up para ver o recibo.');return}const dp=x.pago_em?new Date(x.pago_em):new Date(),logo=recLogo(),v=Number(x.valor),z=op.zap&&dig(x.zap),cod=recCod(x);
const zl=z?'https://wa.me/55'+z+'?text='+encodeURIComponent(reciboZapTxt(x)):'';
w.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Recibo ${recNum(x)} · IDE Esporte e Cidadania</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
<style>*{box-sizing:border-box}body{margin:0;background:#eef1ee;font:15px/1.55 Inter,Arial,sans-serif;color:#15201b;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{max-width:760px;margin:24px auto;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.12);position:relative}
.pg:before{content:"";position:absolute;inset:0;background:url(${logo}) center 58%/300px no-repeat;opacity:.05;pointer-events:none}
.top{background:#0f1a15;color:#fff;padding:22px 30px;display:flex;align-items:center;gap:16px;border-bottom:5px solid #d62828}
.top img{width:66px;height:66px;border-radius:50%;background:#fff;padding:3px}.top b{display:block;font-size:1.25rem;font-weight:800;letter-spacing:.02em}.top span{font-size:.85rem;opacity:.8}
.top .num{margin-left:auto;text-align:right}.top .num small{display:block;font-size:.7rem;letter-spacing:.16em;opacity:.7}.top .num strong{font-size:1.5rem;letter-spacing:.06em}
.ct{padding:26px 30px 10px;position:relative}
.ti{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}.ti h1{margin:0;font-size:1.55rem;letter-spacing:.14em}
.val{background:#f3b13a;color:#111;font-weight:800;font-size:1.4rem;padding:8px 18px;border-radius:10px}
.dec{margin:18px 0;font-size:1.02rem}
table{width:100%;border-collapse:collapse;margin:6px 0 18px}td{padding:9px 12px;border-bottom:1px solid #e3e8e4;vertical-align:top}td:first-child{width:34%;color:#5b6b63;font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;font-weight:600}
.agr{background:#f6f8f6;border-left:4px solid #d62828;border-radius:8px;padding:12px 16px;font-size:.95rem;margin:6px 0 20px}
.ass{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin:26px 0 10px}
.loc{font-size:.95rem}.sig{text-align:center;min-width:280px}.sig .cur{font:2.3rem/1.1 'Great Vibes',cursive;color:#14306b;transform:rotate(-3deg);display:block;margin-bottom:2px;white-space:nowrap}
.sig i{display:block;border-top:1.5px solid #15201b;margin:0 0 4px}.sig small{display:block;font-size:.78rem;color:#5b6b63}
.selo{display:inline-flex;align-items:center;gap:8px;border:1.5px solid #1f7a4d;color:#1f7a4d;border-radius:8px;padding:6px 10px;font-size:.72rem;font-weight:600;margin-top:8px;text-align:left;line-height:1.3}
.selo b{font-size:1.1rem}
.rod{background:#0f1a15;color:#cfd8d3;font-size:.75rem;padding:12px 30px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ac{max-width:760px;margin:0 auto 30px;display:flex;gap:10px;flex-wrap:wrap;justify-content:center;padding:0 12px}
.ac a,.ac button{font:600 1rem Inter,Arial,sans-serif;padding:12px 20px;border-radius:10px;border:0;cursor:pointer;text-decoration:none;background:#0f1a15;color:#fff}.ac .z{background:#1fa855}
@media(max-width:560px){.top{padding:16px}.top .num strong{font-size:1.15rem}.ct{padding:20px 16px 6px}td{padding:8px 6px}.rod{padding:10px 16px}}
@media print{body{background:#fff}.pg{box-shadow:none;margin:0;border-radius:0;max-width:none}.ac{display:none}@page{size:A4;margin:12mm}}</style></head><body>
<div class="pg"><div class="top"><img src="${logo}" alt=""><div><b>IDE Esporte e Cidadania</b><span>Instituto DF e Entorno · Futebol de base · Brasília-DF</span></div><div class="num"><small>RECIBO Nº</small><strong>${recNum(x)}</strong></div></div>
<div class="ct"><div class="ti"><h1>RECIBO</h1><span class="val">${brl(v)}</span></div>
<p class="dec">Recebemos de <b>${esc(x.resp||'responsável')}</b> a importância de <b>${brl(v)}</b> (${esc(extenso(v))}), referente à <b>contribuição mensal de ${esc(compNome(x.competencia))}</b> do(a) atleta <b>${esc(x.nome)}</b>, pela qual damos plena quitação.</p>
<table><tr><td>Pagador</td><td>${esc(x.resp||'—')}</td></tr><tr><td>Atleta</td><td>${esc(x.nome||'—')}${x.cat?` · ${esc(x.cat)}`:''}</td></tr><tr><td>Referência</td><td>Contribuição mensal · ${esc(compNome(x.competencia))}</td></tr><tr><td>Valor</td><td><b>${brl(v)}</b></td></tr><tr><td>Data do pagamento</td><td>${dp.toLocaleDateString('pt-BR')}</td></tr></table>
<div class="agr">🙏 ${RECIBO_AGR}</div>
<div class="ass"><div class="loc">Brasília-DF, ${dp.getDate()} de ${MESES[dp.getMonth()]} de ${dp.getFullYear()}.</div><div class="sig"><span class="cur">IDE Esporte e Cidadania</span><i></i><b>IDE Esporte e Cidadania</b><small>Instituto DF e Entorno · Setor Financeiro</small><span class="selo"><b>✔</b><span>Assinado eletronicamente<br>${dp.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</span></span></div></div></div>
<div class="rod"><span>Código de verificação: <b>${cod}</b></span><span>Emitido pelo site do IDE após a conferência do pagamento pelo financeiro.</span></div></div>
<div class="ac">${zl?`<a class="z" href="${zl}" target="_blank" rel="noopener">📲 Enviar no WhatsApp</a>`:''}<button onclick="print()">🖨️ Imprimir ou salvar PDF</button></div></body></html>`);w.document.close()}
// Área do atleta: contribuição mensal da matrícula
async function meuMensal(id){const el=$('#ms_'+id);if(!el||!sb)return;await sb.rpc('gerar_mensalidades',{p_comp:null});
const {data,error}=await sb.from('mensalidades').select('*').eq('matricula_id',id).order('competencia',{ascending:false}).limit(12);if(error||!data.length)return;
const m=MSM[id]||{},a=data[0],[k,l]=msSt(a),ab=['pendente','atrasado','enviado'].includes(k);
el.innerHTML=`<div class="card freqbox"><h3>Contribuição mensal</h3><p><b>${compNome(a.competencia)}</b> · ${brl(Number(a.valor))} · vence ${fd(a.vencimento)} <span class="badge ms-${k}">${l}</span></p>
${k==='pago'?`<p class="note">Pagamento confirmado. Recibo nº ${String(a.recibo_num||'').padStart(5,'0')}.</p><button class="btn alt" type="button" onclick="meuRecibo('${id}','${a.id}')">Ver recibo</button>`:''}
${k==='enviado'?`<p class="note">Comprovante enviado em ${dh(a.enviado_em)}. O financeiro vai conferir e liberar o recibo. Se precisar, envie de novo.</p>`:''}
${ab?`<div class="row"><button class="btn" type="button" onclick="pixMensal(${Number(a.valor)},'Contribuição ${compNome(a.competencia)}')">Pagar com Pix</button></div><label>Comprovante do pagamento (foto ou PDF)<input type="file" accept="image/*,application/pdf" id="mf_${a.id}"></label><div class="row" style="margin-top:6px"><button class="btn alt" type="button" onclick="meuComp('${id}','${a.id}')">Enviar comprovante</button></div><p class="note" id="mm_${a.id}" role="status"></p>`:''}
${data.length>1?`<p class="note" style="margin:10px 0 0"><b>Meses anteriores</b></p><div class="row" style="margin-top:6px">${data.slice(1).map(x=>{const [k2,l2]=msSt(x);return k2==='pago'?`<button type="button" class="badge chd ms-pago" onclick="meuRecibo('${id}','${x.id}')">${compNome(x.competencia)} · Pago · recibo</button>`:`<span class="badge ms-${k2}">${compNome(x.competencia)} · ${l2}</span>`}).join('')}</div>`:''}</div>`;MSM[id].ms=data}
function pixMensal(v,nome){const i=PAY.itens.length;PAY.itens.push({nome,valor:String(v),link:''});try{showPix(i)}finally{PAY.itens.pop()}}
async function meuComp(mid,id){const n=$('#mm_'+id),inp=$('#mf_'+id),f=inp&&inp.files[0];if(!f){n.textContent='Escolha a foto ou o PDF do comprovante.';return}
if(f.size>8e6){n.textContent='Arquivo muito grande (máximo 8 MB).';return}n.textContent='Enviando…';
try{const ms=(MSM[mid].ms||[]).find(x=>x.id===id),pdf=/pdf/i.test(f.type),pa=`${ME.id}/mensal-${ms.competencia.slice(0,7)}-${id}.${pdf?'pdf':'jpg'}`;
const blob=pdf?f:await toBlob(await rz(f,1400,.75));const up=await sb.storage.from('documentos').upload(pa,blob,{contentType:pdf?'application/pdf':'image/jpeg',upsert:true});if(up.error)throw up.error;
const {error}=await sb.rpc('enviar_comprovante',{p_id:id,p_path:pa});if(error)throw error;n.textContent='Comprovante enviado! O financeiro vai conferir.';setTimeout(()=>meuMensal(mid),1200)}catch(e){n.textContent='Não foi possível enviar: '+(e.message||e)}}
function meuRecibo(mid,id){const m=MSM[mid]||{},x=(m.ms||[]).find(y=>y.id===id);if(x)reciboAbrir({...x,nome:m.nome,resp:m.resp,cat:m.cat})}

// menu agrupado: fecha ao clicar fora ou em um item; abre só um grupo por vez
document.addEventListener('click',e=>{document.querySelectorAll('#nav .ng[open]').forEach(g=>{if(!g.contains(e.target)||e.target.closest('.gm a'))g.open=false})});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('#nav .ng[open]').forEach(g=>g.open=false)});


// Rascunho da matrícula: guarda a etapa e o que já foi preenchido, neste aparelho e (com login) na conta.
// Quem começou a matrícula continua de onde parou, sem preencher tudo de novo. Senhas nunca são guardadas.
const RK='ide_rascunho_v1',R_DIAS=30;let _rt=null,R_IMG={},R_UP={},R_OK=null,R_DESDE=0;
const IMGK=()=>F.flatMap(x=>x[1]).filter(x=>x[2]==='img').map(x=>x[0]);
const temDados=v=>!!v&&Object.keys(v).some(k=>!['senha','senha2','senhaE','email','_img','_temConta'].includes(k)&&v[k]);
const rascEtapa=r=>Math.min((+r.s||0)+1,F.length)+' de '+F.length;
function rascLocal(){try{const o=JSON.parse(localStorage.getItem(RK)||'null');if(!o||!o.V)return null;if(Date.now()-o.t>R_DIAS*864e5){localStorage.removeItem(RK);return null}return o}catch(e){return null}}
async function rascServidor(){if(!sb||!ME)return null;try{const {data}=await sb.from('rascunhos_matricula').select('etapa,dados,atualizado').eq('dono',ME.id).maybeSingle();return data?{s:data.etapa,V:data.dados||{},t:Date.parse(data.atualizado),srv:1}:null}catch(e){return null}}
async function rascInfo(){const a=rascLocal(),b=await rascServidor();return [a,b].filter(x=>x&&temDados(x.V)).sort((x,y)=>y.t-x.t)[0]||null}
function rascSalvar(){clearTimeout(_rt);_rt=setTimeout(rascGrava,700)}
async function rascGrava(){clearTimeout(_rt);if(!temDados(V))return;const d={...V};delete d.senha;delete d.senha2;delete d.senhaE;const t=Date.now();
try{localStorage.setItem(RK,JSON.stringify({s,V:d,t}))}catch(e){try{const x={...d};IMGK().forEach(k=>delete x[k]);localStorage.setItem(RK,JSON.stringify({s,V:x,t,semImg:1}))}catch(e2){}}
if(!sb||!ME)return;const uid=ME.id;
for(const k of IMGK()){if(!V[k]||R_IMG[k]||R_UP[k])continue;R_UP[k]=1;try{const pa=`${uid}/rascunho-${k}.jpg`,{error}=await sb.storage.from('documentos').upload(pa,await toBlob(V[k]),{contentType:'image/jpeg',upsert:true});if(!error)R_IMG[k]=pa}catch(e){}delete R_UP[k]}
const x={...d};IMGK().forEach(k=>delete x[k]);x._img=R_IMG;try{await sb.from('rascunhos_matricula').upsert({dono:uid,etapa:s,dados:x,atualizado:new Date(t).toISOString()},{onConflict:'dono'})}catch(e){}}
function rascImg(k){delete R_IMG[k];rascSalvar()}
async function rascApagar(){clearTimeout(_rt);R_IMG={};R_DESDE=0;try{localStorage.removeItem(RK)}catch(e){}
if(sb&&ME){try{await sb.from('rascunhos_matricula').delete().eq('dono',ME.id)}catch(e){}try{await sb.storage.from('documentos').remove(IMGK().map(k=>`${ME.id}/rascunho-${k}.jpg`))}catch(e){}}}
async function rascEntrar(){const quem=ME?ME.id:'anon';if(R_OK===quem||temDados(V)){if(ME&&temDados(V))rascSalvar();rascAviso();return}R_OK=quem;const r=await rascInfo();if(!r||temDados(V)){rascAviso();return}
const v={...r.V},im=v._img||{};delete v._img;R_IMG={...im};
for(const [k,pa] of Object.entries(im)){if(v[k])continue;try{const {data}=await sb.storage.from('documentos').download(pa);if(data)v[k]=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=no;fr.readAsDataURL(data)})}catch(e){}}
if(temDados(V))return;V=v;s=Math.min(Math.max(+r.s||0,0),F.length-1);R_DESDE=r.t;draw();rascAviso();if(ME&&!r.srv)rascSalvar()}
function rascAviso(){const e=$('#rasc');if(!e)return;if(!R_DESDE||!temDados(V)){e.hidden=true;e.innerHTML='';return}e.hidden=false;
e.innerHTML=`<p><b>Você está continuando de onde parou.</b> O que já tinha preenchido foi recuperado (salvo em ${new Date(R_DESDE).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}). Para conferir as etapas anteriores, toque em Voltar.</p><button class="btn alt" type="button" onclick="rascZerar()">Começar do zero</button>`}
async function rascZerar(){if(!confirm('Apagar o que já foi preenchido e começar a matrícula do zero?'))return;await rascApagar();V={};s=0;$('#fm').textContent='';draw();rascAviso()}

// Área do atleta na página inicial: entrada para quem já fez a matrícula e resumo para quem está conectado
function pendDados(m){const l=[];[['cep','CEP'],['email','E-mail do responsável'],['sexo','Sexo do atleta'],['pos','Posição'],['cat','Categoria']].forEach(([k,n])=>{if(!m[k])l.push(n)});
if(!m.pai&&!m.mae)l.push('Nome do pai ou da mãe');if(m.pai&&!m.paiCpf)l.push('CPF do pai');if(m.mae&&!m.maeCpf)l.push('CPF da mãe');return l}
async function homeArea(){const el=$('#ah-box');if(!el)return;const r=await rascInfo(),pos=r?rascEtapa(r):'',hb=$('#hero-mat');if(hb)hb.textContent=r?'Continuar matrícula':'Fazer matrícula';
const cont=c=>r?`<a class="btn${c?' alt':''}" href="#matricula">Continuar matrícula (etapa ${pos})</a>`:'';
if(!OK){el.innerHTML=`<div class="card ah"><div class="ah-tx"><p><b>Já fez a matrícula?</b> Entre com o e-mail e a senha criados na matrícula. Na Área do atleta você acompanha a análise, envia os documentos que faltam, completa os dados e, depois da aprovação, vê a carteirinha, a mensalidade e a frequência.</p>${r?`<p class="note">Tem uma matrícula começada neste aparelho. Continue de onde parou, sem preencher tudo de novo.</p>`:''}</div><div class="row">${cont()}<a class="btn${r?' alt':''}" href="#atleta">Entrar na Área do atleta</a></div></div>`;return}
if(STAFF.includes(PAPEL)&&!IS_ATLETA){el.innerHTML='<div class="card ah"><p>Você entrou com uma conta da equipe.</p><div class="row"><a class="btn" href="#adm">Abrir Painel ADM</a></div></div>';return}
const {data}=await sb.from('matriculas').select('*').or('dono.eq.'+ME.id+',atleta_user.eq.'+ME.id).order('criado',{ascending:false});
const ls=(data||[]).map(mapM).map(m=>{const n=PENDST.includes(m.status)&&m.dono===ME.id?faltas(m).length+pendDados(m).length:0;return `<div class="ah-m"><b>${esc(m.nome)}</b><span class="badge">${esc(m.status)}</span>${n?`<span class="badge falta">${n} ${n>1?'itens faltando':'item faltando'}</span>`:''}</div>`}).join('');
el.innerHTML=`<div class="card"><p>Olá! Este é o resumo da sua conta.</p>${ls||'<p class="note">Nenhuma matrícula enviada ainda.</p>'}<div class="row"><a class="btn" href="#atleta">Abrir a Área do atleta</a>${(data||[]).some(m=>m.status==='Aprovada')?'<a class="btn alt" href="#quiz">🏆 Jogar o Quiz</a>':''}${r?cont(1):ls?'':'<a class="btn alt" href="#matricula">Fazer matrícula</a>'}</div></div>`}

// Área do atleta: o responsável completa e corrige os dados (em análise: tudo; aprovada: só o contato)
const AEF_A=[['resp','Nome do responsável'],['zap','WhatsApp com DDD','tel'],['email','E-mail','email'],['cep','CEP']];
function dadosForm(m){const ap=m.status==='Aprovada',fs=ap?AEF_A:MEF,pk=new Set(),pd=pendDados(m);
if(!ap){['cep','email','sexo','pos','cat'].forEach(k=>{if(!m[k])pk.add(k)});if(!m.pai&&!m.mae){pk.add('pai');pk.add('mae')}if(m.pai&&!m.paiCpf)pk.add('paiCpf');if(m.mae&&!m.maeCpf)pk.add('maeCpf')}
const fal=k=>pk.has(k)?' <span class="badge falta">falta</span>':'';
return `<details class="card" style="margin:8px 0" ${!ap&&pd.length?'open':''}><summary><b>${ap?'Atualizar contato':'Completar ou corrigir dados'}</b></summary>${ap?'<p class="note">Os demais dados do atleta só a secretaria altera.</p>':'<p class="note">Preencha o que falta e confira o resto. Ao salvar, a secretaria vê os dados novos.</p>'}${fs.map(([k,l,t,o])=>{const id=`ad_${k}_${m.id}`,v=m[k]||'';
if(k==='cat'&&CATN.length){const op=CATN.includes(v)||!v?CATN:[v,...CATN];return `<label>Categoria${fal(k)}<select id="${id}"><option value="">Selecione</option>${op.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`}
if(t==='sel')return `<label>${l}${fal(k)}<select id="${id}"><option value="">Selecione</option>${o.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`;
const mk=maskOf(k);return `<label>${l}${fal(k)}<input id="${id}" type="${t||'text'}" ${mk?`inputmode="numeric" autocomplete="off" oninput="this.value=MASK.${mk}(this.value)"`:''} value="${esc(v)}"></label>`}).join('')}
<label><input type="checkbox" style="width:auto" id="ad_c2_${m.id}" ${m.c2?'checked':''}> Autorizo o uso de imagem do atleta (opcional).</label><div class="row"><button class="btn" type="button" onclick="meusDados('${m.id}')">Salvar dados</button></div><p class="note" id="adn_${m.id}" role="status"></p></details>`}
async function meusDados(id){const m=AT_M[id],n=$('#adn_'+id);if(!m||!n)return;const g=k=>{const e=$('#ad_'+k+'_'+id);return e?e.value.trim():''},nv=x=>x||null,ap=m.status==='Aprovada';
if(!ap&&(!g('nome')||!g('nasc'))){n.textContent='Preencha o nome e a data de nascimento do atleta.';return}
if(!g('zap')||!/^\d{10,11}$/.test(g('zap').replace(/\D/g,''))){n.textContent='WhatsApp: informe DDD e número.';return}
if(g('email')&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(g('email'))){n.textContent='Confira o e-mail.';return}
if(g('cep')&&g('cep').replace(/\D/g,'').length!==8){n.textContent='O CEP precisa ter 8 números.';return}
if(!ap)for(const k of ['cpf','paiCpf','maeCpf'])if(g(k)&&!cpfOk(g(k))){n.textContent='CPF inválido: '+(k==='cpf'?'do atleta':k==='paiCpf'?'do pai':'da mãe')+'.';return}
const row=ap?{responsavel:nv(g('resp')),whatsapp:nv(g('zap')),email:nv(g('email')),cep:nv(g('cep'))}:{nome:g('nome'),nascimento:g('nasc'),rg:nv(g('rg')),cpf:nv(g('cpf')),cep:nv(g('cep')),responsavel:nv(g('resp')),whatsapp:nv(g('zap')),email:nv(g('email')),pai:{nome:nv(g('pai')),rg:nv(g('paiRg')),cpf:nv(g('paiCpf'))},mae:{nome:nv(g('mae')),rg:nv(g('maeRg')),cpf:nv(g('maeCpf'))},posicao:nv(g('pos')),categoria:nv(g('cat')),sexo:nv(g('sexo')),clube_anterior:nv(g('clube'))};
row.uso_imagem=!!($('#ad_c2_'+id)||{}).checked;row.atualizado=new Date().toISOString();n.textContent='Salvando…';
const {data,error}=await sb.from('matriculas').update(row).eq('id',id).select('id');
if(error||!data||!data.length){n.textContent='Não foi possível salvar'+(error?': '+error.message:'.')+' Se o problema continuar, fale com a secretaria.';return}
n.textContent='Dados salvos!';setTimeout(loadAt,1200)}

// Fotos: no celular, "Tirar foto agora" abre a câmera direto; "Escolher da galeria" continua escolhendo um arquivo
function fotoBtns(id,onch){onch=onch||`fotoSel(this,'${id}')`;return `<div class="foto-opc">${CELULAR?`<label class="btn mini"><input class="vh" type="file" accept="image/*" capture="environment" id="${id}_cam" onchange="${onch}"><span aria-hidden="true">📷</span> Tirar foto agora</label>`:''}<label class="btn alt mini"><input class="vh" type="file" accept="image/*" id="${id}" onchange="${onch}">${CELULAR?'Escolher da galeria':'Escolher arquivo'}</label></div><p class="note foto-n" id="${id}_n" role="status"></p>`}
function fotoSel(el,id){const f=el.files&&el.files[0],n=$('#'+id+'_n');if(!f)return;FS[id]=f;if(n){const u=URL.createObjectURL(f);n.innerHTML=`<img class="dp" src="${u}" alt="Pré-visualização">Foto pronta. Toque em Enviar (ou Salvar) para mandar.`}}
function fotoDe(id){if(FS[id])return FS[id];const e=$('#'+id);return e&&e.files&&e.files[0]||null}
function fotoLimpa(p){Object.keys(FS).forEach(k=>{if(k.startsWith(p))delete FS[k]})}

// Avisos de erro em destaque vermelho (e confirmações em verde) nas mensagens do site e do painel
const MSG_ERRO=/^(⚠️ )?(Não foi possível|Não |Preencha|Informe|Confira|O CPF|CPF inválido|O CEP|WhatsApp:|As senhas|A senha precisa|Login\/e-mail|Escolha|Já existe|Este e-mail já|Erro|Sem permissão|Arquivo muito grande|Crie uma senha|Conta criada|Campo protegido|Este dado só|Só a equipe)/i,
MSG_OK=/^(Dados salvos|Enviado!|Matrícula registrada|Pedido enviado|Comprovante enviado|Salvo|Pronto)/i;
function msgCor(e){if(!e||!e.classList)return;const t=(e.textContent||'').trim();e.classList.toggle('msg-erro',!!t&&MSG_ERRO.test(t));e.classList.toggle('msg-ok',!!t&&!MSG_ERRO.test(t)&&MSG_OK.test(t))}
const MSG_SEL='#fm,#le2,#ns_m,#mem,#umsg,#pmsg,#cmsg,#chm,[role=alert],p[role=status],.note[id]';
new MutationObserver(ms=>{const vistos=new Set();ms.forEach(m=>{let n=m.target.nodeType===3?m.target.parentElement:m.target;const e=n&&n.closest&&n.closest(MSG_SEL);if(e&&!vistos.has(e)){vistos.add(e);msgCor(e)}})}).observe(document.body,{subtree:true,childList:true,characterData:true});
// Os alertas do navegador viram uma faixa vermelha no topo, que some sozinha ou no ×
window.alert=function(t){let d=$('#aviso-erro');if(!d){d=document.createElement('div');d.id='aviso-erro';d.setAttribute('role','alert');document.body.appendChild(d)}
d.innerHTML=`<span>${esc(t)}</span><button type="button" aria-label="Fechar aviso">×</button>`;d.querySelector('button').onclick=()=>d.remove();clearTimeout(window._avT);window._avT=setTimeout(()=>{const x=$('#aviso-erro');if(x)x.remove()},12000)};

// Último passo da matrícula sem login: quem já criou a senha só entra; quem não criou, cria (uma vez só)
function acessoCard(){const em=esc(V.email||'(volte e informe o e-mail do responsável)');if(V._temConta===undefined){let u='';try{u=localStorage.getItem('ide_ja_entrou')||''}catch(e){}if(u&&V.email&&u===String(V.email).trim().toLowerCase())V._temConta=1}
if(V._temConta)return `<div class="card acesso"><h3>Entre para enviar</h3><p class="note">Você já criou a sua senha. Digite a mesma senha do e-mail <b>${em}</b>: não precisa criar outra.</p><label>Sua senha<input type="password" autocomplete="current-password" oninput="V.senhaE=this.value"></label><p class="note"><a href="#login" onclick="want='matricula';setTimeout(()=>lmode('reset'),60)">Esqueci a senha</a> · <a href="#" onclick="V._temConta=0;draw();return false">Ainda não criei senha</a></p></div>`;
return `<div class="card acesso"><h3>Crie o seu acesso</h3><p class="note">Seu login será o e-mail <b>${em}</b>. Com ele você acompanha a matrícula depois.</p><label>Senha (8 ou mais caracteres)<input type="password" autocomplete="new-password" oninput="V.senha=this.value"></label><label>Repita a senha<input type="password" autocomplete="new-password" oninput="V.senha2=this.value"></label><p class="note"><a href="#" onclick="V._temConta=1;draw();rascSalvar();return false">Já criei minha senha antes</a></p></div>`}
async function dupMsg(){if(!ME||!V.cpf)return null;const du=await sb.from('matriculas').select('protocolo,status').eq('dono',ME.id).eq('cpf',V.cpf).not('status','in','(Recusada,Arquivada)').limit(1);return du.data&&du.data.length?'Já existe uma matrícula deste atleta nesta conta (protocolo '+du.data[0].protocolo+', '+du.data[0].status+'). Veja na Área do atleta.':null}

// Termo de responsabilidade: página própria e aceite de quem já tinha feito a matrícula
function termoAceite(id){return `<div class="pend-box termo-pend"><b>Falta aceitar o Termo de compromisso do I.D.E.</b><div class="termo-box">${TERMO}</div><label><input type="checkbox" style="width:auto" id="tc_${id}"> Li e aceito o Termo de compromisso do I.D.E..</label><div class="row"><button class="btn" type="button" onclick="aceitarTermo('${id}')">Confirmar aceite</button></div><p class="note" id="tcm_${id}" role="status"></p></div>`}
async function aceitarTermo(id){const n=$('#tcm_'+id);if(!$('#tc_'+id).checked){n.textContent='Marque a caixa para aceitar o termo.';return}n.textContent='Salvando…';
const {data,error}=await sb.from('matriculas').update({aceite_termo:new Date().toISOString(),atualizado:new Date().toISOString()}).eq('id',id).select('id');
if(error||!data||!data.length){n.textContent='Não foi possível salvar o aceite'+(error?': '+error.message:'.')+' Fale com a secretaria.';return}n.textContent='Pronto! Termo aceito.';setTimeout(loadAt,1200)}
{const e=document.getElementById('termo-txt');if(e)e.innerHTML=TERMO}

// Quiz do IDE (estilo Kahoot): 10 perguntas, 20 segundos cada; o banco confere a resposta e calcula os pontos
const QZ_COR=[['red','▲'],['blue','◆'],['yellow','●'],['green','■']],QZ_SEG=20;
async function qzLoad(){const el=$('#qz');if(!el)return;if(!sb||!ME){el.innerHTML='<div class="empty"><b>Entre para jogar</b></div>';return}
el.innerHTML='<p class="note">Carregando…</p>';clearTimeout(QZ.tm);
const {data}=await sb.from('matriculas').select('id,nome').eq('status','Aprovada').or('dono.eq.'+ME.id+',atleta_user.eq.'+ME.id).order('nome');
QZ.mats=data||[];if(!QZ.mats.some(m=>m.id===QZ.mat))QZ.mat=QZ.mats[0]?QZ.mats[0].id:null;qzInicio()}
function qzInicio(msg){const el=$('#qz');if(!el)return;const pode=!!QZ.mats.length;
el.innerHTML=`<div class="qz-hero card">${pode?`<h3>Pronto para o desafio?</h3><p>São <b>10 perguntas</b> de futsal e futebol, com <b>${QZ_SEG} segundos</b> cada. Acertar vale de 500 a 1000 pontos: <b>quanto mais rápido, mais pontos</b>. Acertos seguidos dão bônus 🔥.</p>${QZ.mats.length>1?`<label>Quem vai jogar?<select onchange="QZ.mat=this.value">${QZ.mats.map(m=>`<option value="${m.id}"${m.id===QZ.mat?' selected':''}>${esc(m.nome)}</option>`).join('')}</select></label>`:`<p class="note">Jogando como <b>${esc(QZ.mats[0].nome)}</b>.</p>`}<div class="row"><button class="btn qz-go" type="button" onclick="qzStart()">Jogar agora</button></div>`:'<h3>Ranking do Quiz</h3><p class="note">O quiz é para atletas com matrícula aprovada. Aqui você vê a classificação.</p>'}<p class="note" id="qzm" role="status">${esc(msg||'')}</p></div><div id="qzr" style="margin-top:16px"></div>`;qzRanking()}
async function qzStart(){const m=$('#qzm');if(m)m.textContent='Sorteando perguntas…';
const {data,error}=await sb.rpc('quiz_iniciar',{p_matricula:QZ.mat});if(error){if(m)m.textContent='Não foi possível começar: '+error.message;return}
Object.assign(QZ,{partida:data.partida,perg:data.perguntas||[],i:0,total:0,acertos:0,trava:false});let n=3;const el=$('#qz');
const conta=()=>{el.innerHTML=`<div class="qz-conta" aria-live="assertive"><span>${n}</span><p>Prepare-se!</p></div>`;if(n--<=1){QZ.tm=setTimeout(qzPergunta,900);return}QZ.tm=setTimeout(conta,900)};conta()}
function qzPergunta(){const q=QZ.perg[QZ.i],el=$('#qz');if(!q||!el)return;QZ.trava=false;
el.innerHTML=`<div class="qz-jogo"><div class="qz-top"><span>Pergunta ${QZ.i+1} de ${QZ.perg.length}</span><span class="badge">${esc(q.tema||'')}</span><b>${QZ.total} pts</b></div>
<div class="qz-tempo"><i style="animation-duration:${QZ_SEG}s"></i></div><h3 class="qz-q">${esc(q.pergunta)}</h3>
<div class="qz-ops">${q.opcoes.map((o,j)=>`<button type="button" class="qz-op ${QZ_COR[j][0]}" onclick="qzResp(${j})"><span class="qz-s" aria-hidden="true">${QZ_COR[j][1]}</span>${esc(o)}</button>`).join('')}</div>
<p class="qz-fb" id="qzfb" role="status"></p></div>`;
{const j=$('.qz-jogo');if(j&&j.getBoundingClientRect().top<0||j&&j.getBoundingClientRect().top>200)j.scrollIntoView({block:'start'})}QZ.t0=performance.now();clearTimeout(QZ.tm);QZ.tm=setTimeout(()=>qzResp(null),QZ_SEG*1000)}
async function qzResp(j){if(QZ.trava)return;QZ.trava=true;clearTimeout(QZ.tm);const q=QZ.perg[QZ.i],ms=Math.round(performance.now()-QZ.t0);
document.querySelectorAll('.qz-op').forEach(b=>b.disabled=true);const bar=$('.qz-tempo i');if(bar)bar.style.animationPlayState='paused';
const fb=$('#qzfb');fb.textContent='Conferindo…';
const {data,error}=await sb.rpc('quiz_responder',{p_partida:QZ.partida,p_pergunta:q.id,p_opcao:j,p_ms:ms});
if(error){fb.textContent='Não foi possível registrar a resposta: '+error.message;return}
const bs=document.querySelectorAll('.qz-op');bs.forEach((b,k)=>{b.classList.add(k===data.correta?'certa':'apaga');if(k===j&&!data.acertou)b.classList.replace('apaga','errada')});
QZ.total=data.total;QZ.acertos=data.acertos;const tp=$('.qz-top b');if(tp)tp.textContent=QZ.total+' pts';
fb.className='qz-fb '+(data.acertou?'ok':'no');fb.innerHTML=data.acertou?`✔ Acertou! <b>+${data.pontos}</b>${data.sequencia>1?` · 🔥 ${data.sequencia} seguidas`:''}`:(j==null?'⏰ Tempo esgotado!':'✘ Errou! A certa está em destaque.');
QZ.i++;QZ.tm=setTimeout(()=>{if(data.fim||QZ.i>=QZ.perg.length)qzFim();else qzPergunta()},2600)}
function qzFim(){const el=$('#qz');const n=QZ.perg.length;
el.innerHTML=`<div class="qz-hero card qz-fim"><p class="note">Fim de jogo!</p><p class="qz-pts">${QZ.total}<small> pontos</small></p><p><b>${QZ.acertos} de ${n}</b> acertos${QZ.acertos===n?' · Perfeito! 🏆':QZ.acertos>=7?' · Mandou bem! ⚽':''}</p><div class="row" style="justify-content:center"><button class="btn qz-go" type="button" onclick="qzStart()">Jogar de novo</button><button class="btn alt" type="button" onclick="qzInicio()">Ver ranking</button></div><p class="note" id="qzm" role="status">No ranking vale a sua melhor partida.</p></div><div id="qzr" style="margin-top:16px"></div>`;qzRanking()}
async function qzRanking(){const r=$('#qzr');if(!r)return;r.innerHTML='<p class="note">Carregando ranking…</p>';
const {data,error}=await sb.rpc('quiz_ranking');if(error){r.innerHTML='<div class="empty"><b>Ranking indisponível</b>'+esc(error.message)+'</div>';return}
const med=p=>p===1?'🥇':p===2?'🥈':p===3?'🥉':p+'º';
r.innerHTML=`<div class="card"><h3>🏆 Ranking do Quiz</h3><p class="note">Vale a melhor partida de cada atleta.</p>${data&&data.length?`<div class="scroll"><table class="qz-rank"><tr><th>Posição</th><th>Atleta</th><th>Pontos</th><th>Partidas</th></tr>${data.map(x=>`<tr class="${x.meu?'meu':''}"><td class="pos">${med(x.posicao)}</td><td>${esc(x.nome)}${x.meu?' <span class="badge">você</span>':''}</td><td><b>${x.pontos}</b></td><td>${x.partidas}</td></tr>`).join('')}</table></div>`:'<p class="note">Ninguém jogou ainda. Seja o primeiro!</p>'}</div>`}

// Caramelo, o cão guia do IDE: tira dúvidas (usando os textos do próprio site), late, come ração e brinca
const CAO_K='ide_caramelo_v1';
const CAO_SVG=`<svg class="cao-svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g class="cao-corpo">
<path class="cao-rabo" d="M86 84c10-2 18-10 20-22" fill="none" stroke="#b8732c" stroke-width="7" stroke-linecap="round"/>
<ellipse cx="66" cy="86" rx="26" ry="22" fill="#d08a3a"/><ellipse cx="60" cy="92" rx="12" ry="14" fill="#f3d3a4"/>
<rect x="44" y="96" width="10" height="16" rx="5" fill="#c27c2f"/><rect x="66" y="96" width="10" height="16" rx="5" fill="#c27c2f"/>
<ellipse cx="49" cy="112" rx="7" ry="4" fill="#f3d3a4"/><ellipse cx="71" cy="112" rx="7" ry="4" fill="#f3d3a4"/>
<path d="M40 70l40 0-20 16z" fill="#c8202a"/><circle cx="60" cy="76" r="2.6" fill="#f5b939"/>
<g class="cao-cabeca"><path class="cao-orelha e" d="M30 30c-10 2-14 18-8 30 4 6 10 2 12-4l4-20z" fill="#a8641f"/>
<path class="cao-orelha d" d="M90 30c10 2 14 18 8 30-4 6-10 2-12-4l-4-20z" fill="#a8641f"/>
<ellipse cx="60" cy="42" rx="29" ry="26" fill="#d08a3a"/><ellipse cx="60" cy="54" rx="16" ry="12" fill="#f3d3a4"/>
<g class="cao-olhos"><ellipse cx="48" cy="38" rx="4" ry="5" fill="#2b1d12"/><ellipse cx="72" cy="38" rx="4" ry="5" fill="#2b1d12"/><circle cx="49.5" cy="36" r="1.4" fill="#fff"/><circle cx="73.5" cy="36" r="1.4" fill="#fff"/></g>
<ellipse cx="60" cy="49" rx="5.5" ry="4" fill="#2b1d12"/><path d="M54 56q6 5 12 0" fill="none" stroke="#2b1d12" stroke-width="2" stroke-linecap="round"/>
<path class="cao-lingua" d="M57 57q3 9 6 0z" fill="#e86a7a"/></g></g>
<g class="cao-pote"><path d="M14 104h30l-4 12H18z" fill="#c8202a"/><ellipse cx="29" cy="104" rx="15" ry="3.5" fill="#8c5a2b"/><circle cx="24" cy="102" r="2" fill="#6b3f1a"/><circle cx="30" cy="101" r="2" fill="#6b3f1a"/><circle cx="35" cy="102.5" r="2" fill="#6b3f1a"/></g>
<circle class="cao-bola" cx="100" cy="106" r="7" fill="#f5b939" stroke="#c98a00" stroke-width="2"/></svg>`;
let CAO={b:70,a:70,t:Date.now(),mudo:false,aberto:false};
function caoLer(){try{const o=JSON.parse(localStorage.getItem(CAO_K)||'null');if(o)CAO={...CAO,...o,aberto:false}}catch(e){}
const min=(Date.now()-(CAO.t||Date.now()))/60000;CAO.b=Math.max(0,Math.round(CAO.b-min/4));CAO.a=Math.max(0,Math.round(CAO.a-min/6));CAO.t=Date.now()}
function caoSalvar(){CAO.t=Date.now();try{localStorage.setItem(CAO_K,JSON.stringify({b:CAO.b,a:CAO.a,t:CAO.t,mudo:CAO.mudo}))}catch(e){}}
// Latido sintetizado: fonte rouca com altura que sobe e cai rápido, ressonâncias da boca (formantes) e sopro no ataque
function caoCurva(){if(caoCurva.c)return caoCurva.c;const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(4.5*x)}return caoCurva.c=c}
function caoSaida(ac){if(caoSaida.n&&caoSaida.ac===ac)return caoSaida.n;const lp=ac.createBiquadFilter(),hp=ac.createBiquadFilter(),cp=ac.createDynamicsCompressor(),g=ac.createGain();
hp.type='highpass';hp.frequency.value=180;lp.type='lowpass';lp.frequency.value=4200;cp.threshold.value=-18;cp.ratio.value=4;g.gain.value=0.75;hp.connect(lp);lp.connect(cp);cp.connect(g);g.connect(ac.destination);caoSaida.ac=ac;return caoSaida.n=hp}
function caoUmLatido(ac,t,e,saida){const dur=0.13+Math.random()*0.05,f0=310*e,fim=t+dur+0.06,out=ac.createGain();out.gain.value=0.9;out.connect(saida||caoSaida(ac));
const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f0*0.75,t);o.frequency.exponentialRampToValueAtTime(f0*1.7,t+0.028);o.frequency.exponentialRampToValueAtTime(f0*1.25,t+0.07);o.frequency.exponentialRampToValueAtTime(f0*0.7,t+dur);
const o2=ac.createOscillator();o2.type='square';o2.frequency.setValueAtTime(f0*0.375,t);o2.frequency.exponentialRampToValueAtTime(f0*0.85,t+0.028);o2.frequency.exponentialRampToValueAtTime(f0*0.35,t+dur);const g2=ac.createGain();g2.gain.value=0.35;
const lfo=ac.createOscillator(),lg=ac.createGain();lfo.type='square';lfo.frequency.value=48+Math.random()*30;lg.gain.value=f0*0.14;lfo.connect(lg);lg.connect(o.frequency);
const ws=ac.createWaveShaper();ws.curve=caoCurva();ws.oversample='2x';
const env=ac.createGain();env.gain.setValueAtTime(0.0001,t);env.gain.exponentialRampToValueAtTime(1,t+0.01);env.gain.setValueAtTime(1,t+0.045);env.gain.exponentialRampToValueAtTime(0.25,t+dur*0.7);env.gain.exponentialRampToValueAtTime(0.0001,t+dur);
o.connect(ws);o2.connect(g2);g2.connect(ws);ws.connect(env);
[[620,3.2,1],[1350,4.5,0.7],[2650,6,0.35],[3600,8,0.15]].forEach(([fr,q,g])=>{const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(fr*e*0.8,t);bp.frequency.linearRampToValueAtTime(fr*e*1.05,t+0.035);bp.frequency.linearRampToValueAtTime(fr*e*0.9,t+dur);bp.Q.value=q;const gg=ac.createGain();gg.gain.value=g;env.connect(bp);bp.connect(gg);gg.connect(out)});
const len=Math.floor(ac.sampleRate*(dur+0.02)),bf=ac.createBuffer(1,len,ac.sampleRate),d=bf.getChannelData(0);let y=0;for(let j=0;j<len;j++){y=y*0.6+(Math.random()*2-1)*0.4;d[j]=y}
const ns=ac.createBufferSource(),nb=ac.createBiquadFilter(),ne=ac.createGain();ns.buffer=bf;nb.type='bandpass';nb.frequency.value=1400*e;nb.Q.value=1.1;
ne.gain.setValueAtTime(0.0001,t);ne.gain.exponentialRampToValueAtTime(0.55,t+0.006);ne.gain.exponentialRampToValueAtTime(0.12,t+0.05);ne.gain.exponentialRampToValueAtTime(0.0001,t+dur);ns.connect(nb);nb.connect(ne);ne.connect(out);
o.start(t);o2.start(t);lfo.start(t);ns.start(t);o.stop(fim);o2.stop(fim);lfo.stop(fim);ns.stop(fim)}
function caoLatir(n){if(CAO.mudo)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ac=caoLatir.ac||(caoLatir.ac=new C());if(ac.state==='suspended')ac.resume();
const base=0.92+Math.random()*0.2;let t=ac.currentTime+0.02;for(let i=0;i<(n||2);i++){caoUmLatido(ac,t,base*(0.96+Math.random()*0.08));t+=0.26+Math.random()*0.1}}catch(e){}}
function caoAnim(c,ms){const w=$('#cao');if(!w)return;w.classList.remove('come','pula','abana','late');void w.offsetWidth;w.classList.add(c);clearTimeout(caoAnim.t);caoAnim.t=setTimeout(()=>w.classList.remove(c),ms||1600)}
function caoTxt(k){const e=document.querySelector('[data-txt="'+k+'"]');return e?e.textContent.trim():''}
function caoZap(){const z=String((typeof PAY!=='undefined'&&PAY.whats)||'').replace(/\D/g,'');return z?`pelo <a href="https://wa.me/55${z}" target="_blank" rel="noopener">WhatsApp do IDE</a>`:'na <a href="#clube">página O Clube</a>'}
const CAO_FAQ=[
['Como faço a matrícula?','matricula|inscri|cadastr|vaga|entrar no time|participar',()=>`A matrícula é pelo site: toque em <a href="#matricula">Fazer matrícula</a> e preencha as etapas. O que você preenche fica salvo, então dá para parar e continuar depois. No fim você recebe um protocolo. 🐾`],
['Onde e quando são os treinos?','treino|horario|hora|onde|local|endereco|arena|dia',()=>`${esc(caoTxt('treino_home')||[caoTxt('info_local'),caoTxt('info_horario')].filter(Boolean).join('. '))} Mais detalhes em <a href="#info">Treinos e mensalidades</a>.`],
['Quanto custa e como pago?','mensal|valor|preco|custa|pagar|pix|pagamento|contribui',()=>`${esc(caoTxt('info_mensal'))} Você paga por Pix na página <a href="#pagamentos">Pagamentos</a> e envia o comprovante. Depois de aprovado, a mensalidade também aparece na <a href="#atleta">Área do atleta</a>.`],
['Precisa de uniforme?','uniforme|camisa|roupa|chuteira',()=>`${esc(caoTxt('info_unif')||'Veja as informações de uniforme.')} Veja em <a href="#info">Treinos, mensalidades e uniformes</a>.`],
['Já fiz a matrícula. E agora?','aprovad|status|resultado|protocolo|analise|andamento|e agora',()=>`Acompanhe pela <a href="#atleta">Área do atleta</a>: entre com o e-mail e a senha que você criou. Lá aparece se está em análise, aprovada ou se falta algum documento.`],
['Como envio ou troco documentos?','document|atestado|declara|comprovante|rg|cpf|foto|vencid',()=>`Na <a href="#atleta">Área do atleta</a>, toque em <b>Enviar ou atualizar documentos</b>. Dá para tirar a foto na hora pela câmera do celular. Documento vencido também se troca por lá. 📄`],
['Esqueci minha senha','senha|login|acesso|esqueci|entrar',()=>`Toque em <a href="#atleta">Entrar</a> e depois em <b>Esqueci a senha</b>. Use o e-mail informado na matrícula.`],
['O que é o Quiz?','quiz|ranking|jogo|pergunta|pontos|kahoot',()=>`É um desafio de perguntas de futsal e futebol para atletas aprovados: quanto mais rápido você acerta, mais pontos ganha, e tem ranking! <a href="#quiz">Jogar o Quiz</a> 🏆`],
['Quais são as regras do IDE?','regra|norma|termo|compromisso|conduta',()=>`As normas estão no <a href="#regulamento">Termo de compromisso do I.D.E.</a>: boa conduta, frequência, uniforme, objetos pessoais e segurança.`],
['Como posso ajudar o IDE?','socio|ajudar|doar|doacao|apoiar|patrocin',()=>`Você pode virar sócio pela página <a href="#socio">Seja sócio</a>, ser patrocinador em <a href="#patrocinio">Seja patrocinador</a> ou doar qualquer valor por Pix no botão Doar com Pix da página inicial. Toda ajuda vira bola, uniforme e oportunidade! 💛`],
['Falar com o IDE','contato|whatsapp|telefone|falar|atendimento|duvida',()=>`Fale direto com a equipe ${caoZap()}. ${esc(caoTxt('clube_contato'))}`],
];
function caoResponde(q){const n=String(q||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
if(/^(oi|ola|eai|e ai|bom dia|boa tarde|boa noite|hey)\b/.test(n))return 'Au au! Oi! 🐶 Eu sou o Caramelo, o cão guia do IDE. Pergunte o que quiser ou toque numa das perguntas abaixo.';
if(/racao|fome|comer|comida|petisco/.test(n))return 'Hmm, ração! 🦴 Toque em <b>Dar ração</b> aqui em cima. Eu adoro!';
if(/privacidade|lgpd|dados pessoais/.test(n))return 'Seus dados são protegidos. Veja a <a href="#privacidade">Política de privacidade</a>.';
const r=CAO_FAQ.find(([,re])=>new RegExp(re).test(n));return r?r[2]():`Au? 🐶 Não entendi essa. Toque numa pergunta abaixo ou fale com a equipe ${caoZap()}.`}
function caoFala(html,quem){const l=$('#cao-log');if(!l)return;const d=document.createElement('div');d.className='cao-msg '+(quem==='eu'?'eu':'dog');d.innerHTML=html;l.appendChild(d);l.scrollTop=l.scrollHeight;
while(l.children.length>30)l.removeChild(l.firstChild)}
function caoBarras(){const b=$('#cao-b'),a=$('#cao-a');if(b){b.style.width=CAO.b+'%';b.parentElement.setAttribute('aria-valuenow',CAO.b)}if(a){a.style.width=CAO.a+'%';a.parentElement.setAttribute('aria-valuenow',CAO.a)}
const w=$('#cao');if(w)w.classList.toggle('faminto',CAO.b<25);const dc=$('#cao-dica');if(dc&&!CAO.aberto)dc.textContent=CAO.b<25?'Tô com fome! 🦴':'Au! Posso ajudar?'}
function caoAcao(k){caoLer();
if(k==='racao'){if(CAO.b>=95){caoFala('Estou cheio! 😋 Volta mais tarde que eu como de novo.');caoAnim('abana');}else{CAO.b=Math.min(100,CAO.b+25);CAO.a=Math.min(100,CAO.a+5);caoAnim('come',2200);caoLatir(1);caoFala(['Nhac nhac! 🦴 Obrigado!','Que delícia! Au au! 🐶','Hmm, ração do IDE é a melhor! 💛'][Math.floor(Math.random()*3)])}}
else if(k==='brincar'){CAO.a=Math.min(100,CAO.a+20);CAO.b=Math.max(0,CAO.b-5);caoAnim('pula',1800);caoLatir(2);caoFala('Bola! Bola! ⚽ Chuta que eu busco!')}
else if(k==='carinho'){CAO.a=Math.min(100,CAO.a+10);caoAnim('abana',2000);caoFala('Hmmm, que carinho bom… 🥰')}
else if(k==='latir'){caoAnim('late',900);caoLatir(3);caoFala('AU AU AU! 🐕')}
else if(k==='som'){CAO.mudo=!CAO.mudo;const s=$('#cao-som');if(s){s.textContent=CAO.mudo?'🔇':'🔊';s.setAttribute('aria-label',CAO.mudo?'Ligar o som do latido':'Desligar o som do latido')}}
caoSalvar();caoBarras()}
function caoAbrir(v){const p=$('#cao-pnl'),b=$('#cao-btn');if(!p)return;CAO.aberto=v===undefined?p.hidden:v;p.hidden=!CAO.aberto;b.setAttribute('aria-expanded',CAO.aberto);$('#cao').classList.toggle('aberto',CAO.aberto);
if(CAO.aberto){caoLer();caoBarras();caoAnim('late',900);caoLatir(2);if(!$('#cao-log').children.length)caoFala('Au au! 🐶 Eu sou o <b>Caramelo</b>, o cão guia do IDE. Tire suas dúvidas comigo! E se sobrar um tempinho, me dá uma ração? 🦴');setTimeout(()=>{const i=$('#cao-q');if(i&&!CELULAR)i.focus()},50)}else b.focus()}
function caoMontar(){if($('#cao'))return;caoLer();const w=document.createElement('div');w.id='cao';w.className='cao';w.hidden=true;
w.innerHTML=`<div class="cao-pnl" id="cao-pnl" role="dialog" aria-label="Caramelo, o cão guia do IDE" hidden>
<div class="cao-top"><div><b>Caramelo</b><small>cão guia do IDE</small></div><button type="button" class="cao-x" id="cao-som" aria-label="${CAO.mudo?'Ligar':'Desligar'} o som do latido" onclick="caoAcao('som')">${CAO.mudo?'🔇':'🔊'}</button><button type="button" class="cao-x" aria-label="Fechar" onclick="caoAbrir(false)">×</button></div>
<div class="cao-st"><span>Barriga</span><div class="cao-bar" role="progressbar" aria-label="Barriga do Caramelo" aria-valuemin="0" aria-valuemax="100"><i id="cao-b"></i></div><span>Alegria</span><div class="cao-bar cao-alegria" role="progressbar" aria-label="Alegria do Caramelo" aria-valuemin="0" aria-valuemax="100"><i id="cao-a"></i></div></div>
<div class="cao-acoes"><button type="button" onclick="caoAcao('racao')">🦴 Dar ração</button><button type="button" onclick="caoAcao('brincar')">⚽ Brincar</button><button type="button" onclick="caoAcao('carinho')">🤚 Carinho</button><button type="button" onclick="caoAcao('latir')">🐕 Latir</button></div>
<div class="cao-log" id="cao-log" role="log" aria-live="polite"></div>
<div class="cao-faq">${CAO_FAQ.map(([p],i)=>`<button type="button" onclick="caoPergunta(${i})">${esc(p)}</button>`).join('')}</div>
<form class="cao-form" onsubmit="caoEnviar();return false"><label class="vh" for="cao-q">Pergunte ao Caramelo</label><input id="cao-q" type="text" placeholder="Pergunte ao Caramelo…" autocomplete="off" maxlength="160"><button class="btn" type="submit">Enviar</button></form></div>
<button type="button" class="cao-btn" id="cao-btn" aria-expanded="false" aria-controls="cao-pnl" aria-label="Caramelo, o cão guia do IDE: toque para tirar dúvidas" onclick="caoAbrir()">${CAO_SVG}<span class="cao-dica" id="cao-dica" aria-hidden="true">Au! Posso ajudar?</span></button>`;
document.body.appendChild(w);w.addEventListener('keydown',e=>{if(e.key==='Escape'&&CAO.aberto)caoAbrir(false)});
w.addEventListener('click',e=>{const a=e.target.closest('.cao-msg a[href^="#"]');if(a)caoAbrir(false)});caoBarras();setInterval(()=>{caoLer();caoSalvar();caoBarras()},60000)}
function caoPergunta(i){const [p]=CAO_FAQ[i];caoFala(esc(p),'eu');setTimeout(()=>{caoFala(CAO_FAQ[i][2]());caoAnim('abana')},350)}
function caoEnviar(){const i=$('#cao-q'),q=i.value.trim();if(!q)return;i.value='';caoFala(esc(q),'eu');setTimeout(()=>{caoFala(caoResponde(q));caoAnim('abana')},400)}
function caoRota(h){caoMontar();const w=$('#cao');if(!w)return;w.hidden=h!=='inicio';if(w.hidden&&CAO.aberto){CAO.aberto=false;$('#cao-pnl').hidden=true;w.classList.remove('aberto');$('#cao-btn').setAttribute('aria-expanded','false')}}

// Animações (dez/2026): tudo desligado para quem pede menos movimento no celular
let ARTMAP={};const MOV=!matchMedia('(prefers-reduced-motion:reduce)').matches;
document.body.classList.add('carregando');
let RVIO=null;function revela(){if(!MOV||!('IntersectionObserver' in window))return;if(!RVIO)RVIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('rv-in');RVIO.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -30px 0px'});
const v=document.querySelector('.view.on');if(!v||['v-adm','v-atleta','v-matricula','v-login'].includes(v.id))return;
v.querySelectorAll('.card,.num,.band,section>h2,.carta,.com,.mat,.gi').forEach(el=>{if(el.classList.contains('rv'))return;if(el.closest('.prox,.hero,dialog'))return;const r=el.getBoundingClientRect();if(r.top<innerHeight*.9&&r.bottom>0)return;el.classList.add('rv',el.classList.contains('band')?'rv-l':'rv-u');const irmaos=[...el.parentElement.children].filter(x=>x.classList.contains('rv'));el.style.transitionDelay=(irmaos.indexOf(el)%4)*90+'ms';RVIO.observe(el)})}
addEventListener('hashchange',()=>setTimeout(revela,60));
function festa(){if(typeof caoAnim==='function')caoAnim('pula',2400);if(!MOV)return;const c=document.createElement('canvas'),x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight,cores=['#c8202a','#f2a51a','#ffffff','#2e2f32'];c.className='confete';document.body.appendChild(c);
const P=Array.from({length:140},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*14,vy:-Math.random()*13-4,r:Math.random()*6+4,a:Math.random()*6,va:(Math.random()-.5)*.3,c:cores[Math.random()*4|0]}));const t0=performance.now();
const f=t=>{x.clearRect(0,0,W,H);P.forEach(p=>{p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()});if(t-t0<2600)requestAnimationFrame(f);else c.remove()};requestAnimationFrame(f)}
setTimeout(()=>document.body.classList.remove('carregando'),8000);

// Resultados: selo V/E/D, campanha e tabela dos campeonatos
function resBadge(j){if(j.placar_ide==null||j.placar_adv==null)return '';const a=+j.placar_ide,b=+j.placar_adv,t=a>b?['v','Vitória']:a<b?['d','Derrota']:['e','Empate'];return `<span class="res res-${t[0]}">${t[1]}</span>`}
function jogResumo(ant){const el=$('#jog-res');if(!el)return;const fe=ant.filter(j=>j.placar_ide!=null&&j.placar_adv!=null);if(!fe.length){el.hidden=true;return}
const v=fe.filter(j=>+j.placar_ide>+j.placar_adv).length,e=fe.filter(j=>+j.placar_ide===+j.placar_adv).length,d=fe.length-v-e,gp=fe.reduce((s,j)=>s+ +j.placar_ide,0),gc=fe.reduce((s,j)=>s+ +j.placar_adv,0),ult=fe.slice(0,5).map(j=>{const a=+j.placar_ide,b=+j.placar_adv;return `<i class="fx fx-${a>b?'v':a<b?'d':'e'}" title="${esc('IDE '+a+' x '+b+' '+j.adversario)}">${a>b?'V':a<b?'D':'E'}</i>`}).join('');
el.hidden=false;el.innerHTML=`<h3>Campanha</h3><div class="camp"><div><b>${fe.length}</b><span>jogos</span></div><div><b>${v}</b><span>vitórias</span></div><div><b>${e}</b><span>empates</span></div><div><b>${d}</b><span>derrotas</span></div><div><b>${gp}</b><span>gols marcados</span></div><div><b>${gc}</b><span>gols sofridos</span></div></div><p class="note">Últimos jogos: <span class="fxs">${ult}</span></p>`}
function tabelaCamp(cl){const el=$('#tab-camp');if(!el)return;cl=cl||[];if(!cl.length){el.hidden=true;el.innerHTML='';return}
const gr={};cl.forEach(r=>{(gr[r.competicao]=gr[r.competicao]||[]).push(r)});
el.hidden=false;el.innerHTML='<h3>Tabela dos campeonatos</h3>'+Object.entries(gr).map(([c,rs])=>{rs.sort((a,b)=>(a.posicao||99)-(b.posicao||99)||(b.pontos||0)-(a.pontos||0));
return `<div class="card tc"><b class="tc-t">${esc(c)}</b><div class="scroll"><table class="artil tab-c"><thead><tr><th>#</th><th>Equipe</th><th title="Pontos">P</th><th title="Jogos">J</th><th title="Vitórias">V</th><th title="Empates">E</th><th title="Derrotas">D</th><th title="Saldo de gols">SG</th></tr></thead><tbody>${rs.map((r,i)=>`<tr${r.eh_ide?' class="ide"':''}><td>${r.posicao||i+1}</td><td>${esc(r.equipe)}</td><td><b>${r.pontos||0}</b></td><td>${r.jogos||0}</td><td>${r.vitorias||0}</td><td>${r.empates||0}</td><td>${r.derrotas||0}</td><td>${(r.gols_pro||0)-(r.gols_contra||0)}</td></tr>`).join('')}</tbody></table></div></div>`}).join('')}
// Seja voluntário
async function volEnviar(e){e.preventDefault();const m=$('#vo_m'),b=$('#vo_bt');if(!sb){m.textContent='Sem conexão com o banco de dados.';return false}
const row={nome:$('#vo_no').value.trim(),whatsapp:$('#vo_wz').value.trim(),email:$('#vo_em').value.trim()||null,area:$('#vo_ar').value,disponibilidade:$('#vo_di').value.trim()||null,mensagem:$('#vo_ms').value.trim()||null,consentimento:$('#vo_ok').checked};
if(row.whatsapp.replace(/\D/g,'').length<10){m.textContent='Confira o WhatsApp com DDD.';return false}
b.disabled=true;m.textContent='Enviando…';const {error}=await sb.from('voluntarios').insert(row);b.disabled=false;
if(error){m.textContent='Não foi possível enviar agora. Tente de novo ou fale com o IDE pelo WhatsApp.';return false}
const z=String(PAY.whats||'').replace(/\D/g,'');$('#vol-f').reset();festa();
m.innerHTML=`<b>Obrigado por querer ajudar!</b> O IDE vai falar com você pelo WhatsApp.${z?`<br><a class="btn mini" target="_blank" rel="noopener" href="https://wa.me/55${z}?text=${encodeURIComponent(`Olá! Me cadastrei como voluntário pelo site: ${row.nome} · ${row.area}`)}">Avisar o IDE pelo WhatsApp</a>`:''}`;return false}
// Instalar no celular
let INST=null;const IOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),STANDALONE=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function instMostra(){document.querySelectorAll('.inst-bt').forEach(b=>b.hidden=STANDALONE||!(INST||IOS))}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();INST=e;instMostra()});
addEventListener('appinstalled',()=>{INST=null;document.querySelectorAll('.inst-bt').forEach(b=>b.hidden=true)});
async function instalar(){if(INST){INST.prompt();try{await INST.userChoice}catch(_){}INST=null;instMostra();return}
const d=$('#inst-ios');if(d){d.hidden=false;d.querySelector('button').focus()}}
instMostra();
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

// Vitrine dos pais: negócios das famílias do IDE
let VIT=[],VITF='';
const igUser=v=>String(v||'').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/^@/,'').replace(/[/?#].*$/,'');
function vitCard(v){const z=String(v.whatsapp||'').replace(/\D/g,''),ig=igUser(v.instagram);
return `<div class="card vit-c">${v.foto_path?`<img class="vit-img" src="${pu(v.foto_path)}" alt="${esc(v.nome)}" loading="lazy">`:`<div class="vit-img vit-sem" aria-hidden="true">${esc(String(v.nome||'?').trim().charAt(0).toUpperCase())}</div>`}<span class="badge">${esc(v.categoria||'Outros')}</span><h3>${esc(v.nome)}</h3>${v.descricao?`<p>${esc(v.descricao)}</p>`:''}<p class="note">${[v.responsavel,v.bairro].filter(Boolean).map(esc).join(' · ')}</p><div class="row">${z?`<a class="btn" target="_blank" rel="noopener" href="https://wa.me/55${z.replace(/^55(?=\d{10,11}$)/,'')}?text=${encodeURIComponent('Olá! Vi o seu negócio na Vitrine do IDE: '+v.nome)}">WhatsApp</a>`:''}${ig?`<a class="btn alt" target="_blank" rel="noopener" href="https://instagram.com/${encodeURIComponent(ig)}">Instagram</a>`:''}${shareBtn('Conheça '+v.nome+' na Vitrine do IDE','vitrine')}</div></div>`}
function vitRender(){const el=$('#pub-vitrine');if(!el)return;const cats=[...new Set(VIT.map(v=>v.categoria||'Outros'))];
const f=$('#vit-filtros');if(f)f.innerHTML=cats.length>1?`<button class="chip${VITF?'':' on'}" onclick="VITF='';vitRender()">Todos <b>${VIT.length}</b></button>`+cats.map(c=>`<button class="chip${VITF===c?' on':''}" data-c="${esc(c)}" onclick="VITF=this.dataset.c;vitRender()">${esc(c)} <b>${VIT.filter(v=>(v.categoria||'Outros')===c).length}</b></button>`).join(''):'';
const L=VIT.filter(v=>!VITF||(v.categoria||'Outros')===VITF);
el.innerHTML=L.length?`<div class="vit-g">${L.map(vitCard).join('')}</div>`:'<div class="empty"><b>A vitrine está começando</b>Seja o primeiro: cadastre o seu negócio pela Área do atleta.</div>';
const h=$('#home-vit-s');if(h){h.hidden=!VIT.length;const hv=$('#home-vit');if(hv)hv.innerHTML=VIT.slice(0,3).map(vitCard).join('')}}
async function vitMeu(){const el=$('#vit-meu');if(!el||!sb||!ME)return;const {data}=await sb.from('vitrine').select('*').eq('dono',ME.id).order('criado',{ascending:false});const L=data||[];
el.innerHTML=`<div class="card vit-meu"><h3>🛍️ Tem um negócio? Divulgue na Vitrine do IDE</h3><p class="note">Pais e mães de atletas podem divulgar o próprio negócio no site do IDE, de graça. O IDE confere antes de aparecer.</p>${L.map(v=>`<div class="vit-li"><b>${esc(v.nome)}</b> <span class="badge">${v.publicado?'✅ no site':'⏳ aguardando aprovação'}</span><div class="row" style="margin:6px 0 0"><button class="btn alt mini" type="button" onclick="vitForm('${v.id}')">Editar</button><button class="btn alt mini" type="button" onclick="vitApagar('${v.id}')">Remover</button></div></div>`).join('')}<div id="vit-f"></div>${L.length<3?'<button class="btn" type="button" id="vit-novo" onclick="vitForm()">Cadastrar meu negócio</button>':''}</div>`;window.__VITMEU=L}
function vitForm(id){const v=(window.__VITMEU||[]).find(x=>x.id===id)||{},b=$('#vit-f'),n=$('#vit-novo');if(n)n.hidden=true;
b.innerHTML=`<form class="insc" onsubmit="return vitSalvar(event,'${id||''}')"><label>Nome do negócio<input id="vf_no" maxlength="80" required value="${esc(v.nome||'')}"></label><label>Tipo<select id="vf_ca">${VITCAT.map(c=>`<option${v.categoria===c?' selected':''}>${c}</option>`).join('')}</select></label><label>O que você oferece<textarea id="vf_de" rows="3" maxlength="400" placeholder="Ex.: bolos de pote e salgados por encomenda">${esc(v.descricao||'')}</textarea></label><label>Como quer aparecer<input id="vf_re" maxlength="80" placeholder="Ex.: Maria, mãe do João (Sub-11)" value="${esc(v.responsavel||'')}"></label><div class="grid"><label>WhatsApp com DDD<input id="vf_wz" type="tel" inputmode="numeric" maxlength="20" oninput="this.value=MASK.zap(this.value)" value="${esc(v.whatsapp||'')}"></label><label>Instagram (opcional)<input id="vf_ig" maxlength="80" placeholder="@seunegocio" value="${esc(v.instagram||'')}"></label></div><label>Cidade ou bairro<input id="vf_ba" maxlength="80" value="${esc(v.bairro||'')}"></label><label>Foto ou logo (opcional)<input id="vf_ft" type="file" accept="image/*"></label>${v.foto_path?'<p class="note">A foto atual continua se você não escolher outra.</p>':''}<p class="note">${id?'Depois de editar, o IDE confere de novo antes de aparecer.':'O IDE confere antes de aparecer no site.'}</p><div class="row"><button class="btn" id="vf_bt">Enviar para aprovação</button><button class="btn alt" type="button" onclick="vitMeu()">Cancelar</button></div><p class="note" id="vf_m" role="status" aria-live="polite"></p></form>`;b.querySelector('input').focus()}
async function vitSalvar(e,id){e.preventDefault();const m=$('#vf_m'),bt=$('#vf_bt'),old=(window.__VITMEU||[]).find(x=>x.id===id)||{};
const row={nome:$('#vf_no').value.trim(),categoria:$('#vf_ca').value,descricao:$('#vf_de').value.trim()||null,responsavel:$('#vf_re').value.trim()||null,whatsapp:$('#vf_wz').value.trim()||null,instagram:$('#vf_ig').value.trim()||null,bairro:$('#vf_ba').value.trim()||null,publicado:false,dono:ME.id,atualizado:new Date().toISOString()};
if(!row.whatsapp&&!row.instagram){m.textContent='Coloque pelo menos o WhatsApp ou o Instagram, para os clientes acharem você.';return false}
bt.disabled=true;m.textContent='Enviando…';try{const fl=$('#vf_ft').files[0];if(fl){const d=await rz(fl,1000,.8),pa=`vitrine/${ME.id}/${Date.now()}.jpg`;const {error}=await sb.storage.from('publico').upload(pa,await toBlob(d),{contentType:'image/jpeg'});if(error)throw error;row.foto_path=pa}
const {error}=id?await sb.from('vitrine').update(row).eq('id',id):await sb.from('vitrine').insert(row);if(error)throw error;
if(row.foto_path&&old.foto_path&&old.foto_path!==row.foto_path)sb.storage.from('publico').remove([old.foto_path]).catch(()=>{});
await vitMeu();const n=$('#vit-meu');if(n)n.insertAdjacentHTML('afterbegin','<p class="note ok-msg">Recebido! O IDE vai conferir e colocar na vitrine.</p>')}catch(err){bt.disabled=false;m.textContent='Não foi possível enviar: '+(err.message||err)}return false}
async function vitApagar(id){if(!confirm('Remover este negócio da vitrine?'))return;const v=(window.__VITMEU||[]).find(x=>x.id===id)||{};const {error}=await sb.from('vitrine').delete().eq('id',id);if(error){alert('Não foi possível remover: '+error.message);return}if(v.foto_path)sb.storage.from('publico').remove([v.foto_path]).catch(()=>{});VIT=VIT.filter(x=>x.id!==id);vitRender();vitMeu()}

// Painel: ao abrir um atleta, uma matrícula ou outra aba, volta a tela para o começo do conteúdo
function admTopo(){requestAnimationFrame(()=>{const e=document.querySelector('.adm-wrap')||$('#adp');if(!e)return;const hd=document.querySelector('header'),y=e.getBoundingClientRect().top+scrollY-((hd&&getComputedStyle(hd).position!=='static'?hd.offsetHeight:0)+12);if(scrollY>y+10)scrollTo({top:Math.max(0,y),behavior:'auto'})})}

// Carteirinha para impressão: frente e verso em alta resolução (600 dpi, tamanho de cartão 92 × 59 mm)
const CARTS={};
function cartReg(m){const k='c'+Math.random().toString(36).slice(2,9);CARTS[k]=m;setTimeout(qrTela,0);return `<div class="row c2-acoes"><button class="btn" type="button" onclick="cartGrafica('${k}',this)">⬇️ Baixar para a gráfica</button><button class="btn alt" type="button" onclick="cartImprimir('${k}',this)">🖨️ Imprimir</button></div><p class="note c2-nota">Arquivos em alta qualidade, frente e verso, no tamanho de cartão (92 × 59 mm, para plástico de plastificação tamanho CPF 66 × 99 mm) com 3 mm de sangria para corte.</p>`}
const K_DPI=600,K_MM=K_DPI/25.4,K_W=Math.round(92*K_MM),K_H=Math.round(59*K_MM),K_B=Math.round(3*K_MM);
function cartImg(src){return new Promise(r=>{if(!src)return r(null);const i=new Image();i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
function cover(x,img,X,Y,W,H,fy=.35){const r=Math.max(W/img.width,H/img.height),w=img.width*r,h=img.height*r;x.drawImage(img,X+(W-w)/2,Y+(H-h)*fy,w,h)}
function rr(x,X,Y,W,H,R){x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath()}
function spaced(x,t,X,Y,sp){let cx=X;for(const ch of t){x.fillText(ch,cx,Y);cx+=x.measureText(ch).width+sp}return cx-X}
function wrap(x,t,maxW,maxL){const ws=t.split(/\s+/),L=[];let l='';for(const w of ws){const n=l?l+' '+w:w;if(x.measureText(n).width>maxW&&l){L.push(l);l=w}else l=n}if(l)L.push(l);if(L.length>maxL){L.length=maxL;let z=L[maxL-1];while(x.measureText(z+'…').width>maxW&&z.length)z=z.slice(0,-1);L[maxL-1]=z+'…'}return L}
async function cartFontes(){try{await Promise.all(["800 40px 'Barlow Condensed'","600 40px 'Barlow Condensed'","600 40px 'Source Sans 3'","400 40px 'Source Sans 3'"].map(f=>document.fonts.load(f)))}catch(_){}}
function cartFundo(x,sh,W,H,k,lado){x.fillStyle='#fff';x.fillRect(0,0,W,H);const cx=K_B+K_W*(lado==='f'?.72:.30),cy=K_B+K_H*.46;
const g=x.createRadialGradient(cx,cy,0,cx,cy,190*k);g.addColorStop(0,'rgba(242,165,26,.16)');g.addColorStop(1,'rgba(242,165,26,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
x.save();x.strokeStyle='rgba(21,22,24,.045)';x.lineWidth=1.3*k;for(let i=-H;i<W;i+=11*k){x.beginPath();x.moveTo(i,H);x.lineTo(i+H,0);x.stroke()}x.restore();
x.save();x.lineCap='round';[[`rgba(200,32,42,.16)`,9*k,0],[`rgba(242,165,26,.22)`,5*k,16*k]].forEach(([c,lw,d])=>{x.strokeStyle=c;x.lineWidth=lw;x.beginPath();x.moveTo(-10*k,K_B+K_H*.92-d);x.bezierCurveTo(W*.3,K_B+K_H*.55-d,W*.55,K_B+K_H*1.05-d,W+10*k,K_B+K_H*.40-d);x.stroke()});x.restore();
x.save();for(let gx=0;gx<W*.42;gx+=9*k)for(let gy=H;gy>H*.38;gy-=9*k){const d=Math.hypot(gx,H-gy)/(W*.42);if(d>1)continue;x.fillStyle=`rgba(21,22,24,${(.24*(1-d)).toFixed(3)})`;x.beginPath();x.arc(gx+(K_W*.02),gy,1.6*k*(1-d*.6),0,6.2832);x.fill()}x.restore();
x.save();x.strokeStyle='rgba(242,165,26,.28)';x.lineWidth=1.2*k;[138,156,174].forEach(r=>{x.beginPath();x.arc(cx,cy,r*k,0,6.2832);x.stroke()});x.setLineDash([2*k,5*k]);x.strokeStyle='rgba(200,32,42,.25)';x.beginPath();x.arc(cx,cy,192*k,0,6.2832);x.stroke();x.restore();
x.save();x.lineCap='round';x.strokeStyle='rgba(200,32,42,.2)';x.lineWidth=2*k;x.beginPath();x.moveTo(-10*k,K_B+K_H*.92-34*k);x.bezierCurveTo(W*.3,K_B+K_H*.55-34*k,W*.55,K_B+K_H*1.05-34*k,W+10*k,K_B+K_H*.40-34*k);x.stroke();x.restore();
if(sh&&lado==='f'){x.save();x.globalAlpha=.17;x.imageSmoothingQuality='high';const s=250*k;x.drawImage(sh,cx-s/2,cy-s/2,s,s);x.restore()}
x.fillStyle='#c8202a';x.fillRect(K_B+K_W*.865,0,K_W*.05,H);x.fillStyle='#f2a51a';x.fillRect(K_B+K_W*.915,0,K_W*.007,H);x.fillStyle='#c8202a';x.fillRect(K_B+K_W*.93,0,K_W*.012,H)}
function cartRodape(x,W,H,k,o){const fh=30*k,fy=o+K_H-fh;x.fillStyle='#111214';x.fillRect(0,fy,W,H-fy);x.fillStyle='#f2a51a';x.fillRect(0,fy,W,2*k);return fy}
async function cartDesenha(m,lado,esc_){await cartFontes();const W=K_W+2*K_B,H=K_H+2*K_B,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),k=K_W/440,o=K_B,
[sh,ft]=await Promise.all([cartImg(document.querySelector('.shield').src),lado==='f'?cartImg(m.foto):null]),acc='#f2a51a',ouro='#b97800',tx1='#151618',tx2='#5d6166';
x.textBaseline='alphabetic';x.imageSmoothingQuality='high';cartFundo(x,sh,W,H,k,lado);const fy=cartRodape(x,W,H,k,o);
if(lado==='f'){
 if(sh)x.drawImage(sh,o+12*k,o+10*k,46*k,46*k);
 x.fillStyle=tx1;x.font=`800 ${19*k}px 'Barlow Condensed',Arial Narrow,sans-serif`;x.fillText('INSTITUTO DF E ENTORNO',o+66*k,o+31*k);
 x.fillStyle=ouro;x.font=`600 ${11.5*k}px 'Source Sans 3',Arial,sans-serif`;spaced(x,'CARTEIRINHA DO ATLETA',o+66*k,o+47*k,1.4*k);
 x.fillStyle='#fff';x.font=`600 ${11.5*k}px 'Source Sans 3',Arial,sans-serif`;x.fillText(m.proto?'Matrícula '+m.proto:'Atleta do IDE',o+14*k,fy+20*k);x.textAlign='right';x.fillText('ideesporte.com',o+K_W-14*k,fy+20*k);x.textAlign='left';
 const pw=88*k,ph=110*k,px=o+14*k,py=o+68*k;rr(x,px,py,pw,ph,10*k);x.fillStyle=acc;x.fill();
 x.save();rr(x,px+3*k,py+3*k,pw-6*k,ph-6*k,8*k);x.clip();if(ft)cover(x,ft,px+3*k,py+3*k,pw-6*k,ph-6*k,.3);else{x.fillStyle='#eceef0';x.fillRect(px,py,pw,ph);x.fillStyle=tx2;x.font=`600 ${12*k}px 'Source Sans 3',Arial`;x.textAlign='center';x.fillText('Sem foto',px+pw/2,py+ph/2);x.textAlign='left'}x.restore();
 const tx=px+pw+14*k,tw=o+K_W*.865-10*k-tx;const linhas=[['Nascimento',fd(m.nasc)],...((m.rg||m.cpf)?[['RG/CPF',m.rg||m.cpf]]:[])];
 let y=py+ph-2*k;x.font=`600 ${12.5*k}px 'Source Sans 3',Arial,sans-serif`;for(let i=linhas.length-1;i>=0;i--){x.fillStyle=tx2;x.fillText(linhas[i][0],tx,y);x.fillStyle=tx1;x.fillText(String(linhas[i][1]),tx+78*k,y);y-=18*k}
 y-=8*k;const NM=String(m.nome||'').toUpperCase().trim();let L;for(const fs of [29,26,23,20,17]){x.font=`800 ${fs*k}px 'Barlow Condensed',Arial Narrow,sans-serif`;L=wrap(x,NM,tw,9);if(L.length<=2&&L.every(l=>x.measureText(l).width<=tw))break}if(L.length>2)L=wrap(x,NM,tw,2);
 x.fillStyle=tx1;const lh=parseFloat(x.font.match(/(\d+(\.\d+)?)px/)[1])*1.02;for(let i=L.length-1;i>=0;i--){x.fillText(L[i],tx,y);y-=lh}
}else{
 const S=92*k,sx=o+14*k,sy=o+20*k;if(sh)x.drawImage(sh,sx,sy,S,S);
 const rx=sx+S+12*k;
 const QS=112*k,qx=o+K_W*.865-12*k-QS,qy=o+K_H-30*k-QS-22*k,mt=await qrMatriz(qrTexto(m));if(mt){x.fillStyle='#fff';rr(x,qx-4*k,qy-4*k,QS+8*k,QS+8*k,4*k);x.fill();x.strokeStyle='rgba(21,22,24,.18)';x.lineWidth=1*k;x.stroke();const n=mt.length,cs=Math.floor(QS/n),off=Math.round((QS-cs*n)/2),X0=Math.round(qx)+off,Y0=Math.round(qy)+off;x.fillStyle='#000';for(let r=0;r<n;r++)for(let q=0;q<n;q++)if(mt[r][q])x.fillRect(X0+q*cs,Y0+r*cs,cs,cs);x.fillStyle=tx2;x.font=`600 ${8*k}px 'Source Sans 3',Arial,sans-serif`;x.textAlign='center';spacedC(x,'DADOS DO ATLETA',qx+QS/2,qy+QS+16*k,.8*k);x.textAlign='left'}x.fillStyle=tx1;x.font=`800 ${20*k}px 'Barlow Condensed',Arial Narrow,sans-serif`;const lim=qx-10*k-rx;let tf=20;x.font=`800 ${tf*k}px 'Barlow Condensed',Arial Narrow,sans-serif`;while(tf>13&&x.measureText('DF E ENTORNO').width>lim){tf-=.5;x.font=`800 ${tf*k}px 'Barlow Condensed',Arial Narrow,sans-serif`}x.fillText('INSTITUTO',rx,o+38*k);x.fillText('DF E ENTORNO',rx,o+58*k);
 x.fillStyle=ouro;x.font=`600 ${8.8*k}px 'Source Sans 3',Arial,sans-serif`;spaced(x,'ESPORTE E CIDADANIA',rx,o+74*k,.8*k);
 const z=String(m.zap||'').replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,''),zf=z.length>=10?`(${z.slice(0,2)}) ${z.slice(2,-4)}-${z.slice(-4)}`:'';let ig='';try{ig=tv('instagram_ide').replace(/^@/,'')}catch(_){}
 const info=[zf&&['Fone',zf],ig&&['Instagram','@'+ig],['Site','ideesporte.com']].filter(Boolean);let y=o+94*k;
 for(const [a,b] of info){x.fillStyle=tx2;x.font=`600 ${9*k}px 'Source Sans 3',Arial,sans-serif`;spaced(x,a.toUpperCase(),rx,y,.6*k);x.fillStyle=tx1;x.font=`600 ${12.5*k}px 'Source Sans 3',Arial,sans-serif`;x.fillText(b,rx,y+14*k);y+=28*k}
 x.strokeStyle='#33363a';x.lineWidth=1.1*k;x.beginPath();x.moveTo(o+18*k,fy-24*k);x.lineTo(o+178*k,fy-24*k);x.stroke();x.fillStyle=tx2;x.font=`600 ${9.5*k}px 'Source Sans 3',Arial,sans-serif`;x.fillText('IDE Esporte e Cidadania',o+18*k,fy-11*k);
 x.fillStyle='#fff';x.font=`600 ${10*k}px 'Source Sans 3',Arial,sans-serif`;x.fillText('Pessoal e intransferível · Se encontrar, devolva ao IDE',o+14*k,fy+20*k);
}
if(esc_&&esc_<1){const d=document.createElement('canvas');d.width=Math.round(W*esc_);d.height=Math.round(H*esc_);const dx=d.getContext('2d');dx.imageSmoothingQuality='high';dx.drawImage(c,0,0,d.width,d.height);return d}
return c}
const cartNome=m=>String(m.nome||'atleta').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase();
async function cartGrafica(k,b){const m=CARTS[k];if(!m)return;const t=b.textContent;b.disabled=true;b.textContent='Gerando…';try{for(const [l,n] of [['f','frente'],['v','verso']]){const c=await cartDesenha(m,l);const bl=await new Promise(r=>c.toBlob(r,'image/png'));if(!bl)throw new Error('imagem');const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=`carteirinha-${cartNome(m)}-${n}.png`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);await new Promise(r=>setTimeout(r,600))}b.textContent='✅ Baixado (frente e verso)'}catch(e){b.textContent='Não foi possível gerar. Tente de novo.'}setTimeout(()=>{b.disabled=false;b.textContent=t},3500)}
async function cartImprimir(k,b){const m=CARTS[k];if(!m)return;const w=window.open('','_blank');if(!w){alert('Permita janelas pop-up para imprimir.');return}w.document.write('<p style="font:16px sans-serif;padding:20px">Preparando a carteirinha…</p>');const t=b.textContent;b.disabled=true;
try{const [f,v]=await Promise.all([cartDesenha(m,'f'),cartDesenha(m,'v')]);const u=c=>c.toDataURL('image/png');
w.document.open();w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Carteirinha · ${esc(m.nome)}</title><style>@page{size:A4;margin:12mm}body{margin:0;font:12px sans-serif;color:#333}.p{display:flex;gap:10mm;flex-wrap:wrap}.c{width:92mm;height:59mm;overflow:hidden;border-radius:3mm;outline:.2mm dashed #999;outline-offset:1mm;position:relative}.c img{position:absolute;width:98mm;height:65mm;left:-3mm;top:-3mm}h1{font-size:14px;margin:0 0 6mm}p{margin:6mm 0 0;color:#666}@media screen{body{padding:20px}}</style></head><body><h1>Carteirinha do atleta · ${esc(m.nome)}</h1><div class="p"><div class="c"><img src="${u(f)}" alt="Frente"></div><div class="c"><img src="${u(v)}" alt="Verso"></div></div><p>Tamanho real de cartão (92 × 59 mm, cabe no plástico de plastificação tamanho CPF). Na impressora, escolha "Tamanho real" ou "100%". Recorte na linha tracejada.</p><script>onload=()=>setTimeout(()=>print(),300)<\/script></body></html>`);w.document.close()}catch(e){w.close();alert('Não foi possível preparar a impressão.')}b.disabled=false;b.textContent=t}

function cartVerso(m){const sh=document.querySelector('.shield').src,z=String((m&&m.zap)||'').replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,''),zf=z.length>=10?`(${z.slice(0,2)}) ${z.slice(2,-4)}-${z.slice(-4)}`:'';let ig='';try{ig=tv('instagram_ide').replace(/^@/,'')}catch(_){}
const info=[zf&&['Fone',zf],ig&&['Instagram','@'+ig],['Site','ideesporte.com']].filter(Boolean);
return `<div class="cart cart2 c2-v" aria-label="Verso da carteirinha"><div class="c2v-main"><img class="c2v-esc" src="${sh}" alt="Escudo do IDE"><div class="c2v-txt"><b>Instituto<br>DF e Entorno</b><span class="c2v-lema">Esporte e cidadania</span><dl>${info.map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div><figure class="c2v-qr"><canvas data-qr="${esc(qrTexto(m||{}))}" aria-label="QR code com os dados do atleta"></canvas><figcaption>Dados do atleta</figcaption></figure></div><div class="c2v-ass">IDE Esporte e Cidadania</div><div class="c2-foot"><span>Pessoal e intransferível · Se encontrar, devolva ao IDE</span></div></div>`}

// Impressão em lote: todas as matrículas aprovadas da lista atual, 8 por folha A4, frente e verso
async function cartLote(b){const q=MF.q.toLowerCase(),L=MAT.filter(x=>x.status==='Aprovada'&&(!q||(x.nome+' '+x.proto+' '+(x.cat||'')).toLowerCase().includes(q)));
if(!L.length){alert('Nenhuma matrícula aprovada'+(q?' com essa busca':'')+'.');return}
if(!confirm(`Montar ${L.length} carteirinha(s) para imprimir (8 por folha A4, frente e verso)?`+(q?'\nSó as aprovadas que aparecem na busca atual.':'')))return;
const w=window.open('','_blank');if(!w){alert('Permita janelas pop-up para imprimir.');return}w.document.write('<p style="font:16px sans-serif;padding:20px">Montando as carteirinhas…</p>');const t=b.textContent;b.disabled=true;
try{const fr=[];let n=0;for(const m of L){b.textContent=`Montando ${++n} de ${L.length}…`;if(m.fotoPath&&!m.foto)m.foto=await sUrl(m.fotoPath);fr.push([(await cartDesenha(m,'f',.75)).toDataURL('image/jpeg',.95),(await cartDesenha(m,'v',.75)).toDataURL('image/jpeg',.95)])}
const pg=[];for(let i=0;i<fr.length;i+=8)pg.push(fr.slice(i,i+8));
const cel=(p,i)=>`<div class="c">${p?`<img src="${p[i]}" alt="">`:''}</div>`;
// verso espelhado por linha, para bater com a frente ao imprimir frente e verso (virar pela borda longa)
const html=pg.map(p=>{const rows=[];for(let r=0;r<4;r++)rows.push([p[r*2],p[r*2+1]]);return `<section class="f">${rows.map(([a,c])=>cel(a,0)+cel(c,0)).join('')}</section><section class="f">${rows.map(([a,c])=>cel(c,1)+cel(a,1)).join('')}</section>`}).join('');
w.document.open();w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Carteirinhas IDE (${L.length})</title><style>@page{size:A4;margin:0}body{margin:0}.f{width:210mm;height:297mm;box-sizing:border-box;padding:18mm 10mm;display:grid;grid-template-columns:repeat(2,92mm);grid-auto-rows:59mm;gap:8mm 6mm;justify-content:center;align-content:start;page-break-after:always;break-after:page}.c{width:92mm;height:59mm;overflow:hidden;position:relative;outline:.15mm dashed #aaa;outline-offset:.8mm}.c img{position:absolute;width:98mm;height:65mm;left:-3mm;top:-3mm}@media screen{body{background:#ddd}.f{background:#fff;margin:10px auto;box-shadow:0 2px 10px rgba(0,0,0,.2)}}</style></head><body>${html}<script>onload=()=>setTimeout(()=>print(),400)<\/script></body></html>`);w.document.close()}
catch(e){w.close();alert('Não foi possível montar as carteirinhas: '+(e.message||e))}b.disabled=false;b.textContent=t}

// QR code da carteirinha: dados pessoais do atleta em texto (nome, CPF, RG, nascimento, pai e mãe)
function qrTexto(m){return ['Carteirinha IDE','Atleta: '+(m.nome||''),m.cpf&&'CPF: '+m.cpf,m.rg&&'RG: '+m.rg,m.nasc&&'Nascimento: '+fd(m.nasc),m.pai&&'Pai: '+m.pai,m.mae&&'Mãe: '+m.mae].filter(Boolean).join('\n')}
let QRL=null;function qrLib(){if(window.qrcode)return Promise.resolve(window.qrcode);if(!QRL)QRL=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js';sc.onload=()=>ok(window.qrcode);sc.onerror=()=>{QRL=null;no(new Error('qr'))};document.head.appendChild(sc)});return QRL}
async function qrMatriz(t){try{const Q=await qrLib();Q.stringToBytes=Q.stringToBytesFuncs['UTF-8'];const q=Q(0,'L');q.addData(t,'Byte');q.make();const n=q.getModuleCount(),M=[];for(let r=0;r<n;r++){M.push([]);for(let c=0;c<n;c++)M[r].push(q.isDark(r,c))}return M}catch(_){return null}}
async function qrTela(){for(const cv of document.querySelectorAll('canvas[data-qr]:not([data-ok])')){cv.dataset.ok=1;const M=await qrMatriz(cv.dataset.qr);if(!M){cv.closest('figure')?.remove();continue}const n=M.length,s=4,b=2;cv.width=cv.height=(n+b*2)*s;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.fillStyle='#000';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(M[r][c])x.fillRect((c+b)*s,(r+b)*s,s,s)}}
function spacedC(x,t,cx,y,sp){x.textAlign='left';let w=0;for(const ch of t)w+=x.measureText(ch).width+sp;spaced(x,t,cx-(w-sp)/2,y,sp)}

// Página inicial: as 5 últimas notícias em carrossel, no estilo dos cards de apoiadores, trocando sozinhas
let NCAR={t:null,i:0,n:0};
function notCarrossel(L){const el=$('#home-noticias');if(!el)return;clearInterval(NCAR.t);
if(!L.length){el.className='empty';el.innerHTML='<b>Sem notícias por enquanto</b>As novidades do IDE aparecem aqui.';return}
const card=n=>{const lk='#noticia/'+n.id,tx=String(n.texto||''),cur=tx.length>130?tx.slice(0,125).replace(/\s+\S*$/,'')+'…':tx;
return `<article class="card nc2"><a class="nc2-img" href="${lk}" aria-label="${esc(n.titulo)}">${n.foto_path?`<img src="${pu(n.foto_path)}" alt="" loading="lazy">`:`<span class="nc2-sem">📰</span>`}</a><div class="nc2-info">${n.categoria?`<span class="badge">${esc(n.categoria)}</span>`:''}<h3><a href="${lk}">${esc(n.titulo)}</a></h3><p class="note">${esc(cur)}</p><p class="nc2-data">${dh(n.criado)}</p><div class="nc2-ac"><a class="btn mini" href="${lk}">Ler notícia</a>${shareBtn(n.titulo,'noticia/'+n.id)}</div></div></article>`};
el.className='nc2-car';el.innerHTML=`<div class="nc2-win" tabindex="0" aria-roledescription="carrossel" aria-label="Últimas notícias">${L.map(card).join('')}${L.length>1?L.map(card).join('').replace(/<article class="card nc2"/g,'<article class="card nc2" aria-hidden="true" inert'):''}</div><div class="nc2-nav"><button type="button" class="nc2-seta" aria-label="Notícia anterior" onclick="notIr(-1,1)">‹</button><div class="nc2-dots">${L.map((_,i)=>`<button type="button" aria-label="Notícia ${i+1}" onclick="notIr(${i},0,1)"></button>`).join('')}</div><button type="button" class="nc2-seta" aria-label="Próxima notícia" onclick="notIr(1,1)">›</button></div><p class="nc2-todas"><a href="#noticias">Ver todas as notícias →</a></p>`;
NCAR.n=L.length;NCAR.i=0;const w=el.querySelector('.nc2-win');
w.addEventListener('scroll',()=>{clearTimeout(w._t);w._t=setTimeout(()=>{const c=w.children[0];if(!c)return;const st=c.getBoundingClientRect().width+parseFloat(getComputedStyle(w).columnGap||16);NCAR.i=Math.round(w.scrollLeft/st)%NCAR.n;notDots()},80)},{passive:true});
['mouseenter','touchstart','focusin'].forEach(e=>el.addEventListener(e,()=>{NCAR.pausa=1},{passive:true}));['mouseleave','focusout'].forEach(e=>el.addEventListener(e,()=>{NCAR.pausa=0}));
notDots();if(MOV&&L.length>1)NCAR.t=setInterval(()=>{if(!NCAR.pausa&&!document.hidden&&$('#v-inicio')?.classList.contains('on'))notIr(1,1)},5000)}
function notVis(w){const c=w.children[0];if(!c)return 1;return Math.max(1,Math.round(w.clientWidth/c.getBoundingClientRect().width))}
function notIr(v,rel,clique){const w=$('#home-noticias .nc2-win');if(!w||NCAR.n<2)return;const n=NCAR.n,pos=k=>w.children[k].offsetLeft-w.children[0].offsetLeft,vai=(k,sm)=>w.scrollTo({left:pos(k),behavior:sm&&MOV?'smooth':'auto'});
let i=rel?NCAR.i+v:v;if(i<0){vai(n,0);i=n-1}vai(i,1);if(i>=n){clearTimeout(NCAR.vt);NCAR.vt=setTimeout(()=>vai(0,0),700);i=0}NCAR.i=i;notDots();if(clique)NCAR.pausa=0}
function notDots(){const d=document.querySelectorAll('#home-noticias .nc2-dots button');d.forEach((b,i)=>b.classList.toggle('on',i===NCAR.i))}
// Campos de senha: botão 👁 para ver o que está digitando
function senhaOlhos(r){(r||document).querySelectorAll('input[type=password]:not([data-olho])').forEach(i=>{i.dataset.olho=1;const w=document.createElement('span');w.className='senha-w';i.parentNode.insertBefore(w,i);w.appendChild(i);const b=document.createElement('button');b.type='button';b.className='senha-olho';b.setAttribute('aria-label','Mostrar senha');b.textContent='👁';b.onclick=()=>{const v=i.type==='password';i.type=v?'text':'password';b.setAttribute('aria-label',v?'Esconder senha':'Mostrar senha');b.classList.toggle('on',v);i.focus()};w.appendChild(b)})}
senhaOlhos();new MutationObserver(ms=>{for(const m of ms)if(m.addedNodes.length){senhaOlhos();break}}).observe(document.body,{childList:true,subtree:true});
