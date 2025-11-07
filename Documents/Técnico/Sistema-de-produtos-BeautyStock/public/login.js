document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
 
    try {
      const response = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha })
      });
  console.log(email, senha);
      const data = await response.json();
      document.getElementById('msg').innerText = data.message || data.error;
      window.location.href = 'index.html';
    } catch (err) {
      document.getElementById('msg').innerText = 'Erro no login';
    }
});