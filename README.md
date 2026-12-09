# Resistance – Votação da Missão

Aplicação web para votar **sucesso** ou **falha** em segredo no jogo The Resistance (5 a 10 jogadores).
Todos votam no mesmo celular, um de cada vez.

- Partidas de 5 a 10 jogadores: o app pergunta a quantidade e usa a tabela oficial de Agentes da Resistência/Impostores e de pessoas por missão
- Sorteio secreto de papéis, passando o celular de jogador em jogador (os impostores descobrem quem são os outros)
- Placar das 5 missões; com 7 a 10 jogadores, a missão 4 exige 2 falhas para os espiões vencerem a rodada
- No fim do jogo, os impostores são revelados pelo nome
- Placar de equipes recusadas: ao chegar a 5 recusas seguidas, os espiões vencem
- O contador de recusas volta a zero depois que uma missão é votada
- O placar fica salvo no navegador (localStorage)

## Como publicar no GitHub Pages
1. Crie um repositório no GitHub e envie os arquivos `index.html`, `style.css`, `script.js` e `README.md`.
2. No repositório, abra **Settings → Pages**.
3. Em **Build and deployment**, escolha **Deploy from a branch**, selecione a branch `main` e a pasta `/ (root)`, e salve.
4. Após alguns minutos, o site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.
