import { useState } from 'react'
import { jsonAuthHeaders } from '../utils/api'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export default function BillingPage({ onBack }: { onBack: () => void }) {
  const [status, setStatus] = useState('')

  async function upgrade(plan: string, amount: number) {
    setStatus('Creating order...')
    const r = await fetch(`${API_BASE}/api/v1/billing/order`, {
      method: 'POST',
      headers: jsonAuthHeaders(),
      body: JSON.stringify({ plan, amount }),
    })
    if (!r.ok) {
      setStatus('Payments are not configured yet.')
      return
    }
    const order = await r.json()
    const options = {
      key: order.key,
      amount: order.amount,
      currency: 'INR',
      name: 'Nexus One',
      description: `${plan} plan`,
      order_id: order.order_id,
      handler: async (response: any) => {
        const v = await fetch(`${API_BASE}/api/v1/billing/verify`, {
          method: 'POST',
          headers: jsonAuthHeaders(),
          body: JSON.stringify({
            order_id: order.order_id,
            payment_id: response.razorpay_payment_id,
            signature: response.razorpay_signature,
            plan,
          }),
        })
        setStatus(v.ok ? `Upgraded to ${plan}!` : 'Verification failed.')
      },
      theme: { color: '#8055FF' },
    }
    // @ts-ignore
    const rz = new window.Razorpay(options)
    rz.open()
    setStatus('')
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
          <button onClick={() => upgrade('pro', 9900)} className="nx-btn-solid mt-4 w-full">
            Upgrade to Pro
          </button>
        </div>
      </div>

      {status && <p className="text-sm text-amber-300">{status}</p>}
    </section>
  )
}