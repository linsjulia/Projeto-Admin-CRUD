// db.js — conexão direta com SQL Server
const sql = require('mssql');

const config = {
  user: 'sa',        // ex: 'sa'
  password: '1234',     // ex: '123456'
  server: 'localhost',            // ou '127.0.0.1' ou 'localhost\\SQLEXPRESS'
  database: 'bancodados',      // ex: 'meuBanco'
  options: {
    encrypt: false,               
    trustServerCertificate: true
  },
  port: 1433                     
};

let poolPromise = null;

async function getPool() {
  if (poolPromise) return poolPromise;
  poolPromise = sql.connect(config)
    .then(pool => pool)
    .catch(err => {
      poolPromise = null;
      console.error('Erro ao conectar ao banco:', err);
      throw err;
    });
  return poolPromise;
}

async function query(sqlText, params = []) {
  const pool = await getPool();
  const req = pool.request();
  params.forEach(p => req.input(p.name, p.type, p.value));
  const res = await req.query(sqlText);
  return res.recordset;
}

module.exports = {
  sql,
  getPool,
  query
};


(async () => {
  try {
    const resultado = await query('SELECT DB_NAME() AS BancoAtual, @@VERSION AS Versao');
    console.log(resultado);
  } catch (err) {
    console.error('Erro na consulta:', err);
  }
})();