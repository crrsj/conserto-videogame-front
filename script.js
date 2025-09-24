let servicoEditandoId = null;

async function cadastrarServico() {
  const dados = {
    cliente: document.getElementById('cliente').value,
    telefone: document.getElementById('telefone').value,
    console: document.getElementById('console').value,
    problema: document.getElementById('problema').value,
    valor: document.getElementById('valor').value
  };

  try {
    const response = await fetch("http://localhost:8080/api/console", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(dados)
    });

    if (!response.ok) {
      throw new Error("Erro ao cadastrar serviço");
    }

    const novoServico = await response.json();
    console.log("Serviço cadastrado:", novoServico);    

    // Aqui você pode atualizar a lista de serviços no frontend
    listarServicos();
    alert(`Serviço cadastrado com sucesso! OS: ${novoServico.ordemServico}`);
    limparFormulario();

  } catch (error) {
    console.error(error);
    alert("Falha ao cadastrar serviço!");
  }
}

  function limparFormulario() {
  document.getElementById("cliente").value = "";
  document.getElementById("telefone").value = "";
  document.getElementById("console").value = "";
  document.getElementById("problema").value = "";
  document.getElementById("valor").value = "";
 }


async function listarServicos() {
  try {
    const response = await fetch("http://localhost:8080/api/console", {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error("Erro ao buscar os serviços");
    }

    const servicos = await response.json();

    const lista = document.getElementById("listaVideogames");
    lista.innerHTML = ""; // limpa a lista antes de adicionar

    servicos.forEach(servico => {
      const li = document.createElement("li");
      li.className = "bg-gray-800 p-4 rounded-lg shadow flex justify-between items-center";

      li.innerHTML = `
        <div>
          <p class="font-bold text-orange-400">OS: ${servico.ordemServico}</p>
          <p>Cliente: ${servico.cliente}</p>
          <p>Telefone: ${servico.telefone}</p>
          <p>Console: ${servico.console}</p>
          <p>Problema: ${servico.problema}</p>
          <p>Valor: R$ ${servico.valor}</p>
        </div>
        <div class="flex space-x-3">
        <button onclick="abrirModalEdicao(${servico.id})" class="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded-lg">Editar</button>         
        <button onclick="excluirServico(${servico.id})" 
        class="bg-red-600 hover:bg-red-700 px-3 py-1 rounded-lg">
         Excluir
        </button>
        </div>
      `;

      lista.appendChild(li);
    });

  } catch (error) {
    console.error(error);
    alert("Falha ao listar serviços!");
  }
}

window.addEventListener("DOMContentLoaded", () => {
  listarServicos();
});

// Função para abrir o modal e preencher os dados
async function abrirModalEdicao(id) {
     servicoEditandoId = id;
  try {
    // 1️⃣ Buscar os dados do serviço pelo ID
    const response = await fetch(`http://localhost:8080/api/console/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" }
    });

    if (!response.ok) {
      throw new Error("Serviço não encontrado");
    }

    const servico = await response.json();

    // 2️⃣ Selecionar o modal e campos do formulário
    const modal = document.getElementById("modal");
    const inputs = modal.querySelectorAll("input, select");

    // 3️⃣ Preencher os campos com os dados do serviço
    inputs.forEach(input => {
      switch(input.id) {
        case "modalCliente":
          input.value = servico.cliente;
          break;
        case "modalTelefone":
          input.value = servico.telefone;
          break;
        case "modalConsole":
          input.value = servico.console;
          break;
        case "modalProblema":
          input.value = servico.problema;
          break;
        case "modalValor":
          input.value = servico.valor;
          break;
      }
    });

    // 4️⃣ Mostrar o modal
    modal.classList.remove("hidden");

  } catch (error) {
    console.error(error);
    alert("Erro ao carregar os dados do serviço!");
  }
}

// Função para fechar o modal
function fecharModal() {
  const modal = document.getElementById("modal");
  modal.classList.add("hidden");
}


async function atualizarServico() {
  if (!servicoEditandoId) return;

  const id = servicoEditandoId;

  // campos do modal
  const modal = document.getElementById("modal");
  const cliente = document.getElementById("modalCliente").value;
  const telefone = document.getElementById("modalTelefone").value;
  const consoleSelecionado = document.getElementById("modalConsole").value;
  const problema = document.getElementById("modalProblema").value;
  const valor = document.getElementById("modalValor").value;

  const dadosAtualizados = { 
    cliente, 
    telefone, 
    console: consoleSelecionado, 
    problema, 
    valor 
  };

  try {
    const response = await fetch(`http://localhost:8080/api/console/${id}`, {
      method: "PUT", // Alterado de POST para PUT
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dadosAtualizados)
    });

    if (!response.ok) throw new Error("Erro ao atualizar serviço");

    const atualizado = await response.json();
    alert(`Serviço atualizado com sucesso! OS: ${atualizado.ordemServico}`);    

    // Fecha o modal
    modal.classList.add("hidden");

    // Atualiza a lista
    listarServicos();

  } catch (error) {
    console.error(error);
    alert("Falha ao atualizar serviço!");
  }
}

async function buscarPorOrdem() {
  const ordemServico = document.getElementById("inputBuscaOrdem").value; // input onde usuário digita a OS

  if (!ordemServico) {
    alert("Digite uma ordem de serviço para buscar!");
    return;
  }

  try {
    const response = await fetch(`http://localhost:8080/api/console/buscarServico?ordemServico=${ordemServico}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" }
    });

    if (!response.ok) {
      throw new Error("Serviço não encontrado");
    }

    const servico = await response.json();

    // Atualiza a lista ou exibe o resultado
    const lista = document.getElementById("listaVideogames");
    lista.innerHTML = ""; // limpa a lista

    const li = document.createElement("li");
    li.className = "bg-gray-800 p-4 rounded-lg shadow flex justify-between items-center";

    li.innerHTML = `
      <div>
        <p class="font-bold text-orange-400">OS: ${servico.ordemServico}</p>
        <p>Cliente: ${servico.cliente}</p>
        <p>Telefone: ${servico.telefone}</p>
        <p>Console: ${servico.console}</p>
        <p>Problema: ${servico.problema}</p>
        <p>Valor: R$ ${servico.valor}</p>
      </div>
      <div class="flex space-x-3">
        <button onclick="abrirModalEdicao(${servico.id})" class="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded-lg">Editar</button>
      <button onclick="excluirServico(${servico.id})" 
        class="bg-red-600 hover:bg-red-700 px-3 py-1 rounded-lg">
       Excluir
     </button>
      </div>
    `;

    lista.appendChild(li);

  } catch (error) {
    console.error(error);
    alert("Nenhum serviço encontrado com essa ordem de serviço!");
  }
}

 async function excluirServico(id) {
  // Pergunta confirmação antes de excluir
  const confirmacao = confirm("Tem certeza que deseja excluir este serviço?");
  if (!confirmacao) return;

  try {
    const response = await fetch(`http://localhost:8080/api/console/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" }
    });

    if (!response.ok) {
      throw new Error("Erro ao excluir serviço");
    }
    alert("Serviço excluído com sucesso!");
        // Atualiza a lista de serviços no frontend
    listarServicos();

  } catch (error) {
    console.error(error);
    alert("Falha ao excluir serviço!");
  }
}

listarServicos();