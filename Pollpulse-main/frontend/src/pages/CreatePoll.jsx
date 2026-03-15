import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest, getStoredToken } from '../utils/api';

const CreatePoll = () => {
  const navigate = useNavigate();
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [expiryDate, setExpiryDate] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateOption = (index, value) => {
    setOptions((prevOptions) => {
      const nextOptions = [...prevOptions];
      nextOptions[index] = value;
      return nextOptions;
    });
  };

  const removeOption = (index) => {
    setOptions((prevOptions) => prevOptions.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = getStoredToken();
    if (!token) {
      setError('Please login first.');
      return;
    }

    const normalizedOptions = options.map((text) => text.trim()).filter(Boolean);
    if (normalizedOptions.length < 2) {
      setError('Please add at least 2 non-empty options.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const poll = await apiRequest('/api/polls/create', {
        method: 'POST',
        token,
        body: {
          question: question.trim(),
          options: normalizedOptions,
          ...(expiryDate ? { expiryDate: new Date(expiryDate).toISOString() } : {}),
        },
      });
      navigate(`/poll/${poll._id}`);
    } catch (err) {
      setError(err.message || 'Failed to create poll');
    } finally {
      setIsSubmitting(false);
    }
  };

  const addOption = () => setOptions((prevOptions) => [...prevOptions, '']);

  return (
    <section className="page">
      <h1 className="page-title">Create Poll</h1>
      <p className="page-subtitle">Add your question, options, and optional expiry time.</p>
      <form className="card form-grid" onSubmit={handleSubmit}>
        <label className="form-label" htmlFor="poll-question">Question</label>
        <input
          id="poll-question"
          className="form-input"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="What should we vote on?"
          required
        />

        <label className="form-label" htmlFor="poll-expiry">Expiry (optional)</label>
        <input
          id="poll-expiry"
          className="form-input"
          type="datetime-local"
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
        />

        <div className="options-wrapper">
          {options.map((opt, index) => (
            <div className="option-row" key={`option-${index}`}>
              <input
                className="form-input"
                value={opt}
                onChange={(e) => updateOption(index, e.target.value)}
                placeholder={`Option ${index + 1}`}
                required
              />
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => removeOption(index)}
                disabled={options.length <= 2}
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <button type="button" className="btn btn-outline" onClick={addOption}>
          Add Option
        </button>

        {error && <p className="text-error">{error}</p>}

        <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating poll...' : 'Create Poll'}
        </button>
      </form>
    </section>
  );
};

export default CreatePoll;
