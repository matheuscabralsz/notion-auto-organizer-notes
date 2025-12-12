import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';

function ErrorPage() {
  const [searchParams] = useSearchParams();
  const message = searchParams.get('message') || 'An error occurred';

  return (
    <div className="container">
      <div className="header">
        <h1>Error</h1>
      </div>

      <div className="card" style={{ textAlign: 'center' }}>
        <div className="message message-error mb-2">{message}</div>
        <Link to="/">
          <button className="btn-primary">Back to Home</button>
        </Link>
      </div>
    </div>
  );
}

export default ErrorPage;
