export async function requestPosts(idToken, draft) {
  const headers = { Authorization: `Bearer ${idToken}` }
  const options = draft
    ? { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(draft) }
    : { headers }
  const response = await fetch('/api/v1/posts', options)
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    throw new Error(data?.error || `Không thể xử lý bài đăng (HTTP ${response.status}).`)
  }
  return data
}

export function mergePostsById(feed, posts) {
  for (const post of posts) {
    const id = post._id ?? post.id
    if (typeof id === 'string' && id) feed.set(id, post)
  }
}

export function showPosts(container, posts) {
  const articles = posts.map((post) => {
    const article = document.createElement('article')
    const title = document.createElement('h3')
    const content = document.createElement('p')
    title.textContent = post.title
    content.textContent = post.content
    article.append(title, content)
    if (post.imageUrl) {
      const image = document.createElement('img')
      image.alt = `Ảnh của bài ${post.title}`
      image.src = post.imageUrl
      article.append(image)
    }
    return article
  })
  container.replaceChildren(...articles)
}
