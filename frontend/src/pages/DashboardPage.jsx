import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import NudgeCard from '../components/NudgeCard';

function DashboardPage() {
  const [dashboardData, setDashboardData] = useState(null);
  const [nudgeData, setNudgeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [dashboardRes, nudgeRes] = await Promise.all([
        axios.get('http://localhost:5000/api/dashboard'),
        axios.get('http://localhost:5000/api/dashboard/nudge')
      ]);
      
      setDashboardData(dashboardRes.data);
      setNudgeData(nudgeRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  const chartData = [
    {
      name: 'Current Month',
      'Over-Indulgence': dashboardData?.indulgenceTotal || 0,
      'Growth': dashboardData?.growthTotal || 0,
    },
    {
      name: 'Last Month', 
      'Over-Indulgence': dashboardData?.indulgenceLastMonth || 0,
      'Growth': dashboardData?.growthLastMonth || 0,
    }
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-white">Ethical Nudge Engine</h1>
              <span className="ml-4 text-sm text-gray-400">Welcome, {user?.email}</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/upload"
                className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Upload Receipt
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Nudge Card */}
        {nudgeData?.showNudge && (
          <div className="mb-8">
            <NudgeCard nudgeData={nudgeData} />
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-slate-800 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-300 mb-2">Over-Indulgence</h3>
            <p className="text-3xl font-bold text-red-400">
              ${(dashboardData?.indulgenceTotal || 0).toFixed(2)}
            </p>
            <p className="text-sm text-gray-400 mt-2">
              Last month: ${(dashboardData?.indulgenceLastMonth || 0).toFixed(2)}
            </p>
          </div>

          <div className="bg-slate-800 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-300 mb-2">Growth</h3>
            <p className="text-3xl font-bold text-green-400">
              ${(dashboardData?.growthTotal || 0).toFixed(2)}
            </p>
            <p className="text-sm text-gray-400 mt-2">
              Last month: ${(dashboardData?.growthLastMonth || 0).toFixed(2)}
            </p>
          </div>

          <div className="bg-slate-800 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-300 mb-2">Savings Opportunity</h3>
            <p className="text-3xl font-bold text-teal-400">
              ${((dashboardData?.indulgenceTotal || 0) - (dashboardData?.growthTotal || 0)).toFixed(2)}
            </p>
            <p className="text-sm text-gray-400 mt-2">Potential redirection</p>
          </div>

          <div className="bg-slate-800 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-300 mb-2">Progress</h3>
            <p className="text-3xl font-bold text-yellow-400">
              {dashboardData?.growthTotal > dashboardData?.indulgenceTotal ? '👍' : '💡'}
            </p>
            <p className="text-sm text-gray-400 mt-2">
              {dashboardData?.growthTotal > dashboardData?.indulgenceTotal ? 'Great balance!' : 'Room for growth'}
            </p>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-slate-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Spending Comparison</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151' }}
                  itemStyle={{ color: '#FFFFFF' }}
                />
                <Legend />
                <Bar 
                  dataKey="Over-Indulgence" 
                  fill="#F87171" 
                  name="Over-Indulgence"
                  radius={[4, 4, 0, 0]}
                />
                <Bar 
                  dataKey="Growth" 
                  fill="#4ADE80" 
                  name="Growth"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
}

export default DashboardPage;