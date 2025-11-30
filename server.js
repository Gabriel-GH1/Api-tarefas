const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Conectar ao banco de dados SQLite
const db = new sqlite3.Database('./tarefas.db', (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco:', err);
  } else {
    console.log('✅ Conectado ao banco de dados SQLite');
  }
});

// Criar tabela se não existir
db.run(`
  CREATE TABLE IF NOT EXISTS tarefas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    descricao TEXT,
    concluida BOOLEAN DEFAULT 0,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`, (err) => {
  if (err) {
    console.error('Erro ao criar tabela:', err);
  } else {
    console.log('✅ Tabela criada/verificada');
  }
});

// ROTAS DA API

// GET - Listar todas as tarefas
app.get('/api/tarefas', (req, res) => {
  db.all('SELECT * FROM tarefas ORDER BY criado_em DESC', [], (err, rows) => {
    if (err) {
      res.status(500).json({ erro: err.message });
    } else {
      res.json({ tarefas: rows });
    }
  });
});

// GET - Buscar tarefa por ID
app.get('/api/tarefas/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM tarefas WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ erro: err.message });
    } else if (!row) {
      res.status(404).json({ erro: 'Tarefa não encontrada' });
    } else {
      res.json({ tarefa: row });
    }
  });
});

// POST - Criar nova tarefa
app.post('/api/tarefas', (req, res) => {
  const { titulo, descricao } = req.body;
  
  if (!titulo) {
    return res.status(400).json({ erro: 'Título é obrigatório' });
  }

  db.run(
    'INSERT INTO tarefas (titulo, descricao) VALUES (?, ?)',
    [titulo, descricao],
    function(err) {
      if (err) {
        res.status(500).json({ erro: err.message });
      } else {
        res.status(201).json({
          mensagem: 'Tarefa criada com sucesso',
          id: this.lastID
        });
      }
    }
  );
});

// PUT - Atualizar tarefa
app.put('/api/tarefas/:id', (req, res) => {
  const { id } = req.params;
  const { titulo, descricao, concluida } = req.body;

  db.run(
    'UPDATE tarefas SET titulo = ?, descricao = ?, concluida = ? WHERE id = ?',
    [titulo, descricao, concluida ? 1 : 0, id],
    function(err) {
      if (err) {
        res.status(500).json({ erro: err.message });
      } else if (this.changes === 0) {
        res.status(404).json({ erro: 'Tarefa não encontrada' });
      } else {
        res.json({ mensagem: 'Tarefa atualizada com sucesso' });
      }
    }
  );
});

// DELETE - Deletar tarefa
app.delete('/api/tarefas/:id', (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM tarefas WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ erro: err.message });
    } else if (this.changes === 0) {
      res.status(404).json({ erro: 'Tarefa não encontrada' });
    } else {
      res.json({ mensagem: 'Tarefa deletada com sucesso' });
    }
  });
});

// Rota raiz
app.get('/', (req, res) => {
  res.json({ 
    mensagem: '🚀 API de Tarefas funcionando!',
    rotas: {
      'GET /api/tarefas': 'Listar todas as tarefas',
      'GET /api/tarefas/:id': 'Buscar tarefa por ID',
      'POST /api/tarefas': 'Criar nova tarefa',
      'PUT /api/tarefas/:id': 'Atualizar tarefa',
      'DELETE /api/tarefas/:id': 'Deletar tarefa'
    }
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📝 API disponível em http://localhost:${PORT}/api/tarefas`);
});