const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); 

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    }, // <-- La virgule manquante était ici
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

const db = new sqlite3.Database('./cars.db', (err) => {
    if (err) {
        console.log('error connecting to database', err.message);
    } else {
        console.log('connected to database cars.db');
        db.run(`CREATE TABLE IF NOT EXISTS cars (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            brand TEXT,
            price REAL,
            image TEXT
        )`, (err) => {
            if (err) {
                console.log('error creating table', err.message);
            } else {
                console.log('table cars created successfully');
            }
        });
    }
});

app.get('/', (req, res) => {
    res.send('server API is working well');
});


app.post('/api/cars', upload.single('image'), (req, res) => {
    const { name, brand, price } = req.body;
    

    const imagePath = req.file ? `http://localhost:5000/uploads/${req.file.filename}` : req.body.image;

    const sql = 'INSERT INTO cars (name, brand, price, image) VALUES (?, ?, ?, ?)';

    db.run(sql, [name, brand, price, imagePath], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        } 
        res.status(201).json({
            message: 'car added successfully',
            id: this.lastID
        });
    });
});

app.get('/api/cars', (req, res) => {
    const sql = 'SELECT * FROM cars';
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.status(200).json({
            message: 'success',
            data: rows
        });
    });
});

app.put('/api/cars/:id', (req, res) => {
    const id  = req.params.id;
    const { name, brand, price, image } = req.body;
    const sql = 'UPDATE cars SET name = ?, brand = ?, price = ?, image = ? WHERE id = ?';
    
    db.run(sql, [name, brand, price, image, id], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'car not found' });
            return;
        }
        res.status(200).json({ message: 'car updated successfully' });
    });
});

app.delete('/api/cars/:id', (req, res) => {
    const id = req.params.id;
    const sql = 'DELETE FROM cars WHERE id = ?';
    
    db.run(sql, [id], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'car not found' });
            return;
        }
        res.status(200).json({ message: 'car deleted successfully' });
    });
});


app.listen(PORT, () => {
    console.log(`server is running on http://localhost:${PORT}`);
});