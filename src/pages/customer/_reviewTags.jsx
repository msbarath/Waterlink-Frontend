import { CheckboxGroup } from '@/components/ui/ChoiceGroup'

const TAG_OPTIONS = [
  { value: 'On Time', label: 'On Time' },
  { value: 'Professional', label: 'Professional' },
  { value: 'Fair Pricing', label: 'Fair Pricing' },
  { value: 'Clean Work', label: 'Clean Work' },
  { value: 'Good Communication', label: 'Good Communication' },
]

export function ChoiceGroup({ value, onChange }) {
  return <CheckboxGroup label="Highlights (Optional)" options={TAG_OPTIONS} value={value} onChange={onChange} />
}
