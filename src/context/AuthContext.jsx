import { createContext, useContext, useReducer, useEffect, useCallback, useMemo } from 'react'
import { db } from '@/services/db'
import { ROLES, STORAGE_KEYS, VERIFICATION_STATUSES } from '@/constants'

const AuthContext = createContext(null)

function reducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, user: action.payload, loading: false }
    case 'LOGOUT':
      return { user: null, loading: false }
    default:
      return state
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, { user: null, loading: true })

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SESSION)
      if (stored) dispatch({ type: 'LOGIN', payload: JSON.parse(stored) })
      else dispatch({ type: 'LOGOUT' })
    } catch {
      localStorage.removeItem(STORAGE_KEYS.SESSION)
      dispatch({ type: 'LOGOUT' })
    }
  }, [])

  const login = useCallback((email, password) => {
    const users = db.getCollection('users')
    const normalized = String(email || '').trim().toLowerCase()
    const user = users.find((u) => u.email.toLowerCase() === normalized && u.password === password)
    if (!user) return Promise.reject(new Error('Invalid email or password'))
    // eslint-disable-next-line no-unused-vars
    const { password: _pw, ...safe } = user
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(safe))
    dispatch({ type: 'LOGIN', payload: safe })
    return Promise.resolve(safe)
  }, [])

  const register = useCallback(({ name, email, password, role = ROLES.CUSTOMER, city = 'Bengaluru', phone = '' }) => {
    const users = db.getCollection('users')
    const normalized = String(email || '').trim().toLowerCase()
    if (users.some((u) => u.email.toLowerCase() === normalized)) {
      return Promise.reject(new Error('An account with this email already exists.'))
    }

    const id = `${role[0]}-${Date.now()}`
    let providerId

    if (role === ROLES.PROVIDER) {
      providerId = `prov-${Date.now()}`
      const newProvider = {
        id: providerId,
        name: name.trim(),
        categories: ['plumbing'],
        city,
        state: 'Karnataka',
        rating: 0,
        reviewCount: 0,
        verificationStatus: VERIFICATION_STATUSES.PENDING,
        sponsored: false,
        plan: 'free',
        phone: phone || '+91 9800000000',
        email: normalized,
        description: `${name.trim()} is a newly registered water services provider in ${city}.`,
        experience: 1,
        completedJobs: 0,
        responseTime: '2 hrs',
        documents: [
          { name: 'GST Certificate', status: 'pending' },
          { name: 'Trade License', status: 'pending' },
          { name: 'Insurance', status: 'pending' },
        ],
        serviceAreas: [city],
        joinedDate: new Date().toISOString().slice(0, 10),
      }
      db.updateCollection('providers', (list) => [newProvider, ...list])
    } else {
      const newCustomer = {
        id,
        name: name.trim(),
        email: normalized,
        phone: phone || '+91 9800000000',
        city,
        requests: 0,
        plan: 'basic',
        status: 'active',
        joinedDate: new Date().toISOString().slice(0, 10),
      }
      db.updateCollection('customers', (list) => [newCustomer, ...list])
    }

    const newUser = {
      id,
      email: normalized,
      password,
      role,
      name: name.trim(),
      ...(providerId ? { providerId } : {}),
    }
    db.updateCollection('users', (list) => [newUser, ...list])

    // eslint-disable-next-line no-unused-vars
    const { password: _pw, ...safe } = newUser
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(safe))
    dispatch({ type: 'LOGIN', payload: safe })
    return Promise.resolve(safe)
  }, [])

  const updateProfile = useCallback((updates) => {
    if (!state.user) return
    const nextUser = { ...state.user, ...updates }
    db.updateCollection('users', (list) =>
      list.map((u) => (u.id === nextUser.id ? { ...u, ...updates } : u))
    )
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(nextUser))
    dispatch({ type: 'LOGIN', payload: nextUser })
  }, [state.user])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.SESSION)
    dispatch({ type: 'LOGOUT' })
  }, [])

  const value = useMemo(
    () => ({ ...state, login, register, updateProfile, logout }),
    [state, login, register, updateProfile, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext) // eslint-disable-line react-refresh/only-export-components
