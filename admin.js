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

// ─── Login (demonstração) ───
function entrar() {
    $("#telaLogin").hidden = true; $("#app").hidden = false;
    semear(); render();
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

    const baixos = DB.ler("estoque", []).filter(i => i.qtd <= i.minimo);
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
    const itens = DB.ler("estoque", []).sort((a, b) => (a.qtd <= a.minimo ? 0 : 1) - (b.qtd <= b.minimo ? 0 : 1) || a.nome.localeCompare(b.nome));
    $("#listaEstoque").innerHTML = itens.length ? itens.map(i => {
        const baixo = i.qtd <= i.minimo;
        return `<div class="est ${baixo ? "est--baixo" : ""}" data-est="${i.id}">
            <div class="est__txt"><b>${esc(i.nome)}</b><small>${baixo ? `<span class="aviso"><i class="fa-solid fa-triangle-exclamation"></i> Repor</span> • ` : ""}mínimo ${i.minimo} ${esc(i.unidade)}</small></div>
            <div class="est__ctrl">
                <button data-d="-1" aria-label="Dar baixa">−</button>
                <button class="est__qtd" data-ajustar><b>${i.qtd}</b><small>${esc(i.unidade)}</small></button>
                <button data-d="1" aria-label="Repor">+</button>
            </div>
            <button class="est__editar" data-editar aria-label="Editar"><i class="fa-solid fa-pen"></i></button>
        </div>`;
    }).join("") : `<div class="vazio">Nenhum item no estoque ainda.</div>`;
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
        <div class="folha__botoes">
            ${item ? `<button type="button" class="btn btn--perigo" id="fExcluir"><i class="fa-solid fa-trash"></i></button>` : `<button type="button" class="btn btn--leve" data-fechar>Cancelar</button>`}
            <button class="btn btn--primario">Salvar</button>
        </div>`, () => {
        const nome = $("#fNome").value.trim();
        if (!nome) return toast("Escreva o nome do item");
        const lista = DB.ler("estoque", []);
        const novo = { id: item?.id || Date.now(), nome, qtd: parseInt($("#fQtdI").value) || 0, unidade: $("#fUn").value, minimo: parseInt($("#fMin").value) || 0 };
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
