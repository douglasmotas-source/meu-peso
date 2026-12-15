/* Os apps mudaram de endereço: de /meu-peso/ para /meusapps/.
   No iPhone, cada app da Tela de Início guarda os próprios dados, então o app instalado
   no endereço antigo precisa levar os dados uma vez. Esta página faz isso. */
(function () {
  const NOVO = 'https://douglasmotas-source.github.io/meusapps/';
  const APPS = {
    peso: { nome: 'Meu peso', pasta: 'peso/', chave: 'meupeso.v1', cor: '#00a86b',
      tem: d => d && d.entries && Object.keys(d.entries).length,
      resumo: d => { const n = Object.keys(d.entries).length; return `${n} ${n === 1 ? 'pesagem' : 'pesagens'}`; },
      copia: d => [{ nome: `meu-peso-${hoje()}.json`, dados: { app: 'meu-peso', v: 1, exportado: new Date().toISOString(), ...d } }],
      onde: 'toque na balança no topo e depois em <b>Restaurar cópia</b>' },
    levelup: { nome: 'LevelUp', pasta: 'levelup/', chave: 'levelup.v1', cor: '#1B2A4A',
      tem: d => d && Array.isArray(d.workouts) && (d.workouts.length || (d.exercises || []).length),
      resumo: d => `${d.workouts.length} ${d.workouts.length === 1 ? 'treino' : 'treinos'}`,
      copia: d => [{ nome: `levelup-${hoje()}.json`, dados: d }],
      onde: 'deslize da borda direita, toque em <b>Backup</b> e depois em <b>Restaurar cópia</b>' },
    cofrinho: { nome: 'Cofrinho', pasta: 'cofrinho/', chave: 'cofrinho-v2', cor: '#2F7D6B',
      tem: d => d && d.boxes && Object.keys(d.boxes).length,
      resumo: d => `${Object.keys(d.boxes).length} ${Object.keys(d.boxes).length === 1 ? 'cofrinho' : 'cofrinhos'}`,
      copia: d => Object.values(d.boxes).filter(b => !b.sync).map(b => ({ nome: `cofrinho-${slug(b.name || 'meu')}-${hoje()}.json`, dados: { app: 'cofrinho', v: 2, name: b.name, movs: b.movs, metas: b.metas } })),
      links: d => Object.values(d.boxes).filter(b => b.sync).map(b => ({ nome: b.name || 'Cofrinho', url: NOVO + 'cofrinho/?c=' + encodeURIComponent(b.id) })),
      onde: 'toque no porquinho, em <b>+ Novo</b> e depois em <b>Criar a partir de uma cópia</b>' },
    financas: { nome: 'Finanças', pasta: 'financas/', chave: 'financas-v1', cor: '#0F3D33',
      tem: () => false, resumo: () => '', copia: () => [], onde: '' },
  };
  const qual = document.body.dataset.app, A = APPS[qual], url = NOVO + A.pasta;
  const hoje = () => new Date().toISOString().slice(0, 10);
  const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '');
  let d = null; try { d = JSON.parse(localStorage.getItem(A.chave)); } catch (e) {}
  const instalado = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const temDados = A.tem(d);
  const precisaLevar = temDados && instalado && iphone;
  document.documentElement.style.setProperty('--c', A.cor);
  document.title = A.nome + ' mudou de endereço';
  const links = temDados && A.links ? A.links(d) : [];
  const copias = precisaLevar ? A.copia(d) : [];
  let h = `<h1>${A.nome} mudou de endereço</h1><p>Agora todos os apps ficam em <b>meusapps</b>. Nada foi apagado.</p>`;
  if (!precisaLevar) {
    h += `<p>${temDados ? 'Seus dados vão junto automaticamente neste aparelho.' : ''}</p><a class="btn" href="${links.length ? links[0].url : url}">Abrir o ${A.nome} novo</a>`;
    if (instalado) h += `<p class="m">Depois de abrir, adicione à Tela de Início de novo e apague o ícone antigo.</p>`;
  } else {
    h += `<p>Neste iPhone o app novo começa vazio. Leve os dados (${A.resumo(d)}) em ${copias.length ? 3 : 2} passos:</p><ol>`;
    if (copias.length) h += `<li><b>Guarde a cópia dos dados.</b> Escolha "Salvar em Arquivos".<div id="cps">${copias.map((c, i) => `<button class="btn" data-i="${i}">Guardar cópia${copias.length > 1 ? ' ' + (i + 1) : ''}</button>`).join('')}</div></li>`;
    h += `<li><b>Abra o app novo no Safari</b> e adicione à Tela de Início (Compartilhar › Adicionar à Tela de Início).<button class="btn sec" id="cp">Copiar o endereço novo</button><small>${url}</small></li>`;
    if (copias.length) h += `<li><b>No app novo</b>, ${A.onde} e escolha o arquivo que você guardou.</li>`;
    h += `</ol>`;
    if (links.length) h += `<p>Cofrinhos sincronizados voltam pelo código. No app novo, toque em <b>Já tenho um código</b>:</p><ul>${links.map(l => `<li>${l.nome}: <b>${new URL(l.url).searchParams.get('c')}</b></li>`).join('')}</ul>`;
    h += `<p class="m">Quando tudo estiver no app novo, apague este ícone antigo.</p>`;
  }
  document.getElementById('m').innerHTML = h;
  document.querySelectorAll('#cps [data-i]').forEach(b => b.onclick = async () => {
    const c = copias[+b.dataset.i];
    const blob = new Blob([JSON.stringify(c.dados, null, 1)], { type: 'application/json' });
    const file = new File([blob], c.nome, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: c.nome }); b.textContent = 'Cópia guardada'; return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = c.nome; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    b.textContent = 'Cópia guardada';
  });
  const cp = document.getElementById('cp');
  if (cp) cp.onclick = () => { navigator.clipboard.writeText(url).then(() => { cp.textContent = 'Endereço copiado'; }, () => {}); };
})();
