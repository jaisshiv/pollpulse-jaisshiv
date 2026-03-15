import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArcElement,
  Chart as ChartJS,
  Legend,
  Tooltip,
} from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { io } from 'socket.io-client';
import { Link, useParams } from 'react-router-dom';
import { API_BASE_URL, apiRequest, decodeTokenUserId, getStoredToken } from '../utils/api';

ChartJS.register(ArcElement, Tooltip, Legend);

const CHART_COLORS = ['#2563eb', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const PollResult = () => {
  const { id } = useParams();
  const [poll, setPoll] = useState(null);
  const [error, setError] = useState('');
  const [isVoting, setIsVoting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [shareMessage, setShareMessage] = useState('');

  const fetchPoll = useCallback(async () => {
    try {
      const data = await apiRequest(`/api/polls/${id}`);
      setPoll(data);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load poll.');
    }
  }, [id]);

  useEffect(() => {
    fetchPoll();
  }, [fetchPoll]);

  useEffect(() => {
    const socket = io(API_BASE_URL, {
      transports: ['websocket', 'polling'],
    });

    socket.emit('join_poll', id);
    socket.on('poll_updated', (updatedPoll) => {
      if (String(updatedPoll?._id) === String(id)) {
        setPoll(updatedPoll);
      }
    });

    return () => {
      socket.emit('leave_poll', id);
      socket.disconnect();
    };
  }, [id]);

  const vote = async (optionId) => {
    const token = getStoredToken();
    if (!token) {
      setError('Please login to vote.');
      return;
    }

    setError('');
    setSuccessMessage('');
    setIsVoting(true);

    try {
      await apiRequest(`/api/polls/vote/${id}`, {
        method: 'POST',
        token,
        body: { optionId },
      });
      setSuccessMessage('Vote submitted successfully.');
      await fetchPoll();
    } catch (err) {
      setError(err.message || 'Vote failed');
    } finally {
      setIsVoting(false);
    }
  };

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareMessage('Share link copied.');
    } catch (err) {
      setShareMessage('Unable to copy link. Copy URL from browser address bar.');
    }
  };

  const token = getStoredToken();
  const currentUserId = decodeTokenUserId(token);
  const hasVoted = Boolean(
    currentUserId &&
      poll?.voters?.some((voterId) => String(voterId) === String(currentUserId))
  );
  const isExpired = poll?.expiryDate ? new Date(poll.expiryDate) <= new Date() : false;
  const totalVotes = poll?.options?.reduce((sum, option) => sum + option.votes, 0) || 0;
  const chartData = useMemo(() => {
    if (!poll) {
      return null;
    }

    return {
      labels: poll.options.map((option) => option.text),
      datasets: [
        {
          data: poll.options.map((option) => option.votes),
          backgroundColor: poll.options.map(
            (_, index) => CHART_COLORS[index % CHART_COLORS.length]
          ),
          borderColor: '#ffffff',
          borderWidth: 2,
        },
      ],
    };
  }, [poll]);
  const chartOptions = useMemo(
    () => ({
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom',
        },
      },
    }),
    []
  );

  if (!poll && !error) return <div className="page"><p className="text-muted">Loading poll...</p></div>;

  return (
    <section className="page">
      <h1 className="page-title">Poll Result</h1>
      {error && <p className="text-error">{error}</p>}
      {!poll ? (
        <Link className="btn btn-outline inline-btn" to="/polls">Back to Polls</Link>
      ) : (
        <article className="card">
          <h2>{poll.question}</h2>
          <div className="inline-actions">
            <button className="btn btn-outline inline-btn" type="button" onClick={copyShareLink}>
              Copy Share Link
            </button>
            {shareMessage && <span className="text-muted">{shareMessage}</span>}
          </div>
          <p className="text-muted">
            {isExpired ? 'This poll has expired.' : 'Select one option to vote.'}
          </p>
          <p className="text-muted">Total votes: {totalVotes}</p>
          {hasVoted && <p className="text-muted">You have already voted on this poll.</p>}
          {successMessage && <p className="text-success">{successMessage}</p>}

          {chartData && (
            <div className="chart-wrapper">
              <Pie data={chartData} options={chartOptions} />
            </div>
          )}

          <div className="options-wrapper">
            {poll.options.map((option) => (
              <div className="vote-row" key={option._id}>
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={() => vote(option._id)}
                  disabled={isVoting || hasVoted || isExpired}
                >
                  {option.text}
                </button>
                <span className="vote-count">{option.votes} votes</span>
              </div>
            ))}
          </div>

          <Link className="btn btn-outline inline-btn" to="/polls">Back to Polls</Link>
        </article>
      )}
    </section>
  );
};

export default PollResult;
