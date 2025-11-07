document.getElementById("cadastrar").addEventListener("submit", async (e)=>{
    e.preventDefault(); // previne o comportamento padrao do formulario (recarregar a pagina)
    // o async é uma palavra-chave do JavaScript usada para criar funções assíncronas - uma função assíncrona é uma função que retorna uma Promise e permite que você use await dentro dela
        const nome = document.getElementById("nome").value;
        const email = document.getElementById("email").value;
        const senha = document.getElementById("senha").value;
        
        try { // tratamento de erros
            const response = await fetch("http://localhost:3000/register", { //fetch = faz uma chamada para o backend (neste caso um servidor local na porta 3000).
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nome, email, senha })
        });
        console.log(nome, email, senha);
        const data = await response.json(); // await = codigo espera a resposta do servidor, se nao tivesse esse comando ele ia executar a linha debaixo sem esperar a resposta do servidor
        document.getElementById("msg").innerHTML = data.message || data.error;
        window.location.href = 'login.html'; // redireciona o user para a pagina de login apos o cadastro  
        
        } catch (err) {
            document.getElementById("msg").innerHTML = "Erro ao cadastrar";
        }
});
