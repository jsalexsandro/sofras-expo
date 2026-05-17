# Sofras API

API para buscar cifras musicais do [Cifra Club](https://www.cifraclub.com.br) e salvar grupos de cifras no Vercel Blob.

**Base URL:** `https://sofras-api.vercel.app` (produção) / `http://localhost:3000` (desenvolvimento)

---

## Índice

- [GET /api/get-external-cifra](#get-apiget-external-cifra)
- [GET /api/v2/cifra](#get-apiv2cifra)
- [POST /api/save-group](#post-apisave-group)
- [GET /api/shared/[sharedID]](#get-apisharedsharedid)

---

## GET /api/get-external-cifra

Busca uma cifra do Cifra Club. Tenta fetch direto com headers de navegador; se falhar (403), usa proxies de fallback.

### Query Params

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| `url` | string | sim* | URL completa da cifra no Cifra Club |
| `html` | string | sim* | HTML bruto da página (para usar quando o servidor for bloqueado) |

> *Deve fornecer `url` ou `html`, mas não ambos.

### Exemplo

```
GET /api/get-external-cifra?url=https://www.cifraclub.com.br/artista/musica/
```

### Resposta (200)

```json
{
  "artist": "Nome do Artista",
  "song": "Nome da Música",
  "tom": "A",
  "tom_index": 0,
  "tom_type": "maior",
  "content": [
    "<b>A</b>      <b>C#m7</b>    <b>D</b>    <b>A</b> <b>E/G#</b>",
    "Gloria in excelsis Deoooo"
  ],
  "content_html": "<b>A</b>      <b>C#m7</b>    <b>D</b>    <b>A</b> <b>E/G#</b>\nGloria in excelsis Deoooo",
  "debug": {
    "source": "direct",
    "proxy_url": "https://api.allorigins.win/raw?url=..."
  }
}
```

### Erros

| Status | Significado |
|--------|-------------|
| 400 | URL ausente ou não é do Cifra Club |
| 403 | Cifra Club bloqueou (use `?html=` como fallback) |
| 404 | Página não encontrada |
| 500 | Erro interno |

---

## GET /api/v2/cifra

Versão simplificada da busca de cifras. Sempre usa proxy (codetabs).

### Query Params

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| `url` | string | sim | URL completa da cifra no Cifra Club |

### Exemplo

```
GET /api/v2/cifra?url=https://www.cifraclub.com.br/artista/musica/
```

### Resposta (200)

```json
{
  "artist": "Nome do Artista",
  "song": "Nome da Música",
  "tom": "A",
  "tom_index": 0,
  "tom_type": "maior",
  "content": ["..."],
  "content_html": "..."
}
```

### Erros

| Status | Significado |
|--------|-------------|
| 400 | URL ausente ou não é do Cifra Club |
| 503 | Proxy indisponível |
| 500 | Erro interno |

---

## POST /api/save-group

Salva um grupo/pasta de cifras no Vercel Blob. A API gera um `sharedID` (UUID) para compartilhamento.

### Headers

```
Content-Type: application/json
```

### Body

```json
{
  "groupUuid": "c1040326-a5ae-4e36-8186-ad263f24d263",
  "title": "Nome do Grupo",
  "cifras": ["f1b46506-14e4-412e-b873-4089f51e2e15"],
  "box": [
    {
      "id": "f1b46506-14e4-412e-b873-4089f51e2e15",
      "title": "Gloria",
      "tom": "A",
      "content": "<b>A</b>      <b>C#m7</b>    <b>D</b>    <b>A</b> <b>E/G#</b>\nGloria in excelsis Deoooo",
      "contentHtml": "<b>A</b>      <b>Dbm7</b>    <b>D</b>    <b>A</b> <b>E/Ab</b>\nGloria in excelsis Deoooo\n",
      "tomIndex": 0,
      "tomType": "maior"
    }
  ]
}
```

### Campos

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `groupUuid` | string | sim | UUID da pasta (gerado pelo frontend) |
| `title` | string | sim | Nome do grupo |
| `cifras` | string[] | sim | Array de IDs referenciando os itens em `box` |
| `box` | array | sim | Array de objetos com as cifras |

#### BoxItem

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `id` | string | sim | Identificador único |
| `title` | string | sim | Título da música |
| `tom` | string | não | Tom da música (ex: "A", "C#m") |
| `content` | string | sim | Conteúdo da cifra com acordes |
| `contentHtml` | string | não | Conteúdo em HTML |
| `tomIndex` | number | não | Índice do tom (0-11) |
| `tomType` | string | não | `"maior"` ou `"menor"` |

### Resposta (201)

```json
{
  "groupCreated": true,
  "sharedID": "5b6a5659-39f2-46c0-97f5-5f6e4e54c996",
  "sharedLink": "/api/shared/5b6a5659-39f2-46c0-97f5-5f6e4e54c996"
}
```

### Erros

| Status | Significado |
|--------|-------------|
| 400 | Campos obrigatórios ausentes ou inválidos |
| 500 | Erro interno ou falha no Vercel Blob |

---

## GET /api/shared/[sharedID]

Recupera um grupo de cifras salvo anteriormente.

### Parâmetros de Rota

| Parâmetro | Descrição |
|-----------|-----------|
| `sharedID` | UUID gerado pelo `POST /api/save-group` |

### Exemplo

```
GET /api/shared/5b6a5659-39f2-46c0-97f5-5f6e4e54c996
```

### Resposta (200)

```json
{
  "groupUuid": "c1040326-a5ae-4e36-8186-ad263f24d263",
  "title": "Nome do Grupo",
  "cifras": ["f1b46506-14e4-412e-b873-4089f51e2e15"],
  "box": [
    {
      "id": "f1b46506-14e4-412e-b873-4089f51e2e15",
      "title": "Gloria",
      "tom": "A",
      "content": "...",
      "contentHtml": "...",
      "tomIndex": 0,
      "tomType": "maior"
    }
  ],
  "sharedID": "5b6a5659-39f2-46c0-97f5-5f6e4e54c996",
  "createdAt": "2026-05-17T16:20:42.284Z",
  "updatedAt": "2026-05-17T16:20:42.284Z"
}
```

### Erros

| Status | Significado |
|--------|-------------|
| 400 | sharedID ausente |
| 404 | Grupo não encontrado |
| 500 | Erro interno |

---

## CORS

Todas as rotas `/api/*` possuem CORS habilitado:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
```

## Variáveis de Ambiente

| Variável | Descrição |
|----------|-----------|
| `BLOB_READ_WRITE_TOKEN` | Token do Vercel Blob (obrigatório para `/api/save-group` e `/api/shared/[id]`) |
