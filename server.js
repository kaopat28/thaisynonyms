const express = require("express");
const data = require("./data");
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));

app.get('/searchword', (req, res) => {
    const keyword = String(req.query.keyword || '').trim();

    if (!keyword) return res.json([]);

    const sql = `
        SELECT idword, word
        FROM words
        WHERE word LIKE ?
        ORDER BY CHAR_LENGTH(word), word, idword
    `;

    data.query(sql, [`%${keyword}%`], (err, results) => {
        if (err) {
            console.error('ค้นหาคำไม่สำเร็จ', err.code);
            return res.status(500).json({ error: 'ค้นหาคำไม่สำเร็จ' });
        }
        res.json(results);
    });
});

app.get('/getsynonyms/:idword', (req,res) => {
    const idword = req.params.idword;
    const sql =`
        SELECT s.synonym
        FROM wordmean wm
        JOIN synonyms s ON wm.idsynonym=s.idsynonym
        WHERE wm.idword = ? 
        `;

    data.query(sql , [idword], (err,results) => {
        if(err) return res.status(500).json(err);
        res.json(results);
    });
});

app.get('/allword',(req, res) => {
    const sql = `
        SELECT idword,word
        FROM words
        ORDER BY RAND()
        LIMIT 30
    `;

    data.query(sql, (err,results) => {
        if(err) return res.status(500).json(err);
        res.json(results);
    });
});


app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on port ${port}`);
});