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
    // ⚠️ TROCAR pelo WhatsApp do cliente (55 + DDD + número, só números)
    whatsapp: "5551900000000",
    instagram: "ocantinho.personalizados",
    shopee: "https://shopee.com.br/cantinhodomdf",
    pedidoMinimo: 10,
    prazoProducao: "7 a 12 dias úteis após a aprovação da arte",
    descontoPix: 0.05,          // 5% no Pix
    freteGratisAcima: 600,      // frete grátis acima deste valor (0 = desliga)
    pixChave: "",               // preenchido pelo dono no painel
    pixNome: "",
    linkCartao: "",             // link de pagamento fixo (opcional)
};

const SENHA_DEMO = "1234";
const TF_SOLUTIONS_WHATSAPP = "5551982165186";

// Preço de atacado: quanto mais unidades, menor o valor de cada sacola
const FAIXAS = [
    { min: 10, desconto: 0, rotulo: "10 a 49 un." },
    { min: 50, desconto: 0.10, rotulo: "50 a 99 un." },
    { min: 100, desconto: 0.18, rotulo: "100 un. ou mais" },
];

const TAMANHOS = [
    { id: "M", nome: "Média", medida: "21 × 21 × 7 cm", w: 21, h: 21, d: 7, pesoG: 34, ideal: "Celulares, perfumes, fones" },
    { id: "G", nome: "Grande", medida: "28 × 21 × 10 cm", w: 28, h: 21, d: 10, pesoG: 44, ideal: "Caixas maiores, kits" },
    { id: "V", nome: "Vertical", medida: "19 × 33 × 8 cm", w: 19, h: 33, d: 8, pesoG: 47, ideal: "Garrafas, perfumes, produtos altos" },
];

const MODELOS = [
    {
        id: "branca",
        nome: "Sacola Branca com Logo",
        resumo: "Fundo branco, logo e detalhes nas cores da sua marca. Clássica e elegante.",
        fotos: ["assets/sacolas/tf-solutions.jpg", "assets/sacolas/landsphone.jpg", "assets/sacolas/ravena-parfum.jpg"],
        precos: { M: 3.50, G: 4.60, V: 4.80 },
        corFixa: "#ffffff",
        acabamento: "Papel 170g com cordão",
    },
    {
        id: "colorida",
        nome: "Sacola Colorida",
        resumo: "Fundo na cor da sua marca, impressão de ponta a ponta. Qualquer cor!",
        fotos: ["assets/sacolas/iphonize.jpg", "assets/sacolas/rd-iphone.jpg"],
        precos: { M: 4.10, G: 5.30, V: 5.50 },
        corPadrao: "#1f2a44",
        acabamento: "Papel 170g, impressão total",
    },
    {
        id: "premium",
        nome: "Sacola Premium Fosca",
        resumo: "Laminação fosca com toque aveludado. Para quem quer impressionar na entrega.",
        fotos: ["assets/sacolas/tk-cell.jpg", "assets/sacolas/iphonize.jpg"],
        precos: { M: 4.90, G: 6.40, V: 6.60 },
        corPadrao: "#1e4d3b",
        acabamento: "Papel 210g, laminação fosca",
    },
];

const ALCAS = [
    { id: "preto", nome: "Cordão preto", cor: "#1b1b1b", extra: 0 },
    { id: "branco", nome: "Cordão branco", cor: "#f4f4f4", extra: 0 },
    { id: "cetim", nome: "Fita de cetim na cor da sacola", cor: null, extra: 0.30 },
];

const CORES_SUGERIDAS = ["#ffffff", "#111111", "#1f2a44", "#1e4d3b", "#6b1d2a", "#f3d9df", "#c8a27a", "#e85d2a", "#7c3aed", "#0f766e"];

const PAGAMENTOS = [
    { id: "pix", nome: "Pix", detalhe: "5% de desconto", icone: "fa-brands fa-pix" },
    { id: "cartao", nome: "Cartão de crédito", detalhe: "Link de pagamento, até 3x", icone: "fa-regular fa-credit-card" },
    { id: "transferencia", nome: "Transferência", detalhe: "Dados enviados no WhatsApp", icone: "fa-solid fa-building-columns" },
];

// Trabalhos já feitos (galeria)
const GALERIA = [
    { foto: "assets/sacolas/tf-solutions.jpg", titulo: "TF Solutions", tipo: "Sacola branca" },
    { foto: "assets/sacolas/landsphone.jpg", titulo: "LandsPhone", tipo: "Sacola branca" },
    { foto: "assets/sacolas/iphonize.jpg", titulo: "iPhonize", tipo: "Sacola colorida" },
    { foto: "assets/sacolas/ravena-parfum.jpg", titulo: "Ravena Parfum", tipo: "Sacola branca" },
    { foto: "assets/sacolas/rd-iphone.jpg", titulo: "RD iPhone & Multimarcas", tipo: "Sacola colorida" },
    { foto: "assets/sacolas/tk-cell.jpg", titulo: "TK Cell", tipo: "Sacola premium + caixas" },
];

// ─── Frete (estimativa pela região do CEP — confirmado no WhatsApp) ──────────
function estimarFrete(cep) {
    const c = String(cep || "").replace(/\D/g, "");
    if (c.length !== 8) return null;
    const d1 = +c[0], d2 = +c.slice(0, 2);
    if (d2 >= 90) return { valor: 18.90, prazo: "3 a 6 dias úteis", regiao: "RS" };
    if (d1 === 8) return { valor: 24.90, prazo: "4 a 7 dias úteis", regiao: "PR/SC" };
    if (d1 === 0 || d1 === 1) return { valor: 29.90, prazo: "4 a 8 dias úteis", regiao: "SP" };
    if (d1 === 2 || d1 === 3) return { valor: 32.90, prazo: "5 a 9 dias úteis", regiao: "RJ/ES/MG" };
    if (d1 === 7) return { valor: 38.90, prazo: "6 a 10 dias úteis", regiao: "Centro-Oeste" };
    if (d1 === 4 || d1 === 5) return { valor: 42.90, prazo: "7 a 12 dias úteis", regiao: "Nordeste" };
    return { valor: 46.90, prazo: "8 a 14 dias úteis", regiao: "Norte/Nordeste" };
}

// ─── Preço ───────────────────────────────────────────────────────────────────
function faixaDe(qtd) {
    let f = FAIXAS[0];
    FAIXAS.forEach(x => { if (qtd >= x.min) f = x; });
    return f;
}
function precoUnitario(modeloId, tamanhoId, alcaId, qtd) {
    const m = MODELOS.find(x => x.id === modeloId);
    const a = ALCAS.find(x => x.id === alcaId) || ALCAS[0];
    if (!m) return 0;
    const base = (m.precos[tamanhoId] || 0) + a.extra;
    return Math.round(base * (1 - faixaDe(qtd).desconto) * 100) / 100;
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
    cetimExtra: ALCAS.find(a => a.id === "cetim").extra,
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
function aplicarCatalogo(c) {
    if (c) {
        if (c.loja) Object.assign(LOJA, c.loja);
        if (Array.isArray(c.faixas) && c.faixas.length) FAIXAS.splice(0, FAIXAS.length, ...c.faixas);
        if (Array.isArray(c.tamanhos) && c.tamanhos.length) TAMANHOS.splice(0, TAMANHOS.length, ...c.tamanhos);
        if (Array.isArray(c.modelos) && c.modelos.length) MODELOS.splice(0, MODELOS.length, ...c.modelos);
        if (typeof c.cetimExtra === "number") ALCAS.find(a => a.id === "cetim").extra = c.cetimExtra;
    }
    rotularFaixas();
}
const modelosAtivos = () => MODELOS.filter(m => m.ativo !== false && TAMANHOS.some(t => m.precos[t.id] > 0));
const tamanhosDoModelo = m => TAMANHOS.filter(t => m && m.precos[t.id] > 0);
aplicarCatalogo(DB.ler("catalogo", null));
