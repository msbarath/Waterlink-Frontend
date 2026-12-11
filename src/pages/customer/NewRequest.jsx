import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useForm, FormProvider } from 'react-hook-form'
import { FlaskConical, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { requestService, addressService } from '@/services'
import { useAsync, useDocumentTitle } from '@/hooks'
import Stepper from '@/components/ui/Stepper'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Select from '@/components/ui/Select'
import Input from '@/components/ui/Input'
import Switch from '@/components/ui/Switch'
import DatePicker from '@/components/ui/DatePicker'
import TimeSlotChips from '@/components/ui/TimeSlotChips'
import FileUpload from '@/components/ui/FileUpload'
import DynamicForm from '@/components/ui/DynamicForm'
import PageHeader from '@/components/ui/PageHeader'
import { CATEGORIES } from '@/data/categories'
import { ROUTES, STORAGE_KEYS, WATER_TYPES } from '@/constants'
import { formatDate } from '@/utils'

const STEPS = ['Category', 'Details', 'Address', 'Schedule', 'Review']
const TANKER_PRESETS = [1000, 3000, 5000, 10000, 20000]

export default function NewRequest() {
  useDocumentTitle('New Service Request')
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [photos, setPhotos] = useState([])

  const [formData, setFormData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REQUEST_DRAFT)
      if (saved && !location.state?.categoryId) return JSON.parse(saved)
    } catch {
      // ignore
    }
    return {
      categoryId: location.state?.categoryId || '',
      subService: '',
      details: {},
      waterType: WATER_TYPES.POTABLE,
      tankerLitres: 5000,
      urgent: false,
      selectedAddressId: '',
      address: { line1: '', city: 'Bengaluru', pincode: '' },
      scheduledDate: '',
      timeSlot: '09:00 - 12:00 PM',
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.REQUEST_DRAFT, JSON.stringify(formData))
    } catch {
      // ignore
    }
  }, [formData])

  const { data: addresses = [] } = useAsync(() => addressService.getAll(user.id), [user.id])
  const selectedCategory = CATEGORIES.find((c) => c.id === formData.categoryId)
  const methods = useForm({ defaultValues: formData.details })

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1))
  const prev = () => setStep((s) => Math.max(s - 1, 0))

  const handleCategoryNext = () => {
    if (!formData.categoryId || !formData.subService) {
      toast('Please select a category and sub-service.', 'warning')
      return
    }
    next()
  }

  const handleDetailsNext = methods.handleSubmit((data) => {
    setFormData((f) => ({ ...f, details: data }))
    next()
  })

  const handleAddressNext = () => {
    if (!formData.selectedAddressId && !formData.address?.line1?.trim()) {
      toast('Please choose a saved address or enter a service address.', 'warning')
      return
    }
    next()
  }

  const handleScheduleNext = () => {
    if (!formData.scheduledDate) {
      toast('Please select a preferred date.', 'warning')
      return
    }
    next()
  }

  const resolvedAddress = formData.selectedAddressId
    ? addresses.find((a) => a.id === formData.selectedAddressId)?.line1 || ''
    : `${formData.address?.line1 || ''}${formData.address?.city ? `, ${formData.address.city}` : ''}`

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      await requestService.create({
        customerId: user.id,
        categoryId: formData.categoryId,
        subService: formData.subService,
        address: resolvedAddress,
        scheduledDate: formData.scheduledDate,
        timeSlot: formData.timeSlot,
        urgent: formData.urgent,
        photos: photos.map((p) => p.name),
        details: {
          ...formData.details,
          ...(formData.categoryId === 'tanker-supply'
            ? { waterType: formData.waterType, quantity: formData.tankerLitres }
            : {}),
        },
      })
      localStorage.removeItem(STORAGE_KEYS.REQUEST_DRAFT)
      toast('Request submitted! Verified providers will send quotations shortly.', 'success')
      navigate(ROUTES.CUSTOMER_REQUESTS)
    } catch {
      toast('Failed to submit request.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="New Service Request"
        description="Your draft is autosaved automatically as you fill in details."
      />

      <Stepper steps={STEPS} current={step} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <Card className="lg:col-span-2 p-6">
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-[var(--text)]">Select Service Category</h2>
              <Select
                label="Category"
                placeholder="Choose a water service"
                value={formData.categoryId}
                options={CATEGORIES.map((c) => ({ value: c.id, label: c.name }))}
                onChange={(e) => setFormData((f) => ({ ...f, categoryId: e.target.value, subService: '' }))}
              />
              {selectedCategory && (
                <Select
                  label="Sub-Service"
                  placeholder="Choose specific service"
                  value={formData.subService}
                  options={selectedCategory.subServices.map((s) => ({ value: s.name, label: s.name }))}
                  onChange={(e) => setFormData((f) => ({ ...f, subService: e.target.value }))}
                />
              )}
              <div className="flex justify-end pt-2">
                <Button onClick={handleCategoryNext} rightIcon={ArrowRight}>
                  Continue
                </Button>
              </div>
            </div>
          )}

          {step === 1 && (
            <FormProvider {...methods}>
              <form onSubmit={handleDetailsNext} className="space-y-5">
                <h2 className="font-semibold text-[var(--text)]">Service Specifications</h2>

                {formData.categoryId === 'tanker-supply' && (
                  <div className="space-y-4 p-4 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)]">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-[var(--text)]">Tanker Quantity</span>
                        <span className="font-bold text-primary-600 dark:text-primary-400 tabular-nums">
                          {formData.tankerLitres.toLocaleString('en-IN')} Litres
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1000}
                        max={20000}
                        step={500}
                        value={formData.tankerLitres}
                        onChange={(e) => setFormData((f) => ({ ...f, tankerLitres: Number(e.target.value) }))}
                        aria-label="Tanker quantity in litres"
                        className="w-full accent-primary-600"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {TANKER_PRESETS.map((litres) => (
                          <button
                            key={litres}
                            type="button"
                            onClick={() => setFormData((f) => ({ ...f, tankerLitres: litres }))}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                              formData.tankerLitres === litres
                                ? 'bg-primary-600 text-white border-primary-600'
                                : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)]'
                            }`}
                          >
                            {litres.toLocaleString('en-IN')}L
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Switch
                        label="Drinking Water (Potable)"
                        description="Toggle off for construction or non-potable usage"
                        checked={formData.waterType === WATER_TYPES.POTABLE}
                        onChange={(checked) =>
                          setFormData((f) => ({
                            ...f,
                            waterType: checked ? WATER_TYPES.POTABLE : WATER_TYPES.NON_POTABLE,
                          }))
                        }
                      />
                      <div className="flex items-start gap-2 p-2.5 rounded-lg bg-info-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-xs text-sky-900 dark:text-sky-200">
                        <FlaskConical size={15} className="shrink-0 mt-0.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                        <span>
                          Note: Official water quality and potability reports are issued exclusively by qualified testing laboratories.
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {selectedCategory && <DynamicForm fields={selectedCategory.fields} />}

                <Switch
                  label="Urgent / Same-day requirement"
                  description="Prioritize providers with immediate availability"
                  checked={formData.urgent}
                  onChange={(v) => setFormData((f) => ({ ...f, urgent: v }))}
                />

                <FileUpload label="Site Photos (Optional)" files={photos} onChange={setPhotos} />

                <div className="flex justify-between pt-2">
                  <Button variant="outline" onClick={prev} leftIcon={ArrowLeft}>
                    Back
                  </Button>
                  <Button type="submit" rightIcon={ArrowRight}>
                    Continue
                  </Button>
                </div>
              </form>
            </FormProvider>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-[var(--text)]">Service Address</h2>
              {addresses.length > 0 && (
                <Select
                  label="Saved Addresses"
                  placeholder="Select a saved address or enter below"
                  value={formData.selectedAddressId}
                  options={addresses.map((a) => ({ value: a.id, label: `${a.label} — ${a.line1}, ${a.city}` }))}
                  onChange={(e) => setFormData((f) => ({ ...f, selectedAddressId: e.target.value }))}
                />
              )}
              {!formData.selectedAddressId && (
                <div className="space-y-3">
                  <Input
                    label="Street Address"
                    placeholder="House / Flat / Building, Street"
                    value={formData.address?.line1 || ''}
                    onChange={(e) => setFormData((f) => ({ ...f, address: { ...f.address, line1: e.target.value } }))}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="City"
                      value={formData.address?.city || ''}
                      onChange={(e) => setFormData((f) => ({ ...f, address: { ...f.address, city: e.target.value } }))}
                    />
                    <Input
                      label="Pincode"
                      value={formData.address?.pincode || ''}
                      onChange={(e) => setFormData((f) => ({ ...f, address: { ...f.address, pincode: e.target.value } }))}
                    />
                  </div>
                </div>
              )}
              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={prev} leftIcon={ArrowLeft}>
                  Back
                </Button>
                <Button onClick={handleAddressNext} rightIcon={ArrowRight}>
                  Continue
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-semibold text-[var(--text)]">Preferred Date &amp; Time Slot</h2>
              <DatePicker
                label="Service Date"
                value={formData.scheduledDate}
                onChange={(e) => setFormData((f) => ({ ...f, scheduledDate: e.target.value }))}
              />
              <TimeSlotChips
                value={formData.timeSlot}
                onChange={(slot) => setFormData((f) => ({ ...f, timeSlot: slot }))}
              />
              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={prev} leftIcon={ArrowLeft}>
                  Back
                </Button>
                <Button onClick={handleScheduleNext} rightIcon={ArrowRight}>
                  Review Request
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h2 className="font-semibold text-[var(--text)]">Review &amp; Submit</h2>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-4 space-y-2.5 text-sm">
                <div className="flex justify-between"><span className="text-[var(--muted)]">Category</span><span className="font-medium">{selectedCategory?.name}</span></div>
                <div className="flex justify-between"><span className="text-[var(--muted)]">Service</span><span className="font-medium">{formData.subService}</span></div>
                <div className="flex justify-between"><span className="text-[var(--muted)]">Address</span><span className="font-medium text-right">{resolvedAddress}</span></div>
                <div className="flex justify-between"><span className="text-[var(--muted)]">Date &amp; Slot</span><span className="font-medium">{formatDate(formData.scheduledDate)} ({formData.timeSlot})</span></div>
                <div className="flex justify-between"><span className="text-[var(--muted)]">Urgency</span><span className="font-medium">{formData.urgent ? 'Same-day Priority' : 'Standard'}</span></div>
              </div>
              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={prev} leftIcon={ArrowLeft}>
                  Back
                </Button>
                <Button loading={submitting} leftIcon={CheckCircle2} onClick={handleSubmit}>
                  Submit Request
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Live Summary Panel */}
        <Card className="p-5 space-y-3 lg:sticky lg:top-6">
          <h3 className="text-sm font-semibold text-[var(--text)] border-b border-[var(--border)] pb-2">
            Live Request Summary
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-[var(--muted)]">Category</span>
              <span className="font-medium text-[var(--text)] text-right">{selectedCategory?.name || 'Not selected'}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[var(--muted)]">Sub-service</span>
              <span className="font-medium text-[var(--text)] text-right">{formData.subService || '—'}</span>
            </div>
            {formData.categoryId === 'tanker-supply' && (
              <div className="flex justify-between gap-2">
                <span className="text-[var(--muted)]">Volume</span>
                <span className="font-medium text-[var(--text)] tabular-nums">{formData.tankerLitres.toLocaleString('en-IN')} L</span>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <span className="text-[var(--muted)]">Address</span>
              <span className="font-medium text-[var(--text)] text-right truncate max-w-[160px]">{resolvedAddress || '—'}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[var(--muted)]">Schedule</span>
              <span className="font-medium text-[var(--text)] text-right">
                {formData.scheduledDate ? formatDate(formData.scheduledDate) : '—'}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
