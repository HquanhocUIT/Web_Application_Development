import { initializeApp } from 'firebase/app'
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { requestPosts, showPosts } from './posts.js'
import { uploadAttachment } from './upload.js'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const sessionStatus = document.getElementById('session-status')
const signInForm = document.getElementById('sign-in')
const signInError = document.getElementById('sign-in-error')
const signOutButton = document.getElementById('sign-out')
const sessionError = document.getElementById('session-error')
const workspace = document.getElementById('workspace')
const postForm = document.getElementById('post-form')
const postFields = postForm.querySelector('fieldset')
const uploadStatus = document.getElementById('upload-status')
const uploadError = document.getElementById('upload-error')
const postsList = document.getElementById('posts-list')
const postsError = document.getElementById('posts-error')
const attachmentInput = document.getElementById('attachment')
const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

function showError(element, message = '') {
  element.textContent = message
  element.hidden = !message
}

function start(auth) {
  const published = new Map()
  let uploaded = null

  function renderPosts() {
    const sorted = [...published.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    showPosts(postsList, sorted)
  }

  onAuthStateChanged(auth, async (user) => {
    sessionStatus.textContent = user ? '' : 'Đăng nhập bằng tài khoản Firebase của Lab 6 để tiếp tục.'
    signInForm.hidden = Boolean(user)
    workspace.hidden = !user
    postForm.reset()
    uploaded = null
    published.clear()
    renderPosts()
    uploadStatus.textContent = ''
    showError(uploadError)
    showError(postsError)
    if (!user) return

    try {
      const posts = await requestPosts(await user.getIdToken())
      if (auth.currentUser?.uid !== user.uid) return
      for (const post of posts) published.set(post.id, post)
      renderPosts()
    } catch (error) {
      if (auth.currentUser?.uid === user.uid) showError(postsError, error.message)
    }
  })

  attachmentInput.addEventListener('change', () => { uploaded = null })

  signInForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    const button = signInForm.querySelector('button[type="submit"]')
    if (button.disabled) return

    button.disabled = true
    showError(signInError)
    const credentials = new FormData(signInForm)
    try {
      await signInWithEmailAndPassword(auth, credentials.get('email'), credentials.get('password'))
      signInForm.reset()
    } catch {
      showError(signInError, 'Đăng nhập thất bại. Kiểm tra email và mật khẩu rồi thử lại.')
    } finally {
      button.disabled = false
    }
  })

  signOutButton.addEventListener('click', async () => {
    showError(sessionError)
    try {
      await signOut(auth)
    } catch {
      showError(sessionError, 'Không thể đăng xuất. Vui lòng thử lại.')
    }
  })

  postForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    const button = postForm.querySelector('button[type="submit"]')
    if (button.disabled) return

    const user = auth.currentUser
    const form = new FormData(postForm)
    const file = attachmentInput.files[0]
    if (!user || !file?.size || !imageTypes.has(file.type)) {
      showError(uploadError, 'Cần đăng nhập và chọn ảnh JPEG, PNG hoặc WebP để tiếp tục.')
      return
    }
    const title = form.get('title').trim()
    const content = form.get('content').trim()
    if (!title || !content) {
      showError(uploadError, 'Nhập tiêu đề và nội dung bài đăng.')
      return
    }

    button.disabled = true
    postFields.disabled = true
    signOutButton.disabled = true
    showError(uploadError)
    let saving = false
    try {
      const token = await user.getIdToken()
      if (uploaded?.file !== file) {
        uploadStatus.textContent = 'Đang lấy chữ ký tải ảnh…'
        const imageUrl = await uploadAttachment(file, token, () => {
          uploadStatus.textContent = 'Đang tải ảnh lên storage…'
        })
        if (auth.currentUser?.uid !== user.uid) return
        uploaded = { file, imageUrl }
      }
      saving = true
      uploadStatus.textContent = 'Đang tạo bài đăng…'
      const post = await requestPosts(token, { title, content, imageUrl: uploaded.imageUrl })
      if (auth.currentUser?.uid !== user.uid) return
      published.set(post.id, post)
      renderPosts()
      postForm.reset()
      uploaded = null
      document.getElementById('posts-heading').focus()
    } catch (error) {
      if (auth.currentUser?.uid === user.uid) {
        const message = saving ? 'Tạo bài thất bại.' : 'Tải ảnh thất bại.'
        showError(uploadError, `${message} ${error.message}`)
      }
    } finally {
      uploadStatus.textContent = ''
      button.disabled = false
      postFields.disabled = false
      signOutButton.disabled = false
    }
  })
}

if (Object.values(firebaseConfig).every(Boolean)) {
  start(getAuth(initializeApp(firebaseConfig)))
} else {
  sessionStatus.textContent = 'Thêm cấu hình Firebase web từ frontend/.env.example vào frontend/.env.local để đăng nhập.'
}
