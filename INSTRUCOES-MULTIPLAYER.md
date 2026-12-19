# Codó em Blocos — ligar o multiplayer (Google Sheets + Apps Script)

Método do vídeo: a **planilha Google é o banco** (guarda jogadores e blocos),
o **Apps Script é o servidor** (recebe e entrega os dados) e o **link do jogo**
é o que você compartilha com a família. Sem servidor, o jogo funciona solo.

Você só faz isso **uma vez**. Leva uns 5 minutos, no celular ou computador.
Precisa estar logado na sua conta Google.

## Passo a passo

1. Abra **sheets.google.com** e crie uma **planilha em branco**.
   Dê o nome: `Codó em Blocos - servidor`
2. No menu da planilha, toque em **Extensões → Apps Script**.
3. Vai abrir o editor de código. **Apague tudo** que estiver lá.
4. Cole o código inteiro do arquivo **`apps-script.gs`** (o Jardelzinho te entrega pronto para copiar).
5. Toque no ícone de **salvar** (disquete) ou aperte Ctrl+S.
6. No topo direito, toque em **Implantar → Nova implantação**.
7. Toque na engrenagem ⚙️ e escolha **App da Web**.
8. Preencha assim, exatamente:
   - **Executar como:** Eu (seu e-mail)
   - **Quem pode acessar:** **Qualquer pessoa**
9. Toque em **Implantar**.
10. O Google vai pedir autorização: toque em **Autorizar acesso**, escolha sua conta,
    e se aparecer "o Google não verificou este app", toque em **Avançado →
    Acessar Codó em Blocos (não seguro)** → **Permitir**.
    *(É o seu próprio código, na sua própria planilha — por isso é seguro.)*
11. Vai aparecer um **link** terminado em `/exec`. **Copie esse link inteiro.**
12. Abra o jogo **Codó em Blocos**, toque em **🌐 Multiplayer (servidor Google)**,
    cole o link no campo e toque em **Salvar servidor**.
13. Escreva seu nome, toque em **Jogar** e vire o celular deitado.

## Para a família entrar

Depois de salvar, a tela do jogo mostra um **link pronto para a família**.
Mande esse link no WhatsApp: quem abrir já entra no mesmo mundo,
só escreve o nome e toca em Jogar. Não precisa colar servidor de novo.

## Como saber se funcionou

- No topo do jogo aparece **🌐 Online · N jogadores em Codó**.
- Você vê o bonequinho dos outros com o nome em cima da cabeça.
- Bloco que um coloca ou quebra aparece no celular do outro em poucos segundos.
- Na planilha, surgem as abas **jogadores** e **blocos** se enchendo sozinhas.

## Se der problema

- **"Servidor sem resposta"**: confira se o acesso ficou **Qualquer pessoa**
  (passo 8) e se o link colado termina em `/exec`.
- **Mudou o código depois?** Precisa implantar de novo:
  **Implantar → Gerenciar implantações → lápis ✏️ → Versão: Nova versão → Implantar**.
  O link continua o mesmo.
- **Quero recomeçar o mundo**: apague as linhas das abas `blocos` e `jogadores`
  (deixe só a primeira linha, dos títulos).
- Sem internet ou sem servidor, ninguém fica travado: o jogo abre em **modo solo**.

## Limites honestos

- É um servidor simples e grátis: posição e blocos atualizam a cada ~1,4 segundo.
  Dá para brincar junto, mas não é tempo real de jogo profissional.
- Qualquer pessoa com o link do servidor pode entrar no mundo.
  Compartilhe só com quem você quer jogando.
