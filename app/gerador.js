/* Gerador de arte de exame — Digital X
   Tudo acontece no navegador: a radiografia nao sobe pra servidor nenhum. */
const AZUL='#1F3892', CIANO='#00DDE3', PRETO='#000000';
const el = id => document.getElementById(id);

const MEDIDAS = {
  story:{ w:1080,h:1920, mx:91,my:281, mw:898,mh:1240, logoY:344,logoH:58, areaY:430,areaH:1080, legY:1562, pontosY:1626, legFs:37 },
  feed:{  w:1080,h:1350, mx:91,my:150, mw:898,mh:890,  logoY:206,logoH:52, areaY:286,areaH:740,  legY:1106, pontosY:1166, legFs:34 }
};

export function iniciarGerador(){
  const tela = el('tela'), ctx = tela.getContext('2d');
  const logo = new Image(); let logoOk = false;
  logo.onload = () => { logoOk = true; tudo(); };
  logo.src = './logo.png';

  let itens = [], atual = -1, fmt = 'story', visao = 'grade', pendencia = '';
  // Celular tem seletor nativo com Instagram na lista. O Chrome no Windows TAMBEM
  // aceita compartilhar arquivos, mas no seletor dele nao existe Instagram, entao
  // perguntar so por canShare dava celular no PC. Vale o aparelho, nao a funcao.
  const noCelular = (() => {
    try{
      const movel = navigator.userAgentData
        ? navigator.userAgentData.mobile === true
        : /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
      if(!movel) return false;
      return !!navigator.canShare &&
        navigator.canShare({ files:[ new File([new Uint8Array(1)], 'a.png', { type:'image/png' }) ] });
    }catch(e){ return false; }
  })();

  /* ---------- palpite de onde cortar o cabecalho ---------- */
  function palpiteCorte(im){
    const n = document.createElement('canvas'), k = Math.min(1, 420/im.naturalWidth);
    n.width = Math.max(1, Math.round(im.naturalWidth*k));
    n.height = Math.max(1, Math.round(im.naturalHeight*k));
    const c = n.getContext('2d', {willReadFrequently:true});
    c.drawImage(im, 0, 0, n.width, n.height);
    let d; try { d = c.getImageData(0,0,n.width,n.height).data; } catch(e){ return {pct:0, certo:false}; }
    const claro = [];
    for(let y=0; y<n.height; y++){
      let q=0;
      for(let x=0; x<n.width; x++){ const i=(y*n.width+x)*4; if(.299*d[i]+.587*d[i+1]+.114*d[i+2] >= 90) q++; }
      claro.push(q/n.width);
    }
    const limite = Math.floor(n.height*.45), bloco = Math.max(8, Math.round(n.height*.02));
    for(let y=Math.round(n.height*.01); y<limite; y++){
      if(claro[y] < .55) continue;
      let ok = true;
      for(let j=y; j<Math.min(y+bloco, n.height); j++) if(claro[j] < .45){ ok = false; break; }
      if(ok) return { pct: Math.max(0, Math.min(45, (y/n.height)*100 - .6)), certo: true };
    }
    return { pct:0, certo:false };
  }

  /* ---------- fundo ---------- */
  function formaOrganica(c, m, miolo){
    const g = c.createLinearGradient(0,0,m.w,m.h);
    g.addColorStop(0,'#00DDE3'); g.addColorStop(.46,'#12BDCB'); g.addColorStop(1,'#1AA6BC');
    c.fillStyle = g; c.fillRect(0,0,m.w,m.h);
    const t = m.h/1920;
    c.fillStyle = miolo; c.beginPath();
    c.moveTo(-60, 168*t);
    c.bezierCurveTo(220, 66*t, 560, 126*t, 836, 74*t);
    c.bezierCurveTo(962, 50*t, 1052, 104*t, 1058, 206*t);
    c.lineTo(1058, m.h - 332*t);
    c.bezierCurveTo(1052, m.h-208*t, 904, m.h-128*t, 662, m.h-90*t);
    c.bezierCurveTo(388, m.h-48*t, 118, m.h-98*t, -60, m.h-176*t);
    c.closePath(); c.fill();
  }

  /* ---------- pinta uma arte ---------- */
  function pintar(c, it, m){
    c.clearRect(0,0,m.w,m.h);
    formaOrganica(c, m, it.fundo==='azul' ? AZUL : '#FFFFFF');
    const bw = it.fundo==='azul' ? 16 : 11;
    c.fillStyle = CIANO; c.fillRect(m.mx, m.my, m.mw, m.mh);
    c.fillStyle = PRETO; c.fillRect(m.mx+bw, m.my+bw, m.mw-bw*2, m.mh-bw*2);

    const im = it.img, ct = it.corte/100, cb = it.corteBase/100;
    const sy = Math.round(im.naturalHeight*ct);
    const sh = Math.max(1, Math.round(im.naturalHeight*(1-ct-cb)));
    const ax = m.mx+bw+12, aw = m.mw-bw*2-24, ay = m.areaY, ah = m.areaH;
    const e = Math.min(aw/im.naturalWidth, ah/sh);
    const dw = Math.round(im.naturalWidth*e), dh = Math.round(sh*e);
    c.drawImage(im, 0, sy, im.naturalWidth, sh,
      Math.round(ax+(aw-dw)/2), Math.round(ay+(ah-dh)/2), dw, dh);

    if(logoOk){
      const lw = Math.round(logo.naturalWidth*(m.logoH/logo.naturalHeight));
      c.drawImage(logo, Math.round((m.w-lw)/2), m.logoY, lw, m.logoH);
    }
    c.fillStyle = CIANO; c.textAlign='center'; c.textBaseline='alphabetic';
    c.font = '700 '+m.legFs+'px Poppins, sans-serif';
    c.letterSpacing = '2.6px';
    c.fillText((it.legenda||'').toUpperCase(), m.w/2, m.legY+m.legFs);
    c.letterSpacing = '0px';
    for(let i=0;i<3;i++){ c.beginPath(); c.arc(m.w/2+(i-1)*31, m.pontosY+8, 7.5, 0, Math.PI*2); c.fill(); }
  }
  function renderizar(it){
    const m = MEDIDAS[fmt];
    const off = document.createElement('canvas'); off.width = m.w; off.height = m.h;
    pintar(off.getContext('2d'), it, m);
    return off;
  }

  /* ---------- telas ---------- */
  function tudo(){ montarGrade(); montarUnica(); sincroniza(); }
  function montarUnica(){
    const it = itens[atual], m = MEDIDAS[fmt];
    tela.width = m.w; tela.height = m.h;
    if(it) pintar(ctx, it, m);
    el('posicao').textContent = itens.length ? (atual+1)+' de '+itens.length : '';
    el('antes').disabled = atual <= 0;
    el('depois').disabled = atual >= itens.length - 1;
  }
  function andar(passo){
    if(!itens.length) return;
    const novo = atual + passo;
    if(novo < 0 || novo >= itens.length) return;
    atual = novo; aplicarAtual(); tudo();
  }
  function montarGrade(){
    const g = el('grade'); g.innerHTML = '';
    itens.forEach((it,i) => {
      const d = document.createElement('div');
      d.className = 'cartao'; d.setAttribute('aria-selected', String(i===atual));
      const off = renderizar(it);
      const mini = document.createElement('canvas');
      mini.width = 180; mini.height = Math.round(180*off.height/off.width);
      mini.getContext('2d').drawImage(off, 0, 0, mini.width, mini.height);
      d.appendChild(mini);

      const cx = document.createElement('button');
      cx.className = 'marcar'; cx.type = 'button';
      cx.setAttribute('aria-pressed', String(!!it.sel));
      cx.title = it.sel ? 'Tirar da seleção' : 'Incluir na seleção';
      cx.textContent = it.sel ? '✓' : '';
      cx.onclick = ev => { ev.stopPropagation(); it.sel = !it.sel; montarGrade(); sincroniza(); };
      d.appendChild(cx);

      const rod = document.createElement('div'); rod.className = 'rodape';
      const n = document.createElement('div'); n.className='nome'; n.textContent=(i+1)+'. '+it.nome;
      rod.appendChild(n);
      if(!it.certo){ const g=document.createElement('span'); g.className='selo'; g.textContent='CONFERIR'; rod.appendChild(g); }
      d.appendChild(rod);
      const x = document.createElement('button');
      x.className='tirar'; x.type='button'; x.textContent='×'; x.title='Tirar da lista';
      x.onclick = ev => { ev.stopPropagation(); itens.splice(i,1); if(atual>=itens.length) atual=itens.length-1; aplicarAtual(); tudo(); };
      d.appendChild(x);
      d.onclick = () => { atual = i; aplicarAtual(); tudo(); };
      g.appendChild(d);
    });
    el('vazio').hidden = itens.length > 0;
    el('grade').hidden = visao!=='grade' || !itens.length;
    el('unica').hidden = !itens.length;  // a previa grande aparece nas duas visoes
    const topo = el('previaTopo');
    topo.hidden = visao!=='grade' || !itens.length;
    const aberta = itens[atual];
    topo.textContent = aberta ? 'Editando a ' + (atual+1) + ' — ' + aberta.nome : '';
    const faltam = itens.filter(x => !x.certo).length;
    el('titulo').textContent = itens.length
      ? itens.length+' exame'+(itens.length>1?'s':'')+(faltam? ' — '+faltam+' pra conferir' : ' — tudo conferido')
      : 'Nenhuma imagem';
  }


/* ---------- abrir zip ----------
   Le o indice central do arquivo, descompacta o que estiver em deflate
   (que e o que o Windows e o Drive geram) e devolve so as imagens. */
const IMAGEM = /\.(png|jpe?g|webp|gif|bmp|avif)$/i;
const RECUSADA = /\.(heic|heif|tiff?|dcm|pdf)$/i;

async function inflar(bytes){
  const fluxo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(fluxo).arrayBuffer());
}

async function lerZip(file){
  const buf = new Uint8Array(await file.arrayBuffer());
  const dv = new DataView(buf.buffer);
  // o indice fica no fim: procura a assinatura de tras pra frente
  let fim = -1;
  for(let i = buf.length - 22; i >= Math.max(0, buf.length - 66000); i--){
    if(dv.getUint32(i, true) === 0x06054b50){ fim = i; break; }
  }
  if(fim < 0) throw new Error('Não parece um zip válido.');
  const quantos = dv.getUint16(fim + 10, true);
  let p = dv.getUint32(fim + 16, true);

  const achadas = [], recusadas = [], falharam = [];
  for(let n = 0; n < quantos; n++){
    if(dv.getUint32(p, true) !== 0x02014b50) break;
    const flag    = dv.getUint16(p + 8, true);
    const metodo  = dv.getUint16(p + 10, true);
    const compr   = dv.getUint32(p + 20, true);
    const tamNome = dv.getUint16(p + 28, true);
    const tamEx   = dv.getUint16(p + 30, true);
    const tamCom  = dv.getUint16(p + 32, true);
    const ondeLH  = dv.getUint32(p + 42, true);
    const nome    = new TextDecoder(flag & 0x800 ? 'utf-8' : 'utf-8')
                      .decode(buf.subarray(p + 46, p + 46 + tamNome));
    p += 46 + tamNome + tamEx + tamCom;

    const curto = nome.split('/').pop();
    if(!curto || nome.endsWith('/') || nome.startsWith('__MACOSX/') || curto.startsWith('.')) continue;
    if(RECUSADA.test(curto)){ recusadas.push(curto); continue; }
    if(!IMAGEM.test(curto)) continue;
    if(flag & 0x1){ falharam.push(curto + ' (protegido por senha)'); continue; }

    // o cabecalho local tem o proprio tamanho de "extra", que pode diferir do indice
    const exLocal = dv.getUint16(ondeLH + 28, true);
    const nomeLocal = dv.getUint16(ondeLH + 26, true);
    const inicio = ondeLH + 30 + nomeLocal + exLocal;
    const cru = buf.subarray(inicio, inicio + compr);
    try{
      const dados = metodo === 0 ? cru : metodo === 8 ? await inflar(cru) : null;
      if(!dados){ falharam.push(curto + ' (compressão não suportada)'); continue; }
      achadas.push(new File([dados], curto, { type: 'image/' + (/\.png$/i.test(curto) ? 'png' : 'jpeg') }));
    }catch(e){ falharam.push(curto); }
  }
  return { achadas, recusadas, falharam };
}

  /* ---------- entrada ---------- */
  async function carregar(files){
    const todos = [...files].filter(Boolean);
    const zips = todos.filter(f => /\.zip$/i.test(f.name||'') || f.type === 'application/zip' || f.type === 'application/x-zip-compressed');
    let lista = todos.filter(f => f.type && f.type.startsWith('image/'));

    for(const z of zips){
      el('status').textContent = 'Abrindo ' + z.name + '…';
      try{
        const { achadas, recusadas, falharam } = await lerZip(z);
        lista = lista.concat(achadas);
        const sobras = [];
        if(recusadas.length) sobras.push(recusadas.length + ' em formato que o navegador não abre (' + recusadas.slice(0,3).join(', ') + (recusadas.length>3?'…':'') + ')');
        if(falharam.length) sobras.push(falharam.length + ' que não consegui ler');
        if(!achadas.length) pendencia = 'Nenhuma imagem utilizável em ' + z.name + (sobras.length ? ' — ' + sobras.join('; ') : '') + '.';
        else if(sobras.length) pendencia = achadas.length + ' imagens de ' + z.name + '. Ficou de fora: ' + sobras.join('; ') + '.';
      }catch(e){ pendencia = 'Não consegui abrir ' + z.name + ': ' + e.message; }
    }
    if(!lista.length){ if(pendencia){ recado(pendencia); pendencia=''; } return; }
    let faltam = lista.length;
    lista.forEach(f => {
      const fr = new FileReader();
      fr.onload = () => {
        const im = new Image();
        im.onload = () => {
          const p = palpiteCorte(im);
          itens.push({ img:im, nome:f.name||'exame', corte:+p.pct.toFixed(1), corteBase:0,
                       certo:p.certo, sel:false, fundo:(itens.length%2===0)?'claro':'azul', legenda:el('legenda').value });
          if(atual < 0){ atual = 0; aplicarAtual(); }
          if(--faltam === 0){ tudo(); if(pendencia){ recado(pendencia); pendencia=''; } }
        };
        im.onerror = () => { if(--faltam === 0){ tudo(); if(pendencia){ recado(pendencia); pendencia=''; } } };
        im.src = fr.result;
      };
      fr.readAsDataURL(f);
    });
  }
  function aplicarAtual(){
    const it = itens[atual]; if(!it) return;
    el('corteTopo').value = it.corte; el('corteBase').value = it.corteBase;
    el('legenda').value = it.legenda;
    document.querySelectorAll('[data-fundo]').forEach(o => o.setAttribute('aria-pressed', String(o.dataset.fundo===it.fundo)));
  }
  function sincroniza(){
    el('corteTopoVal').textContent = (+el('corteTopo').value).toFixed(1)+'%';
    el('corteBaseVal').textContent = (+el('corteBase').value).toFixed(1)+'%';
    const it = itens[atual];
    el('status').textContent = it ? (it.nome+' — '+it.img.naturalWidth+'×'+it.img.naturalHeight+' px') : 'Nenhuma imagem carregada.';
    const q = itens.filter(x => x.sel).length;
    el('baixarUma').disabled = !it;
    el('compartilhar').disabled = !it;
    el('baixarPng').disabled = !q;
    el('baixarZip').disabled = !q;
    el('baixarPng').textContent = q ? 'Baixar '+q+(q>1?' em PNG':' em PNG') : 'Baixar em PNG';
    el('baixarZip').textContent = q ? 'Baixar '+q+' num zip' : 'Baixar num zip';
    el('contaSel').textContent = itens.length ? q+' de '+itens.length+' selecionada'+(q===1?'':'s') : '';
    el('compartilhar').textContent = noCelular ? 'Postar no Instagram' : 'Enviar no WhatsApp';
  }
  function recado(t){ el('status').textContent = t; setTimeout(sincroniza, 4000); }

  el('antes').addEventListener('click', () => andar(-1));
  el('depois').addEventListener('click', () => andar(1));
  document.addEventListener('keydown', e => {
    if(el('app').hidden) return;
    const campo = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
    if(campo && document.activeElement.type !== 'range') return;
    if(e.key === 'ArrowLeft'){ andar(-1); }
    else if(e.key === 'ArrowRight'){ andar(1); }
    else if(e.key === ' ' && !campo && itens[atual]){
      e.preventDefault(); itens[atual].sel = !itens[atual].sel; tudo();
    }
  });
  el('marcarTodas').addEventListener('click', () => { itens.forEach(i => i.sel = true); tudo(); });
  el('marcarNada').addEventListener('click', () => { itens.forEach(i => i.sel = false); tudo(); });

  el('arquivo').addEventListener('change', e => { carregar(e.target.files); e.target.value=''; });
  el('solta').addEventListener('click', () => el('arquivo').click());
  el('solta').addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' '){ e.preventDefault(); el('arquivo').click(); } });
  ['dragenter','dragover'].forEach(t => el('solta').addEventListener(t, e => { e.preventDefault(); el('solta').classList.add('on'); }));
  ['dragleave','drop'].forEach(t => el('solta').addEventListener(t, e => { e.preventDefault(); el('solta').classList.remove('on'); }));
  el('solta').addEventListener('drop', e => carregar(e.dataTransfer.files));
  document.addEventListener('paste', e => { if(e.clipboardData && e.clipboardData.files && e.clipboardData.files.length) carregar(e.clipboardData.files); });

  el('corteTopo').addEventListener('input', () => { const it=itens[atual]; if(it){ it.corte=+el('corteTopo').value; it.certo=true; } tudo(); });
  el('corteBase').addEventListener('input', () => { const it=itens[atual]; if(it) it.corteBase=+el('corteBase').value; tudo(); });
  el('legenda').addEventListener('input', () => { const it=itens[atual]; if(it) it.legenda=el('legenda').value; tudo(); });
  el('legOutro').addEventListener('click', () => { el('legenda').focus(); el('legenda').select(); });
  document.querySelectorAll('[data-leg]').forEach(b => b.onclick = () => {
    el('legenda').value = b.dataset.leg;
    const it = itens[atual]; if(it) it.legenda = b.dataset.leg;
    tudo();
  });
  document.querySelectorAll('[data-fundo]').forEach(b => b.onclick = () => {
    const it = itens[atual]; if(it) it.fundo = b.dataset.fundo;
    document.querySelectorAll('[data-fundo]').forEach(o => o.setAttribute('aria-pressed', String(o===b)));
    tudo();
  });
  document.querySelectorAll('[data-fmt]').forEach(b => b.onclick = () => {
    fmt = b.dataset.fmt;
    document.querySelectorAll('[data-fmt]').forEach(o => o.setAttribute('aria-pressed', String(o===b)));
    tudo();
  });
  document.querySelectorAll('[data-visao]').forEach(b => b.onclick = () => {
    visao = b.dataset.visao;
    document.querySelectorAll('[data-visao]').forEach(o => o.setAttribute('aria-pressed', String(o===b)));
    tudo();
  });

  /* ---------- salvar ---------- */
  const limpo = s => (s||'exame').replace(/\.[^.]+$/,'').replace(/[^\w-]+/g,'-').slice(0,28) || 'exame';
  function entregar(nome, blob){
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nome; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const paraBlob = it => new Promise(r => renderizar(it).toBlob(r, 'image/png'));
  const nomeDe = (it, i) => 'digitalx-'+fmt+'-'+String(i+1).padStart(2,'0')+'-'+limpo(it.nome)+'.png';

  el('baixarUma').addEventListener('click', async () => {
    const it = itens[atual]; if(!it) return;
    const b = await paraBlob(it);
    if(!b){ recado('Não consegui gerar o PNG.'); return; }
    entregar(nomeDe(it, atual), b); recado('Baixada.');
  });

  el('compartilhar').hidden = false;
  el('comoPostar').hidden = noCelular;

  el('compartilhar').addEventListener('click', async () => {
    const it = itens[atual]; if(!it) return;

    if(noCelular){
      const b = await paraBlob(it);
      if(!b){ recado('Não consegui gerar o PNG.'); return; }
      try{
        await navigator.share({ files:[ new File([b], nomeDe(it, atual), { type:'image/png' }) ] });
      }catch(e){
        if(e && e.name !== 'AbortError') recado('O compartilhamento não abriu. Use o botão de baixar.');
      }
      return;
    }

    // A aba precisa ser aberta aqui, no clique: aberta depois do await o
    // navegador trata como pop-up e bloqueia.
    const aba = window.open('', '_blank');
    const b = await paraBlob(it);
    if(!b){ if(aba) aba.close(); recado('Não consegui gerar o PNG.'); return; }
    entregar(nomeDe(it, atual), b);
    // No PC a arte vai pro WhatsApp e a pessoa publica pelo celular. Anexar como
    // Documento, e nao como foto: como foto o WhatsApp recomprime e a radiografia
    // perde definicao.
    if(aba) aba.location = 'https://web.whatsapp.com/';
    else recado('Baixada. O navegador bloqueou a aba — abra o WhatsApp à mão.');
  });

  el('baixarPng').addEventListener('click', async () => {
    const quais = itens.map((it,i) => ({it,i})).filter(x => x.it.sel);
    if(!quais.length) return;
    el('baixarPng').disabled = true;
    for(let k = 0; k < quais.length; k++){
      el('status').textContent = 'Baixando '+(k+1)+' de '+quais.length+'…';
      const b = await paraBlob(quais[k].it);
      if(b) entregar(nomeDe(quais[k].it, quais[k].i), b);
      await espera(350);   // o navegador recusa downloads disparados rapido demais
    }
    recado(quais.length+' artes baixadas.');
  });

  el('baixarZip').addEventListener('click', async () => {
    const quais = itens.map((it,i) => ({it,i})).filter(x => x.it.sel);
    if(!quais.length) return;
    el('baixarZip').disabled = true;
    const arquivos = [];
    for(let k = 0; k < quais.length; k++){
      el('status').textContent = 'Gerando '+(k+1)+' de '+quais.length+'…';
      const b = await paraBlob(quais[k].it);
      if(b) arquivos.push({ nome: nomeDe(quais[k].it, quais[k].i).replace(/^digitalx-\w+-/,''),
                            dados: new Uint8Array(await b.arrayBuffer()) });
    }
    entregar('digitalx-'+fmt+'-'+arquivos.length+'-artes.zip', zip(arquivos));
    recado(arquivos.length+' artes num zip.');
  });

  if(document.fonts && document.fonts.ready) document.fonts.ready.then(tudo);
  tudo();
}
