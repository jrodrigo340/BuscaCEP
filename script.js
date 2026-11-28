const campoCep = document.getElementById("cep");
const btnBuscar = document.getElementById("btnBuscar");
const areaMensagem = document.getElementById("mensagemCep");
const formCadastro = document.getElementById("formCadastro");

const camposEndereco = ["logradouro", "bairro", "localidade", "uf"];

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
    mostrarMensagem("CEP incompleto. Digite os 8 números do CEP.", "warning");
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
      mostrarMensagem("CEP não encontrado. Confira os números digitados.", "danger");
      return;
    }

    camposEndereco.forEach((id) => {
      document.getElementById(id).value = dados[id] || "";
    });

    mostrarMensagem("Endereço encontrado!", "success");
    document.getElementById("numero").focus();
  } catch (erro) {
    console.error("Erro ao buscar CEP:", erro);
    mostrarMensagem(
      "Não foi possível consultar o CEP. Verifique sua conexão e tente novamente.",
      "danger"
    );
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

  if (!document.getElementById("logradouro").value) {
    mostrarMensagem("Busque o CEP antes de cadastrar.", "warning");
    return;
  }

  mostrarMensagem("Cadastro enviado com sucesso!", "success");
});
