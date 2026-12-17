// Landing.jsx — public landing page with hero, features, and CTA
import { Link } from 'react-router-dom'
import './Landing.css'

export default function Landing() {
  return (
    <div className="landing">
      {/* Hero section */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-content">
          <h1 id="hero-title" className="hero-title">
            Personalized Nutrition, <br />
            <span className="highlight">Powered by AI</span>
          </h1>
          <p className="hero-subtitle">
            NUTRINEST AI creates customized meal plans based on your profile,
            health conditions, dietary preferences, and fitness goals — all
            backed by USDA nutrition data.
          </p>
          <div className="hero-cta">
            <Link to="/register" className="btn btn--primary btn--large">
              Get Started Free
            </Link>
            <Link to="/login" className="btn btn--outline btn--large">
              Sign In
            </Link>
          </div>
          <p className="hero-trust">
            No credit card required · Science-based recommendations · Privacy first
          </p>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="hero-card">
            <div className="hero-card-header">Today's Plan</div>
            <div className="hero-meal">
              <span className="meal-icon">🥣</span>
              <div>
                <strong>Breakfast</strong>
                <span>Oats with berries · 350 kcal</span>
              </div>
            </div>
            <div className="hero-meal">
              <span className="meal-icon">🥗</span>
              <div>
                <strong>Lunch</strong>
                <span>Quinoa bowl · 480 kcal</span>
              </div>
            </div>
            <div className="hero-meal">
              <span className="meal-icon">🍲</span>
              <div>
                <strong>Dinner</strong>
                <span>Grilled fish & veg · 420 kcal</span>
              </div>
            </div>
            <div className="hero-macros">
              <div><strong>1,850</strong> kcal</div>
              <div><strong>120g</strong> Protein</div>
              <div><strong>180g</strong> Carbs</div>
              <div><strong>65g</strong> Fat</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features section */}
      <section className="features" aria-labelledby="features-title">
        <h2 id="features-title" className="section-title">Why NUTRINEST AI?</h2>
        <div className="features-grid">
          {[
            {
              icon: '🎯',
              title: 'Personalized Plans',
              desc: 'Meal plans tailored to your age, goals, allergies, and health conditions.'
            },
            {
              icon: '🔬',
              title: 'USDA Nutrition Data',
              desc: 'Accurate nutrient values from the USDA FoodData Central database.'
            },
            {
              icon: '🌱',
              title: 'Diet Preferences',
              desc: 'Vegetarian, Vegan, Non-Vegetarian, and Eggetarian options.'
            },
            {
              icon: '🏃',
              title: 'Exercise Guidance',
              desc: 'Activity recommendations matched to your fitness level and goals.'
            },
            {
              icon: '💬',
              title: 'AI Nutrition Assistant',
              desc: 'Chat with an AI that knows your profile and nutrition science.'
            },
            {
              icon: '📈',
              title: 'Progress Tracking',
              desc: 'Log meals, view macros, and track weekly progress with charts.'
            },
          ].map((f) => (
            <article key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="how-it-works" aria-labelledby="how-title">
        <h2 id="how-title" className="section-title">How It Works</h2>
        <div className="steps">
          {[
            { num: '01', title: 'Create Your Profile', desc: 'Enter age, weight, goals, dietary needs, and health info.' },
            { num: '02', title: 'Get Your Plan', desc: 'AI generates a complete daily meal plan with macros.' },
            { num: '03', title: 'Track & Improve', desc: 'Log meals, monitor progress, adjust as you go.' },
          ].map((s) => (
            <div key={s.num} className="step">
              <div className="step-number">{s.num}</div>
              <h3 className="step-title">{s.title}</h3>
              <p className="step-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA section */}
      <section className="cta" aria-labelledby="cta-title">
        <h2 id="cta-title" className="cta-title">Ready to Eat Better?</h2>
        <p className="cta-desc">Join thousands getting personalized nutrition guidance today.</p>
        <Link to="/register" className="btn btn--primary btn--large">Start Free</Link>
      </section>

      {/* Footer */}
      <footer className="footer" role="contentinfo">
        <p className="footer-disclaimer">
          <strong>Disclaimer:</strong> NUTRINEST AI provides general nutrition information only.
          It is not a substitute for professional medical advice, diagnosis, or treatment.
          Always consult a qualified healthcare provider for personalized medical guidance.
        </p>
        <p className="footer-copy">© 2025 NUTRINEST AI. Built for education & wellness.</p>
      </footer>
    </div>
  )
}