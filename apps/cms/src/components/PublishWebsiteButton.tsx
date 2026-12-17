'use client'
import React, { useState } from 'react'

/** Publishing the website is explicit and includes all saved published CMS changes. */
export function PublishWebsiteButton() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function publish() {
    setBusy(true); setMessage('Preparing the website update…')
    try {
      const response = await fetch('/api/help-pages/publish-website', { method: 'POST', credentials: 'same-origin' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Website publication could not be confirmed.')
      setMessage(result.status === 'already-running' ? 'A website update is already running.' : 'Website update started. It may take several minutes to go live.')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Website publication could not be confirmed.') }
    finally { setBusy(false) }
  }
  return <div><p>First publish your article above. This updates the website with all saved, published CMS changes.</p><button className="btn btn--style-primary" type="button" disabled={busy} onClick={publish}>{busy ? 'Starting website update…' : 'Publish website'}</button><p role="status">{message}</p></div>
}
