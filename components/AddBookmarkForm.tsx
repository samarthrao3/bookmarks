'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'

interface Props {
    onAdd: () => void
}

export default function AddBookmarkForm({ onAdd }: Props) {
    const [title, setTitle] = useState('')
    const [url, setUrl] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError('')

        // Basic URL validation
        let finalUrl = url.trim()
        if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
            finalUrl = 'https://' + finalUrl
        }

        setLoading(true)
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            setError('Not logged in.')
            setLoading(false)
            return
        }

        const { error: insertError } = await supabase.from('bookmarks').insert({
            title: title.trim(),
            url: finalUrl,
            user_id: user.id,
        })

        setLoading(false)

        if (insertError) {
            setError(insertError.message)
        } else {
            setTitle('')
            setUrl('')
            onAdd()
        }
    }

    return (
        <form onSubmit={handleSubmit} className="add-form">
            <h2 className="form-title">Add a Bookmark</h2>
            <div className="form-fields">
                <input
                    className="form-input"
                    type="text"
                    placeholder="Title"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    required
                />
                <input
                    className="form-input"
                    type="text"
                    placeholder="URL (e.g. google.com)"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    required
                />
                <button type="submit" className="add-btn" disabled={loading}>
                    {loading ? <span className="spinner" /> : 'Add Bookmark'}
                </button>
            </div>
            {error && <p className="form-error">{error}</p>}
        </form>
    )
}
