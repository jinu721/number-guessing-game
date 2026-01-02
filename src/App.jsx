import { useState, useEffect, useRef } from 'react'

// Difficulty levels
const DIFFICULTY_LEVELS = {
  easy: { min: 1, max: 50, maxAttempts: 10, name: 'Easy (1-50)' },
  medium: { min: 1, max: 100, maxAttempts: 8, name: 'Medium (1-100)' },
  hard: { min: 1, max: 200, maxAttempts: 6, name: 'Hard (1-200)' },
  expert: { min: 1, max: 500, maxAttempts: 5, name: 'Expert (1-500)' }
}

function App() {
  const [gameStarted, setGameStarted] = useState(false)
  const [difficulty, setDifficulty] = useState('medium')
  const [targetNumber, setTargetNumber] = useState(null)
  const [currentGuess, setCurrentGuess] = useState('')
  const [guessHistory, setGuessHistory] = useState([])
  const [attemptsLeft, setAttemptsLeft] = useState(0)
  const [gameWon, setGameWon] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [hint, setHint] = useState('')
  const [score, setScore] = useState(0)
  const [gamesPlayed, setGamesPlayed] = useState(0)
  const [bestScore, setBestScore] = useState(0)
  const inputRef = useRef(null)

  // Generate random number based on difficulty
  const generateTargetNumber = (level) => {
    const { min, max } = DIFFICULTY_LEVELS[level]
    return Math.floor(Math.random() * (max - min + 1)) + min
  }

  // Start new game
  const startGame = () => {
    const newTarget = generateTargetNumber(difficulty)
    setTargetNumber(newTarget)
    setGameStarted(true)
    setGameWon(false)
    setGameOver(false)
    setCurrentGuess('')
    setGuessHistory([])
    setAttemptsLeft(DIFFICULTY_LEVELS[difficulty].maxAttempts)
    setHint(`I'm thinking of a number between ${DIFFICULTY_LEVELS[difficulty].min} and ${DIFFICULTY_LEVELS[difficulty].max}...`)
    setGamesPlayed(prev => prev + 1)
    
    // Focus input
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus()
      }
    }, 100)
  }

  // Make a guess
  const makeGuess = () => {
    const guess = parseInt(currentGuess)
    
    // Validate input
    if (isNaN(guess)) {
      setHint('Please enter a valid number!')
      return
    }
    
    const { min, max } = DIFFICULTY_LEVELS[difficulty]
    if (guess < min || guess > max) {
      setHint(`Please enter a number between ${min} and ${max}!`)
      return
    }
    
    // Check if already guessed
    if (guessHistory.some(h => h.guess === guess)) {
      setHint('You already guessed that number!')
      return
    }
    
    // Process the guess
    const newAttempts = attemptsLeft - 1
    let feedback = ''
    let isCorrect = false
    
    if (guess === targetNumber) {
      feedback = '🎉 Correct! You won!'
      isCorrect = true
      setGameWon(true)
      
      // Calculate score based on attempts left and difficulty
      const difficultyMultiplier = {
        easy: 1,
        medium: 2,
        hard: 3,
        expert: 5
      }
      const newScore = (newAttempts + 1) * 10 * difficultyMultiplier[difficulty]
      setScore(prev => prev + newScore)
      
      if (newScore > bestScore) {
        setBestScore(newScore)
      }
    } else if (guess < targetNumber) {
      const difference = targetNumber - guess
      if (difference <= 5) {
        feedback = '🔥 Very close! Go higher!'
      } else if (difference <= 15) {
        feedback = '📈 Close! Go higher!'
      } else {
        feedback = '⬆️ Too low! Go higher!'
      }
    } else {
      const difference = guess - targetNumber
      if (difference <= 5) {
        feedback = '🔥 Very close! Go lower!'
      } else if (difference <= 15) {
        feedback = '📉 Close! Go lower!'
      } else {
        feedback = '⬇️ Too high! Go lower!'
      }
    }
    
    // Add to history
    const newGuessEntry = {
      guess,
      feedback,
      isCorrect,
      attemptNumber: DIFFICULTY_LEVELS[difficulty].maxAttempts - newAttempts
    }
    
    setGuessHistory(prev => [...prev, newGuessEntry])
    setAttemptsLeft(newAttempts)
    setHint(feedback)
    setCurrentGuess('')
    
    // Check game over
    if (!isCorrect && newAttempts === 0) {
      setGameOver(true)
      setHint(`💀 Game Over! The number was ${targetNumber}`)
    }
    
    // Focus input for next guess
    setTimeout(() => {
      if (inputRef.current && !isCorrect && newAttempts > 0) {
        inputRef.current.focus()
      }
    }, 100)
  }

  // Handle Enter key
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && currentGuess.trim() && !gameWon && !gameOver) {
      makeGuess()
    }
  }

  // Restart game
  const restartGame = () => {
    setGameStarted(false)
    setGameWon(false)
    setGameOver(false)
    setCurrentGuess('')
    setGuessHistory([])
    setTargetNumber(null)
    setHint('')
  }

  // Get hint based on remaining attempts
  const getSmartHint = () => {
    if (!targetNumber || guessHistory.length === 0) return ''
    
    const lastGuess = guessHistory[guessHistory.length - 1]?.guess
    if (!lastGuess) return ''
    
    // Give more specific hints when attempts are low
    if (attemptsLeft <= 2) {
      const difference = Math.abs(targetNumber - lastGuess)
      if (difference > 50) {
        return `💡 Hint: You're off by more than 50!`
      } else if (difference > 20) {
        return `💡 Hint: You're off by 20-50!`
      } else if (difference > 10) {
        return `💡 Hint: You're off by 10-20!`
      } else {
        return `💡 Hint: You're very close (within 10)!`
      }
    }
    
    return ''
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 flex flex-col items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">🎯 Number Guessing</h1>
          
          {/* Stats */}
          <div className="flex justify-between text-sm text-gray-600 mb-4">
            <span>Games: {gamesPlayed}</span>
            <span>Score: {score}</span>
            <span>Best: {bestScore}</span>
          </div>
        </div>

        {/* Difficulty Selection */}
        {!gameStarted && (
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Choose Difficulty:
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              {Object.entries(DIFFICULTY_LEVELS).map(([key, level]) => (
                <option key={key} value={key}>
                  {level.name} - {level.maxAttempts} attempts
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Game Controls */}
        {!gameStarted && (
          <div className="text-center mb-6">
            <button
              onClick={startGame}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            >
              Start Game
            </button>
          </div>
        )}

        {/* Game Area */}
        {gameStarted && (
          <div className="space-y-4">
            {/* Game Info */}
            <div className="bg-gray-100 p-4 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold text-gray-600">
                  {DIFFICULTY_LEVELS[difficulty].name}
                </span>
                <span className="text-sm font-semibold text-gray-600">
                  Attempts: {attemptsLeft}
                </span>
              </div>
              
              {/* Hint */}
              <div className="text-center">
                <p className="text-lg font-medium text-gray-800">{hint}</p>
                {getSmartHint() && (
                  <p className="text-sm text-blue-600 mt-1">{getSmartHint()}</p>
                )}
              </div>
            </div>

            {/* Input Area */}
            {!gameWon && !gameOver && (
              <div className="space-y-3">
                <input
                  ref={inputRef}
                  type="number"
                  value={currentGuess}
                  onChange={(e) => setCurrentGuess(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter your guess..."
                  min={DIFFICULTY_LEVELS[difficulty].min}
                  max={DIFFICULTY_LEVELS[difficulty].max}
                  className="w-full p-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-center"
                />
                
                <button
                  onClick={makeGuess}
                  disabled={!currentGuess.trim()}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                >
                  Make Guess
                </button>
              </div>
            )}

            {/* Game Over Buttons */}
            {(gameWon || gameOver) && (
              <div className="text-center space-y-2">
                <button
                  onClick={startGame}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                >
                  Play Again
                </button>
                <button
                  onClick={restartGame}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                >
                  Change Difficulty
                </button>
              </div>
            )}

            {/* Guess History */}
            {guessHistory.length > 0 && (
              <div className="bg-gray-50 p-4 rounded-lg max-h-60 overflow-y-auto">
                <h3 className="font-semibold text-gray-700 mb-2">Guess History:</h3>
                <div className="space-y-2">
                  {guessHistory.map((entry, index) => (
                    <div
                      key={index}
                      className={`flex justify-between items-center p-2 rounded ${
                        entry.isCorrect 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-white border'
                      }`}
                    >
                      <span className="font-medium">#{entry.attemptNumber}: {entry.guess}</span>
                      <span className="text-sm">{entry.feedback}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Instructions */}
        <div className="mt-6 text-center">
          <p className="text-gray-600 text-sm">
            {!gameStarted 
              ? "🎲 Choose difficulty and start guessing numbers!"
              : "🎯 Use the clues to find the secret number • Higher scores for fewer attempts"
            }
          </p>
        </div>

        {/* Scoring Info */}
        {!gameStarted && (
          <div className="mt-4 bg-blue-50 p-3 rounded-lg">
            <p className="text-xs text-blue-800 text-center">
              💎 Scoring: (Attempts Left + 1) × 10 × Difficulty Multiplier<br/>
              Easy: ×1 | Medium: ×2 | Hard: ×3 | Expert: ×5
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default App