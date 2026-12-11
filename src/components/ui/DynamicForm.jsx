import { useFormContext } from 'react-hook-form'
import Input from './Input'
import Select from './Select'
import Textarea from './Textarea'
import { WATER_TYPE_LABELS, WATER_TYPES } from '@/constants'

const waterTypeOptions = Object.entries(WATER_TYPE_LABELS).map(([value, label]) => ({ value, label }))

export default function DynamicForm({ fields = [] }) {
  const {
    register,
    formState: { errors },
  } = useFormContext()

  return (
    <div className="space-y-4">
      {fields.map((field) => {
        const err = errors[field.name]?.message
        const reg = register(field.name)

        if (field.type === 'select') {
          const opts = field.name === 'waterType' ? waterTypeOptions : field.options || []
          return (
            <Select
              key={field.name}
              label={field.label}
              options={opts}
              placeholder={`Select ${field.label}`}
              error={err}
              {...reg}
            />
          )
        }
        if (field.type === 'textarea') {
          return <Textarea key={field.name} label={field.label} placeholder={field.placeholder} error={err} {...reg} />
        }
        if (field.type === 'water-type') {
          return (
            <div key={field.name} className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-[var(--text)]">{field.label}</span>
              <div className="flex flex-wrap gap-4">
                {Object.entries(WATER_TYPE_LABELS).map(([val, lbl]) => (
                  <label key={val} className="flex items-center gap-2 text-sm text-[var(--text)] cursor-pointer">
                    <input type="radio" value={val} {...reg} className="accent-primary-600" />
                    <span>{lbl}</span>
                    {val === WATER_TYPES.POTABLE && (
                      <span className="text-xs text-teal-700 dark:text-teal-400 font-medium">(Drinking)</span>
                    )}
                  </label>
                ))}
              </div>
              {err && <p className="text-xs text-red-600 dark:text-red-400">{err}</p>}
              {field.name === 'waterType' && (
                <p className="text-xs text-[var(--muted)] mt-1">
                  Note: Water quality reports for drinking water must come from a qualified laboratory.
                </p>
              )}
            </div>
          )
        }
        return (
          <Input
            key={field.name}
            label={field.label}
            type={field.type || 'text'}
            placeholder={field.placeholder}
            error={err}
            {...reg}
          />
        )
      })}
    </div>
  )
}
