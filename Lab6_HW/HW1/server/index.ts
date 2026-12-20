import { createApp } from './http/app.js'

createApp().listen(4001, '127.0.0.1', () => { console.info('HW1 API: http://127.0.0.1:4001') })
