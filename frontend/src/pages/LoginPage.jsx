import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { LogOut, Upload, TrendingUp, TrendingDown, DollarSign, Target } from 'lucide-react'
import NudgeCard from '../components/NudgeCard'
import axios from 'axios'

function DashboardPage() {
  const [dashboardData, setDashboardData] = useState(null)
  const [nudgeData, setNudgeData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError('')
      const [dashboardRes, nudgeRes] = await Promise.all([
        axios.get('/api/dashboard'),
        axios.get('/api/dashboard/nudge')
      ])
      
      setDashboardData(dashboardRes.data)
      setNudgeData(nudgeRes.data)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      setError('Failed to load dashboard data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex items-center gap-3 text-white">
          <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
          <span>Loading your dashboard...</span>
        </div>
      </div>
    )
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
  ]

  const savingsOpportunity = (dashboardData?.indulgenceTotal || 0) - (dashboardData?.growthTotal || 0)
  const isPositiveProgress = (dashboardData?.growthTotal || 0) > (dashboardData?.indulgenceTotal || 0)

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-white">Ethical Nudge Engine</h1>
              <span className="text-sm text-slate-400 hidden sm:inline">
                Welcome, {user?.email}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/upload"
                className="btn-primary flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                Upload Receipt
              </Link>
              <button
                onClick={handleLogout}
                className="btn-secondary flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-200 px-4 py-3 rounded-md mb-6 flex items-center gap-2">
            <TrendingDown className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        {/* Nudge Card */}
        {nudgeData?.showNudge && (
          <div className="mb-8 animate-slide-up">
            <NudgeCard nudgeData={nudgeData} />
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card group hover:border-slate-600 transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-500/10 rounded-lg">
                <TrendingDown className="h-5 w-5 text-red-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-300">Over-Indulgence</h3>
            </div>
            <p className="text-3xl font-bold text-red-400 mb-2">
              ${(dashboardData?.indulgenceTotal || 0).toFixed(2)}
            </p>
            <p className="text-sm text-slate-400">
              Last month: ${(dashboardData?.indulgenceLastMonth || 0).toFixed(2)}
            </p>
          </div>

          <div className="card group hover:border-slate-600 transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-300">Growth</h3>
            </div>
            <p className="text-3xl font-bold text-green-400 mb-2">
              ${(dashboardData?.growthTotal || 0).toFixed(2)}
            </p>
            <p className="text-sm text-slate-400">
              Last month: ${(dashboardData?.growthLastMonth || 0).toFixed(2)}
            </p>
          </div>

          <div className="card group hover:border-slate-600 transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-teal-500/10 rounded-lg">
                <DollarSign className="h-5 w-5 text-teal-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-300">Savings Opportunity</h3>
            </div>
            <p className="text-3xl font-bold text-teal-400 mb-2">
              ${savingsOpportunity.toFixed(2)}
            </p>
            <p className="text-sm text-slate-400">Potential redirection</p>
          </div>

          <div className="card group hover:border-slate-600 transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-yellow-500/10 rounded-lg">
                <Target className="h-5 w-5 text-yellow-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-300">Progress</h3>
            </div>
            <p className="text-3xl font-bold text-yellow-400 mb-2">
              {isPositiveProgress ? '👍' : '💡'}
            </p>
            <p className="text-sm text-slate-400">
              {isPositiveProgress ? 'Great balance!' : 'Room for growth'}
            </p>
          </div>
        </div>

        {/* Chart */}
        <div className="card">
          <h2 className="text-xl font-semibold text-white mb-6">Spending Comparison</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="name" 
                  stroke="#9CA3AF"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    borderColor: '#374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                  itemStyle={{ color: '#F9FAFB' }}
                  formatter={(value) => [`$${value.toFixed(2)}`, 'Amount']}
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
  )
}

export default DashboardPage