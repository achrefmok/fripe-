# Installation

Prérequis : Node 24, pnpm 12, Git, et [Ollama](https://ollama.com) pour l'IA locale.

## 1. Dans le projet

```sh
pnpm install
pnpm exec playwright install chromium firefox webkit
```

`pnpm-workspace.yaml` bloque le script d'installation de `puppeteer` (tiré par Pa11y) : il téléchargerait un Chrome de plus. Pa11y utilise le Chromium de Playwright.

## 2. Hors du projet

SynthUX, labrats et Tardigrade vivent dans `~/.qa-tools` (ou `QA_TOOLS_DIR`) : le site n'en dépend pas, et Vercel ne les installe pas.

```sh
mkdir -p ~/.qa-tools/npm && cd ~/.qa-tools/npm && npm init -y
npm install --ignore-scripts --save-exact synthux-mcp@2.3.2 labrats@0.3.0

cd ~/.qa-tools && git clone https://github.com/noemit/tardigrade && cd tardigrade
git checkout 9f46c0663a9d5b28cfabe0f71e74a516b60d85f7
npm install --workspace=packages/backend --ignore-scripts playwright@1.64.1
npm rebuild better-sqlite3
```

## 3. IA locale

```sh
ollama serve                # à laisser ouvert
ollama pull qwen3:1.7b      # visiteur local, 1,4 Go
ollama pull qwen3-vl:2b     # facultatif, pour Tardigrade, 1,9 Go
```

## 4. Vérifier

```sh
pnpm qa verify
```

Chaque outil est essayé sur des pages d'essai : il doit accepter la page saine et signaler la page cassée.

## 5. Facultatif : l'extension SynthUX

À installer depuis le [Chrome Web Store](https://chromewebstore.google.com/detail/synthux/cgldigellmojaejmnhjhpbfccncbmnhm), puis choisir Ollama comme fournisseur. Ne pas y saisir de clé payante.

## Désinstaller

Supprimer `qa/`, `docs/qa-toolkit/`, `reports/`, les 8 dossiers de `.claude/skills/`, `~/.qa-tools`, le script `qa` et les dépendances ajoutées dans `package.json`, et la ligne `reports/**` d'`eslint.config.mjs`.

## Variables

| Variable | Effet |
|---|---|
| `QA_BASE_URL`, `QA_PATHS` | Cible et pages par défaut |
| `QA_WORKERS` | Navigateurs en parallèle (2) |
| `QA_ALLOW_REMOTE=1` | Autorise une adresse non locale pour les analyses en lecture |
| `QA_TOOLS_DIR` | Dossier des outils externes |
