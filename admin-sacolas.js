// O Cantinho — Painel: aba "Sacolas e preços" (o dono edita o que aparece no site) | TF Solutions
// Tudo fica numa folha só ("catalogo"), que o site lê ao abrir.

function salvarCatalogo(msg = "Salvo ✓ Já está no site.") {
    rotularFaixas();
    const dados = {
        versao: CATALOGO_VERSAO,
        loja: { ...LOJA },
        faixas: FAIXAS.map(f => ({ min: f.min, desconto: f.desconto })),
        tamanhos: TAMANHOS.map(t => ({ ...t })),
        modelos: MODELOS.map(m => ({ ...m })),
        cetimExtra: (ALCAS.find(a => a.id === "cetim") || {}).extra || 0,
        atualizadoEm: new Date().toISOString(),
    };
    if (!DB.salvar("catalogo", dados)) { toast("Sem espaço para tantas fotos. Use menos fotos ou fotos menores."); return false; }
    toast(msg); renderSacolas(); return true;
}

// Aceita "3,50", "3.50" e "1.234,50"
const lerNumero = v => { let s = String(v || "").replace(/[^\d.,-]/g, ""); s = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s; return parseFloat(s) || 0; };
const novoId = pref => pref + Date.now().toString(36) + Math.floor(Math.random() * 99);
const pct = v => Math.round((v || 0) * 1000) / 10;
const reais = v => (v || v === 0) ? String(v).replace(".", ",") : "";

// Fotos: reduzidas para ~900 px antes de salvar
function reduzirFoto(arquivo, max = 900) {
    return new Promise((ok, erro) => {
        const leitor = new FileReader();
        leitor.onerror = erro;
        leitor.onload = () => {
            const img = new Image();
            img.onerror = erro;
            img.onload = () => {
                const e = Math.min(1, max / Math.max(img.width, img.height));
                const c = document.createElement("canvas");
                c.width = Math.round(img.width * e); c.height = Math.round(img.height * e);
                const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
                x.drawImage(img, 0, 0, c.width, c.height);
                ok(c.toDataURL("image/jpeg", .8));
            };
            img.src = leitor.result;
        };
        leitor.readAsDataURL(arquivo);
    });
}

// ─── Lista ───
function renderSacolas() {
    $("#listaModelosAdm").innerHTML = MODELOS.length ? MODELOS.map(m => {
        const tams = tamanhosDoModelo(m);
        const ligado = m.ativo !== false && tams.length;
        return `<div class="mod ${ligado ? "" : "mod--off"}" data-mod="${m.id}">
            <img src="${(m.fotos && m.fotos[0]) || "assets/logo.png"}" alt="">
            <div class="mod__txt"><b>${esc(m.nome)}</b>
                <small>${tams.length ? tams.map(t => `${esc(t.nome)} ${brl(m.precos[t.id])}`).join(" • ") : "Sem preço em nenhum tamanho"}</small>
                <small>${ligado ? "Aparece no site" : "Escondido do site"}</small></div>
            <div class="mod__acoes">
                <button data-ligar title="${ligado ? "Esconder do site" : "Mostrar no site"}" aria-label="Mostrar ou esconder"><i class="fa-solid fa-eye${ligado ? "" : "-slash"}"></i></button>
                <button data-duplicar title="Duplicar" aria-label="Duplicar"><i class="fa-regular fa-copy"></i></button>
                <button data-editar title="Editar" aria-label="Editar"><i class="fa-solid fa-pen"></i></button>
            </div>
        </div>`;
    }).join("") : `<div class="vazio">Nenhum modelo ainda. Toque em "Novo modelo".</div>`;

    $("#listaTamanhosAdm").innerHTML = TAMANHOS.map(t => `
        <div class="mod" data-tamadm="${t.id}">
            <div class="mod__txt"><b>${esc(t.nome)} — ${esc(t.medida)}</b><small>${t.ideal ? "Ideal para: " + esc(t.ideal) : "&nbsp;"}</small></div>
            <div class="mod__acoes"><button data-editar aria-label="Editar"><i class="fa-solid fa-pen"></i></button></div>
        </div>`).join("");

    renderRegras(); renderLoja();
}

$("#listaModelosAdm").addEventListener("click", e => {
    const card = e.target.closest("[data-mod]"); if (!card) return;
    const m = MODELOS.find(x => x.id === card.dataset.mod);
    if (e.target.closest("[data-ligar]")) {
        if (m.ativo === false && !tamanhosDoModelo(m).length) return toast("Coloque o preço de pelo menos um tamanho antes");
        m.ativo = m.ativo === false; salvarCatalogo(m.ativo ? "Agora aparece no site ✓" : "Escondido do site ✓");
    }
    if (e.target.closest("[data-duplicar]")) {
        const copia = JSON.parse(JSON.stringify(m));
        copia.id = novoId("m"); copia.nome = m.nome + " (cópia)";
        abrirModelo(copia, true);
    }
    if (e.target.closest("[data-editar]")) abrirModelo(m);
});
$("#novoModelo").addEventListener("click", () => abrirModelo({
    id: novoId("m"), nome: "", resumo: "", acabamento: "", fotos: [], precos: {}, corPadrao: "#1f2a44", ativo: true,
}, true));

// ─── Modelo ───
function abrirModelo(m, novo = false) {
    let fotos = [...(m.fotos || [])];
    const corFixa = !!m.corFixa;
    abrirFolha(`
        <h3>${novo ? "Novo modelo" : "Editar modelo"}</h3>
        <div class="campo"><label>Fotos (a primeira é a capa)</label><div class="fotos-adm" id="fotosAdm"></div></div>
        <div class="campo"><label for="mNome">Nome</label><input id="mNome" value="${esc(m.nome)}" placeholder="Ex: Sacola Kraft com Logo"></div>
        <div class="campo"><label for="mResumo">Descrição</label><textarea id="mResumo" maxlength="180" placeholder="O que essa sacola tem de especial">${esc(m.resumo)}</textarea></div>
        <div class="campo"><label for="mAcab">Papel e acabamento</label><input id="mAcab" value="${esc(m.acabamento)}" placeholder="Ex: Papel 170g com cordão"></div>
        <div class="campo"><label for="mFundo">Cor da sacola</label>
            <select id="mFundo"><option value="livre" ${corFixa ? "" : "selected"}>O cliente escolhe a cor</option><option value="branca" ${corFixa ? "selected" : ""}>Sempre branca</option></select></div>
        <div class="campo" id="campoCorPadrao" ${corFixa ? "hidden" : ""}><label for="mCor">Cor que aparece primeiro</label><input id="mCor" type="color" value="${m.corPadrao || "#1f2a44"}"></div>
        <div class="campo"><label>Preço por unidade em cada tamanho <small style="font-weight:400;color:var(--suave)">(deixe vazio se não faz esse tamanho)</small></label>
            <div class="precos-tam">${TAMANHOS.map(t => `<label>${esc(t.nome)}<small>${esc(t.medida)}</small>
                <input inputmode="decimal" data-preco="${t.id}" value="${reais(m.precos[t.id])}" placeholder="R$ 0,00"></label>`).join("")}</div></div>
        <div class="duas">
            <div class="campo"><label for="mMin">Pedido mínimo</label><input id="mMin" type="number" inputmode="numeric" min="1" value="${m.minimo || LOJA.pedidoMinimo}"></div>
            <div class="campo"><label for="mUn">Vendido por</label><select id="mUn"><option value="">unidade</option><option value="kit" ${m.unidade === "kit" ? "selected" : ""}>kit</option></select></div>
        </div>
        <div class="campo"><label>Desconto de atacado <small style="font-weight:400;color:var(--suave)">(deixe vazio se não tem)</small></label>
            ${[0, 1, 2].map(i => { const f = (m.faixas || [])[i] || {}; return `<div class="faixa-linha">
                <label style="font-weight:500;font-size:.8rem">A partir de<input type="number" inputmode="numeric" data-mfmin value="${f.min || ""}" placeholder="un."></label>
                <label style="font-weight:500;font-size:.8rem">Desconto %<input inputmode="decimal" data-mfdesc value="${f.desconto ? reais(pct(f.desconto)) : ""}" placeholder="%"></label><span></span></div>`; }).join("")}</div>
        <label class="chk"><input type="checkbox" id="mAtivo" ${m.ativo !== false ? "checked" : ""}> Mostrar no site</label>
        <div class="folha__botoes">
            ${!novo ? `<button type="button" class="btn btn--perigo" id="mExcluir" aria-label="Excluir"><i class="fa-solid fa-trash"></i></button>` : `<button type="button" class="btn btn--leve" data-fechar>Cancelar</button>`}
            <button class="btn btn--primario">Salvar</button>
        </div>`, () => {
        const nome = $("#mNome").value.trim();
        if (!nome) return toast("Escreva o nome do modelo");
        const precos = {};
        let erro = false;
        $$("[data-preco]", form).forEach(i => {
            if (!i.value.trim()) return;
            const v = lerNumero(i.value.replace(/r\$\s*/i, ""));
            if (v <= 0) erro = true; else precos[i.dataset.preco] = Math.round(v * 100) / 100;
        });
        if (erro) return toast("Confira os preços: use números, ex. 3,50");
        if (!Object.keys(precos).length) return toast("Coloque o preço de pelo menos um tamanho");
        const branca = $("#mFundo").value === "branca";
        const minimo = parseInt($("#mMin").value) || 0;
        if (minimo < 1) return toast("Pedido mínimo precisa ser 1 ou mais");
        const faixas = [];
        for (const l of $$(".faixa-linha", form)) {
            const fm = parseInt($("[data-mfmin]", l).value) || 0, fd = lerNumero($("[data-mfdesc]", l).value) / 100;
            if (!fm && !fd) continue;
            if (fm <= minimo) return toast(`O desconto precisa começar acima de ${minimo}`);
            if (fd <= 0 || fd > .8) return toast("Desconto entre 1% e 80%");
            faixas.push({ min: fm, desconto: fd });
        }
        faixas.sort((a, b) => a.min - b.min);
        const atual = {
            ...m, nome, resumo: $("#mResumo").value.trim(), acabamento: $("#mAcab").value.trim(), fotos, precos,
            ativo: $("#mAtivo").checked, minimo, faixas,
        };
        if ($("#mUn").value) atual.unidade = $("#mUn").value; else delete atual.unidade;
        if (branca) { atual.corFixa = "#ffffff"; delete atual.corPadrao; } else { delete atual.corFixa; atual.corPadrao = $("#mCor").value; }
        const i = MODELOS.findIndex(x => x.id === atual.id);
        const antes = i >= 0 ? MODELOS[i] : null;
        if (i >= 0) MODELOS[i] = atual; else MODELOS.push(atual);
        if (!salvarCatalogo()) { if (antes) MODELOS[i] = antes; else MODELOS.pop(); return; }
        fecharFolha();
    });

    const desenharFotos = () => {
        $("#fotosAdm").innerHTML = fotos.map((f, i) => `<figure><img src="${f}" alt=""><button type="button" data-tirar="${i}" aria-label="Tirar foto">✕</button></figure>`).join("") +
            (fotos.length < 4 ? `<label><input type="file" accept="image/*" multiple id="mFotos"><span><i class="fa-solid fa-camera"></i><br>Adicionar</span></label>` : "");
        const inp = $("#mFotos");
        inp && inp.addEventListener("change", async ev => {
            const arqs = [...ev.target.files].slice(0, 4 - fotos.length);
            for (const a of arqs) { try { fotos.push(await reduzirFoto(a)); } catch (_) { toast("Não consegui abrir essa foto"); } }
            desenharFotos();
        });
    };
    desenharFotos();
    $("#fotosAdm").addEventListener("click", ev => {
        const b = ev.target.closest("[data-tirar]"); if (!b) return;
        fotos.splice(+b.dataset.tirar, 1); desenharFotos();
    });
    $("#mFundo").addEventListener("change", ev => { $("#campoCorPadrao").hidden = ev.target.value === "branca"; });
    const ex = $("#mExcluir");
    ex && ex.addEventListener("click", () => {
        if (MODELOS.length <= 1) return toast("O site precisa de pelo menos um modelo");
        if (!confirm(`Excluir "${m.nome}"? Ele sai do site.`)) return;
        const i = MODELOS.findIndex(x => x.id === m.id);
        MODELOS.splice(i, 1); salvarCatalogo("Modelo excluído"); fecharFolha();
    });
}

// ─── Tamanhos ───
$("#listaTamanhosAdm").addEventListener("click", e => {
    const card = e.target.closest("[data-tamadm]"); if (card) abrirTamanho(TAMANHOS.find(t => t.id === card.dataset.tamadm));
});
$("#novoTamanho").addEventListener("click", () => abrirTamanho({ id: novoId("t"), nome: "", w: "", h: "", d: "", ideal: "" }, true));

function abrirTamanho(t, novo = false) {
    abrirFolha(`
        <h3>${novo ? "Novo tamanho" : "Editar tamanho"}</h3>
        <div class="campo"><label for="tNome">Nome</label><input id="tNome" value="${esc(t.nome)}" placeholder="Ex: Sacola M"></div>
        <div class="campo"><label for="tTipo">É uma</label><select id="tTipo">
            <option value="sacola">Sacola</option><option value="caixa" ${t.tipo === "caixa" ? "selected" : ""}>Caixa</option><option value="kit" ${t.tipo === "kit" ? "selected" : ""}>Kit (sacola + caixa)</option></select></div>
        <div class="campo"><label>Medidas em cm</label>
            <div class="tres">
                <input id="tW" inputmode="decimal" value="${reais(t.w)}" placeholder="Largura" aria-label="Largura">
                <input id="tH" inputmode="decimal" value="${reais(t.h)}" placeholder="Altura" aria-label="Altura">
                <input id="tD" inputmode="decimal" value="${reais(t.d)}" placeholder="Fundo" aria-label="Fundo (lateral)">
            </div><small class="ajuda">Largura × altura × fundo (a lateral da sacola)</small></div>
        <div class="campo"><label for="tIdeal">Ideal para <small style="font-weight:400;color:var(--suave)">(opcional)</small></label><input id="tIdeal" value="${esc(t.ideal)}" placeholder="Ex: celulares, perfumes"></div>
        ${novo ? `<p class="ajuda">Depois, coloque o preço desse tamanho em cada modelo.</p>` : ""}
        <div class="folha__botoes">
            ${!novo ? `<button type="button" class="btn btn--perigo" id="tExcluir" aria-label="Excluir"><i class="fa-solid fa-trash"></i></button>` : `<button type="button" class="btn btn--leve" data-fechar>Cancelar</button>`}
            <button class="btn btn--primario">Salvar</button>
        </div>`, () => {
        const nome = $("#tNome").value.trim();
        const w = lerNumero($("#tW").value), h = lerNumero($("#tH").value), d = lerNumero($("#tD").value);
        if (!nome) return toast("Escreva o nome do tamanho");
        if (w <= 0 || h <= 0 || d <= 0 || w > 100 || h > 100 || d > 60) return toast("Confira as medidas em cm");
        const fmt = v => String(v).replace(".", ",");
        const tipo = $("#tTipo").value;
        const atual = { ...t, nome, tipo, w, h, d, medida: tipo === "kit" && t.tipo === "kit" ? t.medida : `${fmt(w)} × ${fmt(h)} × ${fmt(d)} cm`, ideal: $("#tIdeal").value.trim() };
        const i = TAMANHOS.findIndex(x => x.id === t.id);
        if (i >= 0) TAMANHOS[i] = atual; else TAMANHOS.push(atual);
        const ordem = { sacola: 0, caixa: 1, kit: 2 };
        TAMANHOS.sort((a, b) => (ordem[a.tipo] || 0) - (ordem[b.tipo] || 0) || a.w * a.h - b.w * b.h);
        if (salvarCatalogo()) fecharFolha();
    });
    const ex = $("#tExcluir");
    ex && ex.addEventListener("click", () => {
        if (TAMANHOS.length <= 1) return toast("O site precisa de pelo menos um tamanho");
        if (!confirm(`Excluir o tamanho "${t.nome}"? O preço dele sai de todos os modelos.`)) return;
        TAMANHOS.splice(TAMANHOS.findIndex(x => x.id === t.id), 1);
        MODELOS.forEach(m => delete m.precos[t.id]);
        salvarCatalogo("Tamanho excluído"); fecharFolha();
    });
}

// ─── Regras de venda ───
function renderRegras() {
    const f = $("#formRegras");
    f.innerHTML = `
        <div class="campo"><label for="rMin">Pedido mínimo padrão</label><input id="rMin" type="number" inputmode="numeric" min="1" value="${LOJA.pedidoMinimo}"></div>
        <p class="ajuda">Cada produto pode ter o seu mínimo e o seu desconto de atacado (edite o produto). Os valores abaixo valem para produtos novos.</p>
        <div class="campo"><label>Desconto de atacado padrão</label>
            <div id="rFaixas">${FAIXAS.map((x, i) => `<div class="faixa-linha">
                <label style="font-weight:500;font-size:.8rem">A partir de<input type="number" inputmode="numeric" data-fmin value="${x.min}" ${i === 0 ? "disabled" : ""}></label>
                <label style="font-weight:500;font-size:.8rem">Desconto %<input inputmode="decimal" data-fdesc value="${reais(pct(x.desconto))}" ${i === 0 ? "disabled" : ""}></label>
                ${i === 0 ? "<span></span>" : `<button type="button" data-ftirar aria-label="Tirar faixa"><i class="fa-solid fa-xmark"></i></button>`}
            </div>`).join("")}</div>
            <button type="button" class="btn btn--leve btn--peq" id="rMais"><i class="fa-solid fa-plus"></i> Mais uma faixa</button>
            <p class="ajuda" style="margin-top:.4rem">A primeira faixa começa no pedido mínimo, com preço cheio.</p></div>
        <div class="duas">
            <input id="rCetim" type="hidden" value="${reais((ALCAS.find(a => a.id === "cetim") || {}).extra || 0)}">
            <div class="campo"><label for="rPix">Desconto no Pix (%)</label><input id="rPix" inputmode="decimal" value="${reais(pct(LOJA.descontoPix))}"></div>
        </div>
        <div class="duas">
            <div class="campo"><label for="rFrete">Frete grátis acima de (R$) <small style="font-weight:400;color:var(--suave)">— 0 desliga</small></label><input id="rFrete" inputmode="decimal" value="${reais(LOJA.freteGratisAcima)}"></div>
            <div class="campo"><label for="rUFs">Só para os estados <small style="font-weight:400;color:var(--suave)">— vazio = todos</small></label><input id="rUFs" value="${esc((LOJA.freteGratisUFs || []).join(", "))}" placeholder="Ex: PR, SP"></div>
        </div>
        <button class="btn btn--primario">Salvar regras</button>`;
}
function lerFaixasDaTela(min) {
    return $$(".faixa-linha", $("#formRegras")).map((l, i) => ({
        min: i === 0 ? min : parseInt($("[data-fmin]", l).value) || 0,
        desconto: i === 0 ? 0 : lerNumero($("[data-fdesc]", l).value) / 100,
    }));
}
$("#formRegras").addEventListener("click", e => {
    const b = e.target.closest("[data-ftirar]");
    if (!e.target.closest("#rMais") && !b) return;
    // guarda o que já foi digitado antes de redesenhar
    const linhas = lerFaixasDaTela(LOJA.pedidoMinimo);
    if (b) linhas.splice($$(".faixa-linha", $("#formRegras")).indexOf(b.closest(".faixa-linha")), 1);
    else { const ult = linhas[linhas.length - 1]; linhas.push({ min: ult.min + 50, desconto: Math.min(.5, ult.desconto + .05) }); }
    const minDigitado = $("#rMin").value, cetim = $("#rCetim").value, pix = $("#rPix").value, frete = $("#rFrete").value, ufs = $("#rUFs").value;
    FAIXAS.splice(0, FAIXAS.length, ...linhas);
    renderRegras();
    $("#rMin").value = minDigitado; $("#rCetim").value = cetim; $("#rPix").value = pix; $("#rFrete").value = frete; $("#rUFs").value = ufs;
});
$("#formRegras").addEventListener("submit", e => {
    e.preventDefault();
    const min = parseInt($("#rMin").value) || 0;
    if (min < 1) return toast("Pedido mínimo precisa ser 1 ou mais");
    const linhas = lerFaixasDaTela(min);
    for (const [i, l] of linhas.entries()) {
        if (i && l.min <= min) return toast(`As faixas de desconto precisam começar acima de ${min} unidades`);
        if (l.desconto < 0 || l.desconto > .8) return toast("Desconto entre 0% e 80%");
    }
    if (new Set(linhas.map(l => l.min)).size !== linhas.length) return toast("Duas faixas com a mesma quantidade");
    LOJA.pedidoMinimo = min;
    FAIXAS.splice(0, FAIXAS.length, ...linhas);
    const cetim = ALCAS.find(a => a.id === "cetim"); if (cetim) cetim.extra = Math.max(0, lerNumero($("#rCetim").value));
    LOJA.freteGratisUFs = $("#rUFs").value.toUpperCase().split(/[^A-Z]+/).filter(u => u.length === 2);
    LOJA.descontoPix = Math.min(.5, Math.max(0, lerNumero($("#rPix").value) / 100));
    LOJA.freteGratisAcima = Math.max(0, lerNumero($("#rFrete").value));
    salvarCatalogo("Regras salvas ✓");
});

// ─── Dados da loja ───
const formatarTel = d => d.length > 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
const soDigitosTel = v => { let d = String(v).replace(/\D/g, ""); if (d.length > 11 && d.startsWith("55")) d = d.slice(2); return d.slice(0, 11); };
function renderLoja() {
    const f = $("#formLoja");
    f.innerHTML = `
        <div class="campo"><label for="lWhats">WhatsApp que recebe os pedidos</label><input id="lWhats" type="tel" inputmode="numeric" value="${formatarTel(soDigitosTel(LOJA.whatsapp))}" placeholder="(51) 99999-9999"></div>
        <div class="campo"><label for="lPrazo">Prazo de produção</label><input id="lPrazo" value="${esc(LOJA.prazoProducao)}" placeholder="Ex: 7 a 12 dias úteis após a aprovação da arte"></div>
        <div class="campo"><label for="lRetirada">Endereço para retirada <small style="font-weight:400;color:var(--suave)">(vazio = combinar pelo WhatsApp)</small></label><input id="lRetirada" value="${esc(LOJA.retirada || "")}" placeholder="Rua, número – bairro, cidade"></div>
        <h3 class="titulo" style="font-size:1rem;margin-top:.4rem">Pagamento (vai na mensagem para o cliente)</h3>
        <div class="campo"><label for="lPix">Chave Pix</label><input id="lPix" value="${esc(LOJA.pixChave)}" placeholder="CNPJ, celular, e-mail ou chave aleatória"></div>
        <div class="campo"><label for="lPixNome">Nome que aparece no Pix</label><input id="lPixNome" value="${esc(LOJA.pixNome)}" placeholder="Ex: O Cantinho Personalizados"></div>
        <div class="campo"><label for="lCartao">Link de pagamento no cartão <small style="font-weight:400;color:var(--suave)">(opcional — também dá para colar um link diferente em cada pedido)</small></label><input id="lCartao" type="url" value="${esc(LOJA.linkCartao)}" placeholder="https://..."></div>
        <button class="btn btn--primario">Salvar dados</button>`;
    $("#lWhats").addEventListener("input", e => { e.target.value = formatarTel(soDigitosTel(e.target.value)); });
}
$("#formLoja").addEventListener("submit", e => {
    e.preventDefault();
    const d = soDigitosTel($("#lWhats").value);
    if (d.length < 10) return toast("WhatsApp com DDD, ex. (51) 99999-9999");
    if (!$("#lPrazo").value.trim()) return toast("Escreva o prazo de produção");
    LOJA.whatsapp = "55" + d;
    const cartao = $("#lCartao").value.trim();
    if (cartao && !/^https:\/\/\S+$/i.test(cartao)) return toast("O link do cartão precisa começar com https://");
    LOJA.prazoProducao = $("#lPrazo").value.trim();
    LOJA.pixChave = $("#lPix").value.trim().slice(0, 80);
    LOJA.pixNome = $("#lPixNome").value.trim().slice(0, 60);
    LOJA.linkCartao = cartao;
    LOJA.retirada = $("#lRetirada").value.trim().slice(0, 120);
    salvarCatalogo("Dados salvos ✓");
});

// ─── Enviar pagamento ao cliente (botão em cada pedido) ───
// O catálogo não recebe pagamento: o dono confere o pedido e manda daqui a
// mensagem pronta com o Pix ou o link do cartão para o WhatsApp do cliente.
function abrirCobranca(p) {
    let forma = /cart/i.test(p.pagamento) ? "cartao" : "pix";
    const primeiroNome = String(p.cliente.nome || "").split(/[\s—-]/)[0];
    const montar = () => {
        const valor = lerNumero($("#cValor").value);
        const L = [`Olá, ${primeiroNome}! 😊 Recebemos seu pedido *${p.id}* das sacolas personalizadas.`, "", `*Total: ${brl(valor)}*`];
        const obs = $("#cObs").value.trim();
        if (obs) L.push(obs);
        L.push("");
        if (forma === "pix") {
            L.push("Para pagar no *Pix*:", `Chave: ${LOJA.pixChave || "(chave Pix)"}`);
            if (LOJA.pixNome) L.push(`Nome: ${LOJA.pixNome}`);
            L.push("", "Depois é só mandar o comprovante aqui. Assim que confirmar, a gente começa a sua arte final! 🛍️");
        } else {
            L.push("Para pagar no *cartão*, é só usar este link:", $("#cLink").value.trim() || "(link de pagamento)",
                "", "Assim que o pagamento for confirmado, a gente começa a sua arte final! 🛍️");
        }
        return L.join("\n");
    };
    abrirFolha(`
        <h3>Enviar pagamento — ${esc(p.id)}</h3>
        <p class="ajuda">${esc(p.cliente.nome)} escolheu <b>${esc(p.pagamento)}</b>. Confira o valor (com o frete combinado) e mande pelo WhatsApp.</p>
        <div class="tipo"><button type="button" data-forma="pix" class="${forma === "pix" ? "ativo" : ""}">Pix</button><button type="button" data-forma="cartao" class="${forma === "cartao" ? "ativo" : ""}">Cartão</button></div>
        <div class="campo"><label for="cValor">Valor a cobrar (R$)</label><input id="cValor" inputmode="decimal" value="${reais(Math.round(p.total * 100) / 100)}"></div>
        <div class="campo" id="campoLink" ${forma === "pix" ? "hidden" : ""}><label for="cLink">Link de pagamento</label><input id="cLink" type="url" value="${esc(LOJA.linkCartao)}" placeholder="Cole aqui o link gerado no banco ou na maquininha"></div>
        <div class="campo"><label for="cObs">Observação <small style="font-weight:400;color:var(--suave)">(opcional)</small></label><input id="cObs" maxlength="140" placeholder="Ex: frete por SEDEX incluído"></div>
        <div class="campo"><label>Mensagem que vai para o cliente</label><textarea id="cPrevia" readonly style="min-height:170px;font-size:.85rem;color:var(--suave)"></textarea></div>
        <div class="folha__botoes"><button type="button" class="btn btn--leve" data-fechar>Cancelar</button><button class="btn btn--primario"><i class="fa-brands fa-whatsapp"></i> Abrir no WhatsApp</button></div>`, () => {
        if (lerNumero($("#cValor").value) <= 0) return toast("Informe o valor");
        if (forma === "pix" && !LOJA.pixChave) return toast("Cadastre a chave Pix em Sacolas e preços → Dados da loja");
        if (forma === "cartao" && !/^https:\/\/\S+$/i.test($("#cLink").value.trim())) return toast("Cole o link do cartão (começa com https://)");
        let tel = String(p.cliente.telefone || "").replace(/\D/g, "");
        if (tel.length <= 11) tel = "55" + tel;
        window.open(`https://wa.me/${tel}?text=${encodeURIComponent(montar())}`, "_blank");
        fecharFolha();
    });
    const atualizar = () => { $("#cPrevia").value = montar(); };
    $$(".tipo button", form).forEach(b => b.addEventListener("click", () => {
        forma = b.dataset.forma; $$(".tipo button", form).forEach(x => x.classList.toggle("ativo", x === b));
        $("#campoLink").hidden = forma === "pix"; atualizar();
    }));
    ["#cValor", "#cLink", "#cObs"].forEach(s => $(s).addEventListener("input", atualizar));
    atualizar();
}
