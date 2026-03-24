import { verify } from 'jsonwebtoken';
import vm from 'vm';

const JWT_SECRET = 'aether-beta-secret-key-2026';
process.env.FLAG = 'PUxTHM{Pr0T0_P0lLut10N_m33T5_Vm_3Sc4P3}';

function merge(target, source) {
    for (let key in source) {
        if (typeof source[key] === 'object' && source[key] !== null && !Array.isArray(source[key])) {
            if (!target[key]) target[key] = {};
            merge(target[key], source[key]);
        } else {
            target[key] = source[key];
        }
    }
    return target;
}

export default function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { token, context, command } = req.body;

    if (!token || !command) {
        return res.status(400).json({ error: 'Missing token or command' });
    }

    if (typeof command !== 'string') {
        return res.status(400).json({ error: 'Command must be a string' });
    }

    let decoded;
    try {
        decoded = verify(token, JWT_SECRET);
    } catch (e) {
        return res.status(401).json({ error: 'Invalid token' });
    }

    // Prepare diagnostic context
    const defaultCtx = {
        timeout: 1000,
        user: decoded.user,
        role: decoded.role,
        features: {
            logging: true,
            debug: false
        }
    };

    // Merge user provided context overrides (e.g., custom timeout)
    if (context && typeof context === 'object') {
        merge(defaultCtx, context);
    }

    // Privilege check
    const isPrivileged = decoded.isAdmin;

    // Container cleanup to maintain stability for other beta testers
    for (const key of Object.keys(Object.prototype)) {
        delete Object.prototype[key];
    }

    if (!isPrivileged) {
        return res.status(403).json({ error: 'Access Denied: You do not have the isAdmin privilege.' });
    }

    // Insanely hard WAF to prevent sandbox escapes during beta
    const WAF_REGEX = /process|env|constructor|this|require|global|window|document|module|exports|eval|Function|fs|child_process|'|"|`|String|fromCharCode|Buffer|\+|concat|substring|substr|slice|replace|split|match|search|indexOf/i;
    
    if (WAF_REGEX.test(command)) {
        return res.status(403).json({ error: 'WAF Triggered: Malicious command detected' });
    }

    try {
        const sandbox = { log: console.log, result: null, args: defaultCtx };
        vm.createContext(sandbox);
        vm.runInContext(`result = ${command}`, sandbox, { timeout: defaultCtx.timeout });
        return res.json({ success: true, result: sandbox.result });
    } catch (e) {
        return res.status(500).json({ error: e.message });
    }
}