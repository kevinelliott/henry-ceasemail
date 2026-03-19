import { supabaseAdmin } from '@/src/lib/supabase'
import DownloadButton from './DownloadButton'

interface Props {
  params: { id: string }
  searchParams: { session_id?: string }
}

export default async function LetterPage({ params, searchParams }: Props) {
  const { data: letter } = await supabaseAdmin
    .from('letters')
    .select('id, payment_status, letter_type, created_at, sender_info, recipient_info')
    .eq('id', params.id)
    .single()

  if (!letter) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center px-6">
        <div className="text-center">
          <div className="text-6xl mb-4">404</div>
          <h1 className="text-2xl font-bold mb-2">Letter Not Found</h1>
          <p className="text-gray-400 mb-6">This letter does not exist or may have been removed.</p>
          <a href="/" className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg font-medium transition-colors">
            Go Home
          </a>
        </div>
      </div>
    )
  }

  const sender = letter.sender_info as any
  const recipient = letter.recipient_info as any
  const letterTypeLabels: Record<string, string> = {
    harassment: 'Harassment',
    ip: 'IP Infringement',
    debt: 'Debt Collection',
    defamation: 'Defamation',
    trespass: 'Trespass',
    contract: 'Contract Breach',
  }

  const isPaid = letter.payment_status === 'paid'

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <nav className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <a href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">C</div>
            <span className="font-semibold text-lg">CeaseMail</span>
          </a>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-16">
        {isPaid ? (
          <div className="text-center">
            <div className="w-20 h-20 bg-green-900 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
              ✓
            </div>
            <h1 className="text-3xl font-bold mb-2">Payment Confirmed!</h1>
            <p className="text-gray-400 mb-10">Your cease &amp; desist letter is ready to download.</p>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 mb-8 text-left">
              <h2 className="font-semibold text-lg mb-6">Letter Summary</h2>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-400">Letter Type</span>
                  <span className="font-medium">{letterTypeLabels[letter.letter_type] || letter.letter_type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">From</span>
                  <span className="font-medium">{sender?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">To</span>
                  <span className="font-medium">{recipient?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">State</span>
                  <span className="font-medium">{sender?.state}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Generated</span>
                  <span className="font-medium">{new Date(letter.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <DownloadButton letterId={letter.id} />

            <div className="mt-8 bg-blue-950 border border-blue-800 rounded-xl p-5 text-left">
              <h3 className="font-semibold mb-2 text-blue-300">Next Steps</h3>
              <ul className="text-sm text-gray-300 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-0.5">1.</span>
                  Download and save your PDF letter
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-0.5">2.</span>
                  Sign the letter in the signature block
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-0.5">3.</span>
                  Send via certified mail with return receipt requested
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-0.5">4.</span>
                  Keep a copy and the mailing receipt for your records
                </li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="w-20 h-20 bg-yellow-900 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
              ⏳
            </div>
            <h1 className="text-3xl font-bold mb-2">Payment Processing</h1>
            <p className="text-gray-400 mb-6">
              Your payment is being processed. This usually takes just a moment.
            </p>
            <p className="text-gray-500 text-sm mb-8">
              Please refresh this page in a few seconds. If you continue to see this message after completing payment,
              please contact support with your order ID:
            </p>
            <div className="bg-gray-900 border border-gray-800 rounded-lg px-4 py-3 font-mono text-sm mb-8">
              {letter.id}
            </div>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-lg font-medium transition-colors"
            >
              Refresh Page
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
