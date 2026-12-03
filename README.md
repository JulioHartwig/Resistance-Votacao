# Resistance – Votação da Missão

Aplicação web para votar **sucesso** ou **falha** em segredo no jogo The Resistance (5 jogadores).
Todos votam no mesmo celular, um de cada vez.

- Sorteio secreto de papéis: 3 Agentes da Resistência e 2 Impostores (os impostores descobrem quem é o outro)
- Placar das 5 missões (missões 1 e 4 com 2 pessoas; 2, 3 e 5 com 3 pessoas)
- Placar de equipes recusadas: ao chegar a 5 recusas seguidas, os espiões vencem
- O contador de recusas volta a zero depois que uma missão é votada
- O placar fica salvo no navegador (localStorage)

## Como publicar no GitHub Pages
1. Crie um repositório no GitHub e envie os arquivos `index.html`, `style.css`, `script.js` e `README.md`.
2. No repositório, abra **Settings → Pages**.
3. Em **Build and deployment**, escolha **Deploy from a branch**, selecione a branch `main` e a pasta `/ (root)`, e salve.
4. Após alguns minutos, o site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.
