import { useState } from 'react'
import { supabase } from './supabase'

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [message, setMessage] = useState('')

  const handleAuth = async (e) => {
    e.preventDefault()
    setMessage('Please wait...')

    if (!email.endsWith('@poornima.edu.in')) {
      setMessage('Use your Poornima University email ID.')
      return
    }

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      setMessage(error ? error.message : 'Login successful!')
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName }
        }
      })

      if (error) {
        setMessage(error.message)
        return
      }

      if (data.user) {
        setMessage('Signup successful! Check your email for verification.')
      }
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '30px auto', padding: 20 }}>
      <h2>{isLogin ? 'CampusFind Login' : 'CampusFind Signup'}</h2>

      <form onSubmit={handleAuth}>
        {!isLogin && (
          <input
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="University Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password (minimum 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />

        <button type="submit">
          {isLogin ? 'Login' : 'Sign Up'}
        </button>
      </form>

      <p>{message}</p>

      <button onClick={() => setIsLogin(!isLogin)}>
        {isLogin
          ? 'Create an account'
          : 'Already have an account? Login'}
      </button>
    </div>
  )
}