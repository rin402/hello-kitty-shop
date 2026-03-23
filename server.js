const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'MySQL230183',
    database: 'shopping_db'
});

db.connect(err => {
    if (err) {
        console.error('❌ 数据库连接失败:', err);
        return;
    }
    console.log('✅ 数据库连接成功');
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    const createTable = `
        CREATE TABLE IF NOT EXISTS users (
            id INT PRIMARY KEY AUTO_INCREMENT,
            username VARCHAR(50) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL
        )
    `;
    
    db.query(createTable, (err) => {
        if (err) {
            console.error('创建用户表失败:', err);
        }
        
        const insertDefault = `
            INSERT IGNORE INTO users (username, password) VALUES 
            ('kitty', '123456'),
            ('hello', '123456')
        `;
        db.query(insertDefault);
    });
    
    db.query(
        'SELECT * FROM users WHERE username = ? AND password = ?',
        [username, password],
        (err, results) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            if (results.length > 0) {
                res.json({ success: true, message: '登录成功' });
            } else {
                res.status(401).json({ success: false, message: '用户名或密码错误' });
            }
        }
    );
});

app.get('/api/products', (req, res) => {
    const createTable = `
        CREATE TABLE IF NOT EXISTS products (
            id INT PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR(100) NOT NULL,
            price DECIMAL(10,2) DEFAULT 99.00,
            description TEXT,
            image_url VARCHAR(255),
            stock INT DEFAULT 100
        )
    `;
    
    db.query(createTable, (err) => {
        if (err) {
            console.error('创建商品表失败:', err);
        }
        
        const insertDefault = `
            INSERT IGNORE INTO products (id, name, price, image_url) VALUES 
            (1, 'Hello Kitty 玩偶', 99.00, 'https://m.360buyimg.com/mobilecms/s750x750_jfs/t1/135676/6/24285/262038/623438c6Ee4457c65/0ca1cf85958a2998.jpg!q80.dpg'),
            (2, 'KT 坐姿公仔', 99.00, 'https://cbu01.alicdn.com/img/ibank/O1CN01UuFpGh1r8RHSvHwuf_!!2215557895586-0-cib.310x310.jpg'),
            (3, 'KT 超大抱枕', 99.00, 'https://ts4.tc.mm.bing.net/th/id/OIP-C.SsjAggVtGtyrmvSeo3lINAHaG7?rs=1&pid=ImgDetMain&o=7&rm=3'),
            (4, 'KT 毛绒挂件', 99.00, 'https://ts4.tc.mm.bing.net/th/id/OIP-C.9IQeavyBvnLX59l3CD26DwHaHa?rs=1&pid=ImgDetMain&o=7&rm=3'),
            (5, 'Hello Kitty 水杯', 99.00, 'https://ts2.tc.mm.bing.net/th/id/OIP-C.Eix_fsqiENHDW0Xe_nyJ1QAAAA?rs=1&pid=ImgDetMain&o=7&rm=3'),
            (6, 'KT 保温杯', 99.00, 'https://img.alicdn.com/bao/uploaded/i1/2208615795356/O1CN01Teld6e1pR6DQRHkKP_!!2208615795356.jpg'),
            (7, 'KT 晴雨伞', 99.00, 'https://ts3.tc.mm.bing.net/th/id/OIP-C.2flGstGIwdVL0GMq6hM6RwAAAA?rs=1&pid=ImgDetMain&o=7&rm=3'),
            (8, 'KT 手提袋', 99.00, 'https://ts1.tc.mm.bing.net/th/id/OIP-C.T36qb75Fj7GFJoT9ozLIMgAAAA?rs=1&pid=ImgDetMain&o=7&rm=3'),
            (9, 'KT 文具套装', 99.00, 'https://ts3.tc.mm.bing.net/th/id/OIP-C.Ks20sBJ55BEfS2CcjJ4h6QHaHa?rs=1&pid=ImgDetMain&o=7&rm=3'),
            (10, 'KT 可爱头箍', 99.00, 'https://img.alicdn.com/imgextra/i2/2070167818/O1CN01t4wALt27chRvtUQux_!!2070167818.jpg'),
            (11, 'KT 发夹套装', 99.00, 'https://img14.360buyimg.com/n1/s720x720_jfs/t1/321071/3/8340/101318/684a7cb2F70e37eff/9905aad81431ee9b.jpg'),
            (12, 'KT 笔记本', 99.00, 'https://ts2.tc.mm.bing.net/th/id/OIP-C.IDa_EbSDbYAv7E-DAdpHUwHaHa?rs=1&pid=ImgDetMain&o=7&rm=3')
        `;
        db.query(insertDefault);
    });
    
    db.query('SELECT * FROM products ORDER BY id', (err, results) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(results);
    });
});

app.get('/api/cart', (req, res) => {
    const createTable = `
        CREATE TABLE IF NOT EXISTS cart (
            id INT PRIMARY KEY AUTO_INCREMENT,
            product_id INT NOT NULL,
            name VARCHAR(100),
            image_url VARCHAR(255),
            quantity INT DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    db.query(createTable, (err) => {
        if (err) {
            console.error('创建购物车表失败:', err);
        }
    });
    
    db.query('SELECT * FROM cart ORDER BY created_at DESC', (err, results) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(results);
    });
});

app.post('/api/cart', (req, res) => {
    const { product_id, name, image_url } = req.body;
    
    db.query('SELECT * FROM cart WHERE product_id = ?', [product_id], (err, results) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (results.length > 0) {
            db.query(
                'UPDATE cart SET quantity = quantity + 1 WHERE product_id = ?',
                [product_id],
                (err) => {
                    if (err) {
                        res.status(500).json({ error: err.message });
                        return;
                    }
                    res.json({ success: true, message: '已更新数量' });
                }
            );
        } else {
            db.query(
                'INSERT INTO cart (product_id, name, image_url, quantity) VALUES (?, ?, ?, 1)',
                [product_id, name, image_url],
                (err) => {
                    if (err) {
                        res.status(500).json({ error: err.message });
                        return;
                    }
                    res.json({ success: true, message: '已加入购物车' });
                }
            );
        }
    });
});

app.put('/api/cart/:id', (req, res) => {
    const { quantity } = req.body;
    db.query(
        'UPDATE cart SET quantity = ? WHERE id = ?',
        [quantity, req.params.id],
        (err) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ success: true });
        }
    );
});

app.delete('/api/cart/:id', (req, res) => {
    db.query('DELETE FROM cart WHERE id = ?', [req.params.id], (err) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ success: true });
    });
});

app.delete('/api/cart', (req, res) => {
    db.query('DELETE FROM cart', (err) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ success: true });
    });
});

function getLocalIP() {
    const { networkInterfaces } = require('os');
    const nets = networkInterfaces();
    
    for (const name of Object.keys(nets)) {
        for (const net of nets[name]) {
            if (net.family === 'IPv4' && !net.internal) {
                return net.address;
            }
        }
    }
    return 'localhost';
}

app.listen(port, '0.0.0.0', () => {
    console.log(`\n🚀 服务器启动成功！`);
    console.log(`   - 本地访问: http://localhost:${port}/login.html`);
    console.log(`   - 局域网访问: http://${getLocalIP()}:${port}/login.html`);
    console.log(`\n📝 默认账号密码:`);
    console.log(`   - 用户名: kitty  密码: 123456`);
    console.log(`   - 用户名: hello  密码: 123456`);
});