# FJV-BOT

Bot de moderação para Discord, feito em Node.js com `discord.js` v14
(CommonJS). Os comandos são carregados automaticamente da pasta `commands/`.

## Pré-requisitos

- Node.js 18 ou superior e npm.
- Uma aplicação e um bot criados no
  [Discord Developer Portal](https://discord.com/developers/applications).

## Configuração

1. No Developer Portal, copie o **Application ID** e o token do bot para usar
   como `CLIENT_ID` e `DISCORD_TOKEN`.
2. Ative **Server Members Intent** na página **Bot → Privileged Gateway
   Intents**. O bot precisa dessa intent para buscar membros e validar a
   hierarquia de cargos.
3. Copie o ID do servidor de testes para `GUILD_ID` e o ID do canal de avisos
   para `CANAL_AVISOS_ID`.
4. Copie `.env.example` para `.env` e preencha as variáveis. `.env.example` é
   apenas um modelo; o bot e o script de deploy carregam explicitamente `.env`:

   ```env
   DISCORD_TOKEN=token_do_bot
   CLIENT_ID=id_da_aplicacao
   GUILD_ID=id_do_servidor_de_testes
   CANAL_AVISOS_ID=1560070534753161237
   ```

5. Convide o bot pelo **OAuth2 → URL Generator**, selecionando os escopos
   `bot` e `applications.commands`. Conceda as permissões necessárias:
   **Ban Members**, **Kick Members**, **Moderate Members**, **Manage Channels**,
   **Manage Messages**, **View Channels**, **Send Messages**, **Embed Links** e
   **Read Message History**. Posicione o cargo do bot acima dos cargos que ele
   deve moderar.

## Instalação e inicialização

Na raiz do projeto:

```bash
npm install
npm run deploy
npm start
```

`npm run deploy` registra automaticamente todos os comandos no servidor
definido por `GUILD_ID`. `npm start` inicia o bot.

## Comandos

- `/anuncio`: publica um embed no canal configurado e pode mencionar
  `@everyone` ou `@here`.
- `/advertencia`: tenta enviar uma advertência por DM.
- `/ban`, `/kick` e `/timeout`: aplicam punições e verificam a hierarquia do
  moderador e do bot.
- `/lock` e `/unlock`: alteram a permissão de envio de mensagens de `@everyone`.
- `/clear`: apaga de 1 a 100 mensagens recentes.
- `/aviso`: comando de aviso por DM mantido da versão anterior.

As confirmações dos comandos são efêmeras. Mensagens com mais de 14 dias não
podem ser removidas pelo `/clear` devido às limitações do Discord.
