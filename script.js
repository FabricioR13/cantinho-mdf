// O Cantinho — loja, simulador de personalização e carrinho | TF Solutions
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const linkWhats = (num, txt) => `https://wa.me/${num}${txt ? "?text=" + encodeURIComponent(txt) : ""}`;

function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("ver");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("ver"), 2600);
}

// ═══════════════════════ VITRINE ═══════════════════════
function montarVitrine() {
    $("#listaTamanhos").innerHTML = TAMANHOS.filter(t => t.tipo !== "kit" && MODELOS.some(m => m.ativo !== false && m.precos[t.id] > 0)).map(t => `
        <div class="tamanho">
            <div class="tamanho__icone"><i class="fa-solid ${t.tipo === "caixa" ? "fa-box" : "fa-bag-shopping"}"></i></div>
            <div><strong>${esc(t.nome)} — ${esc(t.medida)}</strong>${t.ideal ? `<span>Ideal para: ${esc(t.ideal)}</span>` : ""}</div>
        </div>`).join("");

    $("#listaModelos").innerHTML = modelosAtivos().map(m => {
        const fx = faixasDe(m), maior = fx[fx.length - 1];
        const menor = Math.min(...tamanhosDoModelo(m).map(t => m.precos[t.id])) * (1 - maior.desconto);
        const un = m.unidade || "un.";
        const fotos = (m.fotos && m.fotos.length) ? m.fotos : ["assets/sacolas/landsphone.jpg"];
        return `
        <article class="modelo" id="modelo-${m.id}">
            <div class="modelo__fotos">
                ${m.acabamento ? `<span class="modelo__tag">${esc(m.acabamento)}</span>` : ""}
                ${fotos.slice(0, 2).map(f => `<img src="${f}" alt="${esc(m.nome)}" loading="lazy">`).join("")}
            </div>
            <div class="modelo__corpo">
                <h3>${esc(m.nome)}</h3>
                <p>${esc(m.resumo)}</p>
                <ul class="modelo__precos">
                    ${tamanhosDoModelo(m).map(t => `<li><span>${esc(t.tipo === "kit" ? t.medida : t.nome + " " + t.medida)}</span><b>${brl(m.precos[t.id])}/${esc(un)}</b></li>`).join("")}
                </ul>
                <p class="a-partir">${maior.desconto ? `No atacado, a partir de <b>${brl(menor)}</b> cada • ` : ""}mínimo ${minimoDe(m)} ${unidadeDe(m, minimoDe(m))}</p>
                <button class="btn btn--primario btn--bloco" data-personalizar="${m.id}"><i class="fa-solid fa-wand-magic-sparkles"></i> Personalizar</button>
            </div>
        </article>`;
    }).join("");

    $("#listaFaixas").innerHTML = modelosAtivos().filter(m => faixasDe(m).length > 1).flatMap(m =>
        faixasDe(m).slice(1).map(f => `<div class="faixa-card"><b>-${Math.round(f.desconto * 100)}%</b><span>${esc(m.nome.replace(/ Personalizada$/, ""))}<br>${f.min} un. ou mais</span></div>`)).join("");

    $("#galeria").innerHTML = GALERIA.map((g, i) => `
        <button data-foto="${i}" aria-label="Ampliar ${g.titulo}">
            <figure><img src="${g.foto}" alt="Sacola ${g.titulo}" loading="lazy"><figcaption>${g.titulo}<small>${g.tipo}</small></figcaption></figure>
        </button>`).join("");

    $("#prazoProducao").textContent = LOJA.prazoProducao;
    $$(".minimo").forEach(e => e.textContent = Math.min(...modelosAtivos().filter(m => !m.unidade).map(minimoDe).concat(LOJA.pedidoMinimo)));
    const atacados = modelosAtivos().flatMap(m => faixasDe(m).slice(1)).map(f => f.min);
    if (atacados.length) $("#atacadoMin").textContent = Math.min(...atacados); else $("#liAtacado").hidden = true;
    $("#linkWhats").href = linkWhats(LOJA.whatsapp, "Olá! Vim pelo catálogo e quero saber sobre sacolas e caixas personalizadas.");
    const lc = $("#linkCaixas"); if (lc) lc.href = linkWhats(LOJA.whatsapp, "Olá! Quero saber sobre a caixa para semijoias e a sacola P.");
    $("#linkInsta").href = "https://instagram.com/" + LOJA.instagram;
    $("#linkShopee").href = LOJA.shopee;
    $("#linkTF").href = linkWhats(TF_SOLUTIONS_WHATSAPP, "Olá! Vi o site do O Cantinho e quero um site para o meu negócio.");
}

// Ampliar foto
document.addEventListener("click", e => {
    const b = e.target.closest("[data-foto]");
    if (b) {
        const g = GALERIA[+b.dataset.foto], lb = $("#lightbox");
        $("img", lb).src = g.foto; $("p", lb).textContent = `${g.titulo} — ${g.tipo}`; lb.hidden = false;
    }
    if (e.target.closest("#lightbox")) $("#lightbox").hidden = true;
});

// ═══════════════════════ SIMULADOR ═══════════════════════
const sim = {
    modelo: "sacola", tamanho: "M", cor: "#1f2a44", alca: "preto", qtd: 50,
    logo: null, logoSemFundo: null, logoOriginal: null, tirarFundo: true, tam: 55, pos: 42, texto: "", arteNome: "",
};
const simulacoes = {}; // imagens das simulações desta visita (para baixar)

function garantirEscolhas() {
    const ativos = modelosAtivos();
    if (!ativos.some(m => m.id === sim.modelo) && ativos[0]) { sim.modelo = ativos[0].id; sim.cor = ativos[0].corFixa || ativos[0].corPadrao || sim.cor; }
    const m = MODELOS.find(x => x.id === sim.modelo);
    const tams = tamanhosDoModelo(m);
    if (!tams.some(t => t.id === sim.tamanho) && tams[0]) sim.tamanho = tams[0].id;
    if (!ALCAS.some(a => a.id === sim.alca && a.ativo !== false)) sim.alca = ALCAS.find(a => a.ativo !== false).id;
    const min = minimoDe(m);
    if (sim._modeloQtd !== sim.modelo) { sim.qtd = m.unidade ? min : Math.max(min, 50); sim._modeloQtd = sim.modelo; }
    if (sim.qtd < min) sim.qtd = min;
}
const tipoAtual = () => (TAMANHOS.find(x => x.id === sim.tamanho) || {}).tipo || "sacola";
const passoQtd = () => (modeloDe(sim.modelo) || {}).unidade ? 1 : 10;
function abrirSimulador(modeloId) {
    if (!modelosAtivos().length) return toast("Nenhum produto disponível no momento. Fale com a gente no WhatsApp.");
    if (modeloId && modelosAtivos().some(m => m.id === modeloId)) {
        sim.modelo = modeloId;
        const m = MODELOS.find(x => x.id === modeloId);
        sim.cor = m.corFixa || m.corPadrao || sim.cor;
    }
    garantirEscolhas();
    montarOpcoes(); desenhar(); atualizarPreco();
    $("#modalSim").classList.add("aberto"); $("#modalSim").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}
function fecharSimulador() {
    $("#modalSim").classList.remove("aberto"); $("#modalSim").setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (location.hash.startsWith("#personalizar")) history.replaceState(null, "", location.pathname);
}

function montarOpcoes() {
    const m = MODELOS.find(x => x.id === sim.modelo);
    $("#simModelos").innerHTML = modelosAtivos().map(x => `<button class="chip ${x.id === sim.modelo ? "ativo" : ""}" data-modelo="${x.id}">${esc(x.nome)}</button>`).join("");
    $("#simTamanhos").innerHTML = tamanhosDoModelo(m).map(t => `<button class="chip ${t.id === sim.tamanho ? "ativo" : ""}" data-tam="${t.id}">${esc(t.nome)}<small>${esc(t.medida)}</small></button>`).join("");
    $("#campoAlca").hidden = tipoAtual() === "caixa";
    const p = passoQtd(); $$("[data-qtd]").forEach(b => { const s = +b.dataset.qtd < 0 ? -p : p; b.dataset.qtd = s; b.textContent = (s < 0 ? "−" : "+") + p; });
    $("#modalSim .minimo").textContent = `${minimoDe(m)} ${unidadeDe(m, minimoDe(m))}`;
    $("#simAlcas").innerHTML = ALCAS.filter(a => a.ativo !== false).map(a => `<button class="chip ${a.id === sim.alca ? "ativo" : ""}" data-alca="${a.id}">${a.nome}${a.extra ? ` <small>+ ${brl(a.extra)}/un.</small>` : ""}</button>`).join("");
    if (m.corFixa) {
        $("#simCores").innerHTML = `<span class="cor-fixa"><i class="fa-solid fa-circle-check" style="color:var(--verde)"></i> Fundo branco — o logo e os detalhes saem nas cores da sua marca.</span>`;
    } else {
        $("#simCores").innerHTML = CORES_SUGERIDAS.map(c => `<button class="cor ${c.toLowerCase() === sim.cor.toLowerCase() ? "ativo" : ""}" data-cor="${c}" style="background:${c}" aria-label="Cor ${c}"></button>`).join("") +
            `<label class="cor-livre"><input type="color" id="corLivre" value="${sim.cor}"> Outra cor</label>`;
    }
    $("#qtdSim").value = sim.qtd;
}

$("#modalSim").addEventListener("click", e => {
    const t = e.target.closest("button");
    if (e.target.closest("[data-fechar]")) return fecharSimulador();
    if (!t) return;
    if (t.dataset.modelo) {
        sim.modelo = t.dataset.modelo;
        const m = MODELOS.find(x => x.id === sim.modelo);
        if (m.corFixa) sim.cor = m.corFixa; else if (sim.cor === "#ffffff") sim.cor = m.corPadrao || "#1f2a44";
        garantirEscolhas(); montarOpcoes();
    }
    if (t.dataset.tam) { sim.tamanho = t.dataset.tam; garantirEscolhas(); montarOpcoes(); }
    if (t.dataset.alca) { sim.alca = t.dataset.alca; montarOpcoes(); }
    if (t.dataset.cor) { sim.cor = t.dataset.cor; montarOpcoes(); }
    if (t.dataset.qtd) { sim.qtd = Math.max(minimoDe(modeloDe(sim.modelo)), (parseInt($("#qtdSim").value) || 0) + +t.dataset.qtd); $("#qtdSim").value = sim.qtd; }
    desenhar(); atualizarPreco();
});
$("#modalSim").addEventListener("input", e => {
    if (e.target.id === "corLivre") { sim.cor = e.target.value; $$(".cor").forEach(c => c.classList.remove("ativo")); }
    if (e.target.id === "tamLogo") sim.tam = +e.target.value;
    if (e.target.id === "posLogo") sim.pos = +e.target.value;
    if (e.target.id === "textoRodape") sim.texto = e.target.value;
    if (e.target.id === "tirarFundo") { sim.tirarFundo = e.target.checked; sim.logo = sim.tirarFundo ? sim.logoSemFundo : sim.logoOriginal; }
    if (e.target.id === "qtdSim") sim.qtd = parseInt(e.target.value) || 0;
    desenhar(); atualizarPreco();
});
$("#qtdSim").addEventListener("blur", () => {
    const m = modeloDe(sim.modelo), min = minimoDe(m);
    if (sim.qtd < min) { sim.qtd = min; $("#qtdSim").value = sim.qtd; atualizarPreco(); toast(`Pedido mínimo de ${min} ${unidadeDe(m, min)}`); }
});

// Envio do logo
$("#arquivoLogo").addEventListener("change", e => {
    const arq = e.target.files[0];
    if (!arq) return;
    if (!arq.type.startsWith("image/")) return toast("Envie uma imagem (PNG ou JPG)");
    const leitor = new FileReader();
    leitor.onload = () => {
        const img = new Image();
        img.onload = () => {
            const max = 800, esc = Math.min(1, max / Math.max(img.width, img.height));
            const c = document.createElement("canvas");
            c.width = Math.round(img.width * esc); c.height = Math.round(img.height * esc);
            c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
            sim.logoOriginal = c;
            sim.logoSemFundo = tirarFundoBranco(c);
            sim.logo = sim.tirarFundo ? sim.logoSemFundo : sim.logoOriginal;
            sim.arteNome = arq.name;
            sim.logoArquivo = guardarLogoOriginal(img, arq, leitor.result);
            $("#areaUpload").classList.add("ok");
            $("#textoUpload").innerHTML = `<b>Logo enviado ✓</b><small>${arq.name.slice(0, 40)} — toque para trocar</small>`;
            $("#ajustesLogo").hidden = false;
            desenhar(); atualizarPreco();
        };
        img.src = leitor.result;
    };
    leitor.readAsDataURL(arq);
});

// Logo original (sem marca d'água) que vai junto com o pedido, até 1600 px
function guardarLogoOriginal(img, arq, dataUrl) {
    if (arq.size <= 900 * 1024 && /^data:image\/(png|jpe?g|webp)/.test(dataUrl)) return dataUrl;
    const max = 1600, e = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * e); c.height = Math.round(img.height * e);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return /png|webp/.test(arq.type) ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", .92);
}

function tirarFundoBranco(origem) {
    const c = document.createElement("canvas");
    c.width = origem.width; c.height = origem.height;
    const x = c.getContext("2d"); x.drawImage(origem, 0, 0);
    try {
        const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
        for (let i = 0; i < p.length; i += 4) {
            const min = Math.min(p[i], p[i + 1], p[i + 2]);
            if (min > 238) p[i + 3] = 0;
            else if (min > 215) p[i + 3] = Math.round(p[i + 3] * (238 - min) / 23);
        }
        x.putImageData(d, 0, 0);
    } catch (e) { /* sem acesso aos pixels: usa o original */ }
    return c;
}

// ── Cores ──
function hexRgb(h) { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map(c => c + c).join(""); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function tom(h, f) { const [r, g, b] = hexRgb(h); const a = v => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)))); return `rgb(${a(r)},${a(g)},${a(b)})`; }
function luz(h) { const [r, g, b] = hexRgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }

// ── Desenho da sacola: base fotográfica real + logo do cliente + marca d'água ──
const MK = {};
let mockupPronto = 0;
["luz", "corpo", "alca", "marca"].forEach(n => {
    MK[n] = new Image();
    MK[n].onload = () => { if (++mockupPronto === 4 && $("#modalSim").classList.contains("aberto")) desenhar(); };
    MK[n].src = MOCKUP_IMG[n];
});
const mkW = MOCKUP_GEO.largura, mkH = MOCKUP_GEO.altura;
const [mTL, mTR, mBR, mBL] = MOCKUP_GEO.frente;
const frenteW = mTR[0] - mTL[0], frenteH = mBL[1] - mTL[1];

// proporção da frente na foto x proporção real de cada tamanho
const PROPORCAO_FOTO = frenteW / frenteH;
const ESCALA_TAM = { P: .5, M: .6, G: .56 };

const cacheAlca = {};
function alcaColorida(corAlvo, preta) {
    const chave = preta ? "preta" : corAlvo;
    if (cacheAlca[chave]) return cacheAlca[chave];
    const img = MK.alca, c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const x = c.getContext("2d"); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    const [r, g, b] = hexRgb(corAlvo);
    for (let i = 0; i < p.length; i += 4) {
        const t = p[i] / 255;
        if (preta) { const v = 14 + t * 62; p[i] = v; p[i + 1] = v; p[i + 2] = v + 2; }
        else { const f = .5 + t * .58; p[i] = Math.min(255, r * f); p[i + 1] = Math.min(255, g * f); p[i + 2] = Math.min(255, b * f); }
    }
    x.putImageData(d, 0, 0);
    return (cacheAlca[chave] = c);
}

function desenhar(canvas = $("#canvasSim")) {
    const ctx = canvas.getContext("2d"), S = canvas.width;
    const t0 = TAMANHOS.find(x => x.id === sim.tamanho) || TAMANHOS[0];
    if (t0.tipo === "caixa") return desenharSoCaixa(ctx, S, t0);
    const t = t0.tipo === "kit" ? (TAMANHOS.find(x => x.id === "M") || { id: "M", nome: "Sacola M", medida: "21 × 21 × 7 cm", w: 21, h: 21, d: 7 }) : t0;
    ctx.save();
    ctx.fillStyle = "#fefefe"; ctx.fillRect(0, 0, S, S);
    if (mockupPronto < 4) { ctx.restore(); return; }

    const cor = sim.cor, escura = luz(cor) < .45;
    const alca = ALCAS.find(a => a.id === sim.alca);
    const corAlca = alca.cor || (luz(cor) > .9 ? "#cdbda6" : tom(cor, .85));
    const r = (t.w / t.h) / PROPORCAO_FOTO;               // esticar a foto na largura conforme o tamanho

    // 1) cena em tamanho da foto
    const TOPO = 340;
    const cena = document.createElement("canvas"); cena.width = mkW; cena.height = mkH + TOPO;
    const c = cena.getContext("2d");
    c.fillStyle = "#fefefe"; c.fillRect(0, 0, mkW, TOPO + 4);
    c.translate(0, TOPO);
    c.drawImage(MK.luz, 0, 0);

    // 2) tinta: cor da sacola + logo impresso, só onde é sacola
    const tinta = document.createElement("canvas"); tinta.width = mkW; tinta.height = mkH;
    const tc = tinta.getContext("2d");
    tc.fillStyle = cor; tc.fillRect(0, 0, mkW, mkH);
    // impressão na frente (feita numa folha reta e depois levada para a frente da sacola)
    const folha = document.createElement("canvas"); folha.width = frenteW; folha.height = frenteH;
    const fc = folha.getContext("2d");
    const corTexto = escura ? "rgba(255,255,255,.94)" : "rgba(38,30,24,.9)";
    const cy = frenteH * sim.pos / 100;
    if (sim.logo) {
        const a = sim.logo.width / sim.logo.height;
        let wVis = frenteW * r * sim.tam / 100, h = wVis / a;
        if (h > frenteH * .62) { h = frenteH * .62; wVis = h * a; }
        const w = wVis / r;
        fc.drawImage(sim.logo, frenteW / 2 - w / 2, cy - h / 2, w, h);
    } else {
        fc.save(); fc.translate(frenteW / 2, cy); fc.scale(1 / r, 1);
        fc.setLineDash([16, 12]); fc.strokeStyle = corTexto; fc.lineWidth = 3;
        fc.strokeRect(-frenteW * r * .27, -frenteH * .1, frenteW * r * .54, frenteH * .2); fc.setLineDash([]);
        fc.fillStyle = corTexto; fc.textAlign = "center"; fc.textBaseline = "middle";
        fc.font = `600 ${frenteH * .045}px Inter, sans-serif`; fc.fillText("SEU LOGO AQUI", 0, 0);
        fc.restore();
    }
    if (sim.texto.trim()) {
        fc.save(); fc.translate(frenteW / 2, frenteH * .93); fc.scale(1 / r, 1);
        fc.fillStyle = corTexto; fc.textAlign = "center"; fc.textBaseline = "alphabetic";
        let fs = frenteH * .03; fc.font = `500 ${fs}px Inter, sans-serif`;
        while (fc.measureText(sim.texto).width > frenteW * r * .86 && fs > 8) { fs -= 1; fc.font = `500 ${fs}px Inter, sans-serif`; }
        fc.fillText(sim.texto, 0, 0);
        fc.restore();
    }
    tc.save();
    tc.setTransform((mTR[0] - mTL[0]) / frenteW, (mTR[1] - mTL[1]) / frenteW, (mBL[0] - mTL[0]) / frenteH, (mBL[1] - mTL[1]) / frenteH, mTL[0], mTL[1]);
    tc.drawImage(folha, 0, 0);
    tc.restore();
    tc.globalCompositeOperation = "destination-in"; tc.drawImage(MK.corpo, 0, 0);

    // 3) a luz e a sombra da foto real por cima da tinta
    c.globalCompositeOperation = "multiply"; c.drawImage(tinta, 0, 0);
    c.globalCompositeOperation = "source-over";
    if (sim.modelo === "premium") {
        const brilho = c.createLinearGradient(mTL[0], mTL[1], mBR[0], mBR[1]);
        brilho.addColorStop(.15, "rgba(255,255,255,0)"); brilho.addColorStop(.3, "rgba(255,255,255,.07)"); brilho.addColorStop(.42, "rgba(255,255,255,0)");
        c.save(); c.globalCompositeOperation = "screen"; c.fillStyle = brilho;
        c.beginPath(); MOCKUP_GEO.frente.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); c.restore();
    }

    // 4) alças: fita/cordão subindo dos encaixes da foto
    const preta = alca.id === "preto";
    const corFita = preta ? "#1c1c1c" : corAlca;
    const fita = (xa, ya, xb, yb, alto, larg, escurecer) => {
        const caminho = () => { c.beginPath(); c.moveTo(xa, ya); c.bezierCurveTo(xa - 12, ya - alto, xb + 12, yb - alto, xb, yb); };
        c.save(); c.lineCap = "butt";
        c.strokeStyle = tom(corFita, .55 * escurecer); c.lineWidth = larg; caminho(); c.stroke();             // corpo
        c.filter = `blur(${larg * .14}px)`;
        c.strokeStyle = tom(corFita, (preta ? 1 : .95) * escurecer); c.lineWidth = larg * .62; caminho(); c.stroke();
        c.strokeStyle = preta ? "rgba(255,255,255,.13)" : "rgba(255,255,255,.22)"; c.lineWidth = larg * .2;
        c.save(); c.translate(-larg * .12, -larg * .1); caminho(); c.stroke(); c.restore();      // brilho
        c.filter = "none";
        if (alca.id !== "cetim") {                                                                  // trama do gorgurão
            c.setLineDash([2, 3]); c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = larg * .85; caminho(); c.stroke(); c.setLineDash([]);
        }
        c.restore();
    };
    const [f1, f2] = [[168, 122], [388, 118]];
    const larg = alca.id === "cetim" ? 24 : 19, alto = 320;
    // alça de trás: só aparece acima da borda da sacola
    c.save();
    c.beginPath(); c.moveTo(0, -TOPO); c.lineTo(mkW, -TOPO); c.lineTo(mkW, MOCKUP_GEO.lado[1][1]); c.lineTo(mTR[0], mTR[1]); c.lineTo(mTL[0], mTL[1]); c.lineTo(0, mTL[1]); c.closePath(); c.clip();
    fita(f1[0] + 58, f1[1] + 20, f2[0] + 58, f2[1] + 20, alto * .92, larg * .9, .7);
    c.restore();
    fita(f1[0], f1[1] + 25, f2[0], f2[1] + 25, alto, larg, 1);
    c.drawImage(alcaColorida(preta ? "#000000" : corAlca, preta), MOCKUP_GEO.alca[0], MOCKUP_GEO.alca[1]);
    c.setTransform(1, 0, 0, 1, 0, 0);

    // 5) leva a cena para o quadro, no tamanho escolhido
    let esc0 = ESCALA_TAM[t.id];
    if (!esc0) { esc0 = Math.max(.36, Math.min(.6, .6 * t.h / 21)); const larg = frenteW * esc0 * r / 900; if (larg > .62) esc0 *= .62 / larg; }
    const sy = esc0 * S / 900, sx = sy * r;
    const chao = S * .93;
    const dx = (S - mkW * sx) / 2 - (mkW * sx) * .02, dy = chao - (mBL[1] + TOPO) * sy;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(cena, dx, dy, mkW * sx, (mkH + TOPO) * sy);
    // sombra de contato no chão
    ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.filter = `blur(${S * .012}px)`;
    ctx.fillStyle = "rgba(120,100,80,.55)";
    ctx.beginPath(); ctx.ellipse(dx + (mTL[0] + mBR[0]) / 2 * sx + S * .02, chao + S * .006, (mBR[0] - mTL[0]) * sx * .56, S * .016, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // leve vinheta de estúdio
    const vin = ctx.createRadialGradient(S / 2, S * .45, S * .3, S / 2, S * .5, S * .8);
    vin.addColorStop(0, "rgba(0,0,0,0)"); vin.addColorStop(1, "rgba(70,55,40,.10)");
    ctx.fillStyle = vin; ctx.fillRect(0, 0, S, S);

    ctx.fillStyle = "rgba(90,70,55,.7)"; ctx.font = `500 ${S * .021}px Inter, sans-serif`; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.fillText(t0.tipo === "kit" ? "Kit: sacola M + caixa iPhone" : `${t.nome} • ${t.medida}`, S * .035, S * .055);
    ctx.restore();

    if (t0.tipo === "kit") {   // kit: a sacola vai um pouco para a esquerda e a caixa entra na frente
        desenharCaixa(ctx, S * .64, S * .82, S * .46, TAMANHOS.find(x => x.tipo === "caixa") || { w: 18, h: 9, d: 2.5 });
    }
    aplicarMarcaDagua(ctx, S);
}

// ── Caixa para celular (tampa com o logo), desenhada em perspectiva ──
function desenharSoCaixa(ctx, S, t) {
    ctx.save();
    const fundo = ctx.createRadialGradient(S / 2, S * .4, S * .1, S / 2, S * .5, S * .8);
    fundo.addColorStop(0, "#ffffff"); fundo.addColorStop(1, "#efe8de");
    ctx.fillStyle = fundo; ctx.fillRect(0, 0, S, S);
    ctx.restore();
    desenharCaixa(ctx, S * .5, S * .62, S * .78, t);
    ctx.save();
    ctx.fillStyle = "rgba(90,70,55,.7)"; ctx.font = `500 ${S * .021}px Inter, sans-serif`; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.fillText(`${t.nome} • ${t.medida}`, S * .035, S * .055);
    ctx.restore();
    aplicarMarcaDagua(ctx, S);
}
function desenharCaixa(ctx, cx, cy, largura, t) {
    const L = t.w || 18, W = t.h || 9, H = Math.max(t.d || 2.5, 2.2);
    const k = largura / (L * .92 + W * .62);
    // direções na tela: comprimento (u, desce para a direita), largura indo para o fundo (v, sobe para a direita), altura (h)
    const u = [k * .92, k * .3], v = [k * .62, -k * .4], h = [0, k];
    const P = (a, b, c) => [cx + u[0] * a + v[0] * b + h[0] * c - (u[0] * L + v[0] * W) / 2, cy + u[1] * a + v[1] * b + h[1] * c - (u[1] * L + v[1] * W) / 2 - H * k * .5];
    const pol = pts => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
    const cor = sim.cor, escura = luz(cor) < .45;
    ctx.save();
    // sombra
    ctx.filter = `blur(${k * 1.2}px)`; ctx.fillStyle = "rgba(60,40,25,.32)";
    pol([P(-.2, .4, H + .3), P(L + .3, .4, H + .3), P(L + .3, W + .3, H + .3), P(-.2, W + .3, H + .3)]); ctx.fill();
    ctx.filter = "none";
    // frente e lateral direita
    ctx.fillStyle = tom(cor, escura ? .8 : .88); pol([P(0, 0, 0), P(L, 0, 0), P(L, 0, H), P(0, 0, H)]); ctx.fill();
    ctx.fillStyle = tom(cor, escura ? .62 : .74); pol([P(L, 0, 0), P(L, W, 0), P(L, W, H), P(L, 0, H)]); ctx.fill();
    // linha da tampa
    ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = Math.max(1, k * .06);
    ctx.beginPath(); ctx.moveTo(...P(0, 0, H * .62)); ctx.lineTo(...P(L, 0, H * .62)); ctx.lineTo(...P(L, W, H * .62)); ctx.stroke();
    // tampa (com o logo)
    ctx.save();
    pol([P(0, 0, 0), P(L, 0, 0), P(L, W, 0), P(0, W, 0)]); ctx.clip();
    ctx.setTransform(u[0], u[1], v[0], v[1], P(0, 0, 0)[0], P(0, 0, 0)[1]);
    ctx.fillStyle = cor; ctx.fillRect(0, 0, L, W);
    const corTexto = escura ? "rgba(255,255,255,.94)" : "rgba(38,30,24,.9)";
    // folha da tampa: desenhada de cabeça para cima (logo lendo da frente para o fundo)
    ctx.translate(L / 2, W / 2); ctx.scale(1, -1);
    if (sim.logo) {
        const a = sim.logo.width / sim.logo.height;
        let w = L * .62 * sim.tam / 55, hh = w / a;
        if (hh > W * .82) { hh = W * .82; w = hh * a; }
        const desloc = (sim.pos - 42) / 100 * W;
        ctx.drawImage(sim.logo, -w / 2, -hh / 2 - desloc, w, hh);
    } else {
        ctx.fillStyle = corTexto; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = `600 1.1px Inter, sans-serif`; ctx.fillText("SEU LOGO AQUI", 0, 0);
    }
    if (sim.texto.trim()) {
        ctx.fillStyle = corTexto; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
        ctx.font = `500 .62px Inter, sans-serif`; ctx.fillText(sim.texto, 0, W * .42);
    }
    ctx.restore();
    // brilho e borda da tampa
    const g = ctx.createLinearGradient(...P(0, W, 0), ...P(L, 0, 0));
    g.addColorStop(0, "rgba(255,255,255,.18)"); g.addColorStop(.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.08)");
    ctx.fillStyle = g; pol([P(0, 0, 0), P(L, 0, 0), P(L, W, 0), P(0, W, 0)]); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = Math.max(1, k * .05);
    ctx.beginPath(); ctx.moveTo(...P(0, 0, 0)); ctx.lineTo(...P(L, 0, 0)); ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,.18)";
    pol([P(0, 0, 0), P(L, 0, 0), P(L, 0, H), P(0, 0, H)]); ctx.stroke();
    pol([P(L, 0, 0), P(L, W, 0), P(L, W, H), P(L, 0, H)]); ctx.stroke();
    ctx.restore();
}

// Marca d'água discreta em alto relevo (vai junto em prints e downloads)
function aplicarMarcaDagua(ctx, S) {
    if (!MK.marca.complete) return;
    ctx.save();
    ctx.translate(S / 2, S / 2); ctx.rotate(-Math.PI / 8);
    const tam = S * .2, passo = S * .58;
    ctx.globalCompositeOperation = "hard-light"; ctx.globalAlpha = .26;
    for (let lin = -2; lin <= 2; lin++)
        for (let col = -2; col <= 2; col++)
            ctx.drawImage(MK.marca, col * passo + (lin % 2 ? passo / 2 : 0) - tam / 2, lin * passo * .8 - tam / 2, tam, tam);
    ctx.restore();
    // assinatura no canto
    ctx.save();
    ctx.font = `600 ${S * .02}px Inter, sans-serif`; ctx.textAlign = "right"; ctx.textBaseline = "alphabetic";
    const txt = "Simulação • @ocantinho.personalizados", x = S * .965, y = S * .055;
    ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillText(txt, x - 1, y - 1);
    ctx.fillStyle = "rgba(90,70,55,.55)"; ctx.fillText(txt, x, y);
    ctx.restore();
}

function atualizarPreco() {
    const q = sim.qtd, m = modeloDe(sim.modelo), min = minimoDe(m), fx = faixasDe(m);
    const un = m && m.unidade ? m.unidade : "unidade", uns = unidadeDe(m);
    const unit = precoUnitario(sim.modelo, sim.tamanho, sim.alca, Math.max(q, min));
    $("#simUnit").previousElementSibling.textContent = `Valor por ${un}`;
    $("#simUnit").textContent = brl(unit);
    $("#simTotal").textContent = q >= min ? brl(unit * q) : "—";
    $("#simFaixas").hidden = fx.length < 2;
    $("#simFaixas").innerHTML = fx.map(f => `<div class="faixa-card ${faixaDe(q, m).min === f.min ? "ativo" : ""}"><b>${brl(precoUnitario(sim.modelo, sim.tamanho, sim.alca, f.min))}</b><span>${f.rotulo}</span></div>`).join("");
    const dica = $("#simDica"), prox = fx.find(f => f.min > q);
    dica.classList.remove("erro");
    if (q < min) { dica.textContent = `Pedido mínimo de ${min} ${unidadeDe(m, min)}.`; dica.classList.add("erro"); }
    else if (!sim.logo) dica.textContent = "Envie o seu logo para ver como fica.";
    else if (prox) dica.textContent = `Com mais ${prox.min - q} ${uns}, cada uma sai por ${brl(precoUnitario(sim.modelo, sim.tamanho, sim.alca, prox.min))}.`;
    else dica.textContent = fx.length > 1 ? "Você já está no melhor preço de atacado. 👏" : "";
    $("#addCarrinho").disabled = q < min;
}

function fotoSimulacao(tam = 260) {
    const c = document.createElement("canvas"); c.width = c.height = tam;
    const x = c.getContext("2d");
    x.fillStyle = "#f3ede4"; x.fillRect(0, 0, tam, tam);
    x.drawImage($("#canvasSim"), 0, 0, tam, tam);
    return c.toDataURL("image/jpeg", .78);
}

$("#canvasSim").addEventListener("contextmenu", e => e.preventDefault());
$("#baixarSim").addEventListener("click", () => {
    const a = document.createElement("a");
    a.download = "simulacao-cantinho.png"; a.href = $("#canvasSim").toDataURL("image/png"); a.click();
});

$("#addCarrinho").addEventListener("click", () => {
    { const m = modeloDe(sim.modelo), min = minimoDe(m); if (sim.qtd < min) return toast(`Pedido mínimo de ${min} ${unidadeDe(m, min)}`); }
    if (!sim.logo) { toast("Envie o seu logo para continuar"); $("#areaUpload").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    const arte = gerarCodigo("ART"), id = Date.now();
    simulacoes[arte] = $("#canvasSim").toDataURL("image/png");
    guardarArteItem(id, { sim: $("#canvasSim").toDataURL("image/jpeg", .86), logo: sim.logoArquivo || null, logoNome: sim.arteNome });
    carrinho.push({
        id, arte, modelo: sim.modelo, tamanho: sim.tamanho, cor: sim.cor, alca: sim.alca,
        qtd: sim.qtd, texto: sim.texto.trim(), arteNome: sim.arteNome, foto: fotoSimulacao(),
    });
    salvarCarrinho();
    fecharSimulador();
    toast("Adicionado ao carrinho ✓");
    etapa = 0; abrirCarrinho();
});

// ═══════════════════════ ARTE DO PEDIDO ═══════════════════════
// A simulação e o logo original de cada sacola ficam guardados e vão no pedido
// como um link ("Ver a arte"), que o Cantinho abre no WhatsApp.
const artesMemoria = {};
function guardarArteItem(id, dados) {
    artesMemoria[id] = dados;
    if (!DB.salvar("arteitem_" + id, dados)) { limparArtesAntigas(3); DB.salvar("arteitem_" + id, dados); }
}
const lerArteItem = id => artesMemoria[id] || DB.ler("arteitem_" + id, null);
function apagarArteItem(id) { delete artesMemoria[id]; try { localStorage.removeItem("cantinho_arteitem_" + id); } catch (e) {} }
function limparArtesAntigas(manter = 8) {
    try {
        const chaves = Object.keys(localStorage).filter(k => k.startsWith("cantinho_arte_"))
            .map(k => ({ k, d: (DB.ler(k.replace("cantinho_", ""), {}) || {}).data || "" }))
            .sort((a, b) => b.d.localeCompare(a.d));
        chaves.slice(manter).forEach(({ k }) => localStorage.removeItem(k));
    } catch (e) {}
}
function salvarArtePedido(reg) {
    if (DB.salvar("arte_" + reg.chave, reg)) return true;
    limparArtesAntigas(3);
    if (DB.salvar("arte_" + reg.chave, reg)) return true;
    // sem espaço: guarda pelo menos as simulações
    reg.itens.forEach(i => { i.logo = null; });
    return DB.salvar("arte_" + reg.chave, reg);
}
const linkArte = chave => new URL("arte.html?a=" + chave, location.href.split(/[?#]/)[0]).href;

// ═══════════════════════ CARRINHO ═══════════════════════
let carrinho = DB.ler("carrinho", []).filter(it => MODELOS.some(m => m.id === it.modelo) && precoUnitario(it.modelo, it.tamanho, it.alca, it.qtd) > 0);
let etapa = 0;
let cliente = DB.ler("cliente", { modo: "envio", nome: "", telefone: "", cep: "", rua: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "" });
let pagamento = "pix";
let ultimoPedido = null;

function salvarCarrinho() {
    DB.salvar("carrinho", carrinho);
    const n = carrinho.length, b = $("#badgeCarrinho");
    b.textContent = n; n ? b.removeAttribute("data-zero") : b.setAttribute("data-zero", "");
}
const nomeModelo = id => (MODELOS.find(m => m.id === id) || { nome: "Produto" }).nome;
const minimoItem = it => minimoDe(modeloDe(it.modelo));
const passoItem = it => (modeloDe(it.modelo) || {}).unidade ? 1 : 10;
const ehSacola = it => (TAMANHOS.find(t => t.id === it.tamanho) || {}).tipo !== "caixa";
const detalheAlca = it => ehSacola(it) && alcaDe(it.alca) ? " • " + alcaDe(it.alca).nome : "";
const tamanhoDe = id => TAMANHOS.find(t => t.id === id) || { nome: "", medida: "" };
const alcaDe = id => ALCAS.find(a => a.id === id);
const unitItem = it => precoUnitario(it.modelo, it.tamanho, it.alca, it.qtd);

function calcular() {
    const subtotal = carrinho.reduce((s, it) => s + unitItem(it) * it.qtd, 0);
    let frete = 0, freteInfo = null;
    if (cliente.modo === "envio") {
        freteInfo = estimarFrete(cliente.cep);
        frete = freteInfo ? freteInfo.valor : 0;
        if (freteInfo && temFreteGratis(subtotal, (cliente.uf || "").toUpperCase() || freteInfo.uf)) frete = 0;
    }
    const desconto = pagamento === "pix" ? Math.round(subtotal * LOJA.descontoPix * 100) / 100 : 0;
    return { subtotal, frete, freteInfo, desconto, total: subtotal + frete - desconto };
}

function abrirCarrinho() {
    $("#gaveta").classList.add("aberto"); $("#gaveta").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden"; renderCarrinho();
}
function fecharCarrinho() {
    $("#gaveta").classList.remove("aberto"); $("#gaveta").setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (ultimoPedido) { ultimoPedido = null; etapa = 0; }
}

function htmlTotais(c, completo) {
    return `<div class="totais">
        <div><span>Subtotal</span><span>${brl(c.subtotal)}</span></div>
        ${completo && cliente.modo === "envio" ? `<div><span>Frete ${c.freteInfo ? "(estimativa)" : ""}</span><span>${c.freteInfo ? (c.frete ? brl(c.frete) : "Grátis") : "informe o CEP"}</span></div>` : ""}
        ${completo && cliente.modo === "retirada" ? `<div><span>Retirada</span><span>Grátis</span></div>` : ""}
        ${completo && c.desconto ? `<div class="verde"><span>Desconto Pix (${Math.round(LOJA.descontoPix * 100)}%)</span><span>- ${brl(c.desconto)}</span></div>` : ""}
        <div class="total"><span>Total</span><span>${brl(completo ? c.total : c.subtotal)}</span></div>
    </div>`;
}

function renderCarrinho() {
    $$("#etapas li").forEach((li, i) => { li.className = i < etapa ? "feita" : i === etapa ? "atual" : ""; });
    $("#etapas").style.display = ultimoPedido ? "none" : "";
    const corpo = $("#corpoCarrinho"), pe = $("#peCarrinho");

    if (ultimoPedido) {
        corpo.innerHTML = `<div class="sucesso">
            <i class="fa-solid fa-circle-check"></i>
            <h3>Pedido ${ultimoPedido.id} enviado!</h3>
            <p>Sua arte foi junto com o pedido. O Cantinho vai conferir e te chamar no WhatsApp para confirmar valores, frete e a arte final.</p>
            ${ultimoPedido.itens.some(i => simulacoes[i.arte]) ? `<button class="btn btn--leve" id="baixarTodas"><i class="fa-solid fa-download"></i> Baixar minha simulação</button>` : ""}
        </div>`;
        pe.innerHTML = `<a class="btn btn--whats btn--bloco btn--grande" href="${ultimoPedido.link}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> Abrir o WhatsApp de novo</a>`;
        return;
    }

    if (!carrinho.length) {
        corpo.innerHTML = `<div class="vazio"><i class="fa-solid fa-bag-shopping"></i><p>Seu carrinho está vazio.</p>
            <button class="btn btn--primario" data-personalizar><i class="fa-solid fa-wand-magic-sparkles"></i> Enviar minha personalização</button></div>`;
        pe.innerHTML = ""; $("#etapas").style.display = "none"; return;
    }
    const c = calcular();

    if (etapa === 0) {
        corpo.innerHTML = carrinho.map(it => {
            const t = tamanhoDe(it.tamanho), u = unitItem(it);
            return `<div class="item" data-id="${it.id}">
                <img src="${it.foto}" alt="Simulação">
                <div>
                    <h4>${nomeModelo(it.modelo)}</h4>
                    <p>${t.tipo === "kit" ? t.medida : t.nome + " " + t.medida}${detalheAlca(it)}${it.texto ? ` • "${esc(it.texto)}"` : ""}</p>
                    <p>Arte ${it.arte} • ${brl(u)}/${(modeloDe(it.modelo) || {}).unidade || "un."}</p>
                    <div class="item__linha">
                        <div class="qtd"><button data-iq="-${passoItem(it)}">−${passoItem(it)}</button><input type="number" value="${it.qtd}" min="${minimoItem(it)}" data-iqv><button data-iq="${passoItem(it)}">+${passoItem(it)}</button></div>
                        <span class="item__preco">${brl(u * it.qtd)}</span>
                    </div>
                    <button class="item__rem" data-rem>Remover</button>
                </div>
            </div>`;
        }).join("") + `<button class="btn btn--leve btn--bloco" data-personalizar><i class="fa-solid fa-plus"></i> Personalizar outro produto</button>`;
        pe.innerHTML = htmlTotais(c, false) + `<div class="pe-botoes"><button class="btn btn--primario btn--grande" data-ir="1">Continuar <i class="fa-solid fa-arrow-right"></i></button></div>`;
    }

    if (etapa === 1) {
        const f = cliente.modo === "envio" ? estimarFrete(cliente.cep) : null;
        corpo.innerHTML = `
            <div class="campo"><label>Como você quer receber?</label>
                <button class="opcao ${cliente.modo === "envio" ? "ativo" : ""}" data-modo="envio"><i class="fa-solid fa-truck"></i><span><b>Envio pelos Correios/transportadora</b><small>Para todo o Brasil</small></span></button>
                <button class="opcao ${cliente.modo === "retirada" ? "ativo" : ""}" data-modo="retirada"><i class="fa-solid fa-store"></i><span><b>Retirar com o Cantinho</b><small>${esc(LOJA.retirada || "Combinamos o local pelo WhatsApp")}</small></span></button>
            </div>
            <div class="campo"><label for="cNome">Nome e loja</label><input type="text" id="cNome" data-c="nome" value="${esc(cliente.nome)}" placeholder="Ex: Ana — Loja Mega Cell"></div>
            <div class="campo"><label for="cTel">WhatsApp</label><input type="tel" id="cTel" data-c="telefone" value="${esc(cliente.telefone)}" placeholder="(51) 99999-9999" inputmode="tel"></div>
            ${cliente.modo === "envio" ? `
            <div class="campo"><label for="cCep">CEP</label><input type="text" id="cCep" data-c="cep" value="${esc(cliente.cep)}" placeholder="00000-000" inputmode="numeric" maxlength="9"></div>
            <div id="freteBox">${f ? `<div class="frete-info"><i class="fa-solid fa-truck-fast"></i> Frete estimado para ${f.regiao}: <b>${c.frete ? brl(c.frete) : "Grátis"}</b> • ${f.prazo}</div>` : ""}</div>
            <div class="tres"><div class="campo"><label for="cRua">Rua</label><input type="text" id="cRua" data-c="rua" value="${esc(cliente.rua)}"></div>
                <div class="campo"><label for="cNum">Número</label><input type="text" id="cNum" data-c="numero" value="${esc(cliente.numero)}"></div></div>
            <div class="campo"><label for="cComp">Complemento <small>(opcional)</small></label><input type="text" id="cComp" data-c="complemento" value="${esc(cliente.complemento)}"></div>
            <div class="campo"><label for="cBairro">Bairro</label><input type="text" id="cBairro" data-c="bairro" value="${esc(cliente.bairro)}"></div>
            <div class="tres"><div class="campo"><label for="cCidade">Cidade</label><input type="text" id="cCidade" data-c="cidade" value="${esc(cliente.cidade)}"></div>
                <div class="campo"><label for="cUf">UF</label><input type="text" id="cUf" data-c="uf" value="${esc(cliente.uf)}" maxlength="2"></div></div>` : ""}`;
        pe.innerHTML = htmlTotais(c, true) + `<div class="pe-botoes"><button class="btn btn--leve btn--grande" data-ir="0"><i class="fa-solid fa-arrow-left"></i></button><button class="btn btn--primario btn--grande" data-ir="2">Continuar <i class="fa-solid fa-arrow-right"></i></button></div>`;
    }

    if (etapa === 2) {
        corpo.innerHTML = `<div class="campo"><label>Forma de pagamento</label>
            ${PAGAMENTOS.map(p => `<button class="opcao ${p.id === pagamento ? "ativo" : ""}" data-pag="${p.id}"><i class="${p.icone}"></i><span><b>${p.nome}</b><small>${p.detalhe}</small></span></button>`).join("")}
        </div>
        <p class="aviso-arte"><i class="fa-solid fa-circle-info"></i> O pagamento é combinado no WhatsApp depois que você aprovar a arte final.</p>`;
        pe.innerHTML = htmlTotais(c, true) + `<div class="pe-botoes"><button class="btn btn--leve btn--grande" data-ir="1"><i class="fa-solid fa-arrow-left"></i></button><button class="btn btn--primario btn--grande" data-ir="3">Ver resumo <i class="fa-solid fa-arrow-right"></i></button></div>`;
    }

    if (etapa === 3) {
        const pg = PAGAMENTOS.find(p => p.id === pagamento);
        corpo.innerHTML = `
            <div class="resumo-bloco"><button class="editar" data-ir="0">editar</button><h4>Sacolas</h4>
                ${carrinho.map(it => `<p>${it.qtd}× ${nomeModelo(it.modelo)} ${tamanhoDe(it.tamanho).nome} — <b>${brl(unitItem(it) * it.qtd)}</b></p>`).join("")}</div>
            <div class="resumo-bloco"><button class="editar" data-ir="1">editar</button><h4>Entrega</h4>
                <p><b>${esc(cliente.nome)}</b> • ${esc(cliente.telefone)}</p>
                <p>${cliente.modo === "retirada" ? "Retirar com o Cantinho" : esc(enderecoTexto())}</p></div>
            <div class="resumo-bloco"><button class="editar" data-ir="2">editar</button><h4>Pagamento</h4><p>${pg.nome} — ${pg.detalhe}</p></div>
            <p class="aviso-arte aviso-arte--ok"><i class="fa-solid fa-circle-check"></i> <b>Sua arte vai junto com o pedido.</b> O Cantinho recebe o link com a simulação e o seu logo — você não precisa mandar nada.</p>`;
        pe.innerHTML = htmlTotais(c, true) + `<div class="pe-botoes"><button class="btn btn--leve btn--grande" data-ir="2"><i class="fa-solid fa-arrow-left"></i></button><button class="btn btn--whats btn--grande" id="enviarPedido"><i class="fa-brands fa-whatsapp"></i> Enviar pedido</button></div>`;
    }
}

const esc = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const enderecoTexto = () => `${cliente.rua}, ${cliente.numero}${cliente.complemento ? " - " + cliente.complemento : ""} — ${cliente.bairro}, ${cliente.cidade}/${(cliente.uf || "").toUpperCase()} — CEP ${cliente.cep}`;

function validarEtapa(destino) {
    if (destino <= etapa) return true;
    { const it = etapa === 0 && carrinho.find(x => x.qtd < minimoItem(x)); if (it) { toast(`${nomeModelo(it.modelo)}: mínimo de ${minimoItem(it)}`); return false; } }
    if (etapa === 1) {
        if (cliente.nome.trim().length < 2) return erroCampo("#cNome", "Informe o seu nome");
        if (cliente.telefone.replace(/\D/g, "").length < 10) return erroCampo("#cTel", "Informe o WhatsApp com DDD");
        if (cliente.modo === "envio") {
            if (!estimarFrete(cliente.cep)) return erroCampo("#cCep", "Informe um CEP válido");
            for (const [id, campo, msg] of [["#cRua", "rua", "a rua"], ["#cNum", "numero", "o número"], ["#cBairro", "bairro", "o bairro"], ["#cCidade", "cidade", "a cidade"], ["#cUf", "uf", "o estado (UF)"]])
                if (!String(cliente[campo]).trim()) return erroCampo(id, "Informe " + msg);
        }
    }
    return true;
}
function erroCampo(sel, msg) { toast(msg); const el = $(sel); if (el) { el.focus(); el.style.borderColor = "#a23b2a"; } return false; }

$("#gaveta").addEventListener("click", e => {
    if (e.target.closest("[data-fechar-carrinho]")) return fecharCarrinho();
    const b = e.target.closest("button"); if (!b) return;
    const item = b.closest(".item"), it = item && carrinho.find(x => x.id == item.dataset.id);
    if (b.dataset.iq && it) { it.qtd = Math.max(minimoItem(it), it.qtd + +b.dataset.iq); salvarCarrinho(); renderCarrinho(); }
    if (b.hasAttribute("data-rem") && it) { apagarArteItem(it.id); carrinho = carrinho.filter(x => x !== it); salvarCarrinho(); renderCarrinho(); }
    if (b.dataset.ir) { const d = +b.dataset.ir; if (validarEtapa(d)) { etapa = d; renderCarrinho(); $("#corpoCarrinho").scrollTop = 0; } }
    if (b.dataset.modo) { cliente.modo = b.dataset.modo; DB.salvar("cliente", cliente); renderCarrinho(); }
    if (b.dataset.pag) { pagamento = b.dataset.pag; renderCarrinho(); }
    if (b.id === "enviarPedido") enviarPedido();
    if (b.id === "baixarTodas") ultimoPedido.itens.forEach((i, n) => {
        if (!simulacoes[i.arte]) return;
        setTimeout(() => { const a = document.createElement("a"); a.download = `simulacao-${i.arte}.png`; a.href = simulacoes[i.arte]; a.click(); }, n * 400);
    });
});
$("#gaveta").addEventListener("input", e => {
    const el = e.target;
    if (el.dataset.c) {
        let v = el.value;
        if (el.dataset.c === "cep") { v = v.replace(/\D/g, "").slice(0, 8); if (v.length > 5) v = v.slice(0, 5) + "-" + v.slice(5); el.value = v; }
        el.style.borderColor = "";
        cliente[el.dataset.c] = v; DB.salvar("cliente", cliente);
        if (el.dataset.c === "cep") atualizarFrete(v);
    }
});
$("#gaveta").addEventListener("change", e => {
    const el = e.target;
    if (el.hasAttribute("data-iqv")) {
        const it = carrinho.find(x => x.id == el.closest(".item").dataset.id);
        const q = parseInt(el.value) || 0;
        if (q < minimoItem(it)) toast(`Pedido mínimo de ${minimoItem(it)}`);
        it.qtd = Math.max(minimoItem(it), q); salvarCarrinho(); renderCarrinho();
    }
});

async function atualizarFrete(cep) {
    const box = $("#freteBox"); if (!box) return;
    const c = calcular();
    if (cep.replace(/\D/g, "").length < 8) { box.innerHTML = ""; return; }
    box.innerHTML = c.freteInfo ? `<div class="frete-info"><i class="fa-solid fa-truck-fast"></i> Frete estimado para ${c.freteInfo.regiao}: <b>${c.frete ? brl(c.frete) : "Grátis"}</b> • ${c.freteInfo.prazo}</div>` : "";
    $("#peCarrinho .totais").outerHTML = htmlTotais(c, true);
    try {
        const r = await fetch(`https://viacep.com.br/ws/${cep.replace(/\D/g, "")}/json/`);
        const d = await r.json();
        if (d.erro) { box.innerHTML = `<div class="frete-info erro">CEP não encontrado. Confira os números.</div>`; return; }
        Object.assign(cliente, { rua: d.logradouro || cliente.rua, bairro: d.bairro || cliente.bairro, cidade: d.localidade || cliente.cidade, uf: d.uf || cliente.uf });
        DB.salvar("cliente", cliente);
        [["#cRua", "rua"], ["#cBairro", "bairro"], ["#cCidade", "cidade"], ["#cUf", "uf"]].forEach(([s, k]) => { const el = $(s); if (el) el.value = cliente[k]; });
        const n = $("#cNum"); if (n && !n.value) n.focus();
    } catch (e) { /* sem internet: preenche manual */ }
}

function enviarPedido() {
    const c = calcular(), pg = PAGAMENTOS.find(p => p.id === pagamento);
    const id = gerarCodigo("CNT"), chave = gerarChave();
    const reg = {
        chave, pedido: id, data: new Date().toISOString(), cliente: cliente.nome,
        itens: carrinho.map(it => {
            const a = lerArteItem(it.id) || {}, t = tamanhoDe(it.tamanho), m = MODELOS.find(x => x.id === it.modelo);
            return {
                arte: it.arte, modelo: nomeModelo(it.modelo), tamanho: `${t.nome} ${t.medida}`, cor: m && m.corFixa ? "Branca" : it.cor.toUpperCase(),
                alca: ehSacola(it) && alcaDe(it.alca) ? alcaDe(it.alca).nome : "—", texto: it.texto, qtd: it.qtd,
                sim: a.sim || it.foto, logo: a.logo || null, logoNome: a.logoNome || it.arteNome || "",
            };
        }),
    };
    const arteSalva = salvarArtePedido(reg);
    const L = [];
    L.push(`*Novo pedido — ${LOJA.nome}* 🛍️`, `Pedido: *${id}*`, "");
    L.push("*Produtos personalizados*");
    carrinho.forEach((it, i) => {
        const t = tamanhoDe(it.tamanho), u = unitItem(it), m = modeloDe(it.modelo);
        L.push(`${i + 1}) ${m.nome} — ${t.tipo === "kit" ? t.medida : `${t.nome} (${t.medida})`}`);
        L.push(`   Cor: ${m.corFixa ? "Branca" : it.cor.toUpperCase()}${ehSacola(it) && alcaDe(it.alca) ? " • Alça: " + alcaDe(it.alca).nome : ""}`);
        if (it.texto) L.push(`   Texto: ${it.texto}`);
        L.push(`   Arte: ${it.arte}${it.arteNome ? " (" + it.arteNome + ")" : ""}`);
        L.push(`   ${it.qtd} ${m.unidade ? unidadeDe(m, it.qtd) : "un."} × ${brl(u)} = *${brl(u * it.qtd)}*`);
    });
    L.push("", `Subtotal: ${brl(c.subtotal)}`);
    if (cliente.modo === "envio") L.push(`Frete (estimativa ${c.freteInfo.regiao}): ${c.frete ? brl(c.frete) : "Grátis"}`);
    if (c.desconto) L.push(`Desconto Pix: - ${brl(c.desconto)}`);
    L.push(`*Total: ${brl(c.total)}*`, "");
    L.push("*Cliente*", `${cliente.nome} • ${cliente.telefone}`);
    L.push(cliente.modo === "envio" ? `Entrega: ${enderecoTexto()}` : `Entrega: vou retirar (${LOJA.retirada || "combinar local"})`);
    L.push("", `*Pagamento:* ${pg.nome}`);
    if (arteSalva) L.push("", `🖼️ *Ver a arte (simulação + logo):*`, linkArte(chave));
    const link = linkWhats(LOJA.whatsapp, L.join("\n"));

    const pedidos = DB.ler("pedidos", []);
    pedidos.unshift({
        id, arte: arteSalva ? chave : null, data: new Date().toISOString(), status: "novo", cliente: { ...cliente }, pagamento: pg.nome,
        itens: carrinho.map(it => ({ arte: it.arte, modelo: nomeModelo(it.modelo), tamanho: tamanhoDe(it.tamanho).nome + " " + tamanhoDe(it.tamanho).medida, cor: it.cor, alca: ehSacola(it) && alcaDe(it.alca) ? alcaDe(it.alca).nome : "—", texto: it.texto, qtd: it.qtd, unit: unitItem(it), foto: it.foto })),
        subtotal: c.subtotal, frete: c.frete, desconto: c.desconto, total: c.total,
    });
    DB.salvar("pedidos", pedidos.slice(0, 200));

    ultimoPedido = { id, link, itens: carrinho.map(it => ({ arte: it.arte })) };
    carrinho.forEach(it => apagarArteItem(it.id));
    carrinho = []; salvarCarrinho();
    window.open(link, "_blank");
    renderCarrinho();
}

// ═══════════════════════ GERAL ═══════════════════════
document.addEventListener("click", e => {
    const b = e.target.closest("[data-personalizar]");
    if (b) { e.preventDefault(); if ($("#gaveta").classList.contains("aberto")) fecharCarrinho(); abrirSimulador(b.dataset.personalizar); }
});
$("#abrirCarrinho").addEventListener("click", abrirCarrinho);
document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!$("#lightbox").hidden) $("#lightbox").hidden = true;
    else if ($("#modalSim").classList.contains("aberto")) fecharSimulador();
    else if ($("#gaveta").classList.contains("aberto")) fecharCarrinho();
});

// Link direto: site/#personalizar ou site/#personalizar/colorida
function abrirPeloLink() {
    const h = decodeURIComponent(location.hash);
    if (h.startsWith("#personalizar")) abrirSimulador(h.split("/")[1]);
}

montarVitrine();
salvarCarrinho();
document.fonts && document.fonts.ready.then(() => desenhar());
abrirPeloLink();
window.addEventListener("hashchange", abrirPeloLink);
