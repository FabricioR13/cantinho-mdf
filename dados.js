// ═════════════════════════════════════════════════════════════════════════════
//  O CANTINHO — Itens Personalizados
//  Configurações e dados (usados pela loja e pelo painel)
//  Desenvolvido por TF Solutions — www.tfsolutions.com.br
//
//  MODO DEMONSTRAÇÃO: tudo fica salvo no próprio navegador (localStorage).
//  Senha do painel na demonstração: 1234
// ═════════════════════════════════════════════════════════════════════════════

const LOJA = {
    nome: "O Cantinho",
    subtitulo: "Itens Personalizados",
    whatsapp: "5544991461943",
    instagram: "ocantinho.personalizados",
    shopee: "https://shopee.com.br/cantinhodomdf",
    pedidoMinimo: 5,            // usado quando o produto não tem mínimo próprio
    prazoProducao: "4 a 10 dias úteis após a aprovação da arte",
    descontoPix: 0.03,          // 3% no Pix
    freteGratisAcima: 499.90,   // frete grátis acima deste valor (0 = desliga)
    freteGratisUFs: ["PR", "SP"], // só para estes estados (vazio = todo o Brasil)
    cepOrigem: "87207-342",
    retirada: "Rua Prata, 368 – Jardim Mafra I, Cianorte/PR",
    pixChave: "63229187000110",
    pixNome: "63.229.187 Rafael Franzoia Conrado",
    linkCartao: "",             // link de pagamento do Nubank (o dono cola no painel)
};

const SENHA_DEMO = "1234";
const TF_SOLUTIONS_WHATSAPP = "5551982165186";

// Desconto de atacado padrão (cada produto pode ter o seu, em MODELOS[].faixas)
const FAIXAS = [
    { min: 5, desconto: 0 },
    { min: 50, desconto: 0.10 },
    { min: 100, desconto: 0.15 },
];

// tipo: "sacola" | "caixa" | "kit" — define como a simulação desenha o produto
const TAMANHOS = [
    { id: "M", tipo: "sacola", nome: "Sacola M", medida: "21 × 21 × 7 cm", w: 21, h: 21, d: 7, pesoG: 34, ideal: "Celulares, perfumes, fones" },
    { id: "G", tipo: "sacola", nome: "Sacola G", medida: "28 × 21 × 10 cm", w: 28, h: 21, d: 10, pesoG: 44, ideal: "Caixas maiores, kits" },
    { id: "V", tipo: "sacola", nome: "Sacola Vertical", medida: "19 × 33 × 8 cm", w: 19, h: 33, d: 8, pesoG: 47, ideal: "Garrafas, perfumes, produtos altos" },
    { id: "CI", tipo: "caixa", nome: "Caixa iPhone", medida: "18 × 9 × 2,5 cm", w: 18, h: 9, d: 2.5, pesoG: 30, ideal: "Revenda de iPhone e outros celulares" },
    { id: "K", tipo: "kit", nome: "Kit 10 + 10", medida: "10 sacolas M + 10 caixas iPhone + brinde", w: 21, h: 21, d: 7, ideal: "Quem revende celular" },
];

const MODELOS = [
    {
        id: "sacola",
        nome: "Sacola Personalizada",
        resumo: "Impressão fotográfica de ponta a ponta, com a arte e as cores da sua marca. Faz qualquer cor!",
        fotos: ["assets/sacolas/tf-solutions.jpg", "assets/sacolas/iphonize.jpg", "assets/sacolas/landsphone.jpg", "assets/sacolas/rd-iphone.jpg"],
        precos: { M: 5.00, G: 5.50, V: 5.50 },
        corPadrao: "#1f2a44",
        acabamento: "Papel matte fotográfico fosco 180g • alça de algodão",
        minimo: 5,
        faixas: [{ min: 50, desconto: 0.10 }, { min: 100, desconto: 0.15 }],
    },
    {
        id: "caixa-iphone",
        nome: "Caixa para iPhone Personalizada",
        resumo: "A embalagem para revender celulares com a marca da sua loja: tampa, base e berço.",
        fotos: ["assets/sacolas/tk-cell.jpg"],
        precos: { CI: 5.00 },
        corPadrao: "#111111",
        acabamento: "Tampa em papel fotográfico 230g • base e berço em triplex 300g",
        minimo: 5,
        faixas: [{ min: 100, desconto: 0.10 }],
    },
    {
        id: "kit-iphone",
        nome: "Kit Sacola + Caixa iPhone",
        resumo: "10 sacolas M + 10 caixas para iPhone personalizadas + brinde: cartão de agradecimento e chave de chip.",
        fotos: ["assets/sacolas/tk-cell.jpg", "assets/sacolas/tf-solutions.jpg"],
        precos: { K: 95.90 },
        corPadrao: "#1f2a44",
        acabamento: "Brinde: cartão de agradecimento + chave de chip",
        minimo: 1,
        unidade: "kit",
        faixas: [],
    },
];

const ALCAS = [
    { id: "preto", nome: "Cordão preto", cor: "#1b1b1b", extra: 0 },
    { id: "branco", nome: "Cordão branco", cor: "#f4f4f4", extra: 0 },
    { id: "cetim", nome: "Fita de cetim na cor da sacola", cor: null, extra: 0.30, ativo: false },
];

const CORES_SUGERIDAS = ["#ffffff", "#111111", "#1f2a44", "#1e4d3b", "#6b1d2a", "#f3d9df", "#c8a27a", "#e85d2a", "#7c3aed", "#0f766e"];

const PAGAMENTOS = [
    { id: "pix", nome: "Pix", detalhe: "desconto no Pix", icone: "fa-brands fa-pix" },
    { id: "cartao", nome: "Cartão de crédito", detalhe: "Link de pagamento", icone: "fa-regular fa-credit-card" },
    { id: "transferencia", nome: "Transferência", detalhe: "Dados enviados no WhatsApp", icone: "fa-solid fa-building-columns" },
];

// Trabalhos já feitos (galeria)
const GALERIA = [
    { foto: "assets/sacolas/tf-solutions.jpg", titulo: "TF Solutions", tipo: "Sacola branca" },
    { foto: "assets/sacolas/landsphone.jpg", titulo: "LandsPhone", tipo: "Sacola branca" },
    { foto: "assets/sacolas/iphonize.jpg", titulo: "iPhonize", tipo: "Sacola colorida" },
    { foto: "assets/sacolas/ravena-parfum.jpg", titulo: "Ravena Parfum", tipo: "Sacola branca" },
    { foto: "assets/sacolas/rd-iphone.jpg", titulo: "RD iPhone & Multimarcas", tipo: "Sacola colorida" },
    { foto: "assets/sacolas/tk-cell.jpg", titulo: "TK Cell", tipo: "Sacola + caixas iPhone" },
];

// ─── Frete (estimativa pela região do CEP, saindo de Cianorte/PR) ────────────
// Valores provisórios: com o SuperFrete ligado, o site mostra a cotação real.
function ufDoCep(cep) {
    const n = +String(cep || "").replace(/\D/g, "").slice(0, 5);
    const faixas = [[1000, 19999, "SP"], [20000, 28999, "RJ"], [29000, 29999, "ES"], [30000, 39999, "MG"], [40000, 48999, "BA"], [49000, 49999, "SE"],
        [50000, 56999, "PE"], [57000, 57999, "AL"], [58000, 58999, "PB"], [59000, 59999, "RN"], [60000, 63999, "CE"], [64000, 64999, "PI"], [65000, 65999, "MA"],
        [66000, 68899, "PA"], [68900, 68999, "AP"], [69000, 69299, "AM"], [69300, 69399, "RR"], [69400, 69899, "AM"], [69900, 69999, "AC"], [70000, 73699, "DF"],
        [73700, 76799, "GO"], [76800, 76999, "RO"], [77000, 77999, "TO"], [78000, 78899, "MT"], [79000, 79999, "MS"], [80000, 87999, "PR"], [88000, 89999, "SC"], [90000, 99999, "RS"]];
    const f = faixas.find(([a, b]) => n >= a && n <= b);
    return f ? f[2] : "";
}
function estimarFrete(cep) {
    const c = String(cep || "").replace(/\D/g, "");
    if (c.length !== 8) return null;
    const uf = ufDoCep(c);
    if (uf === "PR") return { valor: 16.90, prazo: "2 a 5 dias úteis", regiao: "PR", uf };
    if (uf === "SC" || uf === "RS" || uf === "SP") return { valor: 22.90, prazo: "3 a 7 dias úteis", regiao: uf, uf };
    if (["RJ", "MG", "ES", "MS"].includes(uf)) return { valor: 28.90, prazo: "4 a 8 dias úteis", regiao: uf, uf };
    if (["GO", "DF", "MT"].includes(uf)) return { valor: 34.90, prazo: "5 a 9 dias úteis", regiao: uf, uf };
    return { valor: 44.90, prazo: "7 a 14 dias úteis", regiao: uf || "Brasil", uf };
}
function temFreteGratis(subtotal, uf) {
    if (!LOJA.freteGratisAcima || subtotal < LOJA.freteGratisAcima) return false;
    return !LOJA.freteGratisUFs || !LOJA.freteGratisUFs.length || LOJA.freteGratisUFs.includes(uf);
}

// ─── Preço ───────────────────────────────────────────────────────────────────
const modeloDe = id => MODELOS.find(x => x.id === id);
const minimoDe = m => (m && m.minimo > 0) ? m.minimo : LOJA.pedidoMinimo;
const unidadeDe = (m, n = 2) => (m && m.unidade) ? (n === 1 ? m.unidade : m.unidade + "s") : (n === 1 ? "unidade" : "unidades");
// Faixas de preço do produto: a primeira (preço cheio) começa no pedido mínimo
function faixasDe(m) {
    const min = minimoDe(m);
    const extras = (m && Array.isArray(m.faixas) ? m.faixas : FAIXAS).filter(f => f.desconto > 0 && f.min > min).sort((a, b) => a.min - b.min);
    const lista = [{ min, desconto: 0 }, ...extras.map(f => ({ min: f.min, desconto: f.desconto }))];
    lista.forEach((f, i) => { const p = lista[i + 1]; f.rotulo = p ? `${f.min} a ${p.min - 1} un.` : `${f.min} un. ou mais`; });
    return lista;
}
function faixaDe(qtd, m) {
    const lista = faixasDe(m); let f = lista[0];
    lista.forEach(x => { if (qtd >= x.min) f = x; });
    return f;
}
function precoUnitario(modeloId, tamanhoId, alcaId, qtd) {
    const m = modeloDe(modeloId);
    if (!m) return 0;
    const t = TAMANHOS.find(x => x.id === tamanhoId);
    const a = (t && t.tipo !== "sacola") ? { extra: 0 } : (ALCAS.find(x => x.id === alcaId) || ALCAS[0]);
    const base = (m.precos[tamanhoId] || 0) + (a.extra || 0);
    return Math.round(base * (1 - faixaDe(qtd, m).desconto) * 100) / 100;
}

// ─── Armazenamento (demonstração) ────────────────────────────────────────────
const DB = {
    ler(chave, padrao) {
        try { const v = localStorage.getItem("cantinho_" + chave); return v ? JSON.parse(v) : padrao; }
        catch (e) { return padrao; }
    },
    salvar(chave, valor) {
        try { localStorage.setItem("cantinho_" + chave, JSON.stringify(valor)); return true; }
        catch (e) { console.warn("Não foi possível salvar", e); return false; }
    },
};

const brl = v => (v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const gerarCodigo = pref => pref + "-" + Math.floor(1000 + Math.random() * 9000);
const gerarChave = (n = 12) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");

// ─── Catálogo editado no painel (aba "Sacolas") ──────────────────────────────
// O painel grava tudo numa folha só ("catalogo"); o site lê essa folha e, se não
// existir, usa os valores acima.
const CATALOGO_PADRAO = JSON.parse(JSON.stringify({
    loja: LOJA, faixas: FAIXAS, tamanhos: TAMANHOS, modelos: MODELOS,
    cetimExtra: (ALCAS.find(a => a.id === "cetim") || {}).extra || 0,
}));
function rotularFaixas() {
    if (!FAIXAS.length) FAIXAS.push({ min: LOJA.pedidoMinimo, desconto: 0 });
    FAIXAS.sort((a, b) => a.min - b.min);
    FAIXAS[0].min = LOJA.pedidoMinimo;
    FAIXAS.forEach((f, i) => {
        const prox = FAIXAS[i + 1];
        f.rotulo = prox ? `${f.min} a ${prox.min - 1} un.` : `${f.min} un. ou mais`;
    });
}
const CATALOGO_VERSAO = 2;
function aplicarCatalogo(c) {
    if (c && c.versao === CATALOGO_VERSAO) {
        if (c.loja) Object.assign(LOJA, c.loja);
        if (Array.isArray(c.faixas) && c.faixas.length) FAIXAS.splice(0, FAIXAS.length, ...c.faixas);
        if (Array.isArray(c.tamanhos) && c.tamanhos.length) TAMANHOS.splice(0, TAMANHOS.length, ...c.tamanhos);
        if (Array.isArray(c.modelos) && c.modelos.length) MODELOS.splice(0, MODELOS.length, ...c.modelos);
        if (typeof c.cetimExtra === "number" && ALCAS.find(a => a.id === "cetim")) ALCAS.find(a => a.id === "cetim").extra = c.cetimExtra;
    }
    rotularFaixas();
}
const modelosAtivos = () => MODELOS.filter(m => m.ativo !== false && TAMANHOS.some(t => m.precos[t.id] > 0));
const tamanhosDoModelo = m => TAMANHOS.filter(t => m && m.precos[t.id] > 0);
aplicarCatalogo(DB.ler("catalogo", null));
