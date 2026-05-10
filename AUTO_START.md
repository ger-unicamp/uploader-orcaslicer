# GER Uploader - Auto-start no Boot

## Pré-requisito

Certifique-se de que o Node.js está instalado no seu sistema:

```bash
node --version
npm --version
```

## Instalação (execute uma única vez)

### 1. Copiar a aplicação para o diretório padrão:

```bash
sudo mkdir -p /opt/ger-uploader
sudo cp -r /caminho/para/uploader-orcaslicer/* /opt/ger-uploader/
sudo chown -R root:root /opt/ger-uploader
sudo npm install --production --prefix /opt/ger-uploader
```

### 2. Copiar o arquivo de serviço para o systemd:

```bash
sudo cp /opt/ger-uploader/ger-uploader.service /etc/systemd/system/
```

### 3. Criar a pasta de uploads com permissões:

```bash
sudo mkdir -p /var/lib/ger-uploads
sudo chmod 755 /var/lib/ger-uploads
```

### 4. Recarregar o systemd para reconhecer o novo serviço:

```bash
sudo systemctl daemon-reload
```

### 5. Habilitar o serviço para iniciar no boot:

```bash
sudo systemctl enable ger-uploader.service
```

### 6. Iniciar o serviço agora (opcional):

```bash
sudo systemctl start ger-uploader.service
```

---

## Comandos úteis para gerenciar o serviço

### Ver status do serviço:

```bash
sudo systemctl status ger-uploader.service
```

### Ver logs em tempo real:

```bash
sudo journalctl -u ger-uploader.service -f
```

### Ver últimos logs:

```bash
sudo journalctl -u ger-uploader.service -n 50
```

### Parar o serviço:

```bash
sudo systemctl stop ger-uploader.service
```

### Reiniciar o serviço:

```bash
sudo systemctl restart ger-uploader.service
```

### Desabilitar o auto-start:

```bash
sudo systemctl disable ger-uploader.service
```

---

## Personalizando a pasta de destino

Edite o arquivo `/etc/systemd/system/ger-uploader.service` e mude a linha:

```
ExecStart=/usr/bin/node index.js --dest /var/lib/ger-uploads
```

Para a pasta que desejar, por exemplo:

```
ExecStart=/usr/bin/node index.js --dest /mnt/lab-uploads
```

Depois aplique as mudanças:

```bash
sudo systemctl daemon-reload
sudo systemctl restart ger-uploader.service
```

---

## Verificar se está rodando

Acesse no navegador:

```
http://localhost:3000
```

Você também pode checar em qual porta está rodando nos logs.
