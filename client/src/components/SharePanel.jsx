import { useRef, useState } from 'react'

export default function SharePanel({ url, title, heading = 'Share this product' }) {
  const [copied, setCopied] = useState(false)
  const inputRef = useRef(null)

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: select the text so the user can copy it by hand
      inputRef.current?.select()
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title, text: title, url })
    } catch {
      // The user closed the share menu: nothing to do
    }
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`

  const buttonClass = 'border rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-50'

  return (
    <div className="space-y-3">
      <h2 className="font-semibold">{heading}</h2>

      <div className="flex gap-2">
        <input
          ref={inputRef}
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
          className="flex-1 min-w-0 border rounded-lg px-3 py-2 text-sm bg-gray-50"
        />
        <button onClick={copyLink} className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium">
          {copied ? 'Copied!' : 'Copy link'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {canNativeShare && (
          <button onClick={nativeShare} className={buttonClass}>
            Share...
          </button>
        )}
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={buttonClass}>
          WhatsApp
        </a>
        <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={buttonClass}>
          Telegram
        </a>
      </div>
    </div>
  )
}

