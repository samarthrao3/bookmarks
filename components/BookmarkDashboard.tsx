'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import AddBookmarkForm from './AddBookmarkForm'

interface Bookmark {
    id: string
    title: string
    url: string
    created_at: string
}

interface Props {
    userEmail: string
}

export default function BookmarkDashboard({ userEmail }: Props) {
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
    const [loading, setLoading] = useState(true)
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const supabase = createClient()

    const fetchBookmarks = async () => {
        const { data } = await supabase
            .from('bookmarks')
            .select('*')
            .order('created_at', { ascending: false })
        setBookmarks(data ?? [])
        setLoading(false)
    }

    useEffect(() => {
        fetchBookmarks()

        // Realtime subscription
        const channel = supabase
            .channel('bookmarks-realtime')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'bookmarks' },
                () => {
                    fetchBookmarks()
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [fetchBookmarks, supabase])

    async function handleDelete(id: string) {
        setDeletingId(id)
        await supabase.from('bookmarks').delete().eq('id', id)
        setDeletingId(null)
    }

    async function handleSignOut() {
        await supabase.auth.signOut()
        window.location.reload()
    }

    return (
        <div className="dashboard">
            {/* Header */}
            <header className="header">
                <div className="header-inner">
                    <span className="header-logo">🔖 Bookmark Manager</span>
                    <div className="header-right">
                        <span className="header-email">{userEmail}</span>
                        <button onClick={handleSignOut} className="signout-btn">
                            Sign Out
                        </button>
                    </div>
                </div>
            </header>

            <main className="main">
                {/* Add form */}
                <AddBookmarkForm onAdd={fetchBookmarks} />

                {/* Bookmark list */}
                <section className="list-section">
                    <h2 className="list-title">
                        Your Bookmarks
                        {!loading && (
                            <span className="bookmark-count">{bookmarks.length}</span>
                        )}
                    </h2>

                    {loading ? (
                        <div className="loading-state">
                            <span className="spinner large" />
                            <p>Loading bookmarks…</p>
                        </div>
                    ) : bookmarks.length === 0 ? (
                        <div className="empty-state">
                            <span className="empty-icon">📭</span>
                            <p>No bookmarks yet. Add your first one above!</p>
                        </div>
                    ) : (
                        <ul className="bookmark-list">
                            {bookmarks.map(bm => (
                                <li key={bm.id} className="bookmark-item">
                                    <div className="bookmark-info">
                                        <a
                                            href={bm.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="bookmark-title"
                                        >
                                            {bm.title}
                                        </a>
                                        <span className="bookmark-url">{bm.url}</span>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(bm.id)}
                                        className="delete-btn"
                                        disabled={deletingId === bm.id}
                                        aria-label="Delete bookmark"
                                    >
                                        {deletingId === bm.id ? (
                                            <span className="spinner small" />
                                        ) : (
                                            '✕'
                                        )}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </main>
        </div>
    )
}
