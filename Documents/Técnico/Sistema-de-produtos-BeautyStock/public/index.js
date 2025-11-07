async function carregarImagens() {
  const galeria = document.getElementById('galeria');
  galeria.innerHTML = '';

  try {
    const resposta = await fetch('http://localhost:3000/produtos');
    if (!resposta.ok) throw new Error('Erro ao carregar produtos');

    const produtos = await resposta.json();

    produtos.forEach(prod => {
      const card = document.createElement('div');
      card.classList.add('card');

      card.innerHTML = `
        <img src="http://localhost:3000/uploads/${prod.imagem}" alt="${prod.nome}">
        <h3>${prod.nome}</h3>
        <p>${prod.descricao}</p>
        <span class="preco">R$ ${parseFloat(prod.preco).toFixed(2)}</span><br>
        <span class="quantidade">Estoque: ${prod.quantidade_estoque}</span>

        <div class="acoes">
          <button class="btn-editar" data-id="${prod.id_produto}">Editar</button>
          <button class="btn-deletar" data-id="${prod.id_produto}">Deletar</button>
        </div>
      `;

      galeria.appendChild(card);
    });

    // ADICIONA EVENTOS AOS BOTÕES (DEPOIS DE CRIAR OS CARDS)
    adicionarEventosBotoes();

  } catch (erro) {
    console.error('Erro ao carregar produtos:', erro);
    galeria.innerHTML = '<p style="color: red;">Erro ao carregar os produtos.</p>';
  }
}

// FUNÇÃO: ADICIONA CLIQUE NOS BOTÕES EDITAR E DELETAR
function adicionarEventosBotoes() {
  // DELETAR 
document.querySelectorAll('.btn-deletar').forEach(btn => {
  btn.addEventListener('click', async function (e) {
    const button = e.target.closest('.btn-deletar'); // GARANTE O BOTÃO
    const id = button?.dataset.id;

    console.log("ID do produto (deletar):", id); // TESTE NO CONSOLE

    if (!id) {
      alert("Erro: ID não encontrado no botão");
      return;
    }

    if (!confirm(`Tem certeza que quer DELETAR o produto ID ${id}?`)) return;

    try {
      const res = await fetch(`http://localhost:3000/produtos/${id}`, {
        method: 'DELETE'
      });

      const msg = await res.text();

      if (res.ok) {
        alert(msg);
        carregarImagens(); // atualiza
      } else {
        alert("Erro: " + msg);
      }
    } catch (err) {
      console.error(err);
      alert('Erro de conexão com o servidor');
    }
  });
});

  // EDITAR (abre modal)
  document.querySelectorAll('.btn-editar').forEach(btn => {
    btn.onclick = function () {
      const id = this.dataset.id;
      const card = this.closest('.card');
      const nome = card.querySelector('h3').textContent;
      const preco = parseFloat(card.querySelector('.preco').textContent.replace('R$ ', ''));
      const descricao = card.querySelector('p').textContent;
      const estoque = parseInt(card.querySelector('.quantidade').textContent.replace('Estoque: ', ''));
      const imagem = card.querySelector('img').src.split('/').pop();

      abrirModalEditar({ id, nome, preco, descricao, estoque, imagem });
    };
  });
}

// MODAL DE EDIÇÃO (criado automaticamente)
function abrirModalEditar(produto) {
  let modal = document.getElementById('modal-editar');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-editar';
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-conteudo">
        <h2>Editar Produto</h2>
        <form id="form-editar">
          <input type="hidden" id="edit-id">
          <label>Nome:</label>
          <input type="text" id="edit-nome" required><br>
          <label>Preço:</label>
          <input type="number" step="0.01" id="edit-preco" required><br>
          <label>Descrição:</label>
          <textarea id="edit-descricao" required></textarea><br>
          <label>Estoque:</label>
          <input type="number" id="edit-estoque" required><br>
          <label>Imagem (nome do arquivo):</label>
          <input type="text" id="edit-imagem" required><br>
          <button type="submit">Salvar</button>
          <button type="button" id="fechar-modal">Cancelar</button>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
  }

  // Preenche os campos
  document.getElementById('edit-id').value = produto.id;
  document.getElementById('edit-nome').value = produto.nome;
  document.getElementById('edit-preco').value = produto.preco;
  document.getElementById('edit-descricao').value = produto.descricao;
  document.getElementById('edit-estoque').value = produto.estoque;
  document.getElementById('edit-imagem').value = produto.imagem;

  modal.style.display = 'flex';

  // Fechar
  document.getElementById('fechar-modal').onclick = () => {
    modal.style.display = 'none';
  };

  // Enviar
  document.getElementById('form-editar').onsubmit = async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-id').value;
    const dados = {
      nome: document.getElementById('edit-nome').value,
      preco: document.getElementById('edit-preco').value,
      descricao: document.getElementById('edit-descricao').value,
      quantidade_estoque: document.getElementById('edit-estoque').value,
      imagem: document.getElementById('edit-imagem').value
    };

    try {
      const res = await fetch(`http://localhost:3000/produtos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
      });

      const msg = await res.text();

      if (res.ok) {
        alert(msg);
        modal.style.display = 'none';
        carregarImagens();
      } else {
        alert(msg || 'Erro ao salvar');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };
}

// CHAMA AO CARREGAR A PÁGINA
carregarImagens();