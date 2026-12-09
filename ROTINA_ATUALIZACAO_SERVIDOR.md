# Rotina de Instalação e Atualização do Servidor — Painel Ensino Fundamental 2 (3º, 4º e 5º Ano) SESI

Guia completo — desde o **primeiro push** e a **instalação inicial do zero no servidor** até as **atualizações do dia a dia** no Proxmox (Container `104`), convivendo sem conflito com o Painel do 1º e 2º Ano.

---

## Informações do Ambiente

| Item | Valor |
| :--- | :--- |
| **Host Proxmox (SSH)** | `root@10.187.226.79` — Porta `9922` |
| **Container LXC** | `105` (`painel-sesi-fundamental`) |
| **Repositório Git** | `https://github.com/IrineuFrancisco/PainelEnsinoFundamental2.git` |
| **Diretório no Container** | `/var/www/PainelEnsinoFundamental2` |
| **Pasta publicada (build)** | `/var/www/PainelEnsinoFundamental2/dist` |
| **Serviço API Local (SQLite + CHC)** | `painel-aulas-fund2-api` — Porta `3006` *(não conflita com a `3005` do 1º/2º Ano)* |
| **Banco SQLite local** | `/var/www/PainelEnsinoFundamental2/server/data/aulas_fund2.db` |
| **Servidor Web (Nginx)** | Porta `8106` *(não conflita com a `8105` do 1º/2º Ano)* |
| **Branch principal** | `main` (`origin/main`) |

### Endereços finais após publicação
- **TV do 3º Ano:** `http://10.187.226.125:8106/?sala=3`
- **TV do 4º Ano:** `http://10.187.226.125:8106/?sala=4`
- **TV do 5º Ano:** `http://10.187.226.125:8106/?sala=5`
- **Ambiente dos Professores:** `http://10.187.226.125:8106/#professores`

---

## PARTE 1 — Preparação e Primeiro Push (no seu PC Windows)

Execute apenas na **primeira vez** que for enviar o projeto `PainelEnsinoFundamental2` para o GitHub:

```powershell
cd C:\Apps\PainelMeninas\PainelEnsinoFundamental2

# 1. Conferir se a build compila sem erros
npm run build

# 2. Garantir que o repositório Git está inicializado na branch main e apontando para o GitHub
git init -b main
git remote remove origin 2>$null
git remote add origin https://github.com/IrineuFrancisco/PainelEnsinoFundamental2.git

# 3. Fazer o primeiro commit e enviar para o GitHub
git add .
git commit -m "Versao inicial Painel Ensino Fundamental 3o, 4o e 5o ano"
git push -u origin main
```

> **Se o GitHub recusar o primeiro push** (por exemplo, se o repositório foi criado com `README.md` lá):
> ```powershell
> git pull origin main --allow-unrelated-histories
> git push -u origin main
> ```

---

## PARTE 2 — Instalação Inicial no Servidor (Container `105` — fazer apenas 1 vez)

### 2.1 Conectar no Container `105` via SSH

No PowerShell do Windows:

```powershell
ssh -t -p 9922 root@10.187.226.79 "pct enter 105"
```

*(Alternativa em duas etapas: `ssh -p 9922 root@10.187.226.79` e depois `pct enter 105`.)*

### 2.2 Instalar pacotes básicos (Git, Nginx, Curl e Node.js 22) em container novo

Já dentro do container (`root@painel-sesi-fundamental:~#`):

```bash
apt update && apt install -y curl git nginx ca-certificates
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs
mkdir -p /var/www
node -v && npm -v && nginx -v
```

### 2.3 Clonar o projeto, instalar dependências e gerar a primeira build

```bash
cd /var/www
git clone https://github.com/IrineuFrancisco/PainelEnsinoFundamental2.git
git config --global --add safe.directory /var/www/PainelEnsinoFundamental2

cd /var/www/PainelEnsinoFundamental2
npm install
npm run build

mkdir -p /var/www/PainelEnsinoFundamental2/server/data
chown -R www-data:www-data /var/www/PainelEnsinoFundamental2/dist /var/www/PainelEnsinoFundamental2/server
```

### 2.3 Instalar e ativar o serviço `systemd` da API (porta `3006`)

> **Atenção:** o arquivo é copiado com o nome **`painel-aulas-fund2-api.service`** para não sobrescrever o serviço `painel-aulas-api.service` do 1º/2º Ano.

```bash
cp /var/www/PainelEnsinoFundamental2/deploy/painel-aulas-api.service /etc/systemd/system/painel-aulas-fund2-api.service
systemctl daemon-reload
systemctl enable --now painel-aulas-fund2-api
systemctl status painel-aulas-fund2-api --no-pager
```

### 2.4 Testar a API SQLite e o Feed de Notícias CHC

Como o container pode não ter `curl` instalado, teste direto com `node`:

```bash
node -e "fetch('http://127.0.0.1:3006/api/health').then(r=>r.text()).then(console.log)"
node -e "fetch('http://127.0.0.1:3006/api/noticias').then(r=>r.json()).then(d=>console.log('Noticias CHC:', d.data?.length, d.data?.[0]?.titulo))"
```

Resultado esperado: `{"ok":true,"engine":"sqlite",...,"totalAulas":120}` e `Noticias CHC: 10 ...`.

### 2.5 Configurar o site no Nginx (porta `8106`)

Crie o arquivo `/etc/nginx/sites-available/painel-fundamental2`:

```bash
cat <<'EOF' > /etc/nginx/sites-available/painel-fundamental2
server {
    listen 8106;
    listen [::]:8106;
    server_name _;

    root /var/www/PainelEnsinoFundamental2/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy para a API local SQLite + Notícias CHC (porta 3006)
    location /api/ {
        proxy_pass http://127.0.0.1:3006;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # Proxy para o Supabase (evita erro de certificado SSL em Android TV antiga)
    location /supabase/ {
        proxy_pass https://qfnibnhjdnczxoublxif.supabase.co/;
        proxy_ssl_server_name on;
        proxy_set_header Host qfnibnhjdnczxoublxif.supabase.co;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
EOF
```

Ative o site, valide a configuração e inicie/recarregue o Nginx:

```bash
ln -sf /etc/nginx/sites-available/painel-fundamental2 /etc/nginx/sites-enabled/painel-fundamental2
nginx -t && systemctl enable --now nginx && systemctl reload nginx
systemctl status nginx --no-pager
```

---

## PARTE 3 — Rotina de Atualizações Futuras (Dia a Dia)

Sempre que fizer alterações no projeto no seu PC:

### Passo 1 — Enviar alterações do Windows para o GitHub

```powershell
cd C:\Apps\PainelMeninas\PainelEnsinoFundamental2
npm run build
git add .
git commit -m "Descreva brevemente o que foi alterado"
git push
```

### Passo 2 — Entrar no Container `105`

```powershell
ssh -t -p 9922 root@10.187.226.79 "pct enter 105"
```

### Passo 3 — Atualizar código, gerar build e reiniciar serviços

#### Atualização padrão (sem novas bibliotecas no `package.json`)
```bash
cd /var/www/PainelEnsinoFundamental2 && git fetch origin && git reset --hard origin/main && npm run build && chown -R www-data:www-data /var/www/PainelEnsinoFundamental2/dist && systemctl restart painel-aulas-fund2-api && nginx -t && systemctl restart nginx
```

#### Atualização quando houver novas dependências no `package.json`
```bash
cd /var/www/PainelEnsinoFundamental2 && git fetch origin && git reset --hard origin/main && npm install && npm run build && chown -R www-data:www-data /var/www/PainelEnsinoFundamental2/dist /var/www/PainelEnsinoFundamental2/server && systemctl restart painel-aulas-fund2-api && nginx -t && systemctl restart nginx
```

*(O banco `/var/www/PainelEnsinoFundamental2/server/data/aulas_fund2.db` é ignorado pelo Git e nunca é apagado nas atualizações.)*

### Passo 4 — Conferir e encerrar a sessão

1. Abra `http://10.187.226.125:8106/?sala=3` (ou `4` / `5`) no navegador ou na TV e pressione **`Ctrl + Shift + R`** para limpar o cache.
2. Saia do container:
   ```bash
   exit
   ```

---

## Solução Rápida de Problemas

- **`nginx.service is not active, cannot reload`:**
  O Nginx estava parado. Inicie com:
  ```bash
  nginx -t && systemctl enable --now nginx
  ```
- **API de aulas ou notícias não responde (`/api/` retorna `502`):**
  Verifique o serviço e os logs da API:
  ```bash
  systemctl status painel-aulas-fund2-api --no-pager
  journalctl -u painel-aulas-fund2-api -n 30 --no-pager
  ```
- **Erro `dubious ownership` no Git:**
  ```bash
  git config --global --add safe.directory /var/www/PainelEnsinoFundamental2
  ```
- **Verificar se as duas portas (`8105` e `8106`) e APIs (`3005` e `3006`) estão ativas juntas:**
  ```bash
  ss -tlnp | grep -E "3005|3006|8105|8106"
  ```
