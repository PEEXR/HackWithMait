import React, { useState, useEffect } from 'react'
import { Lightbulb, ExternalLink } from 'lucide-react'
import axios from 'axios'

function NudgeCard({ nudgeData }) {
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (nudgeData.showNudge && nudgeData.recommendationCategory) {
      fetchRecommendations()
    }
  }, [nudgeData])

  const fetchRecommendations = async () => {
    try {
      setLoading(true)
      const response = await axios.get(
        `/api/dashboard/recommendations?category=${nudgeData.recommendationCategory}`
      )
      setRecommendations(response.data)
    } catch (error) {
      console.error('Error fetching recommendations:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-gradient-to-r from-teal-900/50 to-slate-800/50 border-l-4 border-teal-400 rounded-lg p-6 shadow-lg backdrop-blur-sm">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <div className="w-10 h-10 bg-teal-500 rounded-full flex items-center justify-center">
            <Lightbulb className="h-5 w-5 text-white" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-white mb-2">
            Smart Spending Insight
          </h3>
          <p className="text-slate-300 mb-4 leading-relaxed">
            {nudgeData.message}
          </p>
          
          {loading ? (
            <div className="flex items-center gap-2 text-slate-400">
              <div className="w-4 h-4 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
              <span>Loading recommendations...</span>
            </div>
          ) : (
            <div>
              <h4 className="text-md font-medium text-teal-300 mb-3">
                Recommended {nudgeData.recommendationCategory}:
              </h4>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {recommendations.map((rec, index) => (
                  <a
                    key={index}
                    href={rec.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0 w-64 bg-slate-700/50 rounded-lg p-4 hover:bg-slate-600/50 transition-all duration-200 border border-slate-600 hover:border-teal-500/50 group"
                  >
                    <h5 className="font-medium text-white mb-2 group-hover:text-teal-300 transition-colors">
                      {rec.title}
                    </h5>
                    <p className="text-sm text-slate-300 mb-3 line-clamp-2">
                      {rec.description}
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="text-teal-400 font-semibold text-sm">{rec.price}</span>
                      <div className="flex items-center gap-1 text-green-400 text-xs">
                        <ExternalLink className="h-3 w-3" />
                        <span>Growth</span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default NudgeCard