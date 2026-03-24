// Funções utilitárias
function getProdutos() {
  return JSON.parse(localStorage.getItem("produtos")) || [];
}

function saveProdutos(dados) {
    localStorage.setItem("produtos", JSON.stringify(dados));
}


function getVendas() {
  return JSON.parse(localStorage.getItem("vendas")) || [];
}

function saveVendas(dados) {
  localStorage.setItem("vendas", JSON.stringify(dados));
}


function exportarDados() {
  const dados = {
    produtos: getProdutos(),
    vendas: getVendas()
  };

  const blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "mini-mercado.json";
  a.click();

  URL.revokeObjectURL(url);
}

function importarDados(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    try {
      const dados = JSON.parse(e.target.result);
      if (dados.vendas && Array.isArray(dados.vendas)) {
        saveVendas(dados.vendas);
      }
      if (dados.produtos && Array.isArray(dados.produtos)) {
        localStorage.setItem("produtos", JSON.stringify(dados.produtos));
      }
      alert("Dados importados com sucesso!");
      location.reload();
    } catch (err) {
      alert("Erro ao ler arquivo: " + err.message);
    }
  };
  reader.readAsText(file);
}
