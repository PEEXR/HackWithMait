import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

function UploadPage() {
  const [receiptText, setReceiptText] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!receiptText.trim()) {
      setMessage('Please enter receipt text');
      return;
    }

    try {
      setLoading(true);
      setMessage('');
      
      const response = await axios.post('http://localhost:5000/api/receipts/upload', {
        receiptText
      });

      setMessage('Receipt processed successfully!');
      setReceiptText('');
      
      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
      
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to process receipt');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Link to="/dashboard" className="text-2xl font-bold text-white">
                Ethical Nudge Engine
              </Link>
              <span className="ml-4 text-sm text-gray-400">Upload Receipt</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/dashboard"
                className="text-gray-400 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
              >
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="text-gray-400 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-slate-800 rounded-lg p-6">
          <h1 className="text-2xl font-bold text-white mb-6">Upload Receipt</h1>
          
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label htmlFor="receiptText" className="block text-sm font-medium text-gray-300 mb-2">
                Paste your receipt text below
              </label>
              <textarea
                id="receiptText"
                rows="12"
                className="w-full px-3 py-2 border border-gray-700 bg-gray-900 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="Paste your receipt text here...&#10;Example:&#10;Coffee Shop&#10;Large Latte: $4.50&#10;Croissant: $3.25&#10;Total: $7.75"
                value={receiptText}
                onChange={(e) => setReceiptText(e.target.value)}
              />
            </div>

            {message && (
              <div className={`p-4 rounded-md mb-6 ${
                message.includes('success') 
                  ? 'bg-green-900 text-green-200' 
                  : 'bg-red-900 text-red-200'
              }`}>
                {message}
              </div>
            )}

            <div className="flex justify-end space-x-4">
              <Link
                to="/dashboard"
                className="px-4 py-2 border border-gray-600 text-gray-300 rounded-md hover:bg-gray-700 transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50 transition-colors"
              >
                {loading ? 'Processing...' : 'Process Receipt'}
              </button>
            </div>
          </form>

          <div className="mt-8 p-4 bg-slate-700 rounded-md">
            <h3 className="text-lg font-medium text-teal-300 mb-2">How it works:</h3>
            <ul className="text-gray-300 space-y-1">
              <li>• Paste any receipt text from emails, SMS, or scanned receipts</li>
              <li>• Our AI will extract items, prices, and categorize them</li>
              <li>• See your spending insights on the dashboard</li>
              <li>• Get personalized recommendations for better spending habits</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}

export default UploadPage;