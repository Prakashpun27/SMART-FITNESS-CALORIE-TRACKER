import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import {
  Activity,
  Apple,
  BarChart3,
  Camera,
  CheckCircle2,
  Flame,
  HeartPulse,
  LogOut,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  UserPlus,
  Utensils,
  Zap,
} from 'lucide-react'
import axios from 'axios'
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'
import './App.css'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend)

const fallbackFoods = [
  { name: 'Oats with banana', calories: 315, protein: 11, carbs: 58, fat: 6, serving: '1 bowl' },
  { name: 'Paneer wrap', calories: 430, protein: 24, carbs: 42, fat: 18, serving: '1 wrap' },
  { name: 'Greek yogurt berries', calories: 190, protein: 18, carbs: 21, fat: 4, serving: '1 cup' },
  { name: 'Grilled chicken salad', calories: 360, protein: 38, carbs: 18, fat: 14, serving: '1 plate' },
  { name: 'Dal rice bowl', calories: 520, protein: 20, carbs: 82, fat: 12, serving: '1 bowl' },
  { name: 'Peanut butter toast', calories: 265, protein: 10, carbs: 28, fat: 13, serving: '2 slices' },
]

const starterMeals = [
  { id: 1, name: 'Oats with banana', calories: 315, protein: 11, time: 'Breakfast' },
  { id: 2, name: 'Dal rice bowl', calories: 520, protein: 20, time: 'Lunch' },
  { id: 3, name: 'Greek yogurt berries', calories: 190, protein: 18, time: 'Snack' },
]

const starterActivities = [
  { id: 1, name: 'Morning walk', minutes: 35, calories: 160, intensity: 'Easy' },
  { id: 2, name: 'Strength training', minutes: 45, calories: 310, intensity: 'Hard' },
]

const weeklyLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const weeklyCalories = [1680, 1840, 1765, 2010, 1930, 1815, 1540]
const weeklyBurn = [320, 410, 280, 530, 470, 610, 260]

function useStoredState(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : initialValue
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}

function Shell({ darkMode, setDarkMode, user, setUser }) {
  const navigate = useNavigate()

  function logout() {
    setUser(null)
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <Flame size={22} />
          </span>
          <span>
            <strong>FitCal AI</strong>
            <small>Smart calorie meter</small>
          </span>
        </Link>

        <nav className="nav">
          <NavLink to="/">
            <BarChart3 size={18} /> Dashboard
          </NavLink>
          <NavLink to="/food">
            <Search size={18} /> Food Search
          </NavLink>
          <NavLink to="/upload">
            <Camera size={18} /> Image Scan
          </NavLink>
          <NavLink to="/activity">
            <Activity size={18} /> Activity
          </NavLink>
        </nav>

        <div className="sidebar-card">
          <ShieldCheck size={20} />
          <p>Authenticated demo with protected app routes, local user session, and live CRUD logs.</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">Today&apos;s plan</p>
            <h1>Fitness calorie tracker</h1>
          </div>
          <div className="top-actions">
            <button className="icon-button" type="button" onClick={() => setDarkMode((mode) => !mode)}>
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="profile-chip">
              <span>{user?.name?.charAt(0) || 'U'}</span>
              <strong>{user?.name || 'Student'}</strong>
            </div>
            <button className="icon-button danger" type="button" onClick={logout}>
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/food" element={<FoodSearch />} />
          <Route path="/upload" element={<ImageUpload />} />
          <Route path="/activity" element={<ActivityTracker />} />
        </Routes>
      </main>
    </div>
  )
}

function Dashboard() {
  const [meals, setMeals] = useStoredState('fitcal-meals', starterMeals)
  const [activities] = useStoredState('fitcal-activities', starterActivities)

  const totals = useMemo(() => {
    const eaten = meals.reduce((sum, meal) => sum + Number(meal.calories), 0)
    const burned = activities.reduce((sum, item) => sum + Number(item.calories), 0)
    return { eaten, burned, net: eaten - burned, protein: meals.reduce((sum, meal) => sum + Number(meal.protein || 0), 0) }
  }, [activities, meals])

  const lineData = {
    labels: weeklyLabels,
    datasets: [
      {
        label: 'Calories eaten',
        data: weeklyCalories,
        borderColor: '#0f766e',
        backgroundColor: 'rgba(15, 118, 110, 0.12)',
        tension: 0.35,
        pointRadius: 4,
      },
      {
        label: 'Calories burned',
        data: weeklyBurn,
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.12)',
        tension: 0.35,
        pointRadius: 4,
      },
    ],
  }

  return (
    <div className="page-grid">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Smart suggestion box</p>
          <h2>Keep your net calories near target with balanced meals and activity.</h2>
          <p>
            Add foods from the API search, upload a meal image for quick ideas, and track calories burned from workouts.
          </p>
        </div>
        <div className="suggestion-box">
          <Sparkles size={20} />
          <strong>{totals.net > 1700 ? 'Take a lighter dinner' : 'Protein snack recommended'}</strong>
          <span>
            {totals.net > 1700
              ? 'Choose soup, salad, or grilled protein to stay on target.'
              : 'Try yogurt, paneer, eggs, or sprouts after your next workout.'}
          </span>
        </div>
      </section>

      <section className="metrics">
        <Metric icon={<Utensils />} label="Eaten" value={`${totals.eaten} kcal`} />
        <Metric icon={<Zap />} label="Burned" value={`${totals.burned} kcal`} />
        <Metric icon={<Flame />} label="Net" value={`${totals.net} kcal`} />
        <Metric icon={<HeartPulse />} label="Protein" value={`${totals.protein} g`} />
      </section>

      <section className="panel wide">
        <div className="panel-title">
          <div>
            <p className="eyebrow">Chart.js</p>
            <h2>Weekly calorie graph</h2>
          </div>
        </div>
        <div className="chart-box">
          <Line data={lineData} options={chartOptions} />
        </div>
      </section>

      <section className="panel">
        <div className="panel-title">
          <h2>Meal log</h2>
          <Link to="/food" className="text-link">
            Add food
          </Link>
        </div>
        <div className="list">
          {meals.map((meal) => (
            <article className="list-row" key={meal.id}>
              <div>
                <strong>{meal.name}</strong>
                <span>{meal.time} - {meal.protein || 0}g protein</span>
              </div>
              <div className="row-actions">
                <b>{meal.calories}</b>
                <button type="button" onClick={() => setMeals(meals.filter((item) => item.id !== meal.id))}>
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-title">
          <h2>Activity calories</h2>
          <Link to="/activity" className="text-link">
            Track
          </Link>
        </div>
        <div className="mini-bars">
          {weeklyBurn.map((value, index) => (
            <span key={weeklyLabels[index]} style={{ height: `${Math.max(22, value / 6)}px` }}>
              <small>{weeklyLabels[index]}</small>
            </span>
          ))}
        </div>
      </section>
    </div>
  )
}

function FoodSearch() {
  const [query, setQuery] = useState('banana')
  const [debouncedQuery, setDebouncedQuery] = useState(query)
  const [foods, setFoods] = useState(fallbackFoods)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [, setMeals] = useStoredState('fitcal-meals', starterMeals)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 450)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    if (!debouncedQuery) return
    const controller = new AbortController()
    async function searchFoods() {
      setLoading(true)
      setError('')
      try {
        const { data } = await axios.get('https://world.openfoodfacts.org/cgi/search.pl', {
          signal: controller.signal,
          params: {
            search_terms: debouncedQuery,
            search_simple: 1,
            action: 'process',
            json: 1,
            page_size: 8,
            fields: 'product_name,nutriments,serving_size',
          },
        })

        const mapped = (data.products || [])
          .map((item) => ({
            name: item.product_name || debouncedQuery,
            calories: Math.round(item.nutriments?.['energy-kcal_100g'] || item.nutriments?.['energy-kcal'] || 0),
            protein: Math.round(item.nutriments?.proteins_100g || 0),
            carbs: Math.round(item.nutriments?.carbohydrates_100g || 0),
            fat: Math.round(item.nutriments?.fat_100g || 0),
            serving: item.serving_size || '100g',
          }))
          .filter((item) => item.name && item.calories > 0)

        setFoods(mapped.length ? mapped : fallbackFoods)
      } catch (apiError) {
        if (apiError.name !== 'CanceledError') {
          setFoods(fallbackFoods)
          setError('Live food API is unavailable, showing offline nutrition examples.')
        }
      } finally {
        setLoading(false)
      }
    }

    searchFoods()
    return () => controller.abort()
  }, [debouncedQuery])

  const smartTip = useMemo(() => {
    const avg = foods.reduce((sum, food) => sum + food.calories, 0) / Math.max(foods.length, 1)
    if (avg > 400) return 'Search result is calorie dense. Add a walk or choose smaller serving sizes.'
    return 'Nice search choice. Pair it with protein and fiber for longer fullness.'
  }, [foods])

  function addMeal(food) {
    setMeals((currentMeals) => [
      {
        id: Math.max(0, ...currentMeals.map((meal) => meal.id)) + 1,
        name: food.name,
        calories: food.calories,
        protein: food.protein,
        time: 'Food Search',
      },
      ...currentMeals,
    ])
  }

  return (
    <div className="content-stack">
      <section className="search-hero">
        <div>
          <p className="eyebrow">Public API integration</p>
          <h2>Search foods and add calories instantly.</h2>
        </div>
        <label className="search-box">
          <Search size={20} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search banana, rice, paneer..." />
        </label>
      </section>

      <div className="notice">
        <Sparkles size={18} />
        <span>{loading ? 'Searching nutrition database...' : smartTip}</span>
      </div>
      {error && <div className="notice warning">{error}</div>}

      <section className="food-grid">
        {foods.map((food) => (
          <article className="food-card" key={`${food.name}-${food.calories}`}>
            <div className="food-icon">
              <Apple size={24} />
            </div>
            <h3>{food.name}</h3>
            <p>{food.serving}</p>
            <div className="macro-row">
              <span>{food.calories} kcal</span>
              <span>{food.protein}g protein</span>
              <span>{food.carbs}g carbs</span>
            </div>
            <button type="button" onClick={() => addMeal(food)}>
              <Plus size={17} /> Add to meal log
            </button>
          </article>
        ))}
      </section>
    </div>
  )
}

function ImageUpload() {
  const [preview, setPreview] = useState('')
  const [guess, setGuess] = useState(null)
  const [, setMeals] = useStoredState('fitcal-meals', starterMeals)

  function handleImage(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    const lowerName = file.name.toLowerCase()
    const matched =
      fallbackFoods.find((food) => lowerName.includes(food.name.split(' ')[0].toLowerCase())) ||
      fallbackFoods[Math.floor(Math.random() * fallbackFoods.length)]

    setPreview(url)
    setGuess(matched)
  }

  function addGuess() {
    if (!guess) return
    setMeals((currentMeals) => [
      {
        id: Math.max(0, ...currentMeals.map((meal) => meal.id)) + 1,
        name: `Image scan: ${guess.name}`,
        calories: guess.calories,
        protein: guess.protein,
        time: 'Image Upload',
      },
      ...currentMeals,
    ])
  }

  return (
    <div className="upload-layout">
      <section className="upload-drop">
        <Camera size={42} />
        <h2>Upload food image</h2>
        <p>Preview your meal photo and get a smart calorie suggestion for quick logging.</p>
        <label className="file-picker">
          Choose image
          <input type="file" accept="image/*" onChange={handleImage} />
        </label>
      </section>

      <section className="panel upload-preview">
        {preview ? <img src={preview} alt="Uploaded food preview" /> : <div className="empty-preview">No image selected</div>}
        {guess && (
          <div className="scan-result">
            <p className="eyebrow">Smart detection result</p>
            <h2>{guess.name}</h2>
            <p>{guess.calories} kcal estimate - {guess.protein}g protein - serving {guess.serving}</p>
            <button type="button" onClick={addGuess}>
              <Plus size={17} /> Add detected food
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

function ActivityTracker() {
  const [activities, setActivities] = useStoredState('fitcal-activities', starterActivities)
  const [form, setForm] = useState({ name: 'Cycling', minutes: 30, intensity: 'Medium' })

  const calories = useMemo(() => {
    const factor = { Easy: 4, Medium: 7, Hard: 10 }[form.intensity]
    return Math.round(Number(form.minutes || 0) * factor)
  }, [form])

  const barData = {
    labels: activities.map((item) => item.name),
    datasets: [
      {
        label: 'Calories burned',
        data: activities.map((item) => item.calories),
        backgroundColor: ['#0f766e', '#f97316', '#2563eb', '#db2777', '#65a30d'],
        borderRadius: 8,
      },
    ],
  }

  function addActivity(event) {
    event.preventDefault()
    setActivities((currentActivities) => [
      {
        id: Math.max(0, ...currentActivities.map((activity) => activity.id)) + 1,
        ...form,
        minutes: Number(form.minutes),
        calories,
      },
      ...currentActivities,
    ])
  }

  return (
    <div className="activity-layout">
      <section className="panel">
        <div className="panel-title">
          <div>
            <p className="eyebrow">CRUD activity tracker</p>
            <h2>Log workout calories</h2>
          </div>
        </div>
        <form className="activity-form" onSubmit={addActivity}>
          <label>
            Activity
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </label>
          <label>
            Minutes
            <input type="number" min="5" value={form.minutes} onChange={(event) => setForm({ ...form, minutes: event.target.value })} required />
          </label>
          <label>
            Intensity
            <select value={form.intensity} onChange={(event) => setForm({ ...form, intensity: event.target.value })}>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
          </label>
          <div className="calorie-estimate">
            <Flame size={18} /> Estimated burn: <strong>{calories} kcal</strong>
          </div>
          <button type="submit">
            <Plus size={17} /> Add activity
          </button>
        </form>
      </section>

      <section className="panel">
        <h2>Workout chart</h2>
        <div className="chart-box small">
          <Bar data={barData} options={chartOptions} />
        </div>
      </section>

      <section className="panel wide">
        <div className="list">
          {activities.map((item) => (
            <article className="list-row" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <span>{item.minutes} minutes - {item.intensity}</span>
              </div>
              <div className="row-actions">
                <b>{item.calories}</b>
                <button type="button" onClick={() => setActivities(activities.filter((activity) => activity.id !== item.id))}>
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

function AuthPage({ mode, setUser }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: 'Student', email: 'student@fitcal.app', password: 'fitcal123' })

  function submit(event) {
    event.preventDefault()
    setUser({ name: mode === 'login' ? form.email.split('@')[0] : form.name, email: form.email })
    navigate('/')
  }

  return (
    <div className="auth-page">
      <section className="auth-panel">
        <Link className="brand" to="/login">
          <span className="brand-mark">
            <Flame size={22} />
          </span>
          <span>
            <strong>FitCal AI</strong>
            <small>Capstone fitness app</small>
          </span>
        </Link>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p>Protected login/signup demo for the smart calorie dashboard.</p>
        <form className="auth-form" onSubmit={submit}>
          {mode === 'signup' && (
            <label>
              Name
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>
          )}
          <label>
            Email
            <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </label>
          <label>
            Password
            <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength="6" required />
          </label>
          <button type="submit">
            {mode === 'login' ? <CheckCircle2 size={17} /> : <UserPlus size={17} />}
            {mode === 'login' ? 'Login' : 'Sign up'}
          </button>
        </form>
        <Link className="text-link" to={mode === 'login' ? '/signup' : '/login'}>
          {mode === 'login' ? 'Need an account? Sign up' : 'Already registered? Login'}
        </Link>
      </section>
      <section className="auth-art">
        <div>
          <p className="eyebrow">Unique project statement</p>
          <h2>A React dashboard to analyze daily calories, public food API data, image-based food estimates, and activity burn.</h2>
        </div>
      </section>
    </div>
  )
}

function Metric({ icon, label, value }) {
  return (
    <article className="metric-card">
      <span>{icon}</span>
      <small>{label}</small>
      <strong>{value}</strong>
    </article>
  )
}

function RequireAuth({ user, children }) {
  if (!user) return <Navigate to="/login" replace />
  return children
}

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { boxWidth: 12, usePointStyle: true } },
  },
  scales: {
    x: { grid: { display: false } },
    y: { beginAtZero: true, grid: { color: 'rgba(148, 163, 184, 0.18)' } },
  },
}

function App() {
  const [user, setUser] = useStoredState('fitcal-user', { name: 'Student', email: 'student@fitcal.app' })
  const [darkMode, setDarkMode] = useStoredState('fitcal-theme-dark', false)

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light'
  }, [darkMode])

  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" setUser={setUser} />} />
      <Route path="/signup" element={<AuthPage mode="signup" setUser={setUser} />} />
      <Route
        path="/*"
        element={
          <RequireAuth user={user}>
            <Shell darkMode={darkMode} setDarkMode={setDarkMode} user={user} setUser={setUser} />
          </RequireAuth>
        }
      />
    </Routes>
  )
}

export default App
