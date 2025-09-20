const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');

const app = express();
const PORT = 3000;

// File to store candidate data
const DATA_FILE = path.join(__dirname, 'candidates.json');

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(__dirname)); // serve HTML, CSS, images

// Ensure data file exists
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({}));

// Serve registration form at root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Registration form submission
app.post('/register', (req, res) => {
    const id = uuidv4(); // unique ID
    const candidateData = {
        regNumber: req.body.regNumber,
        name: req.body.name,
        gender: req.body.gender,
        dob: req.body.dob,
        mother: req.body.mother,
        father: req.body.father,
        birthPlace: req.body.birthPlace,
        regDate: req.body.regDate
    };

    const data = JSON.parse(fs.readFileSync(DATA_FILE));
    data[id] = candidateData;
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

    const url = `https://dccrsorgigovinindexiiorg.vercel.app//candidate/${id}`;

    // Generate QR code
    QRCode.toFile(`qr-${id}.png`, url, (err) => {
        if (err) console.log(err);
        console.log(`QR code generated for ID ${id}`);
    });

    res.send(`Candidate registered! <br>Access URL: <a href="${url}">${url}</a><br>
              QR code saved as qr-${id}.png`);
});

// Candidate detail page
app.get('/candidate/:id', (req, res) => {
    const data = JSON.parse(fs.readFileSync(DATA_FILE));
    const candidate = data[req.params.id];

    if (!candidate) return res.send('Candidate not found.');

    // Load candidate.html
    let page = fs.readFileSync(path.join(__dirname, 'candidate.html'), 'utf-8');

    // Replace placeholders
    Object.keys(candidate).forEach(key => {
        page = page.replace(new RegExp(`\\$\\{${key}\\}`, 'g'), candidate[key]);
    });

    res.send(page);
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at https://dccrsorgigovinindexiiorg.vercel.app/`);
});
