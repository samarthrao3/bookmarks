# Bookmark Manager

A bookmark manager web app built with Next.js, Supabase, and Tailwind CSS. Users can sign in with Google and manage their personal bookmarks.

## Tech Stack

- **Framework**: Next.js (App Router)
- **Auth & Database**: Supabase (Google OAuth, PostgreSQL, Realtime)
- **Styling**: Tailwind CSS

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Create a `.env.local` file with:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## Challenges & Solutions

### 1. Realtime Subscriptions Not Firing

**Problem:** The UI wasn't updating when a new bookmark was added, despite setting up a Supabase Realtime subscription. No errors were thrown.

**Root Cause:** The `bookmarks` table was not added to the Supabase Realtime publication (`supabase_realtime`).

**Fix:** Running this in the Supabase SQL editor:

```sql
ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;
```

---

### 2. Realtime Updates Showing Other Users' Bookmarks

**Problem:** When any user added a bookmark, it appeared in every logged-in user's feed — a privacy bug.

**Root Cause:** The Realtime subscription had no filter, so it broadcast all `INSERT` events globally.

**Fix:** Scoping the subscription to the current user's `user_id`:

```ts
const channel = supabase
  .channel('bookmarks')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'bookmarks',
    filter: `user_id=eq.${user?.id}`,
  }, (payload) => {
    setBookmarks((prev) => [...prev, payload.new as Bookmark]);
  })
  .subscribe();
```

---

### 3. Google OAuth Redirect Failing After Deployment

**Problem:** Google OAuth worked on `localhost` but returned `Error 400: redirect_uri_mismatch` after deploying to Vercel.

**Root Cause:**
- The production URL was not added to Google Cloud Console's Authorized Redirect URIs.
- Supabase's Site URL still pointed to `http://localhost:3000`.

**Fix:**
- In **Google Cloud Console → OAuth 2.0 Credentials**, added:
  ```
  https://<your-project>.supabase.co/auth/v1/callback
  ```
- In **Supabase → Authentication → URL Configuration**, updated:
  - **Site URL** → production Vercel URL
  - **Redirect URLs** → `https://your-app.vercel.app/**`

---

### 4. User Session Lost on Page Refresh

**Problem:** Refreshing the page would log the user out.

**Root Cause:** The Supabase client wasn't distinguishing between client and server contexts in Next.js App Router, so session cookies weren't being handled correctly.

**Fix:** Using the correct client from `@supabase/ssr` depending on context:
- **Client components** → `createBrowserClient`
- **Server components / middleware** → `createServerClient` with cookie handling

And ensuring `middleware.ts` refreshes the session on every request to keep the auth token cookie valid.
