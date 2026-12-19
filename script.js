// ===== Catálogo =====
const produtos = [
  { id: 1, nome: "Teclado Mecânico RGB", preco: 249.90, imagem: "./imagens/teclado.jpg", alt: "Teclado Mecânico RGB" },
  { id: 2, nome: "Mouse Gamer 7200 DPI", preco: 129.90, imagem: "./imagens/mouse.jpg", alt: "Mouse Gamer 7200 DPI" },
  { id: 3, nome: "Headset com Microfone", preco: 189.50, imagem: "./imagens/headset.jpg", alt: "Headset com Microfone" },
  { id: 4, nome: "Monitor 24\" Full HD", preco: 899.00, imagem: "./imagens/monitor.jpg", alt: "Monitor 24\" Full HD" },
  { id: 5, nome: "Webcam HD 1080p", preco: 159.90, imagem: "./imagens/webcam.jpg", alt: "Webcam HD 1080p" },
  { id: 6, nome: "Mousepad Extra Grande", preco: 59.90, imagem: "./imagens/mousepad.jpg", alt: "Mousepad Extra Grande" }
];




// ===== Estado =====
let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

// ===== Elementos =====
const vitrine = document.getElementById("vitrine");
const itensCarrinho = document.getElementById("itens-carrinho");
const totalCarrinho = document.getElementById("total-carrinho");
const msgCarrinho = document.getElementById("msg-carrinho");
const btnFinalizar = document.getElementById("btn-finalizar");
const checkout = document.getElementById("checkout");
const checkoutTotal = document.getElementById("checkout-total");
const formCheckout = document.getElementById("form-checkout");
const inputCep = document.getElementById("input-cep");
const btnBuscarCep = document.getElementById("btn-buscar-cep");
const btnCancelar = document.getElementById("btn-cancelar");
const msgCep = document.getElementById("msg-cep");
const msgForm = document.getElementById("msg-form");
const inputRua = document.getElementById("input-rua");
const inputBairro = document.getElementById("input-bairro");
const inputCidade = document.getElementById("input-cidade");
const inputNumero = document.getElementById("input-numero");
const confirmacao = document.getElementById("confirmacao");

// ===== Utilidades =====
function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function salvarCarrinho() {
  localStorage.setItem("carrinho", JSON.stringify(carrinho));
}

function calcularTotal() {
  return carrinho.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
}

function mostrarFeedback(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = "feedback" + (tipo ? " " + tipo : "");
}

// ===== Etapa 1: vitrine =====
function renderizarProdutos() {
  vitrine.innerHTML = "";

  produtos.forEach((produto) => {
    const card = document.createElement("article");
    card.className = "card";

    const img = document.createElement("img");
    img.src = produto.imagem;
    img.alt = produto.nome;
    img.loading = "lazy";

    const corpo = document.createElement("div");
    corpo.className = "card-corpo";

    const titulo = document.createElement("h3");
    titulo.textContent = produto.nome;

    const preco = document.createElement("p");
    preco.className = "preco";
    preco.textContent = formatarPreco(produto.preco);

    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "btn btn-principal";
    botao.textContent = "Adicionar ao Carrinho";
    botao.addEventListener("click", () => adicionarAoCarrinho(produto.id));

    corpo.append(titulo, preco, botao);
    card.append(img, corpo);
    vitrine.appendChild(card);
  });
}

// ===== Etapa 2: carrinho =====
function adicionarAoCarrinho(id) {
  const produto = produtos.find((p) => p.id === id);
  if (!produto) return;

  const existente = carrinho.find((item) => item.id === id);
  if (existente) {
    existente.quantidade += 1;
  } else {
    carrinho.push({ id: produto.id, nome: produto.nome, preco: produto.preco, quantidade: 1 });
  }

  salvarCarrinho();
  renderizarCarrinho();
  mostrarFeedback(msgCarrinho, `"${produto.nome}" adicionado ao carrinho.`, "ok");
}

function removerDoCarrinho(id) {
  carrinho = carrinho.filter((item) => item.id !== id);
  salvarCarrinho();
  renderizarCarrinho();
  mostrarFeedback(msgCarrinho, "Item removido do carrinho.", "");
}

function renderizarCarrinho() {
  itensCarrinho.innerHTML = "";

  if (carrinho.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "vazio";
    vazio.textContent = "Seu carrinho está vazio.";
    itensCarrinho.appendChild(vazio);
  }

  carrinho.forEach((item) => {
    const linha = document.createElement("div");
    linha.className = "item-carrinho";

    const info = document.createElement("div");
    info.className = "item-info";
    const nome = document.createElement("strong");
    nome.textContent = item.nome;
    const detalhe = document.createElement("span");
    detalhe.textContent = `${item.quantidade} x ${formatarPreco(item.preco)}`;
    info.append(nome, detalhe);

    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "btn btn-remover";
    botao.textContent = "Remover";
    botao.addEventListener("click", () => removerDoCarrinho(item.id));

    linha.append(info, botao);
    itensCarrinho.appendChild(linha);
  });

  totalCarrinho.textContent = formatarPreco(calcularTotal());
  btnFinalizar.disabled = carrinho.length === 0;
}

// ===== Etapa 3: checkout e ViaCEP =====
function abrirCheckout() {
  if (carrinho.length === 0) {
    mostrarFeedback(msgCarrinho, "Adicione ao menos um item para finalizar a compra.", "erro");
    return;
  }
  checkoutTotal.textContent = formatarPreco(calcularTotal());
  mostrarFeedback(msgCep, "", "");
  mostrarFeedback(msgForm, "", "");
  confirmacao.hidden = true;
  checkout.hidden = false;
  inputCep.focus();
}

function fecharCheckout() {
  checkout.hidden = true;
}

async function buscarEndereco(cep) {
  const cepLimpo = cep.replace(/\D/g, "");

  if (!/^\d{8}$/.test(cepLimpo)) {
    mostrarFeedback(msgCep, "CEP inválido. Informe 8 dígitos numéricos.", "erro");
    return;
  }

  mostrarFeedback(msgCep, "Buscando endereço...", "");
  btnBuscarCep.disabled = true;

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);

    if (!resposta.ok) {
      throw new Error("Erro de rede ao consultar o ViaCEP.");
    }

    const dados = await resposta.json();

    if (dados.erro) {
      mostrarFeedback(msgCep, "CEP não encontrado. Confira o número digitado.", "erro");
      return;
    }

    inputRua.value = dados.logradouro || "";
    inputBairro.value = dados.bairro || "";
    inputCidade.value = `${dados.localidade}/${dados.uf}`;
    mostrarFeedback(msgCep, "Endereço encontrado!", "ok");
    inputNumero.focus();
  } catch (erro) {
    mostrarFeedback(msgCep, "Não foi possível consultar o CEP agora. Tente novamente.", "erro");
    console.error(erro);
  } finally {
    btnBuscarCep.disabled = false;
  }
}

// ===== Etapa 4: conclusão =====
function confirmarPedido(event) {
  event.preventDefault();

  const rua = inputRua.value.trim();
  const bairro = inputBairro.value.trim();
  const cidade = inputCidade.value.trim();
  const numero = inputNumero.value.trim();

  if (!rua || !bairro || !cidade || !numero) {
    mostrarFeedback(msgForm, "Preencha o endereço completo (busque o CEP e informe o número).", "erro");
    return;
  }

  const total = formatarPreco(calcularTotal());

  confirmacao.textContent =
    `Compra realizada com sucesso! Seu pedido no valor de ${total} será enviado para ${rua}, ${numero} - ${cidade}.`;
  confirmacao.hidden = false;

  carrinho = [];
  localStorage.removeItem("carrinho");
  renderizarCarrinho();
  mostrarFeedback(msgCarrinho, "", "");

  formCheckout.reset();
  fecharCheckout();
  confirmacao.scrollIntoView({ behavior: "smooth", block: "center" });
}


// ===== Eventos e inicialização =====
btnFinalizar.addEventListener("click", abrirCheckout);
btnCancelar.addEventListener("click", fecharCheckout);
btnBuscarCep.addEventListener("click", () => buscarEndereco(inputCep.value));
formCheckout.addEventListener("submit", confirmarPedido);
inputCep.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    buscarEndereco(inputCep.value);
  }
});

renderizarProdutos();
renderizarCarrinho();
