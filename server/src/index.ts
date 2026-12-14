import express from 'express';
import { STATES } from './states';

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.get('/api/states', (req, res) => {
    const searchText = req.query.q
    if (typeof searchText !== 'string' || searchText.length > 50) {
        res.status(400).json({ error: 'Ivalid Query' });
        return;
    }
    
    const normalized = searchText.trim().toLowerCase();
    if (normalized === '') {
        res.json([]);
        return;
    }

    const results = STATES
        .filter((state) => state.toLowerCase().includes(normalized))
        .sort()
        .slice(0,8);
    
    res.json(results);
})

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});