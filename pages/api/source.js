import fs from 'fs';
import path from 'path';

export default function handler(req, res) {
    const files = [
        'pages/api/login.js',
        'pages/api/admin/system.js'
    ];
    
    const sourceCode = {};
    for (const file of files) {
        try {
            let content = fs.readFileSync(path.join(process.cwd(), file), 'utf8');
            content = content.replace(/PUxTHM\{.*\}/g, 'PUxTHM{REDACTED}');
            sourceCode[file] = content;
        } catch(e) {
            sourceCode[file] = '// Error reading file';
        }
    }
    
    res.status(200).json(sourceCode);
}