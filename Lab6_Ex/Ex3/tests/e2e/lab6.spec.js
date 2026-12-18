import { expect, test } from '@playwright/test'

test('Ex0 auth opens, moves focus, and closes by keyboard', async ({ page }, testInfo) => {
  await page.goto('http://127.0.0.1:4310/')
  const signIn = page.getByRole('button', { name: 'Sign in', exact: true })
  await expect(signIn).toBeVisible()

  await page.keyboard.press('Tab')
  await expect(signIn).toBeFocused()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Sign in' })
  await expect(dialog.getByLabel('Email address')).toBeFocused()
  await page.keyboard.type('keyboard@example.test')
  await page.keyboard.press('Tab')
  await expect(dialog.getByLabel('Password')).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(dialog.getByLabel('Email address')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(signIn).toBeFocused()

  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Create account', exact: true })).toBeFocused()
  await page.keyboard.press('Enter')
  const signUp = page.getByRole('dialog', { name: 'Create account' })
  await expect(signUp.getByLabel('Display name')).toBeFocused()
  await expect(signUp.getByLabel('Email address')).toBeVisible()
  await expect(signUp.getByLabel('Password')).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('auth-keyboard.png') })
  await page.keyboard.press('Escape')
  await expect(signUp).toBeHidden()
})

test('Ex1 uploads an image before creating a post and displays it on the feed', async ({ page }, testInfo) => {
  await page.goto('http://127.0.0.1:4311/')
  await page.getByLabel('Email', { exact: true }).fill('qa@example.test')
  await page.getByLabel('Mật khẩu').fill('demo-password')
  await page.getByRole('button', { name: 'Đăng nhập' }).click()
  await page.getByLabel('Tiêu đề').fill('Ảnh kiểm thử Lab 6')
  await page.getByRole('textbox', { name: 'Nội dung', exact: true }).fill('Upload có chữ ký trước khi bài xuất hiện trên feed.')
  const image = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 480
    canvas.height = 160
    const context = canvas.getContext('2d')
    context.fillStyle = '#dceae1'
    context.fillRect(0, 0, 480, 160)
    context.fillStyle = '#234e3c'
    context.font = 'bold 34px system-ui'
    context.fillText('Lab 6 · Ex 3', 36, 91)
    return canvas.toDataURL().split(',')[1]
  })
  await page.getByLabel('Ảnh đính kèm').setInputFiles({ name: 'lab6.png', mimeType: 'image/png', buffer: Buffer.from(image, 'base64') })

  const phases = []
  page.on('response', (response) => {
    if (response.request().method() !== 'POST') return
    const url = new URL(response.url())
    if (url.pathname === '/api/v1/uploads/sign') phases.push(['sign', response.status()])
    if (url.origin !== 'http://127.0.0.1:4311') phases.push(['storage', response.status()])
    if (url.pathname === '/api/v1/posts') phases.push(['post', response.status()])
  })

  await page.getByRole('button', { name: 'Tải ảnh và đăng bài' }).click()
  const article = page.getByRole('article')
  await expect(article.getByRole('heading', { name: 'Ảnh kiểm thử Lab 6' })).toBeVisible()
  const uploadedImage = article.getByRole('img', { name: 'Ảnh của bài Ảnh kiểm thử Lab 6' })
  await expect(uploadedImage).toBeVisible()
  await expect.poll(() => uploadedImage.evaluate((img) => img.naturalWidth)).toBe(480)
  expect(phases).toEqual([['sign', 200], ['storage', 204], ['post', 201]])
  await article.scrollIntoViewIfNeeded()
  await page.screenshot({ path: testInfo.outputPath('image-feed.png') })
})
