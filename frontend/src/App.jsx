import { useEffect, useState } from 'react';

// Temporary page that proves the frontend can reach the backend.
export default function App() {
  const [apiStatus, setApiStatus] = useState('checking...');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('API error'))))
      .then((data) => setApiStatus(data.status))
      .catch(() => setApiStatus('unreachable'));
  }, []);

  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-3xl font-bold">Mini Shop</h1>
      <p className="mt-2 text-gray-600">API: {apiStatus}</p>
    </main>
  );
}
