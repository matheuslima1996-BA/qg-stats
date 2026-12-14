/* Liga a página ao Supabase (login com e-mail e senha + banco de dados).
   Expõe window.claude.use("user") e window.claude.use("db") com a interface que o app usa. */
(function(){
  const url = window.SUPABASE_URL, key = window.SUPABASE_KEY;
  const ready = url && key && !String(url).includes('COLE_AQUI') && window.supabase;
  const sb = ready ? window.supabase.createClient(url, key) : null;
  const admins = (window.ADMIN_EMAILS || []).map(e => String(e).toLowerCase());

  /* ---------- Tela de login ---------- */
  const recovering = /type=recovery/.test(location.hash);
  const trMsg = e => { const m = String(e && e.message || e);
    if(/Invalid login/i.test(m)) return 'Tag ou senha incorretas.';
    if(/already registered/i.test(m)) return 'Esse e-mail já tem conta. Use a aba Entrar.';
    if(/Email not confirmed/i.test(m)) return 'A confirmação de e-mail está ligada no Supabase. Peça ao Mattz para desligar.';
    if(/at least 6/i.test(m)) return 'A senha precisa ter pelo menos 6 caracteres.';
    if(/rate limit|too many/i.test(m)) return 'Muitas tentativas. Espere alguns minutos e tente de novo.';
    if(/signups not allowed|Signups not allowed/i.test(m)) return 'Novos cadastros estão fechados. Peça ao Mattz para liberar.';
    return 'Erro: ' + m; };
  const EYE = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  let gmode = 'in';
  function gate(msg, mode){
    if(mode) gmode = mode;
    if(gmode === 'up' || gmode === 'forgot') gmode = 'in';
    let el = document.getElementById('fbGate');
    if(!el){
      el = document.createElement('div'); el.id = 'fbGate';
      el.innerHTML =
        '<div class="lg-field" id="lgField"></div>'+
        '<div class="lg-grid">'+
          '<section class="lg-brand">'+
            '<div class="lg-logo"><img src="img/logo.png" alt="Logo do time Tazmaniacs"></div>'+
            '<span class="lg-kick">Redondo dos Taz</span>'+
            '<h1>Painel do <b>time</b></h1>'+
            '<p class="lg-lead">Nota de cada partida, evolução de cada jogador, dicas de treino e avaliação anônima entre a gente.</p>'+
          '</section>'+
          '<form class="lg-card" id="sbForm" novalidate>'+
            '<div class="lg-tabs" role="tablist"><button type="button" role="tab" data-gm="in">Entrar</button><button type="button" role="tab" data-gm="up">Criar conta</button></div>'+
            '<h2 class="lg-title" id="sbTitle"></h2>'+
            '<label class="lg-f" id="fEmail"><span id="sbEmailL">Usuário ou e-mail</span><input id="sbEmail" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ex.: tony"></label>'+
            '<label class="lg-f" id="fPass">Senha<span class="lg-pw"><input id="sbPass" type="password" autocomplete="current-password" placeholder="Mínimo 6 caracteres"><button type="button" class="lg-eye" data-eye="sbPass" aria-label="Mostrar senha">'+EYE+'</button></span></label>'+
            '<label class="lg-f" id="fPass2">Repita a senha<span class="lg-pw"><input id="sbPass2" type="password" autocomplete="new-password" placeholder="Igual à de cima"><button type="button" class="lg-eye" data-eye="sbPass2" aria-label="Mostrar senha">'+EYE+'</button></span></label>'+
            '<label class="lg-f" id="fPlayer">Quem é você no time?<select id="sbPlayer"><option value="">Carregando…</option></select></label>'+
            '<p class="lg-msg" id="sbMsg" role="status"></p>'+
            '<button class="lg-go" type="submit" id="sbGo"></button>'+
            '<div class="lg-links"><button type="button" class="lg-link" id="sbForgot">Esqueci minha senha</button><button type="button" class="lg-link" id="sbBack">Voltar para o login</button><button type="button" class="lg-link" id="sbSkip">Não sou jogador, só acompanho</button></div>'+
            '<p class="lg-foot">Ainda não tem login ou esqueceu a senha? Fale com o admin do time.</p>'+
          '</form>'+
        '</div>'+
        '<div class="lg-hud"><div class="lg-hudtxt"><b>Aquecimento de mira</b><span id="hudTxt"></span><i id="hudBar"></i></div><button type="button" id="hudGo">Aquecer a mira</button></div>';
      document.body.appendChild(el);
      if(window.redondoGateFx) try{ window.redondoGateFx(el); }catch(e){}
      const $g = id => document.getElementById(id);
      el.addEventListener('click', e => {
        const t = e.target.closest('[data-gm]'); if(t){ gate('', t.dataset.gm); return; }
        const eye = e.target.closest('[data-eye]'); if(eye){ const i = $g(eye.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password'; eye.setAttribute('aria-label', i.type === 'password' ? 'Mostrar senha' : 'Esconder senha'); return; }
        if(e.target.id === 'sbForgot'){ gate('', 'forgot'); return; }
        if(e.target.id === 'sbBack'){ gate('', 'in'); return; }
        if(e.target.id === 'sbSkip'){ try{ localStorage.setItem('taz.skipwho.' + (user && user.id || pendUid), '1'); }catch(_){} whoDone && whoDone(); return; }
      });
      $g('sbForm').addEventListener('submit', async e => {
        e.preventDefault(); if(!sb) return;
        const ident = $g('sbEmail').value.trim(), email = ident.includes('@') ? ident : (ident ? ((window.USER_ALIASES || {})[ident.toLowerCase()] || ident.toLowerCase() + '@' + USER_DOMAIN) : ''), pass = $g('sbPass').value, pass2 = $g('sbPass2').value;
        const say = (t, ok) => { const m = $g('sbMsg'); m.textContent = t; m.classList.toggle('ok', !!ok); };
        const go = $g('sbGo'); const busy = b => { go.disabled = b; };
        const player = $g('sbPlayer').value;
        if(gmode === 'who'){ if(!player){ say('Escolha quem você é.'); return; } busy(true); say('Salvando…', true);
          const {error} = await sb.rpc('team_claim', {p_name: player}); busy(false);
          if(error){ say(trMsg(error).replace(/^Erro: /, '')); loadFree(); } else whoDone && whoDone(); return; }
        if((gmode === 'up') && freeCount > 0 && !player){ say('Escolha quem você é no time.'); $g('sbPlayer').focus(); return; }
        if(gmode === 'in' && !ident){ say('Digite sua tag do CS.'); $g('sbEmail').focus(); return; }
        if((gmode === 'up' || gmode === 'forgot') && (!ident.includes('@') || !/^\S+@\S+\.\S+$/.test(email))){ say(gmode === 'forgot' && ident && !ident.includes('@') ? 'Contas com nome de usuário não recebem e-mail. Peça ao Mattz para zerar sua senha.' : 'Digite um e-mail válido.'); $g('sbEmail').focus(); return; }
        if(gmode === 'first' && pass === '123456'){ say('Escolha uma senha diferente da padrão.'); $g('sbPass').focus(); return; }
        if((gmode === 'in' || gmode === 'up' || gmode === 'reset' || gmode === 'first') && pass.length < 6){ say('A senha precisa ter pelo menos 6 caracteres.'); $g('sbPass').focus(); return; }
        if((gmode === 'up' || gmode === 'reset' || gmode === 'first') && pass !== pass2){ say('As duas senhas não são iguais.'); $g('sbPass2').focus(); return; }
        busy(true);
        try{
          if(gmode === 'in'){ say('Entrando…', true); const {error} = await sb.auth.signInWithPassword({email, password: pass}); if(error) say(trMsg(error)); }
          else if(gmode === 'up'){ say('Criando conta…', true); const {data, error} = await sb.auth.signUp({email, password: pass, options: {data: player ? {player} : {}}});
            if(error) say(trMsg(error)); else if(!data.session) say('Conta criada, mas o Supabase pediu confirmação por e-mail. Confira sua caixa de entrada.', true); }
          else if(gmode === 'forgot'){ say('Enviando…', true); const {error} = await sb.auth.resetPasswordForEmail(email, {redirectTo: location.origin + location.pathname});
            if(error) say(trMsg(error)); else say('Se esse e-mail tiver conta, chega um link para criar uma senha nova. Olhe também o spam.', true); }
          else if(gmode === 'reset' || gmode === 'first'){ say('Salvando…', true); const {error} = await sb.auth.updateUser(gmode === 'first' ? {password: pass, data: {must_change: false}} : {password: pass});
            if(error) say(/different from the old|same/i.test(error.message || '') ? 'A senha nova precisa ser diferente da atual.' : trMsg(error)); else { if(gmode === 'reset') history.replaceState(null, '', location.pathname); say('Senha trocada!', true); setTimeout(() => { resetDone && resetDone(); }, 600); } }
        } finally { busy(false); }
      });
    }
    const T = {in:['Entrar no painel','Entrar'], up:['Criar sua conta','Criar conta'], forgot:['Recuperar senha','Enviar link'], reset:['Escolha uma senha nova','Salvar nova senha'], who:['Quem é você no time?','Confirmar'], first:['Primeiro acesso: crie sua senha','Salvar e entrar']}[gmode];
    const $g = id => document.getElementById(id);
    $g('sbTitle').textContent = T[0]; $g('sbGo').textContent = T[1];
    el.querySelectorAll('[data-gm]').forEach(b => b.setAttribute('aria-selected', b.dataset.gm === gmode));
    el.querySelector('.lg-tabs').hidden = true;
    $g('fEmail').hidden = gmode === 'reset' || gmode === 'who' || gmode === 'first';
    $g('sbEmailL').textContent = 'Tag do CS'; $g('sbEmail').placeholder = 'ex.: Mattz';
    $g('fPass').hidden = gmode === 'forgot' || gmode === 'who';
    $g('fPlayer').hidden = !(gmode === 'up' || gmode === 'who'); if(gmode === 'up' || gmode === 'who') loadFree();
    $g('sbSkip').hidden = gmode !== 'who';
    $g('fPass2').hidden = !(gmode === 'up' || gmode === 'reset' || gmode === 'first');
    $g('sbPass').autocomplete = gmode === 'in' ? 'current-password' : 'new-password';
    $g('sbForgot').hidden = true; $g('sbBack').hidden = gmode !== 'forgot';
    const m = $g('sbMsg'); m.textContent = msg || (gmode === 'forgot' ? 'Digite o e-mail da sua conta.' : gmode === 'first' ? 'Sua conta foi criada com a senha padrão. Escolha uma senha só sua para continuar.' : gmode === 'who' ? 'Sua conta ainda não está ligada a um jogador. Escolha uma vez só: suas avaliações saem por ela.' : ''); m.classList.toggle('info', !msg && (gmode === 'who' || gmode === 'forgot' || gmode === 'first')); m.classList.remove('ok');
    const ft = el.querySelector('.lg-foot'); if(ft) ft.hidden = gmode !== 'in' && gmode !== 'up';
    if(!ready){ m.textContent = 'Falta configurar o Supabase em js/supabase-config.js.'; $g('sbGo').disabled = true; }
  }
  const USER_DOMAIN = 'tazmaniacs.example';
  let pwDone = false;
  let resetDone = null, whoDone = null, pendUid = '', freeCount = 0;
  async function loadFree(){
    const sel = document.getElementById('sbPlayer'); if(!sel || !sb) return;
    const {data, error} = await sb.rpc('team_free_names');
    const list = !error && Array.isArray(data) ? data : [];
    freeCount = list.length;
    sel.innerHTML = list.length ? '<option value="">Escolha seu nome</option>' + list.map(n => '<option>' + n + '</option>').join('')
      : '<option value="">' + (error ? 'Lista indisponível' : 'Todos os jogadores já têm conta') + '</option>';
  }
  const ungate = () => { const el = document.getElementById('fbGate'); if(el) el.remove(); };

  let user = null;
  const signedIn = new Promise(resolve => {
    if(!ready){ document.addEventListener('DOMContentLoaded', () => gate('', 'in')); return; }
    let resolved = false;
    const finish = s => { user = s.user; ungate(); resolved = true; resolve(s.user); };
    let checking = false;
    const done = async s => {
      if(s && s.user){
        if(recovering || gmode === 'reset'){ resetDone = () => finish(s); gate('', 'reset'); return; }
        if(checking || resolved) return;
        const md = s.user.user_metadata || {};
        if(md.must_change && !pwDone){ resetDone = () => { pwDone = true; done(s); }; gate('', 'first'); return; }
        checking = true;
        let skip = false; try{ skip = localStorage.getItem('taz.skipwho.' + s.user.id) === '1'; }catch(_){}
        let mine = 'x'; if(!skip){ const r = await sb.rpc('team_my_name'); mine = r.error ? 'x' : r.data; }
        checking = false;
        if(!mine){ pendUid = s.user.id; whoDone = () => finish(s); gate('', 'who'); }
        else finish(s);
      } else gate('', 'in');
    };
    const show = f => document.body ? f() : document.addEventListener('DOMContentLoaded', f);
    sb.auth.getSession().then(({data}) => show(() => done(data.session)));
    sb.auth.onAuthStateChange((ev, s) => {
      if(ev === 'SIGNED_OUT') location.reload();
      else if(ev === 'PASSWORD_RECOVERY' && s){ show(() => { resetDone = () => { if(!resolved) finish(s); else ungate(); }; gate('', 'reset'); }); }
      else if(s && !user && !resolved && gmode !== 'reset') show(() => done(s));
    });
  });
  function addLogout(){}


  /* ---------- Banco de dados (tabela docs: col, id, data) ---------- */
  const errOf = e => ({ code: (e && (e.code === '42501' || e.code === 'P0001' || /row-level security/i.test(e.message||''))) ? 'invalid_argument' : 'unavailable', message: String(e && e.message || e) });
  const listeners = {};           // col -> Set(callback)
  const cache = {};               // col -> rows
  async function refresh(col){
    const {data, error} = await sb.from('docs').select('id,data').eq('col', col);
    if(error){ (listeners[col]||[]).forEach(l => l.err && l.err(errOf(error))); return; }
    cache[col] = data;
    (listeners[col]||[]).forEach(l => l.cb(data));
  }
  const channels = {};
  function listen(col, cb, err){
    (listeners[col] = listeners[col] || new Set());
    const l = {cb, err}; listeners[col].add(l);
    if(!channels[col]){
      channels[col] = sb.channel('docs-' + col)
        .on('postgres_changes', {event:'*', schema:'public', table:'docs', filter:'col=eq.' + col}, () => refresh(col))
        .subscribe();
      setInterval(() => refresh(col), 30000);   // garantia caso o tempo real caia
    }
    if(cache[col]) cb(cache[col]); refresh(col);
    return () => listeners[col].delete(l);
  }
  const meta = {fromCache:false, hasPendingWrites:false};
  const snapOf = (id, row) => ({ id, exists: !!row, data: () => row ? row.data : undefined, metadata: meta });
  const split = path => { const i = path.indexOf('/'); return [path.slice(0, i), path.slice(i + 1)]; };
  async function write(col, id, data){
    const {error} = await sb.from('docs').upsert({col, id, data, updated_at: new Date().toISOString()});
    if(error) throw errOf(error);
    await refresh(col);
  }

  const dbApi = {
    doc: path => { const [col, id] = split(path); return {
      id, path,
      get: async () => { const {data} = await sb.from('docs').select('id,data').eq('col', col).eq('id', id).maybeSingle(); return snapOf(id, data); },
      set: d => write(col, id, d),
      update: async d => { const {data, error} = await sb.from('docs').select('data').eq('col', col).eq('id', id).maybeSingle();
        if(error) throw errOf(error); if(!data) throw {code:'invalid_argument', message:'documento não existe'};
        return write(col, id, {...data.data, ...d}); },
      delete: async () => { const {error} = await sb.from('docs').delete().eq('col', col).eq('id', id); if(error) throw errOf(error); await refresh(col); },
      onSnapshot: (next, err) => listen(col, rows => next(snapOf(id, rows.find(r => r.id === id))), err)
    }; },
    collection: col => ({
      path: col,
      get: async () => { await refresh(col); const rows = cache[col] || []; return {docs: rows.map(r => snapOf(r.id, r)), size: rows.length, empty: !rows.length}; },
      onSnapshot: (next, err) => listen(col, rows => next({docs: rows.map(r => snapOf(r.id, r)), size: rows.length, empty: !rows.length, metadata: meta}), err)
    })
  };

  /* Logos (Supabase Storage, bucket "logos") e lista de admins */
  window.redondoLogoUrl = (slug, ver) => url + '/storage/v1/object/public/logos/' + encodeURIComponent(slug) + '.png?v=' + encodeURIComponent(ver);
  window.redondoUpload = async (slug, blob) => { const {error} = await sb.storage.from('logos').upload(slug + '.png', blob, {upsert:true, contentType:'image/png', cacheControl:'60'}); if(error) throw error; };
  window.redondoRemoveLogo = async slug => { const {error} = await sb.storage.from('logos').remove([slug + '.png']); if(error) throw error; };
  window.redondoAvatarUrl = (uid, ver) => url + '/storage/v1/object/public/avatars/' + encodeURIComponent(uid) + '.png?v=' + encodeURIComponent(ver);
  window.redondoUploadAvatar = async blob => { if(!user) throw new Error('não logado'); const {error} = await sb.storage.from('avatars').upload(user.id + '.png', blob, {upsert:true, contentType:'image/png', cacheControl:'60'}); if(error) throw error; };
  window.redondoSb = sb;
  window.redondoSignOut = () => sb.auth.signOut();
  window.redondoEmail = () => user ? user.email : '';
  window.redondoTag = em => String(em || '').replace('@' + 'tazmaniacs.example', '');
  window.redondoTagEmail = tag => String(tag || '').trim().toLowerCase() + '@tazmaniacs.example';
  window.redondoAdmins = {
    list: async () => { const {data, error} = await sb.from('admins').select('email').order('email'); if(error) throw error; return data.map(r => r.email); },
    add: async email => { const {error} = await sb.from('admins').insert({email: String(email).toLowerCase()}); if(error) throw error; },
    remove: async email => { const {error} = await sb.from('admins').delete().eq('email', email); if(error) throw error; }
  };

  window.claude = {
    use: async name => {
      if(!ready) return null;
      const u = await signedIn;
      if(name === 'db') return dbApi;
      if(name === 'user') return {
        id: async () => u.id,
        isOwner: async () => { const {data, error} = await sb.rpc('is_admin'); return error ? admins.includes(String(u.email || '').toLowerCase()) : !!data; },
        can: async () => true,
        profiles: async ids => Object.fromEntries(ids.map(id => [id, {name: ''}]))
      };
      return null;
    }
  };
})();
