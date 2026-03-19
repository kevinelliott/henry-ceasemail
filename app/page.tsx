import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <nav className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">C</div>
            <span className="font-semibold text-lg">CeaseMail</span>
          </div>
          <Link
            href="/create"
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Generate Letter
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 py-24 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-blue-950 border border-blue-800 text-blue-300 text-sm px-4 py-2 rounded-full mb-8">
            <span className="w-2 h-2 bg-blue-400 rounded-full inline-block"></span>
            Attorney-reviewed templates &bull; State-specific citations
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Professional Cease &amp; Desist
            <span className="text-blue-400 block">Letters in Minutes</span>
          </h1>
          <p className="text-xl text-gray-400 mb-4 max-w-2xl mx-auto">
            No lawyer required. Get a legally-formatted cease &amp; desist letter with state-specific citations delivered instantly as a PDF.
          </p>
          <p className="text-3xl font-bold text-white mb-10">
            <span className="text-blue-400">$29</span> per letter
          </p>
          <Link
            href="/create"
            className="inline-block bg-blue-600 hover:bg-blue-500 text-white px-10 py-4 rounded-xl text-lg font-semibold transition-colors shadow-lg shadow-blue-900/40"
          >
            Generate Your Letter &rarr;
          </Link>
          <p className="text-gray-500 text-sm mt-4">Instant PDF download after payment</p>
        </div>
      </section>

      {/* Trust Signals */}
      <section className="px-6 py-12 border-y border-gray-800">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold text-blue-400 mb-2">10,000+</div>
            <div className="text-gray-400">Letters Generated</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-blue-400 mb-2">50</div>
            <div className="text-gray-400">State-Specific Citations</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-blue-400 mb-2">Instant</div>
            <div className="text-gray-400">PDF Download</div>
          </div>
        </div>
      </section>

      {/* Letter Types */}
      <section className="px-6 py-20">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">What type of letter do you need?</h2>
          <p className="text-gray-400 text-center mb-12">Choose from 6 professionally crafted letter types</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { icon: '🛡️', title: 'Harassment', desc: 'Stop unwanted contact, stalking, or intimidation' },
              { icon: '⚖️', title: 'IP Infringement', desc: 'Protect trademarks, copyrights, and trade secrets' },
              { icon: '💰', title: 'Debt Collection', desc: 'Stop illegal debt collection practices' },
              { icon: '📢', title: 'Defamation', desc: 'Demand removal of false and damaging statements' },
              { icon: '🏠', title: 'Trespass', desc: 'Prohibit unauthorized entry to your property' },
              { icon: '📋', title: 'Contract Breach', desc: 'Demand performance or damages for breach' },
            ].map((type) => (
              <div key={type.title} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-blue-700 transition-colors">
                <div className="text-3xl mb-3">{type.icon}</div>
                <h3 className="font-semibold mb-1">{type.title}</h3>
                <p className="text-gray-400 text-sm">{type.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-6 py-20 bg-gray-900">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">How it works</h2>
          <p className="text-gray-400 text-center mb-12">Get your letter in 3 simple steps</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '1', title: 'Choose your letter type', desc: 'Select from harassment, IP, debt, defamation, trespass, or contract breach.' },
              { step: '2', title: 'Enter your details', desc: 'Fill in sender and recipient information, describe the situation.' },
              { step: '3', title: 'Pay &amp; Download', desc: 'Securely pay $29 via Stripe and instantly download your PDF.' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm" dangerouslySetInnerHTML={{ __html: item.desc }}></p>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link
              href="/create"
              className="inline-block bg-blue-600 hover:bg-blue-500 text-white px-10 py-4 rounded-xl text-lg font-semibold transition-colors"
            >
              Start Now &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Simple pricing</h2>
          <p className="text-gray-400 text-center mb-12">No subscriptions required. Pay only for what you need.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Single */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
              <h3 className="text-lg font-semibold mb-1">Single Letter</h3>
              <p className="text-gray-400 text-sm mb-6">Perfect for one-time needs</p>
              <div className="text-4xl font-bold mb-6">$29</div>
              <ul className="space-y-3 text-sm text-gray-300 mb-8">
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> 1 cease &amp; desist letter</li>
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> State-specific citations</li>
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> Instant PDF download</li>
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> Formal letterhead</li>
              </ul>
              <Link href="/create" className="block text-center bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Get Started
              </Link>
            </div>
            {/* 3-Pack */}
            <div className="bg-blue-950 border-2 border-blue-600 rounded-2xl p-8 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs px-3 py-1 rounded-full font-medium whitespace-nowrap">
                BEST VALUE
              </div>
              <h3 className="text-lg font-semibold mb-1">3-Letter Pack</h3>
              <p className="text-gray-400 text-sm mb-6">Save $18 on three letters</p>
              <div className="text-4xl font-bold mb-1">$69</div>
              <p className="text-gray-400 text-sm mb-6">$23/letter</p>
              <ul className="space-y-3 text-sm text-gray-300 mb-8">
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> 3 cease &amp; desist letters</li>
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> State-specific citations</li>
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> Instant PDF download</li>
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> Formal letterhead</li>
              </ul>
              <Link href="/create" className="block text-center bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Get 3-Pack
              </Link>
            </div>
            {/* Unlimited */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
              <h3 className="text-lg font-semibold mb-1">Unlimited</h3>
              <p className="text-gray-400 text-sm mb-6">For frequent use</p>
              <div className="text-4xl font-bold mb-1">$19</div>
              <p className="text-gray-400 text-sm mb-6">per month</p>
              <ul className="space-y-3 text-sm text-gray-300 mb-8">
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> Unlimited letters/month</li>
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> State-specific citations</li>
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> Instant PDF download</li>
                <li className="flex items-center gap-2"><span className="text-green-400">&#10003;</span> Priority support</li>
              </ul>
              <Link href="/create" className="block text-center border border-gray-700 hover:border-gray-500 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Subscribe
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center font-bold text-xs">C</div>
            <span className="font-semibold">CeaseMail</span>
          </div>
          <p className="text-gray-500 text-sm max-w-2xl mb-4">
            <strong className="text-gray-400">Legal Disclaimer:</strong> CeaseMail provides document templates for informational purposes only.
            The letters generated are not legal advice and do not create an attorney-client relationship.
            For complex legal matters, please consult a licensed attorney in your jurisdiction.
          </p>
          <p className="text-gray-600 text-xs">
            &copy; {new Date().getFullYear()} CeaseMail. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
