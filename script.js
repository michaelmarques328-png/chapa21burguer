// Número fictício. Troque pelo seu (código do país + DDD + número, só dígitos).
const WHATSAPP = "5500900000000";
const TAXA_ENTREGA = 6;
const CHAVE = "chapa21:carrinho";

const CATEGORIAS = ["Burgers", "Combos", "Acompanhamentos", "Bebidas"];
const ITENS = [
  { id: "classico", cat: "Burgers", nome: "Smash Clássico", desc: "Pão brioche, smash de 90g, queijo prato e molho da casa.", preco: 22.9, top: true },
  { id: "cheddar", cat: "Burgers", nome: "Smash Cheddar", desc: "Smash de 90g, cheddar cremoso e cebola caramelizada.", preco: 26.9 },
  { id: "bacon", cat: "Burgers", nome: "Smash Bacon", desc: "Smash de 90g, queijo prato, bacon crocante e molho defumado.", preco: 26.9, top: true },
  { id: "duplo", cat: "Burgers", nome: "Duplo Smash Bacon", desc: "Dois smashes de 90g, queijo, bacon e molho da casa.", preco: 29.9, top: true },
  { id: "triplo", cat: "Burgers", nome: "Triplo Smash", desc: "Três smashes de 90g, três queijos e molho da casa.", preco: 34.9, top: true },
  { id: "salada", cat: "Burgers", nome: "Smash Salada", desc: "Smash de 90g, queijo, alface, tomate e maionese temperada.", preco: 24.9 },
  { id: "combo1", cat: "Combos", nome: "Combo Clássico", desc: "Smash Clássico, batata frita e refrigerante lata.", preco: 38.9 },
  { id: "combo2", cat: "Combos", nome: "Combo Duplo", desc: "Duplo Smash Bacon, batata frita e refrigerante lata.", preco: 49.9 },
  { id: "batata", cat: "Acompanhamentos", nome: "Batata Frita", desc: "Porção crocante com sal e páprica.", preco: 14 },
  { id: "onion", cat: "Acompanhamentos", nome: "Onion Rings", desc: "Anéis de cebola empanados e sequinhos.", preco: 16 },
  { id: "refri", cat: "Bebidas", nome: "Refrigerante Lata", desc: "350ml, bem gelado.", preco: 6 },
  { id: "shake", cat: "Bebidas", nome: "Milkshake", desc: "400ml de chocolate, morango ou baunilha.", preco: 16 }
];

// 0 = domingo ... 6 = sábado. null = fechado. Horários em minutos.
const FUNCIONAMENTO = [[1080, 1410], null, [1080, 1410], [1080, 1410], [1080, 1410], [1080, 1410], [1080, 1410]];
const NOMES_DIA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const brl = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const hhmm = (m) => `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}`;

let carrinho = {};
let categoria = CATEGORIAS[0];
let modo = "entrega";

try { carrinho = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { carrinho = {}; }
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(carrinho)); } catch { /* sem armazenamento */ } };
const qtd = (id) => carrinho[id] || 0;
const itemPorId = (id) => ITENS.find((i) => i.id === id);
const contagem = () => Object.values(carrinho).reduce((a, b) => a + b, 0);
const subtotal = () => Object.entries(carrinho).reduce((t, [id, q]) => t + itemPorId(id).preco * q, 0);

/* ---------- Status aberto/fechado e horários ---------- */
function statusLoja() {
  const agora = new Date();
  const dia = agora.getDay();
  const min = agora.getHours() * 60 + agora.getMinutes();
  const hoje = FUNCIONAMENTO[dia];
  if (hoje && min >= hoje[0] && min < hoje[1]) return { aberto: true, texto: `Aberto agora · fecha às ${hhmm(hoje[1])}` };
  if (hoje && min < hoje[0]) return { aberto: false, texto: `Fechado · abre hoje às ${hhmm(hoje[0])}` };
  for (let i = 1; i <= 7; i++) {
    const d = (dia + i) % 7;
    if (FUNCIONAMENTO[d]) return { aberto: false, texto: `Fechado · abre ${i === 1 ? "amanhã" : NOMES_DIA[d].toLowerCase()} às ${hhmm(FUNCIONAMENTO[d][0])}` };
  }
  return { aberto: false, texto: "Fechado" };
}
function montarStatus() {
  const s = statusLoja();
  $("#status").classList.toggle("aberto", s.aberto);
  $("#status span").textContent = s.texto;
  const hoje = new Date().getDay();
  $("#horas").innerHTML = NOMES_DIA.map((n, d) => {
    const f = FUNCIONAMENTO[d];
    return `<li class="${d === hoje ? "hoje" : ""}"><span>${n}</span><span>${f ? `${hhmm(f[0])} às ${hhmm(f[1])}` : "Fechado"}</span></li>`;
  }).join("");
}

/* ---------- Cardápio ---------- */
// Fotos reais (Unsplash, gratuitas) por item. Se uma foto falhar, o ícone volta.
const FOTOS = {
  classico: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
  cheddar: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=800&q=80",
  bacon: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=80",
  duplo: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
  triplo: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?auto=format&fit=crop&w=800&q=80",
  salada: "https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=800&q=80",
  combo1: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80",
  combo2: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
  batata: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80",
  onion: "https://images.unsplash.com/photo-1639024471283-03518883512d?auto=format&fit=crop&w=800&q=80",
  refri: "https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=800&q=80",
  shake: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80"
};

function cartao(i) {
  const foto = FOTOS[i.id];
  return `<article class="item">
    <div class="foto">${foto ? `<img src="${foto}" alt="${i.nome}" loading="lazy" onerror="this.remove()">` : ""}<svg class="ico"><use href="#i-burger"/></svg></div>
    <h3>${i.nome}</h3><p>${i.desc}</p>
    <div class="rod"><span class="preco">${brl(i.preco)}</span><div class="ctl" data-id="${i.id}"></div></div>
  </article>`;
}
function controle(id) {
  const q = qtd(id);
  return q === 0
    ? `<button class="add" data-add="${id}">+ Adicionar</button>`
    : `<div class="step"><button data-menos="${id}" aria-label="Menos um">−</button><span>${q}</span><button data-mais="${id}" aria-label="Mais um">+</button></div>`;
}
function atualizarControles() {
  $$(".ctl").forEach((el) => { el.innerHTML = controle(el.dataset.id); });
}
function montarCategorias() {
  $("#cats").innerHTML = CATEGORIAS.map((c) => `<button type="button" class="chip" data-cat="${c}" aria-pressed="${c === categoria}">${c}</button>`).join("");
}
function montarGrade() {
  $("#grade").innerHTML = ITENS.filter((i) => i.cat === categoria).map(cartao).join("");
  atualizarControles();
  revelar($$("#grade .item"));
}
function montarTopo() {
  $("#topo").innerHTML = ITENS.filter((i) => i.top).map(cartao).join("");
  atualizarControles();
}

/* ---------- Carrinho ---------- */
function mudar(id, delta) {
  const novo = Math.max(0, qtd(id) + delta);
  if (novo === 0) delete carrinho[id]; else carrinho[id] = novo;
  salvar();
  atualizarTudo();
  if (delta > 0) {
    [$("#badge"), $(".b-carrinho")].forEach((el) => { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); });
  }
}
function atualizarTudo() {
  const n = contagem();
  $("#badge").textContent = n;
  $("#resumoBarra").textContent = n ? `Carrinho · ${n} · ${brl(subtotal())}` : "Carrinho";
  atualizarControles();
  montarLinhas();
}
function montarLinhas() {
  const ids = Object.keys(carrinho);
  $("#linhas").innerHTML = ids.map((id) => {
    const i = itemPorId(id);
    return `<div class="linhaItem"><div><strong>${i.nome}</strong><small>${brl(i.preco)} cada</small></div>
      <div class="step"><button data-menos="${id}" aria-label="Menos um">−</button><span>${carrinho[id]}</span><button data-mais="${id}" aria-label="Mais um">+</button></div></div>`;
  }).join("");
  $("#vazio").hidden = ids.length > 0;
  $("#fechamento").hidden = ids.length === 0;
  const sub = subtotal();
  const taxa = modo === "entrega" ? TAXA_ENTREGA : 0;
  $("#sub").textContent = brl(sub);
  $("#taxa").textContent = brl(taxa);
  $("#linhaTaxa").hidden = modo !== "entrega";
  $("#total").textContent = brl(sub + taxa);
  $("#campoEnd").hidden = modo !== "entrega";
}

function abrirCarrinho() {
  montarLinhas();
  $("#veu").hidden = false;
  $("#sheet").hidden = false;
  document.body.classList.add("trava");
  $("#fechar").focus();
}
function fecharCarrinho() {
  $("#veu").hidden = true;
  $("#sheet").hidden = true;
  document.body.classList.remove("trava");
}

function enviarPedido() {
  const nome = $("#nome").value.trim();
  const end = $("#end").value.trim();
  const erro =
    contagem() === 0 ? "Adicione algo ao carrinho." :
    nome.length < 2 ? "Informe seu nome." :
    modo === "entrega" && end.length < 6 ? "Informe o endereço de entrega." : "";
  $("#erro").textContent = erro;
  if (erro) return;

  const taxa = modo === "entrega" ? TAXA_ENTREGA : 0;
  const linhas = Object.entries(carrinho).map(([id, q]) => `${q}x ${itemPorId(id).nome} - ${brl(itemPorId(id).preco * q)}`);
  const obs = $("#obs").value.trim();
  const msg = [
    "Olá! Quero fazer um pedido na Chapa 21:",
    "", ...linhas, "",
    `Subtotal: ${brl(subtotal())}`,
    modo === "entrega" ? `Entrega: ${brl(taxa)}` : "Retirada no balcão",
    `Total: ${brl(subtotal() + taxa)}`, "",
    `Nome: ${nome}`,
    modo === "entrega" ? `Endereço: ${end}` : "",
    obs ? `Obs.: ${obs}` : ""
  ].filter((l, i, a) => l !== "" || (a[i - 1] !== "" && i > 0)).join("\n").trim();
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
}

/* ---------- Eventos ---------- */
document.addEventListener("click", (e) => {
  const t = e.target;
  const add = t.closest("[data-add]"); if (add) return mudar(add.dataset.add, 1);
  const mais = t.closest("[data-mais]"); if (mais) return mudar(mais.dataset.mais, 1);
  const menos = t.closest("[data-menos]"); if (menos) return mudar(menos.dataset.menos, -1);
  const cat = t.closest("[data-cat]");
  if (cat) { categoria = cat.dataset.cat; montarCategorias(); montarGrade(); return; }
  const m = t.closest("[data-modo]");
  if (m) {
    modo = m.dataset.modo;
    $$("[data-modo]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.modo === modo)));
    montarLinhas();
    return;
  }
  if (t.closest("[data-carrinho]")) return abrirCarrinho();
  if (t.closest("#fechar") || t.id === "veu") return fecharCarrinho();
  if (t.closest("#enviar")) return enviarPedido();
  if (t.closest("#pedir")) {
    if (contagem() === 0) $("#cardapio").scrollIntoView({ behavior: "smooth" }); else abrirCarrinho();
  }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#sheet").hidden) fecharCarrinho(); });

$("#burger").addEventListener("click", () => {
  const aberto = $("#menu").classList.toggle("open");
  $("#burger").setAttribute("aria-expanded", String(aberto));
});
$("#menu").addEventListener("click", (e) => {
  if (e.target.tagName === "A") { $("#menu").classList.remove("open"); $("#burger").setAttribute("aria-expanded", "false"); }
});
$$("[data-wa]").forEach((a) => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Olá! Quero fazer um pedido na Chapa 21.")}`;
  a.target = "_blank"; a.rel = "noopener";
});

/* ---------- Efeitos ---------- */
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
const topo = $(".top");
const aoRolar = () => topo.classList.toggle("rolou", window.scrollY > 30);
addEventListener("scroll", aoRolar, { passive: true });
aoRolar();

let obs = null;
if (!semMovimento && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  obs = new IntersectionObserver((lista) => {
    lista.forEach((l) => { if (l.isIntersecting) { l.target.classList.add("ve"); obs.unobserve(l.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
}
function revelar(lista) {
  if (!obs) return;
  lista.forEach((el, i) => {
    el.style.setProperty("--d", `${Math.min(i, 5) * 90}ms`);
    el.classList.add("rev");
    obs.observe(el);
  });
}

/* ---------- Início ---------- */
montarStatus();
montarCategorias();
montarTopo();
montarGrade();
atualizarTudo();
revelar($$(".s > *:not(.carrossel):not(.cats):not(.grade):not(.dif):not(.passos):not(.aval), .dif li, .passos li, .aval blockquote, .insta > *"));
setInterval(montarStatus, 60000);