import { sign } from 'jsonwebtoken';

const JWT_SECRET = 'aether-beta-secret-key-2026';
process.env.FLAG = 'PUxTHM{Pr0T0_P0lLut10N_m33T5_Vm_3Sc4P3}';

export default function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { username, password } = req.body;

    if (username === 'guest' && password === 'guest') {
        const token = sign({ user: 'guest', role: 'guest' }, JWT_SECRET, { expiresIn: '1h' });
        return res.json({ success: true, token });
    }

    return res.status(401).json({ error: 'Invalid credentials' });
}