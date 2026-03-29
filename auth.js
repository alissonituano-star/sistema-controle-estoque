const usuarios = [
  {
    id: 1,
    nome: "Alisson",
    email: "admin@email.com",
    senha: "123456",
    cargo: "admin"
  },
  {
    id: 2,
    nome: "Carlos",
    email: "funcionario@email.com",
    senha: "123456",
    cargo: "funcionario"
  }
];

const loginForm = document.getElementById("loginForm");
const loginMensagem = document.getElementById("loginMensagem");

if (loginForm) {
  const usuarioLogado = JSON.parse(localStorage.getItem("usuario_logado"));

  if (usuarioLogado) {
    window.location.href = "index.html";
  }

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const senha = document.getElementById("senha").value.trim();

    const usuario = usuarios.find(function (item) {
      return item.email === email && item.senha === senha;
    });

    if (!usuario) {
      loginMensagem.textContent = "E-mail ou senha inválidos.";
      return;
    }

    localStorage.setItem("usuario_logado", JSON.stringify(usuario));
    window.location.href = "index.html";
  });
}