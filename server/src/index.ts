import express from 'express';
import { STATES } from './states';
import { rateLimit } from 'express-rate-limit';
import path from 'path';

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10kb' }));

const emailLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: { error: 'Too many requests, please try again later' },
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.get('/api/states', (req, res) => {
    const searchText = req.query.q;
    if (typeof searchText !== 'string' || searchText.length > 50) {
        res.status(400).json({ error: 'Invalid query' });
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
        .slice(0, 8);
    
    res.json(results);
});

app.post('/emails', emailLimiter, async (req, res) => {
    const { to, subject, body } = req.body ?? {};
    if (
        typeof to !== 'string' ||
        typeof subject !== 'string' ||
        typeof body !== 'string'
    ) {
        res.status(400).json({ error: 'to, subject and body must be strings' });
        return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(to) || to.length > 254) {
        res.status(400).json({ error: 'Invalid email address' });
        return;
    }

    if (
        subject.trim() === '' || subject.length > 200 ||
        body.trim() === '' || body.length > 5000
    ) {
        res.status(400).json({ error: 'Subject and body must be non-empty and not too long' });
        return;
    }

    try {
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'api-key': process.env.BREVO_API_KEY ?? '',
                'content-type': 'application/json',
            },
            body: JSON.stringify({
                sender: { email: process.env.SENDER_EMAIL },
                to: [{ email: to }],
                subject,
                textContent: body,
            }),
        });

        if (!response.ok) {
            console.error('Brevo error:', await response.text());
            res.status(502).json({ error: 'Failed to send email' });
            return;
        }

        res.json({ message: 'Email sent' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to send email' });
    }
});

app.use(express.static(path.join(__dirname, '../../client/dist')));

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});