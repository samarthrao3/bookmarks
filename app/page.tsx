import { createClient } from '@/utils/supabase/server'
import LoginPage from '@/components/LoginPage'
import BookmarkDashboard from '@/components/BookmarkDashboard'

export default async function Home() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return <LoginPage />
  }

  return <BookmarkDashboard userEmail={user.email ?? ''} />
}
