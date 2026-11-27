const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const DB_FILE = path.join(__dirname, 'dados_cerprod.json');

if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), 'utf8');
}

app.use(express.json());
app.use(express.static(__dirname));

app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.post('/api/cerprod/sincronizar', (req, res) => {
    const { terminal, dados } = req.body;
    const lista = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    const novo = {
        id: lista.length + 1,
        terminal_origem: terminal || 'producao',
        dados_producao: dados || {},
        criado_em: new Date().toISOString()
    };
    lista.unshift(novo);
    fs.writeFileSync(DB_FILE, JSON.stringify(lista, null, 2), 'utf8');
    console.log(`🏭 [CerProd JSON] Lote #${novo.id} sincronizado do terminal [${novo.terminal_origem.toUpperCase()}]`);
    res.status(201).json({ success: true, lancamento_id: novo.id, message: `Lote #${novo.id} gravado com sucesso!` });
});

app.get('/api/cerprod/historico', (req, res) => {
    const lista = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    res.json({ success: true, total: lista.length, lancamentos: lista });
});

app.post('/api/cerprod/limpar',(req,res)=>{fs.writeFileSync(DB_FILE,'[]','utf8');res.json({ok:true})});
app.listen(PORT, () => {
    console.log(`🏭 Servidor CERPROD EMPRESAS (Modo JSON Independente) online em http://localhost:${PORT}`);
});