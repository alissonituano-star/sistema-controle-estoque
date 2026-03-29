const usuario = JSON.parse(localStorage.getItem("usuario_logado"));

if (!usuario) {
  window.location.href = "login.html";
}

const STORAGE_KEY_PRODUTOS = "estoque_facil_produtos";
const STORAGE_KEY_MOVIMENTACOES = "estoque_facil_movimentacoes";

const menuButtons = document.querySelectorAll(".menu button");
const dashboardView = document.getElementById("dashboardView");
const produtosView = document.getElementById("produtosView");
const movimentacoesView = document.getElementById("movimentacoesView");

const produtoForm = document.getElementById("produtoForm");
const nomeInput = document.getElementById("nome");
const categoriaInput = document.getElementById("categoria");
const quantidadeInput = document.getElementById("quantidade");
const precoInput = document.getElementById("preco");
const minimoInput = document.getElementById("minimo");
const buscaInput = document.getElementById("buscaInput");
const filtroCategoria = document.getElementById("filtroCategoria");
const tabelaProdutos = document.getElementById("tabelaProdutos");
const emptyTable = document.getElementById("emptyTable");
const listaBaixo = document.getElementById("listaBaixo");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

const movimentacaoForm = document.getElementById("movimentacaoForm");
const movProduto = document.getElementById("movProduto");
const movTipo = document.getElementById("movTipo");
const movQuantidade = document.getElementById("movQuantidade");
const movMotivo = document.getElementById("movMotivo");
const tabelaMovimentacoes = document.getElementById("tabelaMovimentacoes");
const emptyMov = document.getElementById("emptyMov");

const totalProdutos = document.getElementById("totalProdutos");
const totalEstoque = document.getElementById("totalEstoque");
const estoqueBaixo = document.getElementById("estoqueBaixo");
const valorEstoque = document.getElementById("valorEstoque");

const userName = document.getElementById("userName");
const userRole = document.getElementById("userRole");
const logoutBtn = document.getElementById("logoutBtn");

const menuDashboard = document.getElementById("menuDashboard");
const menuProdutos = document.getElementById("menuProdutos");
const menuMovimentacoes = document.getElementById("menuMovimentacoes");

const graficoEstoqueCanvas = document.getElementById("graficoEstoque");
const graficoMovimentacoesCanvas = document.getElementById("graficoMovimentacoes");
const graficoStatusCanvas = document.getElementById("graficoStatus");

const toastContainer = document.getElementById("toastContainer");
const confirmModal = document.getElementById("confirmModal");
const confirmTitle = document.getElementById("confirmTitle");
const confirmMessage = document.getElementById("confirmMessage");
const confirmCancelBtn = document.getElementById("confirmCancelBtn");
const confirmOkBtn = document.getElementById("confirmOkBtn");

let graficoEstoque = null;
let graficoMovimentacoes = null;
let graficoStatus = null;

let produtos = carregarProdutos();
let movimentacoes = carregarMovimentacoes();
let editandoId = null;
let confirmCallback = null;

const permissoes = {
  admin: {
    dashboard: true,
    produtos: true,
    movimentacoes: true,
    cadastrarProduto: true,
    editarProduto: true,
    excluirProduto: true,
    exportar: true
  },
  funcionario: {
    dashboard: false,
    produtos: true,
    movimentacoes: true,
    cadastrarProduto: false,
    editarProduto: false,
    excluirProduto: false,
    exportar: true
  }
};

function usuarioPode(chave) {
  return !!(permissoes[usuario.cargo] && permissoes[usuario.cargo][chave]);
}

function traduzirCargo(cargo) {
  if (cargo === "admin") return "Administrador";
  if (cargo === "funcionario") return "Funcionário";
  return cargo;
}

function logout() {
  localStorage.removeItem("usuario_logado");
  window.location.href = "login.html";
}

function mostrarToast(mensagem, tipo = "success") {
  if (!toastContainer) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${tipo}`;
  toast.textContent = mensagem;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

function abrirConfirmacao({
  titulo = "Confirmar ação",
  mensagem = "Tem certeza?",
  textoBotao = "Confirmar",
  onConfirm = null
}) {
  if (!confirmModal) return;

  confirmTitle.textContent = titulo;
  confirmMessage.textContent = mensagem;
  confirmOkBtn.textContent = textoBotao;
  confirmCallback = onConfirm;
  confirmModal.classList.remove("hidden");
}

function fecharConfirmacao() {
  if (!confirmModal) return;
  confirmModal.classList.add("hidden");
  confirmCallback = null;
}

if (confirmCancelBtn) {
  confirmCancelBtn.addEventListener("click", fecharConfirmacao);
}

if (confirmOkBtn) {
  confirmOkBtn.addEventListener("click", () => {
    if (typeof confirmCallback === "function") {
      confirmCallback();
    }
    fecharConfirmacao();
  });
}

if (confirmModal) {
  confirmModal.addEventListener("click", (e) => {
    if (e.target === confirmModal) {
      fecharConfirmacao();
    }
  });
}

if (userName && userRole) {
  userName.textContent = usuario.nome;
  userRole.textContent = traduzirCargo(usuario.cargo);
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", logout);
}

function aplicarPermissoesMenu() {
  if (!usuarioPode("dashboard") && menuDashboard) {
    menuDashboard.classList.add("hidden-by-role");
  }

  if (!usuarioPode("produtos") && menuProdutos) {
    menuProdutos.classList.add("hidden-by-role");
  }

  if (!usuarioPode("movimentacoes") && menuMovimentacoes) {
    menuMovimentacoes.classList.add("hidden-by-role");
  }

  if (!usuarioPode("cadastrarProduto") && produtoForm) {
    const cardFormulario = produtoForm.closest(".card");
    if (cardFormulario) {
      cardFormulario.classList.add("hidden-by-role");
    }
  }
}

function carregarProdutos() {
  const data = localStorage.getItem(STORAGE_KEY_PRODUTOS);

  if (data) {
    return JSON.parse(data);
  }

  const baseInicial = [
    {
      id: gerarId(),
      nome: "Arroz 5kg",
      categoria: "Alimentos",
      quantidade: 12,
      preco: 28.9,
      minimo: 5
    },
    {
      id: gerarId(),
      nome: "Refrigerante 2L",
      categoria: "Bebidas",
      quantidade: 4,
      preco: 9.5,
      minimo: 6
    },
    {
      id: gerarId(),
      nome: "Detergente",
      categoria: "Limpeza",
      quantidade: 8,
      preco: 3.99,
      minimo: 4
    }
  ];

  localStorage.setItem(STORAGE_KEY_PRODUTOS, JSON.stringify(baseInicial));
  return baseInicial;
}

function carregarMovimentacoes() {
  const data = localStorage.getItem(STORAGE_KEY_MOVIMENTACOES);
  return data ? JSON.parse(data) : [];
}

function salvarProdutos() {
  localStorage.setItem(STORAGE_KEY_PRODUTOS, JSON.stringify(produtos));
}

function salvarMovimentacoes() {
  localStorage.setItem(STORAGE_KEY_MOVIMENTACOES, JSON.stringify(movimentacoes));
}

function gerarId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function formatarMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function formatarData(dataISO) {
  return new Date(dataISO).toLocaleString("pt-BR");
}

function trocarView(view) {
  if (view === "dashboard" && !usuarioPode("dashboard")) {
    view = "produtos";
  }

  if (view === "produtos" && !usuarioPode("produtos")) {
    return;
  }

  if (view === "movimentacoes" && !usuarioPode("movimentacoes")) {
    return;
  }

  dashboardView.classList.toggle("hidden", view !== "dashboard");
  produtosView.classList.toggle("hidden", view !== "produtos");
  movimentacoesView.classList.toggle("hidden", view !== "movimentacoes");

  menuButtons.forEach((btn) => {
    if (btn.dataset.view) {
      btn.classList.toggle("active", btn.dataset.view === view);
    }
  });
}

menuButtons.forEach((btn) => {
  if (btn.dataset.view) {
    btn.addEventListener("click", () => trocarView(btn.dataset.view));
  }
});

if (produtoForm) {
  produtoForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!usuarioPode("cadastrarProduto") && !editandoId) {
      mostrarToast("Você não tem permissão para cadastrar produtos.", "error");
      return;
    }

    if (!usuarioPode("editarProduto") && editandoId) {
      mostrarToast("Você não tem permissão para editar produtos.", "error");
      return;
    }

    const produto = {
      id: editandoId || gerarId(),
      nome: nomeInput.value.trim(),
      categoria: categoriaInput.value,
      quantidade: Number(quantidadeInput.value),
      preco: Number(precoInput.value),
      minimo: Number(minimoInput.value)
    };

    if (!produto.nome) {
      mostrarToast("Preencha o nome do produto.", "error");
      return;
    }

    if (editandoId) {
      produtos = produtos.map((item) => (item.id === editandoId ? produto : item));
      mostrarToast("Produto atualizado com sucesso.", "success");
    } else {
      produtos.push(produto);
      mostrarToast("Produto cadastrado com sucesso.", "success");
    }

    salvarProdutos();
    resetFormProduto();
    renderizarTudo();
    atualizarSelectProdutos();
  });
}

if (cancelEditBtn) {
  cancelEditBtn.addEventListener("click", resetFormProduto);
}

if (buscaInput) {
  buscaInput.addEventListener("input", renderizarTabelaProdutos);
}

if (filtroCategoria) {
  filtroCategoria.addEventListener("change", renderizarTabelaProdutos);
}

if (movimentacaoForm) {
  movimentacaoForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const produtoId = movProduto.value;
    const tipo = movTipo.value;
    const quantidade = Number(movQuantidade.value);
    const motivo = movMotivo.value.trim();

    if (!produtoId || !tipo || !quantidade || quantidade <= 0 || !motivo) {
      mostrarToast("Preencha todos os campos da movimentação.", "error");
      return;
    }

    const produto = produtos.find((item) => item.id === produtoId);

    if (!produto) {
      mostrarToast("Produto não encontrado.", "error");
      return;
    }

    if (tipo === "saida" && quantidade > produto.quantidade) {
      mostrarToast("Estoque insuficiente para essa saída.", "error");
      return;
    }

    produtos = produtos.map((item) => {
      if (item.id !== produtoId) return item;

      const novaQuantidade =
        tipo === "entrada"
          ? item.quantidade + quantidade
          : item.quantidade - quantidade;

      return {
        ...item,
        quantidade: novaQuantidade
      };
    });

    movimentacoes.unshift({
      id: gerarId(),
      produtoId,
      produtoNome: produto.nome,
      tipo,
      quantidade,
      motivo,
      data: new Date().toISOString()
    });

    salvarProdutos();
    salvarMovimentacoes();
    movimentacaoForm.reset();
    renderizarTudo();
    atualizarSelectProdutos();
    mostrarToast("Movimentação registrada com sucesso.", "success");
  });
}

function resetFormProduto() {
  if (!produtoForm) return;

  produtoForm.reset();
  editandoId = null;
  formTitle.textContent = "Cadastrar produto";
  submitBtn.textContent = "Salvar produto";
}

function editarProduto(id) {
  if (!usuarioPode("editarProduto")) {
    mostrarToast("Você não tem permissão para editar produtos.", "error");
    return;
  }

  const produto = produtos.find((item) => item.id === id);
  if (!produto) return;

  editandoId = id;
  nomeInput.value = produto.nome;
  categoriaInput.value = produto.categoria;
  quantidadeInput.value = produto.quantidade;
  precoInput.value = produto.preco;
  minimoInput.value = produto.minimo;
  formTitle.textContent = "Editar produto";
  submitBtn.textContent = "Atualizar produto";
  trocarView("produtos");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function excluirProduto(id) {
  if (!usuarioPode("excluirProduto")) {
    mostrarToast("Você não tem permissão para excluir produtos.", "error");
    return;
  }

  const produto = produtos.find((item) => item.id === id);
  if (!produto) return;

  abrirConfirmacao({
    titulo: "Excluir produto",
    mensagem: `Deseja realmente excluir o produto "${produto.nome}"?`,
    textoBotao: "Excluir",
    onConfirm: () => {
      produtos = produtos.filter((item) => item.id !== id);
      movimentacoes = movimentacoes.filter((mov) => mov.produtoId !== id);

      salvarProdutos();
      salvarMovimentacoes();
      renderizarTudo();
      atualizarSelectProdutos();
      mostrarToast("Produto excluído com sucesso.", "success");
    }
  });
}

function produtosFiltrados() {
  const busca = buscaInput.value.trim().toLowerCase();
  const categoria = filtroCategoria.value;

  return produtos.filter((item) => {
    const nomeOk = item.nome.toLowerCase().includes(busca);
    const categoriaOk = !categoria || item.categoria === categoria;
    return nomeOk && categoriaOk;
  });
}

function renderizarTabelaProdutos() {
  const lista = produtosFiltrados();
  tabelaProdutos.innerHTML = "";

  if (!lista.length) {
    emptyTable.style.display = "block";
    return;
  }

  emptyTable.style.display = "none";

  lista.forEach((item) => {
    const baixo = item.quantidade <= item.minimo;

    let acoesHtml = `<span style="color:#64748b;">Somente visualização</span>`;

    if (usuarioPode("editarProduto") || usuarioPode("excluirProduto")) {
      acoesHtml = `<div class="actions">`;

      if (usuarioPode("editarProduto")) {
        acoesHtml += `<button class="btn btn-warning" onclick="editarProduto('${item.id}')">Editar</button>`;
      }

      if (usuarioPode("excluirProduto")) {
        acoesHtml += `<button class="btn btn-danger" onclick="excluirProduto('${item.id}')">Excluir</button>`;
      }

      acoesHtml += `</div>`;
    }

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.nome}</td>
      <td>${item.categoria}</td>
      <td>${item.quantidade}</td>
      <td>${formatarMoeda(item.preco)}</td>
      <td>
        <span class="tag ${baixo ? "tag-low" : "tag-ok"}">
          ${baixo ? "Estoque baixo" : "OK"}
        </span>
      </td>
      <td>${acoesHtml}</td>
    `;
    tabelaProdutos.appendChild(tr);
  });
}

function renderizarDashboard() {
  totalProdutos.textContent = produtos.length;

  const itens = produtos.reduce((acc, item) => acc + item.quantidade, 0);
  totalEstoque.textContent = itens;

  const baixos = produtos.filter((item) => item.quantidade <= item.minimo);
  estoqueBaixo.textContent = baixos.length;

  const valor = produtos.reduce((acc, item) => acc + item.quantidade * item.preco, 0);
  valorEstoque.textContent = formatarMoeda(valor);

  if (!baixos.length) {
    listaBaixo.innerHTML = '<p class="empty">Nenhum produto com estoque baixo.</p>';
    return;
  }

  listaBaixo.innerHTML = baixos
    .map(
      (item) => `
      <div class="low-item">
        <div>
          <strong>${item.nome}</strong><br>
          <small>${item.categoria}</small>
        </div>
        <div class="right">
          <strong>${item.quantidade}</strong><br>
          <small>mínimo ${item.minimo}</small>
        </div>
      </div>
    `
    )
    .join("");
}

function atualizarSelectProdutos() {
  if (!movProduto) return;

  movProduto.innerHTML = '<option value="">Selecione o produto</option>';

  produtos.forEach((produto) => {
    const option = document.createElement("option");
    option.value = produto.id;
    option.textContent = `${produto.nome} (Estoque: ${produto.quantidade})`;
    movProduto.appendChild(option);
  });
}

function renderizarMovimentacoes() {
  tabelaMovimentacoes.innerHTML = "";

  if (!movimentacoes.length) {
    emptyMov.style.display = "block";
    return;
  }

  emptyMov.style.display = "none";

  movimentacoes.forEach((mov) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${formatarData(mov.data)}</td>
      <td>${mov.produtoNome}</td>
      <td>
        <span class="tag ${mov.tipo === "entrada" ? "tag-entry" : "tag-exit"}">
          ${mov.tipo === "entrada" ? "Entrada" : "Saída"}
        </span>
      </td>
      <td>${mov.quantidade}</td>
      <td>${mov.motivo}</td>
    `;
    tabelaMovimentacoes.appendChild(tr);
  });
}

function renderizarGraficoEstoque() {
  if (!graficoEstoqueCanvas || typeof Chart === "undefined") return;

  const nomes = produtos.map((produto) => produto.nome);
  const quantidades = produtos.map((produto) => produto.quantidade);

  if (graficoEstoque) {
    graficoEstoque.destroy();
  }

  graficoEstoque = new Chart(graficoEstoqueCanvas, {
    type: "bar",
    data: {
      labels: nomes,
      datasets: [
        {
          label: "Quantidade em estoque",
          data: quantidades,
          borderWidth: 1,
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0
          }
        }
      }
    }
  });
}

function renderizarGraficoMovimentacoes() {
  if (!graficoMovimentacoesCanvas || typeof Chart === "undefined") return;

  let entradas = 0;
  let saidas = 0;

  movimentacoes.forEach((mov) => {
    if (mov.tipo === "entrada") entradas += mov.quantidade;
    if (mov.tipo === "saida") saidas += mov.quantidade;
  });

  if (graficoMovimentacoes) {
    graficoMovimentacoes.destroy();
  }

  graficoMovimentacoes = new Chart(graficoMovimentacoesCanvas, {
    type: "doughnut",
    data: {
      labels: ["Entradas", "Saídas"],
      datasets: [
        {
          data: [entradas, saidas]
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true
        }
      }
    }
  });
}

function renderizarGraficoStatus() {
  if (!graficoStatusCanvas || typeof Chart === "undefined") return;

  const baixos = produtos.filter((p) => p.quantidade <= p.minimo).length;
  const ok = produtos.length - baixos;

  if (graficoStatus) {
    graficoStatus.destroy();
  }

  graficoStatus = new Chart(graficoStatusCanvas, {
    type: "pie",
    data: {
      labels: ["Estoque OK", "Estoque Baixo"],
      datasets: [
        {
          data: [ok, baixos]
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true
        }
      }
    }
  });
}

function exportarCSV() {
  if (!usuarioPode("exportar")) {
    mostrarToast("Você não tem permissão para exportar.", "error");
    return;
  }

  const lista = produtosFiltrados();

  if (!lista.length) {
    mostrarToast("Não há produtos para exportar.", "error");
    return;
  }

  const dataAtual = new Date();
  const dataFormatada = dataAtual.toLocaleDateString("pt-BR").replace(/\//g, "-");

  let csv = "\uFEFFNome;Categoria;Quantidade;Preço Unitário;Estoque Mínimo;Status\n";

  lista.forEach((p) => {
    const status = p.quantidade <= p.minimo ? "Estoque baixo" : "OK";
    const precoFormatado = Number(p.preco).toFixed(2).replace(".", ",");

    csv += [
      `"${String(p.nome).replace(/"/g, '""')}"`,
      `"${String(p.categoria).replace(/"/g, '""')}"`,
      p.quantidade,
      precoFormatado,
      p.minimo,
      `"${status}"`
    ].join(";") + "\n";
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");

  link.href = URL.createObjectURL(blob);
  link.download = `produtos-${dataFormatada}.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  mostrarToast("Exportação concluída com sucesso.", "success");
}

function renderizarTudo() {
  renderizarTabelaProdutos();
  renderizarDashboard();
  renderizarMovimentacoes();
  renderizarGraficoEstoque();
  renderizarGraficoMovimentacoes();
  renderizarGraficoStatus();
}

renderizarTudo();
atualizarSelectProdutos();
aplicarPermissoesMenu();

if (usuarioPode("dashboard")) {
  trocarView("dashboard");
} else {
  trocarView("produtos");
}

window.editarProduto = editarProduto;
window.excluirProduto = excluirProduto;
window.exportarCSV = exportarCSV;
window.logout = logout;