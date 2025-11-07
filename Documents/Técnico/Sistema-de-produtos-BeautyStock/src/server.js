const express = require('express');
const bcrypt = require('bcrypt');
const db = require('./db');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
app.use(cors()); // habilita CORS para o navegador
app.use(express.json());
app.use('/uploads', express.static('uploads'));


// Configura onde salvar as imagens
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'uploads/'); // pasta onde os arquivos vão ficar
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + path.extname(file.originalname)); // nome único
    }
  });
  const upload = multer({ storage });
  
  // Deixa a pasta 'uploads' acessível pelo navegador
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
  
  
  // ROTA PARA LISTAR IMAGENS
  const fs = require('fs');
  
  app.get('/imagens', (req, res) => {
    fs.readdir('uploads', (err, files) => {
      if (err) return res.status(500).json({ error: 'Erro ao listar imagens' });
      const imagens = files.map(nome => ({ nome_arquivo: nome }));
      res.json(imagens);
    });
  });

// Rota de cadastro
//POST PRECISA DO EXEMPLO DO JSON
app.post('/register', (req, res) => { 
    const { nome, email, senha } = req.body;

    bcrypt.hash(senha, 10, (err, hash) => {
        if (err) return res.status(500).json({ error: 'Erro ao criptografar senha' });
// o bcrypt pega a senha e converte em hash - criptografa ela se der certo vai montar uma query e cadastrar no banco de dados, dai tem if else pra caso de certo e caso de errado

    const sql = 'INSERT INTO cadastro (nome_cadastro, email_cadastro, senha_cadastro) VALUES (?, ?, ?)';
    db.query(sql, [nome, email, hash], (err) => {
        if (err) return res.status(500).json({ error: 'Erro ao cadastrar usuário' });
        res.status(201). json({ message: 'Usuario cadastrado com sucesso!' });
        });
    });
});

// Rota de login
app.post('/login', (req, res) => {
    const { email, senha } = req.body;
    
    const sql = 'SELECT * FROM cadastro WHERE email_cadastro = ?';
    db.query(sql, [email], (err, results) => {
        if (err) return res.status(500).json({ error: 'Erro no login' });
        if (results.length === 0) return res.status(401).json({ error: 'Usuário não encontrado' });
    
    const user = results[0];
    
    bcrypt.compare(senha, user.senha_cadastro, (err, match) => {
        if (err) return res.status(500).json({ error: 'Erro ao verificar senha' });
        if (!match) return res.status(401).json({ error: 'Senha incorreta' });
    
        res.json({ message: 'Login realizado com sucesso!' });
        });
    });
});

//Rota de cadastro de produtos//
app.post('/produtos', upload.single('arquivo'), (req, res) => {

  const { id, nome, preco, descricao, quantidade } = req.body;
  
  const {filename} = req.file;

  console.log(nome)
  
  console.log(preco)
  
  console.log(descricao)
  
  console.log(quantidade)

  console.log(filename)

  if (!req.file) {
    return res.status(400).json({ error: 'Nenhum arquivo enviado' });
  }

  if ( !id ||!nome || !preco || !descricao || !quantidade ) {
    return res.status(400).json({ erro: 'Preencha todos os campos' });
  }

  const sql = `INSERT INTO produtos (id_usuario, nome, preco, descricao, quantidade_estoque, imagem) VALUES (?, ?, ?, ?, ?, ?)`;
  db.query(sql, [id, nome, preco, descricao, quantidade, filename], (err, result) => {
    console.log(sql)
    console.log("teste")
    if (err) {
      console.error('Erro ao inserir produto:', err);
      return res.status(500).json({ erro: 'Erro no servidor' });
    } else {
      return res.status(201).json({ mensagem: 'Produto cadastrado com sucesso!' });
      res.json(result);
    }
  });
});

// Rota para listar produtos
app.get('/produtos', (req, res) => {
  const sql = 'SELECT * FROM produtos';
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Erro ao buscar produtos:', err);
      return res.status(500).json({ error: 'Erro ao buscar produtos' });
    }
    res.json(results);
  });
});


// ROTA DE UPDATE
app.put('/produtos/:id', (req, res) => {
  const id = parseInt(req.params.id);

  // Validação do ID
  if (!id || id <= 0 || isNaN(id)) {
    return res.status(400).json({ erro: 'ID inválido' });
  }

  const { nome, preco, descricao, quantidade_estoque, imagem } = req.body;

  // Validação dos campos obrigatórios
  if (!nome || !preco || !quantidade_estoque || !imagem) {
    return res.status(400).json({ erro: 'Todos os campos são obrigatórios' });
  }

  // Validação do preço e estoque
  const precoFloat = parseFloat(preco);
  const estoqueInt = parseInt(quantidade_estoque);

  if (isNaN(precoFloat) || precoFloat < 0 || isNaN(estoqueInt) || estoqueInt < 0) {
    return res.status(400).json({ erro: 'Preço ou estoque inválido' });
  }

  const query = `
    UPDATE produtos 
    SET nome = ?, preco = ?, descricao = ?, quantidade_estoque = ?, imagem = ?
    WHERE id_produto = ?
  `;

  const valores = [nome, precoFloat, descricao || '', estoqueInt, imagem, id];

  db.query(query, valores, (err, result) => {
    if (err) {
      console.error('Erro ao atualizar produto:', err);
      return res.status(500).json({ erro: 'Erro no servidor' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }

    res.status(200).json({ 
      mensagem: 'Produto atualizado com sucesso!',
      produto: { id, nome, preco: precoFloat, descricao, quantidade_estoque: estoqueInt, imagem }
    });
  });
});


// ROTA DE DELETE
app.delete('/produtos/:id', (req, res) => {
  const produtoId = parseInt(req.params.id);

  console.log("Tentando deletar produto com ID:", produtoId); // Log pra debug

  if (!produtoId || produtoId <= 0) return res.status(400).send('ID inválido');

  const sql = 'DELETE FROM produtos WHERE id_produto = ?'; // ajuste se sua coluna for 'id_produto'
  db.query(sql, [produtoId], (err, result) => {
    if (err) {
      console.error('Erro ao deletar produto:', err);
      return res.status(500).send('Erro ao deletar produto');
    }

    if (result.affectedRows === 0) return res.status(404).send('Produto não encontrado');

    res.status(200).send('Produto deletado com sucesso!');
  });
});
    // Sobe servidor
    const PORT = 3000;
    app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    });

    