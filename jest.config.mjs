import nextJest from 'next/jest.js'

// next/jest compiles TypeScript the way Next.js does and understands the "@/..." paths.
const createJestConfig = nextJest({ dir: './' })

export default createJestConfig({
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'], // the Playwright tests in e2e/ are not Jest tests
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  verbose: true, // list every test by name
  reporters: ['default'], // the same full output everywhere, also inside CI and AI tools
})
