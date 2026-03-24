import { useState } from 'react';

export default function Home() {
  const [token, setToken] = useState('');
  const [command, setCommand] = useState('');
  const [output, setOutput] = useState('');

  const login = async () => {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'guest', password: 'guest' })
    });
    const data = await res.json();
    if (data.token) setToken(data.token);
  };

  const runCommand = async () => {
    try {
      const res = await fetch('/api/admin/system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          command,
          context: {}
        })
      });
      const data = await res.json();
      setOutput(JSON.stringify(data, null, 2));
    } catch(e) {
      setOutput(e.message);
    }
  };

  const downloadSource = async () => {
    const res = await fetch('/api/source');
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aether_backend_source.json';
    a.click();
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Aether Cloud Metrics</h1>
        <p className="subtitle">Beta Administrative Console. Authorized access only.</p>

        <div className="section">
          <h2>1. Authentication</h2>
          {!token ? (
            <div>
              <p className="info">Guest credentials active: guest / guest</p>
              <button onClick={login} className="btn-primary">
                Authenticate as Guest
              </button>
            </div>
          ) : (
            <div>
              <p className="success">✓ Authenticated</p>
              <div className="token-box">{token}</div>
            </div>
          )}
        </div>

        <div className="section">
          <h2>2. System Diagnostics</h2>
          <textarea
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            className="code-input"
            placeholder="Enter diagnostic command (Admin only)"
          />
          <button onClick={runCommand} className="btn-secondary">
            Execute Command
          </button>
        </div>

        {output && (
          <div className="output-section">
            <h2>Output</h2>
            <pre>{output}</pre>
          </div>
        )}

        <div className="footer">
          <p>For security researchers:</p>
          <button onClick={downloadSource} className="btn-link">
            Download Backend Source Code (JSON)
          </button>
        </div>
      </div>
    </div>
  );
}
