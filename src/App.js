import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import FormEditor from './components/FormEditor';
import FormViewer from './components/FormViewer';
import FormsList from './components/FormsList';
import './App.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<FormsList />} />
          <Route path="/editor/:id?" element={<FormEditor />} />
          <Route path="/form/:id" element={<FormViewer />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;