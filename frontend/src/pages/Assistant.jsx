// Assistant.jsx — AI Nutrition Assistant chat interface
import { useState, useEffect, useRef } from 'react'
import Card from '../components/Card'
import './Assistant.css'

// Mock responses for Phase 2 — Phase 7 will connect to real AI backend
const mockResponses = {
  greeting: [
    "Hello! I'm your NUTRINEST AI nutrition assistant. I can help with meal ideas, nutrition questions, food alternatives, and general wellness tips. What would you like to know?",
    "Hi there! I have access to your profile and USDA nutrition data. Ask me anything about healthy eating, meal planning, or food swaps!",
  ],
  protein: [
    "Great protein sources for your vegetarian diet: Greek yogurt (17g/170g), tofu (8g/100g), lentils (9g/100g), chickpeas (9g/100g), quinoa (4.4g/100g), eggs (6g each), and tempeh (19g/100g). Aim to include protein at every meal!",
    "For your 140g daily target, try distributing 25-30g per main meal and 10-15g per snack. A sample day: Breakfast - Greek yogurt + oats (27g), Lunch - quinoa + chickpeas (22g), Snack - protein shake (20g), Dinner - lentils + rice (21g).",
  ],
  carbs: [
    "Focus on complex carbs: oats, quinoa, brown rice, sweet potatoes, whole wheat bread, legumes. These provide sustained energy and fiber. Limit refined carbs like white bread, pastries, sugary cereals.",
    "For your 210g target, about 45-60g per meal and 15-30g per snack works well. Time more carbs around workouts for energy and recovery.",
  ],
  fat: [
    "Healthy fats: olive oil, avocado, nuts, seeds, fatty fish (if non-veg). Your target is 70g/day. 1 tbsp olive oil = 14g, 1/2 avocado = 15g, 28g almonds = 14g. These support hormone function and nutrient absorption.",
  ],
  meal_ideas: [
    "Quick vegetarian lunch: Quinoa (150g) + chickpeas (100g) + spinach + tomatoes + cucumber + 10ml olive oil + lemon. ~520 kcal, 22g protein. Prep grains/legumes in batches!",
    "High-protein breakfast: Greek yogurt (200g) + oats (50g) + berries (100g) + chia (15g). ~380 kcal, 28g protein. Make overnight oats for busy mornings.",
    "Light dinner: Lentil stir-fry (150g) + brown rice (120g) + broccoli (100g) + carrots (80g) + 5g ghee. ~350 kcal, 21g protein.",
  ],
  alternatives: [
    "No Greek yogurt? Try: cottage cheese (11g protein/100g), silken tofu blended smooth, soy yogurt (4-5g/100g), or kefir (3g/100ml). For vegans: soy yogurt + hemp seeds.",
    "No quinoa? Brown rice, buckwheat, millet, or barley work well. Buckwheat has 13g protein/100g dry — highest of the grains!",
    "No chicken? Firm tofu (8g/100g), tempeh (19g/100g), seitan (25g/100g), or lentils (9g/100g cooked). Combine grains + legumes for complete protein.",
  ],
  hydration: [
    "Aim for 2.5-3L water daily. More on exercise days. Tips: drink 500ml on waking, 250ml before each meal, carry a bottle. Herbal tea counts. Limit caffeine to 400mg/day.",
  ],
  supplements: [
    "Food first! But common gaps: Vitamin D (especially winter), B12 (if vegan), Omega-3 (algae oil if no fish), Iron (if vegetarian + menstruating), Magnesium. Consult a doctor before supplementing.",
  ],
  default: [
    "I can help with: meal ideas, macro distribution, food swaps, nutrition science, hydration, supplements (general info), and exercise nutrition. What specific question do you have?",
    "Try asking: 'High protein vegetarian lunch ideas', 'What carbs before workout?', 'Healthy fat sources', 'Food swap for eggs', 'How much water should I drink?'",
  ],
}

function getMockResponse(message) {
  const lower = message.toLowerCase()
  if (lower.match(/hi|hello|hey|start/)) return mockResponses.greeting
  if (lower.match(/protein/)) return mockResponses.protein
  if (lower.match(/carb/)) return mockResponses.carbs
  if (lower.match(/fat/)) return mockResponses.fat
  if (lower.match(/meal|recipe|food idea|lunch|dinner|breakfast/)) return mockResponses.meal_ideas
  if (lower.match(/alternative|swap|replace|substitute/)) return mockResponses.alternatives
  if (lower.match(/water|hydrat/)) return mockResponses.hydration
  if (lower.match(/supplement|vitamin|mineral/)) return mockResponses.supplements
  return mockResponses.default
}

export default function Assistant() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: mockResponses.greeting[0], timestamp: new Date() },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef(null)
  const [showDisclaimer, setShowDisclaimer] = useState(true)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => { scrollToBottom() }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || sending) return

    const userMessage = { role: 'user', content: input.trim(), timestamp: new Date() }
    setMessages((prev) => [...prev, userMessage])
    const userInput = input.trim()
    setInput('')
    setSending(true)

    // Simulate AI response delay
    setTimeout(() => {
      const responses = getMockResponse(userInput)
      const response = responses[Math.floor(Math.random() * responses.length)]
      setMessages((prev) => [...prev, { role: 'assistant', content: response, timestamp: new Date() }])
      setSending(false)
    }, 800 + Math.random() * 600)
  }

  const quickQuestions = [
    'High protein vegetarian lunch ideas',
    'What carbs before workout?',
    'Healthy fat sources',
    'Food swap for eggs',
    'How much water should I drink?',
    'Vitamin D and B12 for vegetarians',
  ]

  return (
    <div className="assistant-page">
      <header className="page-header">
        <h1 className="page-title">AI Nutrition Assistant</h1>
        <p className="page-subtitle">Ask me about nutrition, meals, food swaps, and wellness</p>
      </header>

      {showDisclaimer && (
        <div className="disclaimer-banner" role="alert">
          <strong>Important:</strong> I provide general nutrition information only.
          I cannot diagnose conditions, prescribe treatments, or replace doctors/dietitians.
          Always consult a qualified professional for personalized medical advice.
          <button type="button" onClick={() => setShowDisclaimer(false)} className="dismiss-btn">Got it</button>
        </div>
      )}

      <Card className="chat-card">
        <div className="chat-messages" role="log" aria-live="polite" aria-label="Chat messages">
          {messages.map((msg, i) => (
            <div key={i} className={`message ${msg.role}`}>
              <div className="message-avatar">{msg.role === 'user' ? '👤' : '🤖'}</div>
              <div className="message-content">
                <p className="message-text">{msg.content}</p>
                <span className="message-time">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {sending && (
          <div className="typing-indicator">
            <span>🤖</span>
            <div className="typing-dots"><span></span><span></span><span></span></div>
          </div>
        )}

        <form onSubmit={handleSend} className="chat-input-form">
          <div className="quick-questions" aria-label="Quick questions">
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                type="button"
                className="quick-question"
                onClick={() => { setInput(q); handleSend({ preventDefault: () => {} }) }}
              >
                {q}
              </button>
            ))}
          </div>
          <div className="input-row">
            <input
              type="text"
              className="input chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about nutrition, meals, food swaps..."
              disabled={sending}
              aria-label="Your question"
            />
            <button
              type="submit"
              className="btn btn--primary"
              disabled={sending || !input.trim()}
            >
              {sending ? '...' : 'Send'}
            </button>
          </div>
        </form>
      </Card>

      <Card title="What I Can Help With" icon="💡">
        <ul className="capabilities">
          <li><strong>Meal ideas</strong> — Breakfast, lunch, dinner, snacks matching your macros</li>
          <li><strong>Food alternatives</strong> — Swaps for allergies, preferences, or availability</li>
          <li><strong>Macro guidance</strong> — Protein, carb, fat distribution and sources</li>
          <li><strong>Nutrition science</strong> — Fiber, micronutrients, hydration, timing</li>
          <li><strong>Supplement info</strong> — General info on common gaps (not prescriptions)</li>
          <li><strong>Exercise nutrition</strong> — Pre/post workout fueling, recovery</li>
        </ul>
        <p className="capabilities-note">
          I use your profile (age, goals, diet, allergies) + USDA data to personalize answers.
        </p>
      </Card>
    </div>
  )
}