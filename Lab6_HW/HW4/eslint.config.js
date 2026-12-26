import js from '@eslint/js'
import ts from 'typescript-eslint'
export default ts.config({ ignores: ['node_modules/**', 'dist/**', 'verification/**', 'web-dist/**', 'verification-dist/**', 'test-results/**', 'artifacts/**'] }, js.configs.recommended, ...ts.configs.recommended)
