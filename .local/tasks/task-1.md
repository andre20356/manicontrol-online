---
title: Push código para GitHub
---
# Push código para GitHub

## What & Why
Enviar o código completo do ManiControl para o repositório novo `manicontrol-online` no GitHub da conta `andre20356`.

## Done looks like
- Repositório `https://github.com/andre20356/manicontrol-online` contém todos os arquivos do projeto
- Branch `main` atualizada com o último commit

## Out of scope
- Deploy na VPS (será feito separadamente)

## Steps
1. **Configurar remote** — Remover remotes antigos (`origin`, `orign`) e adicionar o novo apontando para `https://github.com/andre20356/manicontrol-online.git` usando `GITHUB_PERSONAL_ACCESS_TOKEN` para autenticação
2. **Push** — Executar `git push -u origin main` para enviar toda a branch main

## Relevant files
- `.git/config`