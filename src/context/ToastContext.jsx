import { createContext, useContext, useReducer, useCallback, useRef } from 'react'
import { Toast } from '@/components/ui/Toast'

const ToastContext = createContext(null)

let nextId = 0
const MAX_VISIBLE_TOASTS = 3
const TOAST_DURATION_MS = 4500

function reducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return [...state, action.payload].slice(-MAX_VISIBLE_TOASTS)
    case 'REMOVE':
      return state.filter((t) => t.id !== action.id)
    default:
      return state
  }
}

export function ToastProvider({ children }) {
  const [toasts, dispatch] = useReducer(reducer, [])
  const timersRef = useRef(new Map())

  const remove = useCallback((id) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
    dispatch({ type: 'REMOVE', id })
  }, [])

  const scheduleRemoval = useCallback(
    (id, ms = TOAST_DURATION_MS) => {
      const existing = timersRef.current.get(id)
      if (existing) clearTimeout(existing)
      const timer = setTimeout(() => remove(id), ms)
      timersRef.current.set(id, timer)
    },
    [remove]
  )

  const toast = useCallback(
    (message, type = 'info') => {
      const id = ++nextId
      dispatch({ type: 'ADD', payload: { id, message, type } })
      scheduleRemoval(id)
    },
    [scheduleRemoval]
  )

  const pause = useCallback((id) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
  }, [])

  const resume = useCallback(
    (id) => {
      scheduleRemoval(id, 2500)
    },
    [scheduleRemoval]
  )

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <Toast toasts={toasts} remove={remove} pause={pause} resume={resume} />
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext) // eslint-disable-line react-refresh/only-export-components
