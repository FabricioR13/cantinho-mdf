// O Cantinho — Painel simples: entradas, saídas e estoque | TF Solutions
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("ver"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("ver"), 2400); }

const CATEGORIAS = {
    entrada: ["Venda de sacolas", "Venda de caixinhas", "Venda na Shopee", "Venda de semijoias", "Outros"],
    saida: ["Papel e sacolas lisas", "Impressão", "Cordões e fitas", "Embalagem e envio", "Taxas (Shopee, cartão)", "Outros"],
};

// ─── Dados de demonstração ───
function semear() {
    if (DB.ler("semeado", false)) return;
    const d = new Date(), ym = hojeISO().slice(0, 7), dia = n => `${ym}-${String(Math.min(n, d.getDate())).padStart(2, "0")}`;
    DB.salvar("mov", [
        { id: 1, tipo: "entrada", descricao: "100 sacolas coloridas — Loja Mega Cell", categoria: "Venda de sacolas", valor: 336, data: dia(2) },
        { id: 2, tipo: "saida", descricao: "Resma de papel 170g", categoria: "Papel e sacolas lisas", valor: 118.5, data: dia(2) },
        { id: 3, tipo: "entrada", descricao: "Pedidos da Shopee (semana)", categoria: "Venda na Shopee", valor: 189.9, data: dia(3) },
        { id: 4, tipo: "saida", descricao: "Cordão preto 100 m", categoria: "Cordões e fitas", valor: 42, data: dia(3) },
        { id: 5, tipo: "saida", descricao: "Envio Correios — Mega Cell", categoria: "Embalagem e envio", valor: 24.9, data: dia(4) },
    ]);
    DB.salvar("estoque", [
        { id: 1, nome: "Sacola lisa branca — Pequena", unidade: "un.", qtd: 120, minimo: 50 },
        { id: 2, nome: "Sacola lisa branca — Média", unidade: "un.", qtd: 230, minimo: 80 },
        { id: 3, nome: "Sacola lisa branca — Grande", unidade: "un.", qtd: 35, minimo: 50 },
        { id: 4, nome: "Papel 170g (folhas A3)", unidade: "folhas", qtd: 400, minimo: 150 },
        { id: 5, nome: "Cordão preto", unidade: "m", qtd: 80, minimo: 40 },
        { id: 6, nome: "Fita de cetim", unidade: "m", qtd: 12, minimo: 30 },
        { id: 7, nome: "Caixas de envio", unidade: "un.", qtd: 18, minimo: 10 },
    ]);
    DB.salvar("semeado", true);
}

// Produtos reais do Cantinho (medidas e peso por unidade informados pelo cliente)
const PRODUTOS_CANTINHO = [
    { nome: "Sacola G", medidas: { w: 28, h: 21, d: 10 }, pesoG: 44 },
    { nome: "Sacola M", medidas: { w: 21, h: 21, d: 7 }, pesoG: 34 },
    { nome: "Sacola Vertical", medidas: { w: 19, h: 33, d: 8 }, pesoG: 47 },
    { nome: "Caixa joia", medidas: { w: 9, h: 8, d: 4 }, pesoG: 15 },
    { nome: "Caixa iPhone", medidas: { w: 18, h: 9, d: 2.5 }, pesoG: 30 },
];
function atualizarEstoqueV2() {
    if (DB.ler("estoqueV2", false)) return;
    let lista = DB.ler("estoque", []).filter(i => !/^Sacola lisa branca/.test(i.nome));
    PRODUTOS_CANTINHO.forEach((p, n) => {
        if (!lista.some(i => i.nome === p.nome)) lista.push({ id: Date.now() + n, unidade: "un.", qtd: 0, minimo: 0, ...p });
    });
    DB.salvar("estoque", lista);
    DB.salvar("estoqueV2", true);
}
// Pacotes reais informados pelo cliente (caixas de iPhone montadas)
function atualizarPacotesV1() {
    if (DB.ler("pacotesV1", false)) return;
    const iphone = DB.ler("estoque", []).find(i => i.nome === "Caixa iPhone");
    if (!iphone) return;
    const lista = DB.ler("pacotes", []);
    lista.push(
        { id: Date.now(), nome: "10 caixas iPhone montadas", itens: [{ estId: iphone.id, qtd: 10 }], caixa: { w: 25, h: 25, d: 18 }, pesoCaixaG: 200 },
        { id: Date.now() + 1, nome: "100 caixas iPhone montadas", itens: [{ estId: iphone.id, qtd: 100 }], caixa: { w: 50, h: 50, d: 33 }, pesoCaixaG: 500 },
    );
    DB.salvar("pacotes", lista);
    DB.salvar("pacotesV1", true);
}
// Kit informado pelo cliente: 10 sacolas (dobradas) + 10 caixas iPhone (montadas), 1 kg no total
function atualizarPacotesV2() {
    if (DB.ler("pacotesV2", false)) return;
    const est = DB.ler("estoque", []);
    const sacola = est.find(i => i.nome === "Sacola M"), iphone = est.find(i => i.nome === "Caixa iPhone");
    if (!sacola || !iphone) return;
    const lista = DB.ler("pacotes", []);
    lista.push({ id: Date.now() + 2, nome: "Kit 10 sacolas + 10 caixas iPhone", itens: [{ estId: sacola.id, qtd: 10 }, { estId: iphone.id, qtd: 10 }], caixa: { w: 24, h: 26, d: 36 }, pesoCaixaG: 360 });
    DB.salvar("pacotes", lista);
    DB.salvar("pacotesV2", true);
}

// ─── Login (demonstração) ───
function entrar() {
    $("#telaLogin").hidden = true; $("#app").hidden = false;
    semear(); atualizarEstoqueV2(); atualizarPacotesV1(); atualizarPacotesV2(); render();
}
$("#formLogin").addEventListener("submit", e => {
    e.preventDefault();
    if ($("#senha").value === SENHA_DEMO) { try { sessionStorage.setItem("cantinho_logado", "1"); } catch (_) {} entrar(); }
    else { $("#erroLogin").textContent = "Senha incorreta."; $("#senha").select(); }
});
$("#sair").addEventListener("click", () => { try { sessionStorage.removeItem("cantinho_logado"); } catch (_) {} location.reload(); });

// ─── Navegação ───
let tela = "inicio", mesRef = new Date(), filtro = "todas";
mesRef.setDate(1);
$$(".abas button").forEach(b => b.addEventListener("click", () => {
    tela = b.dataset.tela;
    $$(".abas button").forEach(x => x.classList.toggle("ativo", x === b));
    $$(".tela").forEach(t => t.hidden = t.id !== "tela-" + tela);
    render(); scrollTo(0, 0);
}));
document.addEventListener("click", e => {
    const m = e.target.closest("[data-mes]");
    if (m) { mesRef.setMonth(mesRef.getMonth() + +m.dataset.mes); render(); }
    const n = e.target.closest("[data-novo]");
    if (n) abrirMov(n.dataset.novo);
    const f = e.target.closest("[data-filtro]");
    if (f) { filtro = f.dataset.filtro; $$("[data-filtro]").forEach(x => x.classList.toggle("ativo", x === f)); renderCaixa(); }
});

const ymRef = () => `${mesRef.getFullYear()}-${String(mesRef.getMonth() + 1).padStart(2, "0")}`;
const movDoMes = () => DB.ler("mov", []).filter(m => m.data.startsWith(ymRef()));
function totais(lista) {
    const ent = lista.filter(m => m.tipo === "entrada").reduce((s, m) => s + m.valor, 0);
    const sai = lista.filter(m => m.tipo === "saida").reduce((s, m) => s + m.valor, 0);
    return { ent, sai, saldo: ent - sai };
}
const dataBR = iso => new Date(iso + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" });

function render() {
    $("#cabData").textContent = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    $$(".nomeMes").forEach(h => { const s = mesRef.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }); h.textContent = s[0].toUpperCase() + s.slice(1); });
    if (tela === "inicio") renderInicio();
    if (tela === "caixa") renderCaixa();
    if (tela === "estoque") renderEstoque();
    if (tela === "sacolas") renderSacolas();
}

// ─── INÍCIO ───
function renderInicio() {
    const t = totais(movDoMes());
    $("#resumoMes").innerHTML = `
        <div class="cartao"><small>Entrou</small><b class="verde">${brl(t.ent)}</b></div>
        <div class="cartao"><small>Saiu</small><b class="vermelho">${brl(t.sai)}</b></div>
        <div class="cartao cartao--saldo"><small>Sobrou no mês</small><b>${brl(t.saldo)}</b></div>`;

    const baixos = DB.ler("estoque", []).filter(i => (i.minimo > 0 && i.qtd <= i.minimo));
    $("#alertasEstoque").innerHTML = baixos.length ? `<div class="alerta"><i class="fa-solid fa-triangle-exclamation"></i><div><b>Repor estoque:</b> ${baixos.map(i => `${esc(i.nome)} (${i.qtd} ${esc(i.unidade)})`).join(", ")}</div></div>` : "";

    const pedidos = DB.ler("pedidos", []);
    $("#listaPedidos").innerHTML = pedidos.length ? pedidos.slice(0, 20).map(p => {
        const tel = (p.cliente.telefone || "").replace(/\D/g, "");
        return `<div class="pedido" data-ped="${p.id}">
            <div class="pedido__topo">
                <div><b>${esc(p.cliente.nome)} — ${p.id}</b><small>${new Date(p.data).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })} • ${esc(p.pagamento)} • ${p.cliente.modo === "envio" ? esc(p.cliente.cidade + "/" + (p.cliente.uf || "").toUpperCase()) : "Retirada"}</small></div>
                <span class="etiqueta etiqueta--${p.status}">${{ novo: "Novo", pago: "Pago", cancelado: "Cancelado" }[p.status]}</span>
            </div>
            <div class="pedido__itens">${p.itens.map(i => `<figure><img src="${i.foto}" alt=""><figcaption>${i.qtd}× ${esc(i.modelo)}<br>${esc(i.tamanho)} • ${i.arte}</figcaption></figure>`).join("")}</div>
            <div class="pedido__total">Total ${brl(p.total)}</div>
            <div class="pedido__acoes">
                ${p.arte ? `<a class="btn btn--leve" target="_blank" rel="noopener" href="arte.html?a=${p.arte}"><i class="fa-solid fa-image"></i> Ver arte</a>` : ""}
                ${p.status === "novo" && tel ? `<button class="btn btn--primario" data-cobrar><i class="fa-solid fa-money-bill-wave"></i> Enviar pagamento</button>` : ""}
                ${p.status === "novo" ? `<button class="btn btn--entrada" data-pago><i class="fa-solid fa-check"></i> Recebi o pagamento</button>` : ""}
                ${tel ? `<a class="btn btn--leve" target="_blank" rel="noopener" href="https://wa.me/${tel.length <= 11 ? "55" + tel : tel}"><i class="fa-brands fa-whatsapp"></i> Cliente</a>` : ""}
                ${p.status === "novo" ? `<button class="btn btn--perigo" data-cancelar>Cancelar</button>` : ""}
            </div>
        </div>`;
    }).join("") : `<div class="vazio">Os pedidos feitos pelo site aparecem aqui.</div>`;
}
$("#listaPedidos").addEventListener("click", e => {
    const card = e.target.closest("[data-ped]"); if (!card) return;
    const pedidos = DB.ler("pedidos", []), p = pedidos.find(x => x.id === card.dataset.ped);
    if (e.target.closest("[data-cobrar]")) return abrirCobranca(p);
    if (e.target.closest("[data-pago]")) {
        p.status = "pago";
        const mov = DB.ler("mov", []);
        mov.push({ id: Date.now(), tipo: "entrada", descricao: `Pedido ${p.id} — ${p.cliente.nome}`, categoria: "Venda de sacolas", valor: Math.round(p.total * 100) / 100, data: hojeISO(), pedido: p.id });
        DB.salvar("mov", mov); DB.salvar("pedidos", pedidos);
        toast(`Entrada de ${brl(p.total)} lançada ✓`); render();
    }
    if (e.target.closest("[data-cancelar]") && confirm(`Cancelar o pedido ${p.id}?`)) {
        p.status = "cancelado"; DB.salvar("pedidos", pedidos); render();
    }
});

// ─── ENTRADAS E SAÍDAS ───
function renderCaixa() {
    const lista = movDoMes(), t = totais(lista);
    $("#resumoCaixa").innerHTML = `
        <div class="cartao"><small>Entradas</small><b class="verde">${brl(t.ent)}</b></div>
        <div class="cartao"><small>Saídas</small><b class="vermelho">${brl(t.sai)}</b></div>
        <div class="cartao cartao--saldo"><small>Saldo</small><b>${brl(t.saldo)}</b></div>`;
    const filtrada = lista.filter(m => filtro === "todas" || m.tipo === filtro).sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);
    if (!filtrada.length) { $("#listaMov").innerHTML = `<div class="vazio">Nada lançado neste mês.<br><br><button class="btn btn--entrada" data-novo="entrada">Lançar entrada</button> <button class="btn btn--saida" data-novo="saida">Lançar saída</button></div>`; return; }
    let html = "", ultimoDia = "";
    filtrada.forEach(m => {
        if (m.data !== ultimoDia) { html += `<div class="dia">${dataBR(m.data)}</div>`; ultimoDia = m.data; }
        html += `<button class="mov mov--${m.tipo}" data-mov="${m.id}">
            <span class="mov__icone"><i class="fa-solid fa-arrow-${m.tipo === "entrada" ? "down" : "up"}"></i></span>
            <span class="mov__txt"><b>${esc(m.descricao)}</b><small>${esc(m.categoria)}</small></span>
            <span class="mov__valor ${m.tipo === "entrada" ? "verde" : "vermelho"}">${m.tipo === "entrada" ? "+" : "−"} ${brl(m.valor)}</span>
        </button>`;
    });
    html += `<div class="acoes-rapidas" style="margin-top:1rem"><button class="btn btn--entrada" data-novo="entrada"><i class="fa-solid fa-arrow-down"></i> Entrada</button><button class="btn btn--saida" data-novo="saida"><i class="fa-solid fa-arrow-up"></i> Saída</button></div>`;
    $("#listaMov").innerHTML = html;
}
$("#listaMov").addEventListener("click", e => {
    const b = e.target.closest("[data-mov]");
    if (b) abrirMov(null, DB.ler("mov", []).find(m => m.id == b.dataset.mov));
});

// ─── Formulário (folha) ───
const folha = $("#folha"), form = $("#formFolha");
let salvarFolha = null;
function abrirFolha(html, aoSalvar) {
    form.innerHTML = html; salvarFolha = aoSalvar; folha.hidden = false;
    setTimeout(() => { const i = form.querySelector("input:not([type=hidden])"); i && i.focus(); }, 50);
}
function fecharFolha() { folha.hidden = true; salvarFolha = null; }
folha.addEventListener("click", e => { if (e.target.closest("[data-fechar]")) fecharFolha(); });
form.addEventListener("submit", e => { e.preventDefault(); salvarFolha && salvarFolha(); });
const lerValor = v => parseFloat(String(v).replace(/\./g, "").replace(",", ".")) || 0;

function abrirMov(tipo, mov) {
    tipo = mov ? mov.tipo : tipo;
    const opcoes = t => CATEGORIAS[t].map(c => `<option ${mov && mov.categoria === c ? "selected" : ""}>${c}</option>`).join("");
    abrirFolha(`
        <h3>${mov ? "Editar lançamento" : "Novo lançamento"}</h3>
        <div class="tipo"><button type="button" data-tipo="entrada" class="${tipo === "entrada" ? "ativo" : ""}"><i class="fa-solid fa-arrow-down"></i> Entrada</button>
            <button type="button" data-tipo="saida" class="${tipo === "saida" ? "ativo" : ""}"><i class="fa-solid fa-arrow-up"></i> Saída</button></div>
        <div class="campo"><label for="fDesc">Descrição</label><input id="fDesc" value="${esc(mov?.descricao || "")}" placeholder="${tipo === "entrada" ? "Ex: 50 sacolas — Loja X" : "Ex: Cordão preto 100 m"}"></div>
        <div class="duas">
            <div class="campo"><label for="fValor">Valor (R$)</label><input id="fValor" inputmode="decimal" value="${mov ? String(mov.valor).replace(".", ",") : ""}" placeholder="0,00"></div>
            <div class="campo"><label for="fData">Data</label><input id="fData" type="date" value="${mov?.data || hojeISO()}"></div>
        </div>
        <div class="campo"><label for="fCat">Categoria</label><select id="fCat">${opcoes(tipo)}</select></div>
        <div class="folha__botoes">
            ${mov ? `<button type="button" class="btn btn--perigo" id="fExcluir"><i class="fa-solid fa-trash"></i></button>` : `<button type="button" class="btn btn--leve" data-fechar>Cancelar</button>`}
            <button class="btn btn--primario">Salvar</button>
        </div>`, () => {
        const desc = $("#fDesc").value.trim(), valor = lerValor($("#fValor").value);
        if (!desc) return toast("Escreva uma descrição");
        if (valor <= 0) return toast("Informe o valor");
        const lista = DB.ler("mov", []);
        const novo = { id: mov?.id || Date.now(), tipo, descricao: desc, categoria: $("#fCat").value, valor, data: $("#fData").value || hojeISO() };
        const i = lista.findIndex(m => m.id === novo.id);
        if (i >= 0) lista[i] = { ...lista[i], ...novo }; else lista.push(novo);
        DB.salvar("mov", lista); fecharFolha(); toast("Lançamento salvo ✓"); render();
    });
    $$(".tipo button", form).forEach(b => b.addEventListener("click", () => {
        tipo = b.dataset.tipo; $$(".tipo button", form).forEach(x => x.classList.toggle("ativo", x === b));
        $("#fCat").innerHTML = opcoes(tipo);
    }));
    const ex = $("#fExcluir");
    ex && ex.addEventListener("click", () => {
        if (!confirm("Excluir este lançamento?")) return;
        DB.salvar("mov", DB.ler("mov", []).filter(m => m.id !== mov.id)); fecharFolha(); render();
    });
}

// ─── ESTOQUE ───
function renderEstoque() {
    const itens = DB.ler("estoque", []).sort((a, b) => ((a.minimo > 0 && a.qtd <= a.minimo) ? 0 : 1) - ((b.minimo > 0 && b.qtd <= b.minimo) ? 0 : 1) || a.nome.localeCompare(b.nome));
    $("#listaEstoque").innerHTML = itens.length ? itens.map(i => {
        const baixo = (i.minimo > 0 && i.qtd <= i.minimo);
        return `<div class="est ${baixo ? "est--baixo" : ""}" data-est="${i.id}">
            <div class="est__txt"><b>${esc(i.nome)}</b>${i.medidas || i.pesoG ? `<small class="est__ficha">${i.medidas ? textoMedidas(i.medidas) : ""}${i.medidas && i.pesoG ? " • " : ""}${i.pesoG ? fmtNum(i.pesoG) + " g/un." : ""}</small>` : ""}<small>${baixo ? `<span class="aviso"><i class="fa-solid fa-triangle-exclamation"></i> Repor</span> • ` : ""}mínimo ${i.minimo} ${esc(i.unidade)}</small></div>
            <div class="est__ctrl">
                <button data-d="-1" aria-label="Dar baixa">−</button>
                <button class="est__qtd" data-ajustar><b>${i.qtd}</b><small>${esc(i.unidade)}</small></button>
                <button data-d="1" aria-label="Repor">+</button>
            </div>
            <button class="est__editar" data-editar aria-label="Editar"><i class="fa-solid fa-pen"></i></button>
        </div>`;
    }).join("") : `<div class="vazio">Nenhum item no estoque ainda.</div>`;
    renderPacotes();
}
$("#listaEstoque").addEventListener("click", e => {
    const card = e.target.closest("[data-est]"); if (!card) return;
    const lista = DB.ler("estoque", []), item = lista.find(i => i.id == card.dataset.est);
    const d = e.target.closest("[data-d]");
    if (d) { item.qtd = Math.max(0, item.qtd + +d.dataset.d); DB.salvar("estoque", lista); renderEstoque(); }
    if (e.target.closest("[data-ajustar]")) abrirAjuste(item);
    if (e.target.closest("[data-editar]")) abrirItem(item);
});
$("#novoItem").addEventListener("click", () => abrirItem());

function abrirAjuste(item) {
    abrirFolha(`
        <h3>${esc(item.nome)}</h3>
        <p class="ajuda">Agora: <b>${item.qtd} ${esc(item.unidade)}</b></p>
        <div class="tipo"><button type="button" data-tipo="entrada" class="ativo">Entrou (repor)</button><button type="button" data-tipo="saida">Saiu (baixa)</button></div>
        <div class="campo"><label for="fQtd">Quantidade</label><input id="fQtd" type="number" inputmode="numeric" min="0" placeholder="Ex: 100"></div>
        <div class="folha__botoes"><button type="button" class="btn btn--leve" data-fechar>Cancelar</button><button class="btn btn--primario">Salvar</button></div>`, () => {
        const q = parseInt($("#fQtd").value) || 0;
        if (q <= 0) return toast("Informe a quantidade");
        const lista = DB.ler("estoque", []), it = lista.find(i => i.id === item.id);
        it.qtd = Math.max(0, it.qtd + (sentido === "entrada" ? q : -q));
        DB.salvar("estoque", lista); fecharFolha(); toast(`${it.nome}: ${it.qtd} ${it.unidade}`); renderEstoque();
    });
    let sentido = "entrada";
    $$(".tipo button", form).forEach(b => b.addEventListener("click", () => { sentido = b.dataset.tipo; $$(".tipo button", form).forEach(x => x.classList.toggle("ativo", x === b)); }));
}

function abrirItem(item) {
    abrirFolha(`
        <h3>${item ? "Editar item" : "Novo item"}</h3>
        <div class="campo"><label for="fNome">Nome</label><input id="fNome" value="${esc(item?.nome || "")}" placeholder="Ex: Sacola lisa preta — Média"></div>
        <div class="duas">
            <div class="campo"><label for="fQtdI">Quantidade</label><input id="fQtdI" type="number" min="0" inputmode="numeric" value="${item?.qtd ?? ""}"></div>
            <div class="campo"><label for="fUn">Unidade</label><select id="fUn">${["un.", "m", "folhas", "rolos", "kg", "pacotes"].map(u => `<option ${item?.unidade === u ? "selected" : ""}>${u}</option>`).join("")}</select></div>
        </div>
        <div class="campo"><label for="fMin">Avisar quando ficar abaixo de</label><input id="fMin" type="number" min="0" inputmode="numeric" value="${item?.minimo ?? ""}"></div>
        <div class="campo"><label>Medidas em cm <small style="font-weight:400;color:var(--suave)">(opcional — largura × altura × fundo)</small></label>
            <div class="tres">
                <input id="fW" inputmode="decimal" placeholder="Largura" aria-label="Largura" value="${item?.medidas ? fmtNum(item.medidas.w) : ""}">
                <input id="fH" inputmode="decimal" placeholder="Altura" aria-label="Altura" value="${item?.medidas ? fmtNum(item.medidas.h) : ""}">
                <input id="fD" inputmode="decimal" placeholder="Fundo" aria-label="Fundo" value="${item?.medidas ? fmtNum(item.medidas.d) : ""}">
            </div></div>
        <div class="campo"><label for="fPeso">Peso de cada unidade (gramas) <small style="font-weight:400;color:var(--suave)">(usado no frete)</small></label><input id="fPeso" inputmode="decimal" placeholder="Ex: 44" value="${item?.pesoG ? fmtNum(item.pesoG) : ""}"></div>
        <div class="folha__botoes">
            ${item ? `<button type="button" class="btn btn--perigo" id="fExcluir"><i class="fa-solid fa-trash"></i></button>` : `<button type="button" class="btn btn--leve" data-fechar>Cancelar</button>`}
            <button class="btn btn--primario">Salvar</button>
        </div>`, () => {
        const nome = $("#fNome").value.trim();
        if (!nome) return toast("Escreva o nome do item");
        const lista = DB.ler("estoque", []);
        const w = numBR($("#fW").value), h = numBR($("#fH").value), d = numBR($("#fD").value), peso = numBR($("#fPeso").value);
        if ((w || h || d) && !(w > 0 && h > 0 && d > 0)) return toast("Preencha as três medidas ou deixe todas vazias");
        const novo = { id: item?.id || Date.now(), nome, qtd: parseInt($("#fQtdI").value) || 0, unidade: $("#fUn").value, minimo: parseInt($("#fMin").value) || 0 };
        if (w > 0) novo.medidas = { w, h, d };
        if (peso > 0) novo.pesoG = peso;
        const i = lista.findIndex(x => x.id === novo.id);
        if (i >= 0) lista[i] = novo; else lista.push(novo);
        DB.salvar("estoque", lista); fecharFolha(); toast("Item salvo ✓"); render();
    });
    const ex = $("#fExcluir");
    ex && ex.addEventListener("click", () => {
        if (!confirm(`Excluir "${item.nome}" do estoque?`)) return;
        DB.salvar("estoque", DB.ler("estoque", []).filter(i => i.id !== item.id)); fecharFolha(); render();
    });
}

document.addEventListener("keydown", e => { if (e.key === "Escape" && !folha.hidden) fecharFolha(); });

// Já logado nesta sessão?
try { if (sessionStorage.getItem("cantinho_logado") === "1") entrar(); } catch (_) {}

// ─── Medidas, pesos e pacotes de envio ───
const numBR = v => { let s = String(v || "").replace(/[^\d.,]/g, ""); s = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s; return parseFloat(s) || 0; };
const fmtNum = n => String(Math.round(n * 100) / 100).replace(".", ",");
const textoMedidas = m => `${fmtNum(m.w)} × ${fmtNum(m.h)} × ${fmtNum(m.d)} cm`;
const fmtPeso = g => g >= 1000 ? fmtNum(g / 1000) + " kg" : fmtNum(g) + " g";

// Peso do pacote: itens + caixa. Peso cúbico (Correios): L×A×C ÷ 6000, em kg.
function calcPacote(p, estoque = DB.ler("estoque", [])) {
    let itens = 0, faltaPeso = false;
    p.itens.forEach(l => {
        const e = estoque.find(x => x.id == l.estId);
        if (!e || !e.pesoG) faltaPeso = true; else itens += e.pesoG * l.qtd;
    });
    const real = itens + (p.pesoCaixaG || 0);
    const cubico = p.caixa ? p.caixa.w * p.caixa.h * p.caixa.d / 6000 * 1000 : 0;
    return { itens, real, cubico, frete: Math.max(real, cubico), faltaPeso };
}

function renderPacotes() {
    const box = $("#listaPacotes"); if (!box) return;
    const pacotes = DB.ler("pacotes", []), estoque = DB.ler("estoque", []);
    box.innerHTML = pacotes.length ? pacotes.map(p => {
        const c = calcPacote(p, estoque);
        const desc = p.itens.map(l => { const e = estoque.find(x => x.id == l.estId); return `${l.qtd}× ${e ? esc(e.nome) : "item excluído"}`; }).join(" + ");
        return `<div class="est" data-pac="${p.id}">
            <div class="est__txt"><b>${esc(p.nome)}</b>
                <small>${desc}</small>
                <small class="est__ficha">${p.caixa ? "Caixa " + textoMedidas(p.caixa) : "Caixa: falta informar"} • ${c.faltaPeso ? "falta peso de algum item" : `peso ${fmtPeso(c.real)}`}${c.cubico > c.real ? ` • <b>frete pelo tamanho: ${fmtPeso(c.cubico)}</b>` : ""}</small></div>
            <button class="est__editar" data-dup aria-label="Duplicar"><i class="fa-regular fa-copy"></i></button>
            <button class="est__editar" data-editar aria-label="Editar"><i class="fa-solid fa-pen"></i></button>
        </div>`;
    }).join("") : `<div class="vazio">Nenhum pacote ainda. Ex.: "Pacote 30 sacolas M" com a caixa e o peso total.</div>`;
}
document.addEventListener("click", e => {
    if (e.target.closest("#novoPacote")) return abrirPacote();
    const card = e.target.closest("[data-pac]"); if (!card) return;
    const p = DB.ler("pacotes", []).find(x => x.id == card.dataset.pac);
    if (e.target.closest("[data-dup]")) abrirPacote({ ...JSON.parse(JSON.stringify(p)), id: null, nome: p.nome + " (cópia)" });
    else if (e.target.closest("[data-editar]")) abrirPacote(p);
});

function abrirPacote(p) {
    const estoque = DB.ler("estoque", []);
    let linhas = p?.itens?.length ? p.itens.map(l => ({ ...l })) : [{ estId: (estoque.find(x => x.pesoG) || estoque[0] || {}).id, qtd: 30 }];
    const opcoes = sel => estoque.map(e => `<option value="${e.id}" ${e.id == sel ? "selected" : ""}>${esc(e.nome)}${e.pesoG ? ` (${fmtNum(e.pesoG)} g)` : ""}</option>`).join("");
    abrirFolha(`
        <h3>${p?.id ? "Editar pacote" : "Novo pacote de envio"}</h3>
        <div class="campo"><label for="pNome">Nome do pacote</label><input id="pNome" value="${esc(p?.nome || "")}" placeholder="Ex: Pacote 30 sacolas M"></div>
        <div class="campo"><label>O que vai dentro</label><div id="pLinhas"></div>
            <button type="button" class="btn btn--leve btn--peq" id="pMais"><i class="fa-solid fa-plus"></i> Mais um item (kit)</button></div>
        <div class="campo"><label>Caixa de envio em cm <small style="font-weight:400;color:var(--suave)">(pode preencher depois)</small></label>
            <div class="tres">
                <input id="pW" inputmode="decimal" placeholder="Largura" aria-label="Largura" value="${p?.caixa ? fmtNum(p.caixa.w) : ""}">
                <input id="pH" inputmode="decimal" placeholder="Altura" aria-label="Altura" value="${p?.caixa ? fmtNum(p.caixa.h) : ""}">
                <input id="pD" inputmode="decimal" placeholder="Comprimento" aria-label="Comprimento" value="${p?.caixa ? fmtNum(p.caixa.d) : ""}">
            </div></div>
        <div class="campo"><label for="pPesoCx">Peso da caixa vazia (gramas) <small style="font-weight:400;color:var(--suave)">(opcional)</small></label><input id="pPesoCx" inputmode="decimal" placeholder="Ex: 150" value="${p?.pesoCaixaG ? fmtNum(p.pesoCaixaG) : ""}"></div>
        <div class="resumo-pac" id="pResumo"></div>
        <div class="folha__botoes">
            ${p?.id ? `<button type="button" class="btn btn--perigo" id="pExcluir" aria-label="Excluir"><i class="fa-solid fa-trash"></i></button>` : `<button type="button" class="btn btn--leve" data-fechar>Cancelar</button>`}
            <button class="btn btn--primario">Salvar</button>
        </div>`, () => {
        const nome = $("#pNome").value.trim();
        if (!nome) return toast("Dê um nome ao pacote");
        ler();
        if (!linhas.length || linhas.some(l => !l.estId || l.qtd <= 0)) return toast("Confira os itens e as quantidades");
        const w = numBR($("#pW").value), h = numBR($("#pH").value), d = numBR($("#pD").value);
        if ((w || h || d) && !(w > 0 && h > 0 && d > 0)) return toast("Preencha as três medidas da caixa ou deixe vazias");
        const lista = DB.ler("pacotes", []);
        const novo = { id: p?.id || Date.now(), nome, itens: linhas, pesoCaixaG: numBR($("#pPesoCx").value) || 0 };
        if (w > 0) novo.caixa = { w, h, d };
        const i = lista.findIndex(x => x.id === novo.id);
        if (i >= 0) lista[i] = novo; else lista.push(novo);
        DB.salvar("pacotes", lista); fecharFolha(); toast("Pacote salvo ✓"); renderPacotes();
    });
    const ler = () => { linhas = [...document.querySelectorAll(".pac-linha")].map(l => ({ estId: +l.querySelector("select").value, qtd: parseInt(l.querySelector("input").value) || 0 })); };
    const resumo = () => {
        ler();
        const w = numBR($("#pW").value), h = numBR($("#pH").value), d = numBR($("#pD").value);
        const c = calcPacote({ itens: linhas, pesoCaixaG: numBR($("#pPesoCx").value), caixa: w && h && d ? { w, h, d } : null }, estoque);
        $("#pResumo").innerHTML = `<div>Peso dos itens: <b>${fmtPeso(c.itens)}</b>${c.faltaPeso ? " (falta o peso de algum item)" : ""}</div>
            <div>Peso total com a caixa: <b>${fmtPeso(c.real)}</b></div>
            ${c.cubico ? `<div>Peso pelo tamanho da caixa: <b>${fmtPeso(c.cubico)}</b></div><div class="ajuda" style="margin:.3rem 0 0">O frete é cobrado pelo maior dos dois: <b>${fmtPeso(c.frete)}</b>${c.frete > 30000 ? " — passa de 30 kg, precisa dividir em mais caixas" : ""}</div>` : ""}`;
    };
    const desenhar = () => {
        $("#pLinhas").innerHTML = linhas.map((l, i) => `<div class="faixa-linha pac-linha">
            <select aria-label="Item">${opcoes(l.estId)}</select>
            <input type="number" inputmode="numeric" min="1" value="${l.qtd}" aria-label="Quantidade">
            ${linhas.length > 1 ? `<button type="button" data-tirarlinha="${i}" aria-label="Tirar"><i class="fa-solid fa-xmark"></i></button>` : "<span></span>"}
        </div>`).join("");
        resumo();
    };
    desenhar();
    $("#pMais").addEventListener("click", () => { ler(); linhas.push({ estId: (estoque.find(x => /caixa/i.test(x.nome)) || estoque[0]).id, qtd: linhas[0]?.qtd || 1 }); desenhar(); });
    $("#pLinhas").addEventListener("click", ev => { const b = ev.target.closest("[data-tirarlinha]"); if (b) { ler(); linhas.splice(+b.dataset.tirarlinha, 1); desenhar(); } });
    form.addEventListener("input", resumo);
    form.addEventListener("change", resumo);
    const ex = $("#pExcluir");
    ex && ex.addEventListener("click", () => {
        if (!confirm(`Excluir o pacote "${p.nome}"?`)) return;
        DB.salvar("pacotes", DB.ler("pacotes", []).filter(x => x.id !== p.id)); fecharFolha(); renderPacotes();
    });
}
