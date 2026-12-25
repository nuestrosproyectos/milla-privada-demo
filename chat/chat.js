/* Chat comercial de Milla Privada. Se carga en todas las páginas con <script src="/chat/chat.js" defer>.
   Solo aparece si /chat/chat.php?estado=1 dice que está activo (hay clave de Claude en el servidor). */
(function () {
  'use strict';
  if (window.__mpChat) return; window.__mpChat = 1;

  var L = (document.documentElement.lang || 'es').slice(0, 2);
  var D = {
    es: { t: 'Asesor Milla Privada', s: 'Asistente con IA · te responde al momento', hola: '¡Hola! Soy el asesor de Milla Privada. Te ayudo a elegir coche, te digo el precio exacto y te dejo la reserva hecha en un minuto. ¿Para qué ocasión lo buscas?',
      ph: 'Escribe tu mensaje…', env: 'Enviar', abrir: 'Abrir el chat', cerrar: 'Cerrar el chat', esc: 'Escribiendo…',
      chips: ['Recomiéndame un coche', '¿Qué necesito para alquilar?', 'Precios y fianza', 'Rutas con instructor'],
      aviso: 'Asistente con IA. Al escribir aceptas la <a href="{p}">política de privacidad</a>. El equipo confirma cada reserva.',
      wa: 'Enviar también por WhatsApp', waf: 'Escribir por WhatsApp', err: 'Ahora mismo no puedo responder. Escríbenos por WhatsApp y te atendemos enseguida.',
      red: 'No se ha podido enviar. Revisa la conexión y vuelve a intentarlo.', lim: 'Has enviado muchos mensajes seguidos. Espera un momento o escríbenos por WhatsApp.',
      largo: 'Esta conversación ya es muy larga. Para seguir, escríbenos por WhatsApp.', okr: 'Tu solicitud ya está enviada al equipo. Si quieres ir más rápido, mándala también por WhatsApp.', nuevo: 'Nueva conversación', teaser: '¿Te ayudo a elegir coche?' },
    en: { t: 'Milla Privada Advisor', s: 'AI assistant · instant replies', hola: 'Hi! I\'m the Milla Privada advisor. I\'ll help you pick a car, give you the exact price and have your booking request sent in a minute. What\'s the occasion?',
      ph: 'Type your message…', env: 'Send', abrir: 'Open chat', cerrar: 'Close chat', esc: 'Typing…',
      chips: ['Recommend me a car', 'What do I need to rent?', 'Prices and deposit', 'Guided driving tours'],
      aviso: 'AI assistant. By writing you accept the <a href="{p}">privacy policy</a>. Our team confirms every booking.',
      wa: 'Also send via WhatsApp', waf: 'Message us on WhatsApp', err: 'I can\'t reply right now. Message us on WhatsApp and we\'ll help you straight away.',
      red: 'Couldn\'t send. Check your connection and try again.', lim: 'You\'ve sent a lot of messages in a row. Wait a moment or message us on WhatsApp.',
      largo: 'This conversation is very long. To continue, message us on WhatsApp.', okr: 'Your request has been sent to our team. To speed things up, you can also send it via WhatsApp.', nuevo: 'New conversation', teaser: 'Need help choosing a car?' },
    pt: { t: 'Consultor Milla Privada', s: 'Assistente com IA · responde de imediato', hola: 'Olá! Sou o consultor da Milla Privada. Ajudo-o a escolher o carro, digo-lhe o preço exato e deixo o pedido de reserva enviado num minuto. Para que ocasião procura?',
      ph: 'Escreva a sua mensagem…', env: 'Enviar', abrir: 'Abrir o chat', cerrar: 'Fechar o chat', esc: 'A escrever…',
      chips: ['Recomende-me um carro', 'O que preciso para alugar?', 'Preços e caução', 'Rotas com instrutor'],
      aviso: 'Assistente com IA. Ao escrever aceita a <a href="{p}">política de privacidade</a>. A equipa confirma cada reserva.',
      wa: 'Enviar também por WhatsApp', waf: 'Escrever por WhatsApp', err: 'Neste momento não consigo responder. Escreva-nos por WhatsApp e atendemos de imediato.',
      red: 'Não foi possível enviar. Verifique a ligação e tente novamente.', lim: 'Enviou muitas mensagens seguidas. Aguarde um momento ou escreva-nos por WhatsApp.',
      largo: 'Esta conversa já é muito longa. Para continuar, escreva-nos por WhatsApp.', okr: 'O seu pedido já foi enviado à equipa. Para ser mais rápido, envie-o também por WhatsApp.', nuevo: 'Nova conversa', teaser: 'Ajudo-o a escolher o carro?' },
    de: { t: 'Milla Privada Berater', s: 'KI-Assistent · antwortet sofort', hola: 'Hallo! Ich bin der Berater von Milla Privada. Ich helfe Ihnen bei der Wahl des Autos, nenne Ihnen den genauen Preis und sende Ihre Buchungsanfrage in einer Minute ab. Für welchen Anlass suchen Sie?',
      ph: 'Ihre Nachricht…', env: 'Senden', abrir: 'Chat öffnen', cerrar: 'Chat schließen', esc: 'Schreibt…',
      chips: ['Empfehlen Sie mir ein Auto', 'Was brauche ich zum Mieten?', 'Preise und Kaution', 'Geführte Touren'],
      aviso: 'KI-Assistent. Mit Ihrer Nachricht akzeptieren Sie die <a href="{p}">Datenschutzerklärung</a>. Unser Team bestätigt jede Buchung.',
      wa: 'Auch per WhatsApp senden', waf: 'Per WhatsApp schreiben', err: 'Ich kann gerade nicht antworten. Schreiben Sie uns per WhatsApp, wir helfen Ihnen sofort.',
      red: 'Senden fehlgeschlagen. Prüfen Sie die Verbindung und versuchen Sie es erneut.', lim: 'Sie haben viele Nachrichten hintereinander gesendet. Warten Sie kurz oder schreiben Sie uns per WhatsApp.',
      largo: 'Dieses Gespräch ist sehr lang. Schreiben Sie uns bitte per WhatsApp weiter.', okr: 'Ihre Anfrage ist bei unserem Team eingegangen. Für eine schnellere Antwort senden Sie sie auch per WhatsApp.', nuevo: 'Neues Gespräch', teaser: 'Darf ich Ihnen bei der Wahl helfen?' },
    fr: { t: 'Conseiller Milla Privada', s: 'Assistant IA · répond immédiatement', hola: 'Bonjour ! Je suis le conseiller de Milla Privada. Je vous aide à choisir la voiture, je vous donne le prix exact et j\'envoie votre demande de réservation en une minute. Pour quelle occasion ?',
      ph: 'Écrivez votre message…', env: 'Envoyer', abrir: 'Ouvrir le chat', cerrar: 'Fermer le chat', esc: 'En train d\'écrire…',
      chips: ['Conseillez-moi une voiture', 'Que faut-il pour louer ?', 'Prix et caution', 'Circuits avec instructeur'],
      aviso: 'Assistant IA. En écrivant, vous acceptez la <a href="{p}">politique de confidentialité</a>. Notre équipe confirme chaque réservation.',
      wa: 'Envoyer aussi par WhatsApp', waf: 'Écrire sur WhatsApp', err: 'Je ne peux pas répondre pour le moment. Écrivez-nous sur WhatsApp, nous vous répondons tout de suite.',
      red: 'Envoi impossible. Vérifiez la connexion et réessayez.', lim: 'Vous avez envoyé beaucoup de messages d\'affilée. Patientez un instant ou écrivez-nous sur WhatsApp.',
      largo: 'Cette conversation est très longue. Pour continuer, écrivez-nous sur WhatsApp.', okr: 'Votre demande a bien été envoyée à notre équipe. Pour aller plus vite, envoyez-la aussi par WhatsApp.', nuevo: 'Nouvelle conversation', teaser: 'Je vous aide à choisir ?' }
  };
  if (!D[L]) L = 'es';
  var T = D[L];
  var PRE = L === 'es' ? '' : '/' + L;
  var WA = 'https://wa.me/34629493217';
  var K = 'mp_chat_v1';

  function guardado() { try { return JSON.parse(sessionStorage.getItem(K)) || {}; } catch (e) { return {}; } }
  function guardar(o) { try { sessionStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function deAnuncio() { try { var t = +localStorage.getItem('mp_ads'); return !!t && Date.now() - t < 30 * 864e5; } catch (e) { return false; } }
  function contar(k) {
    // Los toques en WhatsApp ya los apunta la propia página en el contador: aquí solo se avisa a Google
    if (k !== 'wa') try { var f = new FormData(); f.append('p', location.pathname); f.append('a', deAnuncio() ? '1' : '0'); f.append('k', k);
      navigator.sendBeacon ? navigator.sendBeacon('/contador-wa.php', f) : fetch('/contador-wa.php', { method: 'POST', body: f }); } catch (e) {}
    try { (window.dataLayer = window.dataLayer || []).push({ event: { chat_abre: 'chat_abierto', chat: 'chat_conversacion', chat_res: 'chat_reserva', wa: 'chat_whatsapp' }[k], chat_origen: deAnuncio() ? 'anuncio' : 'web' }); } catch (e) {}
  }

  function iniciar() {
    var st = guardado();
    var css = document.createElement('style');
    css.textContent =
      '.mpc-b{position:fixed;right:16px;bottom:16px;z-index:96;width:58px;height:58px;border-radius:50%;border:0;cursor:pointer;background:#d3202e;color:#fff;display:grid;place-items:center;box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.12) inset;transition:bottom .35s cubic-bezier(.16,1,.3,1),transform .2s,background .2s}' +
      '.mpc-b:hover{background:#e8343f;transform:scale(1.05)}.mpc-b svg{width:27px;height:27px}.mpc-b:focus-visible{outline:2px solid #f2ebdd;outline-offset:3px}' +
      '.mpc-b i{position:absolute;top:2px;right:2px;width:12px;height:12px;border-radius:50%;background:#3ddc84;border:2px solid #d3202e}' +
      '.mpc-tz{position:fixed;right:84px;z-index:96;max-width:230px;padding:10px 14px;border-radius:14px 14px 4px 14px;background:#f2ebdd;color:#151210;font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);cursor:pointer;opacity:0;transform:translateY(6px);transition:opacity .4s,transform .4s,bottom .35s}' +
      '.mpc-tz.v{opacity:1;transform:none}' +
      '.mpc-p{position:fixed;right:16px;bottom:16px;z-index:97;width:390px;height:min(620px,calc(100vh - 110px));display:flex;flex-direction:column;background:#100e0d;color:#f2ebdd;border:1px solid rgba(242,235,221,.14);border-radius:20px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.6);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;opacity:0;transform:translateY(14px) scale(.98);pointer-events:none;transition:opacity .25s,transform .35s cubic-bezier(.16,1,.3,1)}' +
      '.mpc-p.v{opacity:1;transform:none;pointer-events:auto}' +
      '.mpc-h{display:flex;align-items:center;gap:12px;padding:14px 14px 12px 18px;border-bottom:1px solid rgba(242,235,221,.1);background:linear-gradient(180deg,#1a1614,#100e0d)}' +
      '.mpc-av{width:38px;height:38px;border-radius:50%;background:#d3202e;display:grid;place-items:center;flex:none;font:600 12px/1 "JetBrains Mono",monospace;letter-spacing:.05em;color:#fff}' +
      '.mpc-h b{display:block;font:400 21px/1.1 "Instrument Serif","Times New Roman",serif;letter-spacing:.01em}.mpc-h small{display:block;font:500 10px/1.4 "JetBrains Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:rgba(242,235,221,.6)}' +
      '.mpc-h small:before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:#3ddc84;margin-right:6px;vertical-align:1px}' +
      '.mpc-x,.mpc-n{margin-left:auto;background:none;border:0;color:#f2ebdd;opacity:.75;cursor:pointer;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;flex:none}.mpc-n{margin-left:auto}.mpc-n+.mpc-x{margin-left:0}.mpc-x:hover,.mpc-n:hover{opacity:1;background:rgba(242,235,221,.08)}' +
      '.mpc-m{flex:1;overflow-y:auto;padding:16px 14px 8px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}' +
      '.mpc-m p{margin:0;max-width:86%;padding:10px 13px;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere}' +
      '.mpc-m .yo{align-self:flex-end;background:#d3202e;color:#fff;border-bottom-right-radius:5px}' +
      '.mpc-m .el{align-self:flex-start;background:#1f1b18;border:1px solid rgba(242,235,221,.08);border-bottom-left-radius:5px}' +
      '.mpc-m .el a{color:#f2ebdd;text-decoration:underline;text-underline-offset:2px}.mpc-m strong{font-weight:650;color:#fff}' +
      '.mpc-m .info{align-self:center;max-width:94%;background:none;padding:2px 6px;color:rgba(242,235,221,.55);font-size:12px;text-align:center}' +
      '.mpc-m .info a{color:inherit}.mpc-m .esc{color:rgba(242,235,221,.6);font-style:italic}' +
      '.mpc-wa{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;background:#25d366;color:#0b2914;font-weight:650;text-decoration:none;font-size:14px}' +
      '.mpc-c{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px}.mpc-c button{font:500 13px/1.2 system-ui,-apple-system,sans-serif;color:#f2ebdd;background:rgba(242,235,221,.06);border:1px solid rgba(242,235,221,.2);border-radius:999px;padding:8px 12px;cursor:pointer}.mpc-c button:hover{border-color:#d3202e;background:rgba(211,32,46,.15)}' +
      '.mpc-f{display:flex;gap:8px;align-items:flex-end;padding:10px 12px calc(12px + env(safe-area-inset-bottom));border-top:1px solid rgba(242,235,221,.1);background:#141110}' +
      '.mpc-f textarea{flex:1;resize:none;max-height:120px;min-height:44px;padding:11px 14px;border-radius:22px;border:1px solid rgba(242,235,221,.18);background:#1f1b18;color:#f2ebdd;font:16px/1.35 system-ui,-apple-system,sans-serif;outline:none}' +
      '.mpc-f textarea:focus{border-color:rgba(242,235,221,.45)}' +
      '.mpc-f button{width:44px;height:44px;flex:none;border-radius:50%;border:0;background:#d3202e;color:#fff;cursor:pointer;display:grid;place-items:center}.mpc-f button:disabled{opacity:.45;cursor:default}' +
      '@media (max-width:600px){.mpc-p{right:0;bottom:0;width:100%;height:100%;height:100dvh;border-radius:0;border:0}.mpc-b{right:12px}.mpc-tz{display:none}}' +
      '@media (prefers-reduced-motion:reduce){.mpc-b,.mpc-p,.mpc-tz{transition:none}}';
    document.head.appendChild(css);

    var ico = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.4-5.6A8.5 8.5 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" stroke-width="2.6"/></svg>';
    var b = document.createElement('button');
    b.className = 'mpc-b'; b.type = 'button'; b.setAttribute('aria-label', T.abrir); b.innerHTML = ico + '<i></i>';
    var tz = document.createElement('div'); tz.className = 'mpc-tz'; tz.textContent = T.teaser;
    var p = document.createElement('div');
    p.className = 'mpc-p'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', T.t);
    p.innerHTML = '<div class="mpc-h"><span class="mpc-av">MP</span><div><b></b><small></small></div>' +
      '<button class="mpc-n" type="button"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>' +
      '<button class="mpc-x" type="button"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>' +
      '<div class="mpc-m" aria-live="polite"></div><div class="mpc-c"></div>' +
      '<form class="mpc-f"><textarea rows="1" maxlength="1500"></textarea><button type="submit"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>';
    p.querySelector('b').textContent = T.t; p.querySelector('small').textContent = T.s;
    p.querySelector('.mpc-x').setAttribute('aria-label', T.cerrar); p.querySelector('.mpc-n').setAttribute('aria-label', T.nuevo); p.querySelector('.mpc-n').title = T.nuevo;
    var caja = p.querySelector('.mpc-m'), chips = p.querySelector('.mpc-c'), form = p.querySelector('form'), ta = form.querySelector('textarea'), btn = form.querySelector('button');
    ta.placeholder = T.ph; ta.setAttribute('aria-label', T.ph); btn.setAttribute('aria-label', T.env);
    document.body.appendChild(tz); document.body.appendChild(b); document.body.appendChild(p);

    function esc(s) { return s.replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function formato(s) {
      var h = esc(s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/^\s*[-•*]\s+/gm, '').replace(/^#+\s*/gm, ''));
      h = h.replace(/\[([^\]]+)\]\((https:\/\/(?:millaprivada\.com|wa\.me)\/[^\s)]*)\)/g, '<a href="$2">$1</a>');
      return h.replace(/(^|[\s(])(https:\/\/(?:millaprivada\.com|wa\.me)\/[^\s<)]*[^\s<).,;:!?])/g, '$1<a href="$2">$2</a>');
    }
    function burbuja(cls, html) { var e = document.createElement('p'); e.className = cls; e.innerHTML = html; caja.appendChild(e); caja.scrollTop = caja.scrollHeight; return e; }
    function botonWA(url, txt) {
      var a = document.createElement('a'); a.className = 'mpc-wa'; a.href = url; a.target = '_blank'; a.rel = 'noopener';
      a.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7a11.6 11.6 0 0 1-4.5-4c-.4-.6-1-1.6-1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.1-.2.3 0 .5.1.3.6 1.1 1.4 1.8 1 .9 1.8 1.1 2 1.2.3.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l1.9.9c.3.1.4.2.5.3.1.2.1.8-.2 1.4z"/></svg>';
      a.appendChild(document.createTextNode(txt)); caja.appendChild(a); caja.scrollTop = caja.scrollHeight;
      a.addEventListener('click', function () { contar('wa'); });
    }
    function pintar() {
      caja.innerHTML = '';
      burbuja('info', T.aviso.replace('{p}', PRE + '/politica-privacidad/'));
      burbuja('el', esc(T.hola));
      (st.h || []).forEach(function (m) {
        if (m.r === 'wa') botonWA(m.u, m.x || T.wa); else burbuja(m.r === 'u' ? 'yo' : (m.r === 'i' ? 'info' : 'el'), m.r === 'u' ? esc(m.t) : formato(m.t));
      });
      chips.innerHTML = '';
      if (!(st.h || []).length) T.chips.forEach(function (c) {
        var x = document.createElement('button'); x.type = 'button'; x.textContent = c;
        x.addEventListener('click', function () { enviar(c); }); chips.appendChild(x);
      });
    }
    function anotar(m) { st.h = st.h || []; st.h.push(m); guardar(st); }

    var ocupado = false;
    // Las respuestas llegan como varios mensajes cortos, con una pausa de "escribiendo…" entre ellos
    function trozos(t) { return String(t).split(/\n\s*\n/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 4); }
    function final(d) {
      (d.acciones || []).forEach(function (a) { if (a.tipo === 'whatsapp') { botonWA(a.url, T.wa); anotar({ r: 'wa', u: a.url }); } });
      if (d.reserva && !st.reservado) { st.reservado = 1; contar('chat_res'); }
      guardar(st);
    }
    function poco(lista, d) {
      return new Promise(function (ok) {
        var i = 0;
        (function sig() {
          burbuja('el', formato(lista[i])); i++;
          if (i >= lista.length) { final(d); return ok(); }
          var e = burbuja('el esc', T.esc);
          setTimeout(function () { e.remove(); sig(); }, Math.min(2200, 700 + lista[i].length * 12));
        })();
      });
    }
    function enviar(txt) {
      txt = (txt || '').trim(); if (!txt || ocupado) return;
      ocupado = true; btn.disabled = true; chips.innerHTML = '';
      if (!st.contado) { st.contado = 1; contar('chat'); }
      burbuja('yo', esc(txt)); anotar({ r: 'u', t: txt });
      var e = burbuja('el esc', T.esc);
      var f = new URLSearchParams(); f.append('mensaje', txt); f.append('pagina', location.pathname); f.append('idioma', L); f.append('ads', deAnuncio() ? '1' : '0');
      if (st.id) f.append('id', st.id);
      fetch('/chat/chat.php', { method: 'POST', body: f, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
        .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'red' }; }); })
        .then(function (d) {
          e.remove();
          if (d.id) st.id = d.id;
          if (d.ok) { trozos(d.texto).forEach(function (t) { anotar({ r: 'a', t: t }); }); return poco(trozos(d.texto), d); }
          else {
            var m = d.error === 'demasiados' ? T.lim : d.error === 'largo' ? T.largo : d.error === 'red' ? T.red : T.err;
            if (d.reserva) m = T.okr;
            if (m) { burbuja('el', esc(m)); }
            if (!d.reserva && d.error !== 'red') { botonWA(WA, T.waf); }
            if (d.error !== 'red' && d.error !== 'demasiados') { st.h.pop(); }
          }
          final(d);
        })
        .catch(function () { e.remove(); burbuja('el', esc(T.red)); })
        .then(function () { ocupado = false; btn.disabled = false; });
    }

    function abrir() {
      st.abierto = 1; guardar(st); tz.classList.remove('v'); pintar();
      p.classList.add('v'); b.style.visibility = 'hidden'; b.setAttribute('aria-expanded', 'true');
      if (matchMedia('(max-width:600px)').matches) { document.documentElement.style.overflow = 'hidden'; } else { ta.focus(); }
    }
    function cerrar() {
      st.abierto = 0; guardar(st); p.classList.remove('v'); b.style.visibility = ''; b.setAttribute('aria-expanded', 'false');
      document.documentElement.style.overflow = ''; b.focus();
    }
    // Solo se cuenta cuando lo pulsa el cliente, no cuando se reabre solo al cambiar de página
    function pulsar() { contar('chat_abre'); abrir(); }
    b.addEventListener('click', pulsar); tz.addEventListener('click', pulsar);
    p.querySelector('.mpc-x').addEventListener('click', cerrar);
    p.querySelector('.mpc-n').addEventListener('click', function () { st = { abierto: 1, contado: st.contado }; guardar(st); pintar(); ta.focus(); });
    p.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') cerrar(); });
    form.addEventListener('submit', function (ev) { ev.preventDefault(); var v = ta.value; ta.value = ''; ta.style.height = ''; enviar(v); });
    ta.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); } });
    ta.addEventListener('input', function () { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; });

    // El botón se coloca por encima de la barra de Llamar/WhatsApp y de los botones flotantes de la web
    var pend = false;
    function colocar() {
      pend = false; var alto = innerHeight, ancho = innerWidth, abajo = 16;
      document.querySelectorAll('.barra,.barra-m,.wa-flota,.tel-flota').forEach(function (x) {
        var r = x.getBoundingClientRect(), s = getComputedStyle(x);
        if (!r.width || s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return;
        if (r.right > ancho - 100 && r.top > alto * 0.45 && r.top < alto) abajo = Math.max(abajo, alto - r.top + 12);
      });
      b.style.bottom = abajo + 'px'; tz.style.bottom = (abajo + 8) + 'px';
    }
    function pedir() { if (!pend) { pend = true; requestAnimationFrame(colocar); } }
    addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir);
    setInterval(colocar, 1500); colocar();

    if (st.abierto && !matchMedia('(max-width:600px)').matches) abrir();
    else if (!st.visto && innerWidth > 700) setTimeout(function () { if (!st.abierto) { tz.classList.add('v'); st.visto = 1; guardar(st); setTimeout(function () { tz.classList.remove('v'); }, 9000); } }, 12000);
  }

  function comprobar() {
    var c; try { c = sessionStorage.getItem('mp_chat_ok'); } catch (e) {}
    if (c === '1') return iniciar();
    if (c === '0') return;
    fetch('/chat/chat.php?estado=1').then(function (r) { return r.json(); }).then(function (d) {
      try { sessionStorage.setItem('mp_chat_ok', d.activo ? '1' : '0'); } catch (e) {}
      if (d.activo) iniciar();
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', comprobar); else comprobar();
})();
