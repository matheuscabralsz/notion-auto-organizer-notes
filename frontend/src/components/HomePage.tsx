import React, { useState } from 'react';
import { api } from '../api';

function HomePage() {
  const [loading, setLoading] = useState(false);

  const handleConnect = async () => {
    setLoading(true);
    try {
      const { url } = await api.auth.getAuthUrl();
      window.location.href = url;
    } catch (error) {
      console.error('Failed to get auth URL:', error);
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>Notion Note Organizer</h1>
        <p>Automatically organize your daily notes into topic pages using AI</p>
      </div>

      <div className="card" style={{ textAlign: 'center' }}>
        <h2 className="card-title">Get Started</h2>
        <p className="mb-2">
          Connect your Notion workspace to start organizing your notes.
        </p>

        <button
          className="btn-primary btn-large"
          onClick={handleConnect}
          disabled={loading}
        >
          {loading ? 'Connecting...' : 'Connect with Notion'}
        </button>
      </div>

      <div className="card">
        <h3 className="card-title">How it works</h3>
        <ol style={{ paddingLeft: '1.5rem' }}>
          <li className="mb-1">Connect your Notion workspace</li>
          <li className="mb-1">Select your daily notes page as the source</li>
          <li className="mb-1">Configure topic pages (e.g., JavaScript, Docker)</li>
          <li className="mb-1">Click "Organize" to categorize new content</li>
          <li>AI analyzes and distributes notes to relevant topic pages</li>
        </ol>
      </div>

      <div className="card">
        <h3 className="card-title">Features</h3>
        <ul style={{ paddingLeft: '1.5rem' }}>
          <li className="mb-1">
            <strong>Smart categorization:</strong> Claude AI analyzes your notes
            and assigns them to the right topics
          </li>
          <li className="mb-1">
            <strong>Non-destructive:</strong> Original notes are preserved with a
            separator marking processed content
          </li>
          <li className="mb-1">
            <strong>Append-only:</strong> Topic pages only receive new content,
            never edited or deleted
          </li>
          <li>
            <strong>Incremental:</strong> Only processes content after the last
            separator
          </li>
        </ul>
      </div>
    </div>
  );
}

export default HomePage;
