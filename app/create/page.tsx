'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { US_STATES, LetterType } from '@/src/lib/state-laws'

interface SenderInfo {
  name: string
  address: string
  city: string
  state: string
  zip: string
  email: string
  phone: string
}

interface RecipientInfo {
  name: string
  address: string
  city: string
  state: string
  zip: string
}

interface WizardData {
  letterType: LetterType | ''
  senderInfo: SenderInfo
  recipientInfo: RecipientInfo
  details: string
  incidentDate: string
  deadlineDays: number
}

const LETTER_TYPES: { type: LetterType; icon: string; title: string; desc: string }[] = [
  { type: 'harassment', icon: '🛡️', title: 'Harassment', desc: 'Stop unwanted contact, stalking, or intimidation' },
  { type: 'ip', icon: '⚖️', title: 'IP Infringement', desc: 'Protect trademarks, copyrights, and trade secrets' },
  { type: 'debt', icon: '💰', title: 'Debt Collection', desc: 'Stop illegal debt collection practices' },
  { type: 'defamation', icon: '📢', title: 'Defamation', desc: 'Demand removal of false and damaging statements' },
  { type: 'trespass', icon: '🏠', title: 'Trespass', desc: 'Prohibit unauthorized entry to your property' },
  { type: 'contract', icon: '📋', title: 'Contract Breach', desc: 'Demand performance or damages for breach' },
]

const EMPTY_SENDER: SenderInfo = { name: '', address: '', city: '', state: '', zip: '', email: '', phone: '' }
const EMPTY_RECIPIENT: RecipientInfo = { name: '', address: '', city: '', state: '', zip: '' }

const INITIAL_DATA: WizardData = {
  letterType: '',
  senderInfo: EMPTY_SENDER,
  recipientInfo: EMPTY_RECIPIENT,
  details: '',
  incidentDate: '',
  deadlineDays: 14,
}

const STORAGE_KEY = 'ceasemail_wizard'

const STEP_LABELS = ['Letter Type', 'Your Info', 'Recipient Info', 'Details', 'Review & Pay']

export default function CreatePage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [data, setData] = useState<WizardData>(INITIAL_DATA)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) setData(JSON.parse(saved))
    } catch {}
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {}
  }, [data])

  function validateStep(): boolean {
    const errs: Record<string, string> = {}
    if (step === 1) {
      if (!data.letterType) errs.letterType = 'Please select a letter type'
    }
    if (step === 2) {
      if (!data.senderInfo.name.trim()) errs.senderName = 'Name is required'
      if (!data.senderInfo.address.trim()) errs.senderAddress = 'Address is required'
      if (!data.senderInfo.city.trim()) errs.senderCity = 'City is required'
      if (!data.senderInfo.state) errs.senderState = 'State is required'
      if (!data.senderInfo.zip.trim()) errs.senderZip = 'ZIP is required'
      if (!data.senderInfo.email.trim()) errs.senderEmail = 'Email is required'
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.senderInfo.email)) errs.senderEmail = 'Invalid email'
    }
    if (step === 3) {
      if (!data.recipientInfo.name.trim()) errs.recipientName = 'Name is required'
      if (!data.recipientInfo.address.trim()) errs.recipientAddress = 'Address is required'
      if (!data.recipientInfo.city.trim()) errs.recipientCity = 'City is required'
      if (!data.recipientInfo.state) errs.recipientState = 'State is required'
      if (!data.recipientInfo.zip.trim()) errs.recipientZip = 'ZIP is required'
    }
    if (step === 4) {
      if (!data.details.trim()) errs.details = 'Please describe the situation'
      if (data.details.trim().length < 20) errs.details = 'Please provide more detail (at least 20 characters)'
      if (!data.incidentDate) errs.incidentDate = 'Incident date is required'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function next() {
    if (validateStep()) setStep((s) => Math.min(s + 1, 5))
  }

  function back() {
    setErrors({})
    setStep((s) => Math.max(s - 1, 1))
  }

  async function handleCheckout() {
    if (!validateStep()) return
    setLoading(true)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (json.url) {
        localStorage.removeItem(STORAGE_KEY)
        window.location.href = json.url
      } else {
        alert(json.error || 'Failed to create checkout session')
      }
    } catch (e) {
      alert('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const letterTypeLabel = LETTER_TYPES.find((t) => t.type === data.letterType)

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <nav className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <a href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">C</div>
            <span className="font-semibold text-lg">CeaseMail</span>
          </a>
          <span className="text-gray-400 text-sm">Step {step} of 5</span>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-10">
        {/* Progress Bar */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-3">
            {STEP_LABELS.map((label, i) => (
              <div key={label} className="flex flex-col items-center flex-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold mb-1 ${
                    i + 1 < step
                      ? 'bg-blue-600 text-white'
                      : i + 1 === step
                      ? 'bg-blue-600 text-white ring-4 ring-blue-900'
                      : 'bg-gray-800 text-gray-500'
                  }`}
                >
                  {i + 1 < step ? '✓' : i + 1}
                </div>
                <span className={`text-xs hidden md:block ${i + 1 === step ? 'text-white' : 'text-gray-500'}`}>
                  {label}
                </span>
              </div>
            ))}
          </div>
          <div className="h-1 bg-gray-800 rounded-full">
            <div
              className="h-1 bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${((step - 1) / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1: Letter Type */}
        {step === 1 && (
          <div>
            <h2 className="text-2xl font-bold mb-2">Select Letter Type</h2>
            <p className="text-gray-400 mb-8">Choose the type of cease &amp; desist letter you need</p>
            {errors.letterType && <p className="text-red-400 text-sm mb-4">{errors.letterType}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {LETTER_TYPES.map((t) => (
                <button
                  key={t.type}
                  onClick={() => setData((d) => ({ ...d, letterType: t.type }))}
                  className={`text-left p-5 rounded-xl border-2 transition-all ${
                    data.letterType === t.type
                      ? 'border-blue-500 bg-blue-950'
                      : 'border-gray-800 bg-gray-900 hover:border-gray-600'
                  }`}
                >
                  <div className="text-3xl mb-3">{t.icon}</div>
                  <div className="font-semibold mb-1">{t.title}</div>
                  <div className="text-gray-400 text-sm">{t.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Sender Info */}
        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold mb-2">Your Information</h2>
            <p className="text-gray-400 mb-8">This will appear as the sender on the letter</p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name / Company Name *</label>
                <input
                  type="text"
                  value={data.senderInfo.name}
                  onChange={(e) => setData((d) => ({ ...d, senderInfo: { ...d.senderInfo, name: e.target.value } }))}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  placeholder="John Smith"
                />
                {errors.senderName && <p className="text-red-400 text-xs mt-1">{errors.senderName}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Street Address *</label>
                <input
                  type="text"
                  value={data.senderInfo.address}
                  onChange={(e) => setData((d) => ({ ...d, senderInfo: { ...d.senderInfo, address: e.target.value } }))}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  placeholder="123 Main Street"
                />
                {errors.senderAddress && <p className="text-red-400 text-xs mt-1">{errors.senderAddress}</p>}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-sm font-medium mb-1">City *</label>
                  <input
                    type="text"
                    value={data.senderInfo.city}
                    onChange={(e) => setData((d) => ({ ...d, senderInfo: { ...d.senderInfo, city: e.target.value } }))}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    placeholder="New York"
                  />
                  {errors.senderCity && <p className="text-red-400 text-xs mt-1">{errors.senderCity}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">State *</label>
                  <select
                    value={data.senderInfo.state}
                    onChange={(e) => setData((d) => ({ ...d, senderInfo: { ...d.senderInfo, state: e.target.value } }))}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Select</option>
                    {US_STATES.map((s) => (
                      <option key={s.code} value={s.code}>{s.code}</option>
                    ))}
                  </select>
                  {errors.senderState && <p className="text-red-400 text-xs mt-1">{errors.senderState}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">ZIP *</label>
                  <input
                    type="text"
                    value={data.senderInfo.zip}
                    onChange={(e) => setData((d) => ({ ...d, senderInfo: { ...d.senderInfo, zip: e.target.value } }))}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    placeholder="10001"
                  />
                  {errors.senderZip && <p className="text-red-400 text-xs mt-1">{errors.senderZip}</p>}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Email Address *</label>
                  <input
                    type="email"
                    value={data.senderInfo.email}
                    onChange={(e) => setData((d) => ({ ...d, senderInfo: { ...d.senderInfo, email: e.target.value } }))}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    placeholder="john@example.com"
                  />
                  {errors.senderEmail && <p className="text-red-400 text-xs mt-1">{errors.senderEmail}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={data.senderInfo.phone}
                    onChange={(e) => setData((d) => ({ ...d, senderInfo: { ...d.senderInfo, phone: e.target.value } }))}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    placeholder="(555) 123-4567"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Recipient Info */}
        {step === 3 && (
          <div>
            <h2 className="text-2xl font-bold mb-2">Recipient Information</h2>
            <p className="text-gray-400 mb-8">Who will receive this letter?</p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name / Company Name *</label>
                <input
                  type="text"
                  value={data.recipientInfo.name}
                  onChange={(e) => setData((d) => ({ ...d, recipientInfo: { ...d.recipientInfo, name: e.target.value } }))}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  placeholder="Jane Doe or Acme Corp"
                />
                {errors.recipientName && <p className="text-red-400 text-xs mt-1">{errors.recipientName}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Street Address *</label>
                <input
                  type="text"
                  value={data.recipientInfo.address}
                  onChange={(e) => setData((d) => ({ ...d, recipientInfo: { ...d.recipientInfo, address: e.target.value } }))}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  placeholder="456 Other Street"
                />
                {errors.recipientAddress && <p className="text-red-400 text-xs mt-1">{errors.recipientAddress}</p>}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-sm font-medium mb-1">City *</label>
                  <input
                    type="text"
                    value={data.recipientInfo.city}
                    onChange={(e) => setData((d) => ({ ...d, recipientInfo: { ...d.recipientInfo, city: e.target.value } }))}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    placeholder="Los Angeles"
                  />
                  {errors.recipientCity && <p className="text-red-400 text-xs mt-1">{errors.recipientCity}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">State *</label>
                  <select
                    value={data.recipientInfo.state}
                    onChange={(e) => setData((d) => ({ ...d, recipientInfo: { ...d.recipientInfo, state: e.target.value } }))}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Select</option>
                    {US_STATES.map((s) => (
                      <option key={s.code} value={s.code}>{s.code}</option>
                    ))}
                  </select>
                  {errors.recipientState && <p className="text-red-400 text-xs mt-1">{errors.recipientState}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">ZIP *</label>
                  <input
                    type="text"
                    value={data.recipientInfo.zip}
                    onChange={(e) => setData((d) => ({ ...d, recipientInfo: { ...d.recipientInfo, zip: e.target.value } }))}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    placeholder="90001"
                  />
                  {errors.recipientZip && <p className="text-red-400 text-xs mt-1">{errors.recipientZip}</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Details */}
        {step === 4 && (
          <div>
            <h2 className="text-2xl font-bold mb-2">Describe the Situation</h2>
            <p className="text-gray-400 mb-8">Provide details about the incident and what you are demanding</p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Situation Details *</label>
                <textarea
                  value={data.details}
                  onChange={(e) => setData((d) => ({ ...d, details: e.target.value }))}
                  rows={6}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
                  placeholder="Describe what happened, when it started, specific incidents, and what you are demanding they stop or do..."
                />
                {errors.details && <p className="text-red-400 text-xs mt-1">{errors.details}</p>}
                <p className="text-gray-500 text-xs mt-1">{data.details.length} characters</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date of Incident / When Issue Started *</label>
                <input
                  type="date"
                  value={data.incidentDate}
                  onChange={(e) => setData((d) => ({ ...d, incidentDate: e.target.value }))}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                />
                {errors.incidentDate && <p className="text-red-400 text-xs mt-1">{errors.incidentDate}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Response Deadline</label>
                <select
                  value={data.deadlineDays}
                  onChange={(e) => setData((d) => ({ ...d, deadlineDays: Number(e.target.value) }))}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value={7}>7 days</option>
                  <option value={14}>14 days (recommended)</option>
                  <option value={30}>30 days</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Review */}
        {step === 5 && (
          <div>
            <h2 className="text-2xl font-bold mb-2">Review &amp; Pay</h2>
            <p className="text-gray-400 mb-8">Review your letter details before generating</p>

            <div className="space-y-4 mb-8">
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <h3 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wide">Letter Type</h3>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{letterTypeLabel?.icon}</span>
                  <div>
                    <div className="font-semibold">{letterTypeLabel?.title}</div>
                    <div className="text-gray-400 text-sm">{letterTypeLabel?.desc}</div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <h3 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wide">From (Sender)</h3>
                <p className="font-semibold">{data.senderInfo.name}</p>
                <p className="text-gray-300 text-sm">{data.senderInfo.address}</p>
                <p className="text-gray-300 text-sm">{data.senderInfo.city}, {data.senderInfo.state} {data.senderInfo.zip}</p>
                <p className="text-gray-400 text-sm mt-1">{data.senderInfo.email}</p>
                {data.senderInfo.phone && <p className="text-gray-400 text-sm">{data.senderInfo.phone}</p>}
              </div>

              <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <h3 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wide">To (Recipient)</h3>
                <p className="font-semibold">{data.recipientInfo.name}</p>
                <p className="text-gray-300 text-sm">{data.recipientInfo.address}</p>
                <p className="text-gray-300 text-sm">{data.recipientInfo.city}, {data.recipientInfo.state} {data.recipientInfo.zip}</p>
              </div>

              <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <h3 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wide">Situation Details</h3>
                <p className="text-gray-300 text-sm whitespace-pre-wrap">{data.details}</p>
                <div className="mt-3 pt-3 border-t border-gray-800 flex gap-6 text-sm">
                  <span className="text-gray-400">Incident date: <span className="text-white">{data.incidentDate}</span></span>
                  <span className="text-gray-400">Deadline: <span className="text-white">{data.deadlineDays} days</span></span>
                </div>
              </div>
            </div>

            <div className="bg-blue-950 border border-blue-800 rounded-xl p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <span className="font-semibold text-lg">Cease &amp; Desist Letter</span>
                <span className="text-2xl font-bold text-blue-400">$29.00</span>
              </div>
              <ul className="text-sm text-gray-300 space-y-1 mb-4">
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> State-specific legal citations ({data.senderInfo.state || 'your state'})</li>
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> Professional PDF letterhead</li>
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> Formal legal demand language</li>
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> Instant download after payment</li>
              </ul>
              <button
                onClick={handleCheckout}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-xl font-semibold text-lg transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Redirecting to checkout...
                  </>
                ) : (
                  <>Generate &amp; Download &mdash; $29</>
                )}
              </button>
              <p className="text-gray-500 text-xs text-center mt-3">Secured by Stripe &bull; No lawyer required</p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          {step > 1 ? (
            <button
              onClick={back}
              className="px-6 py-3 border border-gray-700 hover:border-gray-500 rounded-lg text-gray-300 font-medium transition-colors"
            >
              &larr; Back
            </button>
          ) : (
            <a href="/" className="px-6 py-3 border border-gray-700 hover:border-gray-500 rounded-lg text-gray-300 font-medium transition-colors">
              &larr; Home
            </a>
          )}
          {step < 5 && (
            <button
              onClick={next}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg text-white font-semibold transition-colors"
            >
              Continue &rarr;
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
