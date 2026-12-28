import { useState } from 'react'
import { jsonAuthHeaders } from '../utils/api'
import { API_BASE } from '../config'

function loadRazorpay() {
  return new Promise<void>((resolve, reject) => {
    if ((window as any).Razorpay) return resolve()
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      reject(new Error('Could not load the payment window.'))
    }
    document.body.appendChild(script)
  })
}

async function call(path: string, body: object) {
  const res = await fetch(`${API_BASE}/api/v1/billing/${path}`, {
    method: 'POST',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.detail || 'Payment request failed.')
  return data
}

export default function BillingPage({ onBack }: { onBack: () => void }) {
  const [status, setStatus] = useState('')

  async function upgrade(plan: string) {
    setStatus('Creating order...')
    try {
      await loadRazorpay()
      const order = await call('order', { plan })
      const checkout = new (window as any).Razorpay({
        key: order.key,
        amount: order.amount,
        currency: 'INR',
        name: 'Nexus One',
        description: `${plan} plan`,
        order_id: order.order_id,
        handler: async (response: any) => {
          setStatus('Checking payment...')
          try {
            await call('verify', {
              order_id: order.order_id,
              payment_id: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            })
            setStatus(`Upgraded to ${plan}!`)
          } catch (err: any) {
            setStatus(`${err.message} If money was deducted, contact support.`)
          }
        },
        theme: { color: '#8055FF' },
      })
      checkout.open()
      setStatus('')
    } catch (err: any) {
      setStatus(err.message)
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-[#9D8CFF]/70">BILLING</p>
          <h2 className="nx-gradient-text font-display mt-1 text-3xl font-black">PLANS</h2>
        </div>
        <button onClick={onBack} className="nx-btn">← Back</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="nx-panel">
          <div className="nx-panel-glow" />
          <h3 className="text-lg font-bold text-white">Free</h3>
          <p className="mt-2 text-sm text-white/70">All modules · 20 AI calls/min</p>
          <p className="mt-4 text-3xl font-black text-white">₹0</p>
        </div>
        <div className="nx-panel border-[#8055FF]/60">
          <div className="nx-panel-glow" />
          <h3 className="text-lg font-bold text-white">Pro</h3>
          <p className="mt-2 text-sm text-white/70">Unlimited AI · priority model · PDF analysis</p>
          <p className="mt-4 text-3xl font-black text-white">
            ₹99<span className="text-sm font-normal text-white/60">/month</span>
          </p>
          <button onClick={() => upgrade('pro')} className="nx-btn-solid mt-4 w-full">
            Upgrade to Pro
          </button>
        </div>
      </div>

      {status && <p className="text-sm text-amber-300">{status}</p>}
    </section>
  )
}