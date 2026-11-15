import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// Testing Library only auto-cleans when test globals are enabled; we import
// vitest APIs explicitly, so unmount rendered trees after every test here.
afterEach(() => cleanup())
