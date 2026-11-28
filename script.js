const campoCep = document.getElementById("cep");
const btnBuscar = document.getElementById("btnBuscar");
const areaMensagem = document.getElementById("mensagemCep");
const areaNotificacoes = document.getElementById("areaNotificacoes");
const formCadastro = document.getElementById("formCadastro");

const camposEndereco = ["logradouro", "bairro", "localidade", "uf"];

function notificar(texto, tipo = "sucesso") {
  const classes = {
    sucesso: "notificacao-sucesso",
    aviso: "notificacao-aviso",
    erro: "notificacao-erro",
  };

  const notificacao = document.createElement("div");
  notificacao.className = `notificacao ${classes[tipo] || classes.sucesso}`;
  notificacao.setAttribute("role", tipo === "erro" ? "alert" : "status");
  notificacao.textContent = texto;
  areaNotificacoes.appendChild(notificacao);

  requestAnimationFrame(() => notificacao.classList.add("visivel"));

  setTimeout(() => {
    notificacao.classList.remove("visivel");
    setTimeout(() => notificacao.remove(), 250);
  }, 4000);
}

function mostrarMensagem(texto, tipo) {
  areaMensagem.innerHTML = "";
  if (!texto) return;

  const alerta = document.createElement("div");
  alerta.className = `alert alert-${tipo} py-2 mb-0`;
  alerta.textContent = texto;
  areaMensagem.appendChild(alerta);
}

function limparEndereco() {
  camposEndereco.forEach((id) => {
    document.getElementById(id).value = "";
  });
}

function formatarCep(valor) {
  const numeros = valor.replace(/\D/g, "").slice(0, 8);
  if (numeros.length > 5) {
    return `${numeros.slice(0, 5)}-${numeros.slice(5)}`;
  }
  return numeros;
}

async function buscarCep() {
  limparEndereco();
  mostrarMensagem("");

  const cep = campoCep.value.replace(/\D/g, "");
  if (cep.length !== 8) {
    const mensagem = "CEP incompleto. Digite os 8 números do CEP.";
    mostrarMensagem(mensagem, "warning");
    notificar(mensagem, "aviso");
    campoCep.focus();
    return;
  }

  btnBuscar.disabled = true;
  btnBuscar.textContent = "Buscando...";

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

    if (!resposta.ok) {
      throw new Error(`Resposta inesperada da API: ${resposta.status}`);
    }

    const dados = await resposta.json();

    if (dados.erro) {
      const mensagem = "CEP inexistente. Confira os números digitados.";
      mostrarMensagem(mensagem, "danger");
      notificar(mensagem, "erro");
      return;
    }

    camposEndereco.forEach((id) => {
      document.getElementById(id).value = dados[id] || "";
    });

    mostrarMensagem("Endereço encontrado!", "success");
    document.getElementById("numero").focus();
  } catch (erro) {
    console.error("Erro ao buscar CEP:", erro);
    const mensagem = "Sem conexão. Não foi possível consultar o CEP. Tente novamente.";
    mostrarMensagem(mensagem, "danger");
    notificar(mensagem, "erro");
  } finally {
    btnBuscar.disabled = false;
    btnBuscar.textContent = "Buscar";
  }
}

btnBuscar.addEventListener("click", buscarCep);

campoCep.addEventListener("input", () => {
  campoCep.value = formatarCep(campoCep.value);
});

campoCep.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    evento.preventDefault();
    buscarCep();
  }
});

formCadastro.addEventListener("submit", (evento) => {
  evento.preventDefault();
  evento.stopPropagation();

  formCadastro.classList.add("was-validated");

  if (!formCadastro.checkValidity()) {
    formCadastro.reportValidity();
    notificar("Campos obrigatórios incompletos. Confira o formulário.", "aviso");
    return;
  }

  const cep = campoCep.value.replace(/\D/g, "");
  if (cep.length !== 8 || !document.getElementById("logradouro").value) {
    const mensagem = "Busque o CEP antes de cadastrar.";
    mostrarMensagem(mensagem, "warning");
    notificar(mensagem, "aviso");
    campoCep.focus();
    return;
  }

  notificar("Cadastro realizado com sucesso!", "sucesso");
});

formCadastro.addEventListener("input", (evento) => {
  if (evento.target.checkValidity()) {
    evento.target.classList.remove("is-invalid");
  }
});
