import React from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import CreatePoll from './pages/CreatePoll';
import PollList from './pages/PollList';
import PollResult from './pages/PollResult';

function App() {
  return (
    <Router>
      <div className="app-shell">
        <Navbar />
        <main className="app-main">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/create" element={<CreatePoll />} />
            <Route path="/polls" element={<PollList />} />
            <Route path="/poll/:id" element={<PollResult />} />
            <Route path="/" element={<Navigate to="/polls" replace />} />
            <Route path="*" element={<Navigate to="/polls" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
