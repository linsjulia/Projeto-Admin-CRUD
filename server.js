const express = require('express');
const cors = require('cors');
const sql = require('mssql');

const app = express();
app.use(cors());
app.use(express.json());


const dbConfig = {
  user: 'sa',
  password: '1234',
  server: 'localhost', 
  database: 'bancodados',
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

async function getPool() {
  return sql.connect(dbConfig);
}


app.get('/api/products', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .query('SELECT id, name, description, price FROM Products ORDER BY id');
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/products/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, id)
      .query('SELECT id, name, description, price FROM Products WHERE id = @id');

    if (result.recordset.length === 0)
      return res.status(404).json({ error: 'Not found' });

    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


app.post('/api/products', async (req, res) => {
  const { name, description, price } = req.body;
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('name', sql.NVarChar(200), name)
      .input('description', sql.NVarChar(sql.MAX), description)
      .input('price', sql.Decimal(18, 2), price)
      .query(
        'INSERT INTO Products (name, description, price) OUTPUT INSERTED.* VALUES (@name, @description, @price)'
      );

    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


app.put('/api/products/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { name, description, price } = req.body;

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, id)
      .input('name', sql.NVarChar(200), name)
      .input('description', sql.NVarChar(sql.MAX), description)
      .input('price', sql.Decimal(18, 2), price)
      .query(
        'UPDATE Products SET name = @name, description = @description, price = @price WHERE id = @id; SELECT * FROM Products WHERE id = @id'
      );

    if (result.recordset.length === 0)
      return res.status(404).json({ error: 'Not found' });

    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


app.delete('/api/products/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    const pool = await getPool();
    await pool
      .request()
      .input('id', sql.Int, id)
      .query('DELETE FROM Products WHERE id = @id');

    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server listening on http://localhost:${port}`));
