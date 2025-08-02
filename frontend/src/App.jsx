import { useState, useEffect } from 'react'

function App() {
  const [polls, setPolls] = useState([])
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', ''])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const API_BASE = 'http://localhost:8081'

  // Fetch all polls
  const fetchPolls = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE}/allPolls`)
      const data = await response.json()
      setPolls(data)
    } catch (error) {
      setMessage('Error fetching polls: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Create a new poll
  const createPoll = async () => {
    if (!question.trim() || options.filter(opt => opt.trim()).length < 2) {
      setMessage('Question and at least 2 options are required')
      return
    }

    try {
      setLoading(true)
      const filteredOptions = options.filter(opt => opt.trim())
      const response = await fetch(`${API_BASE}/createPoll`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: question,
          options: filteredOptions
        })
      })
      
      if (response.ok) {
        setMessage('Poll created successfully!')
        setQuestion('')
        setOptions(['', ''])
        fetchPolls()
      } else {
        setMessage('Error creating poll')
      }
    } catch (error) {
      setMessage('Error creating poll: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Vote on a poll
  const vote = async (pollId, optionIndex) => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pollId: pollId,
          optionIndex: optionIndex
        })
      })
      
      if (response.ok) {
        setMessage('Vote recorded!')
        fetchPolls()
      } else {
        setMessage('Error voting')
      }
    } catch (error) {
      setMessage('Error voting: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Add option field
  const addOption = () => {
    setOptions([...options, ''])
  }

  // Remove option field
  const removeOption = (index) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index))
    }
  }

  // Update option value
  const updateOption = (index, value) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
  }

  useEffect(() => {
    fetchPolls()
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-4xl font-bold text-center mb-8 text-blue-600 dark:text-blue-400">
          Voting App
        </h1>
        
        {message && (
          <div className={`p-4 mb-6 rounded-lg border ${
            message.includes('Error') 
              ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300' 
              : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300'
          }`}>
            {message}
          </div>
        )}

        {/* Create Poll Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8 border border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-semibold mb-6 text-gray-800 dark:text-gray-200">
            Create New Poll
          </h2>
          
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
              Question:
            </label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Enter your poll question"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
              Options:
            </label>
            {options.map((option, index) => (
              <div key={index} className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                             bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
                             focus:ring-2 focus:ring-blue-500 focus:border-transparent
                             placeholder-gray-500 dark:placeholder-gray-400"
                />
                {options.length > 2 && (
                  <button
                    onClick={() => removeOption(index)}
                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg
                               transition-colors duration-200 font-medium"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            
            <button
              onClick={addOption}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg
                         transition-colors duration-200 font-medium mr-2"
            >
              Add Option
            </button>
          </div>

          <button
            onClick={createPoll}
            disabled={loading}
            className="w-full px-6 py-3 bg-green-500 hover:bg-green-600 disabled:bg-gray-400
                       text-white rounded-lg font-semibold text-lg transition-colors duration-200
                       disabled:cursor-not-allowed"
          >
            {loading ? 'Creating...' : 'Create Poll'}
          </button>
        </div>

        {/* Polls Display Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200">
              All Polls
            </h2>
            
            <button
              onClick={fetchPolls}
              disabled={loading}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400
                         text-white rounded-lg font-medium transition-colors duration-200
                         disabled:cursor-not-allowed"
            >
              {loading ? 'Loading...' : 'Refresh Polls'}
            </button>
          </div>

          {polls.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-500 dark:text-gray-400 text-lg">
                No polls available. Create one above!
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {polls.map((poll) => (
                <div key={poll.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6
                                               bg-gray-50 dark:bg-gray-700/50">
                  <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
                    {poll.question}
                  </h3>
                  
                  {poll.options && poll.options.map((option, index) => {
                    const totalVotes = poll.options.reduce((sum, opt) => sum + (opt.voteCount || 0), 0)
                    const percentage = totalVotes > 0 ? ((option.voteCount || 0) / totalVotes * 100).toFixed(1) : 0
                    
                    return (
                      <div key={index} className="mb-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-gray-800 dark:text-gray-200">
                            {option.optionText}
                          </span>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {option.voteCount || 0} votes ({percentage}%)
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-4 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full
                                         transition-all duration-500 ease-out"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          
                          <button
                            onClick={() => vote(poll.id, index)}
                            disabled={loading}
                            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400
                                       text-white rounded-lg font-medium transition-colors duration-200
                                       disabled:cursor-not-allowed text-sm"
                          >
                            Vote
                          </button>
                        </div>
                      </div>
                    )
                  })}
                  
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      <strong>Total Votes:</strong> {poll.options ? poll.options.reduce((sum, opt) => sum + (opt.voteCount || 0), 0) : 0}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App