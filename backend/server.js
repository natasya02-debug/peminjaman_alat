const cors = require('cors');
const express = require('express');
const pool = require('./db.js');
const app = express();

app.use(cors());
app.use(express.json());
const PORT = 3000;
// get all alat
app.get('/api/alat', async (req, res) => {
    try {
        const result = await pool.query(
            'select alat.id_alat, kategori_alat.nama_kategori, alat.nama_alat, alat.kondisi, alat.stok, alat.lokasi from alat join kategori_alat on alat.id_kategori = kategori_alat.id_kategori'
        );
        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Gagal mengambil seluruh alat:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat mengambil data alat'
        });
    }
});
// Get by ID alat
app.get('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID alat harus berupa bilangan bulat positif'
        });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM alat WHERE id_alat = $1',
            [id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'alat tidak ditemukan'
            });
        }
        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Gagal mengambil alat:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat mengambil data alat'
        });
    }
});

app.post('/api/alat', async (req, res) => {
    const { id_alat, id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;
    if (!nama_alat || !nama_alat) {
        return res.status(400).json({
            message: 'Data alat tidak valid'
        });
    }
    try {
        const result = await pool.query(
            `INSERT INTO alat
( id_kategori, nama_alat, kondisi, stok, lokasi)
VALUES ($1, $2, $3, $4, $5)
RETURNING *`,
            [
                id_kategori,
                nama_alat.trim(),
                kondisi.trim(),
                stok,
                lokasi
            ]
        );
        res.status(201).json({
            message: 'Alat berhasil ditambahkan',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Gagal menambahkan alat:', error.message);
        res.status(400).json({
            message: 'Data alat tidak valid'
        });
    }
});
// new
app.put('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { id_alat, id_kategori, nama_alat, kondisi, stok, lokasi, } = req.body;
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID alat tidak valid'
        });
    }
    try {
        const result = await pool.query(
            `UPDATE alat

SET id_kategori = $1,
    nama_alat = $2,
    kondisi = $3,
    stok = $4,
    lokasi = $5
WHERE id_alat = $6
RETURNING *`,
            [

                id_kategori,
                nama_alat.trim(),
                kondisi.trim(),
                stok,
                lokasi,
                id
            ]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Alat tidak ditemukan'
            });
        }
        res.status(200).json({
            message: 'Alat berhasil diperbarui',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Gagal memperbarui alat:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat memperbarui alat'
        });
    }
});

app.delete('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "ID alat tidak valid"
        });
    }

    try {
        const riwayat = await pool.query("SELECT 1 FROM peminjaman WHERE id_alat = $1 LIMIT 1", [id]
        );

        if (riwayat.rowCount > 0) {
            return res.status(400).json({
                message: "Alat tidak bisa dihapus karena memiliki riwayat peminjaman!"
            });
        }

        const result = await pool.query("DELETE FROM alat WHERE id_alat = $1",[id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Alat tidak ditemukan"
            });
        }

        res.json({
            message: "Alat berhasil dihapus!"
        });

    } catch (error) {
        console.error("Gagal menghapus alat:", error.message);

        res.status(500).json({
            message: "Gagal menghapus alat"
        });
    }
});

//API KATEGORI

// get all kategori
app.get('/api/kategori_alat', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM kategori_alat ORDER BY id_kategori'
        );
        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Gagal mengambil seluruh kategori:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat mengambil data kategori'
        });
    }
});

// Get by ID kategori
app.get('/api/kategori_alat/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID kategori harus berupa bilangan bulat positif'
        });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM kategori_alat WHERE id_kategori = $1',
            [id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Kategori tidak ditemukan'
            });
        }
        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Gagal mengambil kategori:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat mengambil data kategori'
        });
    }
});
app.delete('/api/kategori_alat/:id', async (req, res) => {
    const id = Number(req.params.id);
    //const id = parseInt(req.params.id);

    // Create alat
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).send('ID kategori alat tidak valid');
    }

    pool.query(`delete from kategori_alat WHERE id_kategori = ${id}`, (err, result) => {
        if (!err) {
            if (result.affectedRows === 0) {
                return res.status(404).send('kategori tidak ditemukan');
            }
            res.status(200).json({
                message: 'kategori berhasil hapus',
                data: result.rows[0]
            });

        }
    })
});

//API PEMINJAMAN

//Get all peminjaman
app.get('/api/peminjaman', async (req, res) => {
    try {
        const result = await pool.query(
            'select peminjaman.id_peminjaman, alat.nama_alat, peminjaman.nama_peminjam, peminjaman.kelas, peminjaman.tanggal_pinjam, peminjaman.tanggal_kembali, peminjaman.jumlah, peminjaman.status from peminjaman join alat on peminjaman.id_alat = alat.id_alat'
        );
        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Gagal mengambil seluruh peminjaman:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat mengambil data peminjaman'
        });
    }
});
// Get by ID peminjaman
app.get('/api/peminjaman/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID peminjaman harus berupa bilangan bulat positif'
        });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM peminjaman WHERE id_peminjaman = $1',
            [id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Peminjaman tidak ditemukan'
            });
        }
        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Gagal mengambil peminjaman:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat mengambil data peminjaman'
        });
    }
});

app.post('/api/peminjaman', async (req, res) => {
    const {
        id_alat, nama_peminjam, kelas,
        tanggal_pinjam, tanggal_kembali, jumlah
    } = req.body;

    if (!id_alat || !nama_peminjam || !kelas ||
        !tanggal_pinjam || !Number.isInteger(Number(jumlah)) ||
        Number(jumlah) < 1) {
        return res.status(400).json({
            message: "Data peminjaman tidak valid"
        });
    }

    if (tanggal_kembali && tanggal_kembali < tanggal_pinjam) {
        return res.status(400).json({
            message: "Tanggal kembali tidak boleh sebelum tanggal pinjam"
        });
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const cekAlat = await client.query(
            "SELECT stok FROM alat WHERE id_alat = $1 FOR UPDATE",
            [id_alat]
        );

        if (cekAlat.rows.length === 0) {
            throw new Error("Alat tidak ditemukan");
        }

        if (Number(cekAlat.rows[0].stok) < Number(jumlah)) {
            throw new Error("Stok alat tidak mencukupi untuk peminjaman ini!");
        }

        const result = await client.query(
            `INSERT INTO peminjaman
            (id_alat, nama_peminjam, kelas, tanggal_pinjam,
             tanggal_kembali, jumlah, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [
                id_alat,
                nama_peminjam.trim(),
                kelas.trim(),
                tanggal_pinjam,
                tanggal_kembali || null,
                Number(jumlah),
                "Dipinjam"
            ]
        );

        await client.query(
            "UPDATE alat SET stok = stok - $1 WHERE id_alat = $2",
            [Number(jumlah), id_alat]
        );

        await client.query("COMMIT");

        res.status(201).json({
            message: "Peminjaman berhasil ditambahkan",
            data: result.rows[0]
        });

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Gagal menambahkan peminjaman:", error.message);

        res.status(400).json({
            message: error.message
        });
    } finally {
        client.release();
    }
});

// new
app.put('/api/peminjaman/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { id_peminjaman, id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status } = req.body;
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID peminjaman tidak valid'
        });
    }
    try {
        const result = await pool.query(
            `UPDATE peminjaman

SET id_alat = $1,
    nama_peminjam = $2,
    kelas = $3,
    tanggal_pinjam = $4,
    tanggal_kembali = $5,
    jumlah = $6,
    status = $7
WHERE id_peminjaman = $8
RETURNING *`,
            [

                id_alat,
                nama_peminjam.trim(),
                kelas.trim(),
                tanggal_pinjam,
                tanggal_kembali,
                jumlah,
                status,
                id
            ]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Peminjaman tidak ditemukan'
            });
        }
        res.status(200).json({
            message: 'Peminjaman berhasil diperbarui',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Gagal memperbarui peminjaman:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat memperbarui peminjaman'
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
}); 