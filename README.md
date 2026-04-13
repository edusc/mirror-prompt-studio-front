# 🪞 MirrorPrompt Studio — Frontend

Interface Angular 17 para o MirrorPrompt Studio. Visualize em tempo real o debate entre personas de IA refinando seu prompt.

## 🚀 Quickstart

```bash
npm install
npm start
# http://localhost:4200
```

> O backend deve estar rodando em `http://localhost:3000`. O proxy reverso (`proxy.conf.json`) redireciona `/api` automaticamente.

## 📁 Estrutura

```
src/
  app/
    core/
      models/          # Interfaces TypeScript (session, persona, insight, message, agent-event)
      services/
        api.service.ts          # HTTP client base
        session.service.ts      # Operações de sessão
        persona.service.ts      # Operações de persona
        agent-socket.service.ts # WebSocket (Socket.io) em tempo real
    pages/
      home/             # Dashboard — listagem de sessões com status e stats
      session-create/   # Criação em 3 passos: prompt → personas → configurações
      session-run/      # Execução ao vivo: chat entre personas + insights + evolução
      session-result/   # Resultado final: comparação, timeline, insights filtráveis, export
  environments/
    environment.ts       # Dev (proxy local)
    environment.prod.ts  # Produção
  styles.scss            # Tema escuro global + utilitários
```

## 🖥️ Páginas

| Rota | Componente | Descrição |
|---|---|---|
| `/` | `HomeComponent` | Grid de sessões com status, personas e progresso |
| `/sessions/new` | `SessionCreateComponent` | Formulário guiado de criação |
| `/sessions/:id/run` | `SessionRunComponent` | Chat em tempo real via WebSocket |
| `/sessions/:id/result` | `SessionResultComponent` | Resultado final + export |

## ⚡ Tempo Real (WebSocket)

O `AgentSocketService` conecta ao namespace `/agent` do backend via Socket.io:

```ts
socketService.connect();
socketService.joinSession(sessionId);
socketService.getEventsForSession(sessionId).subscribe(event => { ... });
```

Eventos recebidos: `iteration_start`, `persona_thinking`, `persona_response`, `insight_extracted`, `iteration_complete`, `session_complete`, `error`.

## 🧱 Tech Stack

- Angular 17 (Standalone Components, no NgModules)
- Angular Material (tema escuro customizado)
- Socket.io Client
- `HttpClient` com proxy para o backend

## 🐳 Docker

```bash
# A partir da raiz do workspace
docker compose up frontend --build
```

## ⚙️ Variáveis de ambiente

Edite `src/environments/environment.ts`:

```ts
export const environment = {
  production: false,
  apiUrl: '/api',       // proxy em dev, URL direta em prod
  wsUrl: 'http://localhost:3000',
};
```

## 📦 Scripts

| Comando | Descrição |
|---|---|
| `npm start` | Servidor de desenvolvimento (porta 4200) |
| `npm run build` | Build de produção em `dist/` |
| `npm test` | Testes unitários (Karma/Jasmine) |
