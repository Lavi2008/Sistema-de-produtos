
// Envia o arquivo para o servidor
document.getElementById('uploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData();

    formData.append('id', document.getElementById('id').value);
    formData.append('arquivo', document.getElementById('arquivo').files[0]);
    formData.append('nome', document.getElementById('nome').value);
    formData.append('preco', document.getElementById('preco').value);
    formData.append('descricao', document.getElementById('descricao').value);
    formData.append('quantidade', document.getElementById('quantidade').value);
    
    const resposta = await fetch('http://localhost:3000/produtos', { method: 'POST', body: formData });
    
    console.log(resposta)
    if (resposta.ok) {
    alert('Upload feito com sucesso!');
    carregarImagens();
    } else {
    alert('Erro ao enviar arquivo.');
    
    }
});
    
