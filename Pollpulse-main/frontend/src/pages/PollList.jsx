import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../utils/api';

const PollList = () => {
  const [polls, setPolls] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadPolls = async () => {
      try {
        const data = await apiRequest('/api/polls');
        setPolls(data || []);
        setError('');
      } catch (err) {
        setError(err.message || 'Unable to load polls.');
      } finally {
        setIsLoading(false);
      }
    };

    loadPolls();
  }, []);

  return (
    <section className="page">
      <h1 className="page-title">All Polls</h1>
      <p className="page-subtitle">Explore active polls and vote.</p>
      {error && <p className="text-error">{error}</p>}
      {isLoading && <p className="text-muted">Loading polls...</p>}
      {!isLoading && polls.length === 0 && (
        <div className="card">
          <p className="text-muted">No polls available yet.</p>
          <Link className="btn btn-primary inline-btn" to="/create">Create the first poll</Link>
        </div>
      )}
      <div className="poll-grid">
        {polls.map((poll) => (
          <article className="card poll-card" key={poll._id}>
            <h3>{poll.question}</h3>
            <p className="text-muted">{poll.options?.length || 0} options</p>
            <Link className="btn btn-outline inline-btn" to={`/poll/${poll._id}`}>
              View Results
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
};

export default PollList;
