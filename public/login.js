document.getElementById('formLogin').addEventListener('submit', async (e) => {
    e.preventDefault()

    const usuario = document.getElementById('usuario').value
    const senha = document.getElementById('senha').value

    const res = await fetch('/api/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ usuario, senha })
    })

    const data = await res.json()

    const msg = document.getElementById('mensagem')

    if (res.ok) {
        msg.innerText = data.mensagem
        msg.style.color = 'green'

        // redireciona depois do login
        setTimeout(() => {
            window.location.href = '/views/banco.html'
        }, 1000)

    } else {
        msg.innerText = data.erro
        msg.style.color = 'red'
    }
})