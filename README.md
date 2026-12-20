# DocuMente AI

**Converse com seus PDFs usando RAG.**

Aplicação web que permite enviar um PDF e fazer perguntas sobre o conteúdo dele. As respostas são geradas a partir dos trechos mais relevantes do próprio documento, com citação da página e do trecho usado como fonte. Quando a informação não está no documento, a aplicação admite isso em vez de inventar uma resposta.

> Projeto de portfólio construído para demonstrar, de ponta a ponta, um pipeline de RAG (Retrieval-Augmented Generation) com React, TypeScript e a API da Gemini.

## Funcionalidades

- Upload de PDF com extração de texto no navegador (PDF.js)
- Documento de demonstração embutido, para testar sem precisar de um arquivo
- Divisão do texto em trechos com sobreposição, preservando a página de origem
- Embeddings da Gemini gerados em lotes, com a chave protegida no servidor
- Busca por similaridade de cosseno entre a pergunta e os trechos
- Respostas geradas somente com base nos trechos recuperados, com citações
- Recusa explícita quando a resposta não está no documento
- Perguntas sugeridas clicáveis e respostas renderizadas em Markdown

## Como funciona

```mermaid
flowchart LR
    A[PDF] --> B[Extração de texto<br/>PDF.js no navegador]
    B --> C[Chunking com overlap<br/>página preservada]
    C --> D[Embeddings<br/>Gemini via rota serverless]
    E[Pergunta] --> F[Embedding da pergunta]
    F --> G[Similaridade de cosseno<br/>top 4 trechos]
    D --> G
    G --> H[Gemini gera a resposta<br/>somente com os trechos]
    H --> I[Resposta com citações<br/>página, trecho e relevância]
```

1. O PDF é lido no navegador e o texto é extraído página a página.
2. Cada página é dividida em trechos de até 900 caracteres, com 150 de sobreposição para não perder ideias cortadas na fronteira entre trechos.
3. Os trechos são enviados em lotes para uma rota serverless, que gera os embeddings com a Gemini e devolve os vetores normalizados.
4. A pergunta passa pelo mesmo processo e os 4 trechos mais similares são selecionados por similaridade de cosseno.
5. Somente esses trechos são enviados ao modelo de chat, com instrução de responder apenas com base neles, citar a página e admitir quando a informação não estiver no documento.

## Decisões técnicas

- **Chave da API somente no servidor.** O navegador chama rotas serverless (`/api/embed` e `/api/chat`); a chave da Gemini nunca é exposta no front-end nem versionada. As variáveis não usam o prefixo `VITE_`, justamente para não serem embutidas no bundle.
- **Modelos configuráveis por variável de ambiente.** Trocar o modelo de embedding ou de chat não exige alteração de código — foi assim que o projeto migrou de modelo quando o anterior foi descontinuado para novos usuários.
- **Índice em memória, sem banco vetorial.** Para um documento por sessão, manter os vetores no estado da aplicação é mais simples e rápido. Um banco vetorial faria sentido com múltiplos documentos persistentes.
- **Vetores normalizados no servidor.** Com os embeddings normalizados, a similaridade de cosseno no cliente vira um produto escalar simples.
- **Embeddings em lotes.** A rota aceita um limite de textos por requisição; o cliente quebra documentos grandes em lotes para a indexação não falhar.
- **Citação como parte da resposta.** Cada resposta carrega página, trecho e relevância, para o usuário conferir a fonte em vez de confiar cegamente no modelo.

## Tecnologias

- React + TypeScript + Vite
- Tailwind CSS
- PDF.js (`pdfjs-dist`)
- Google Gemini API (embeddings e geração de texto)
- Funções serverless da Vercel
- `react-markdown` para renderizar as respostas

## Como rodar localmente

Pré-requisitos: Node.js e uma chave da [Gemini API](https://aistudio.google.com/apikey).

```bash
git clone https://github.com/BrunoMotaBr/documente-ai.git
cd documente-ai
npm install
```

Crie um arquivo `.env.local` na raiz (use o `.env.example` como referência):

```bash
GEMINI_API_KEY=sua_chave_aqui
GEMINI_EMBEDDING_MODEL=gemini-embedding-001
GEMINI_CHAT_MODEL=gemini-3.5-flash-lite
```

Suba o ambiente completo — front-end e rotas `/api` juntos:

```bash
npx vercel dev
```

## Limitações e próximos passos

- PDFs escaneados como imagem não têm texto extraível; o próximo passo seria OCR.
- O índice vive na sessão: recarregar a página exige reindexar o documento. Persistir embeddings permitiria múltiplos documentos e histórico.
- Hoje a busca é puramente vetorial; uma busca híbrida (vetorial + palavras-chave) melhoraria perguntas com termos exatos, como códigos e nomes próprios.
- Limite de 10 MB por arquivo nesta demonstração, para controlar custo e tempo de indexação.

## Autor

**Bruno Mota** — Desenvolvedor Full Stack Júnior
[LinkedIn](https://www.linkedin.com/in/brunomotadev) · [GitHub](https://github.com/BrunoMotaBr) · [Portfólio](https://bruno-mota-dev.vercel.app)