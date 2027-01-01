import { resumeJobIfNeeded } from './lib/multisource/auto-job'
import { resumeLaptopJobIfNeeded } from './lib/laptops/job'
import { resumeCatalogJobIfNeeded } from './lib/catalog/job'
import { startPostScheduler } from './lib/posts/scheduler'

export function resumeNode() {
  startPostScheduler()
  // never block the server from starting
  resumeJobIfNeeded().catch(() => {})
  resumeLaptopJobIfNeeded().catch(() => {})
  resumeCatalogJobIfNeeded().catch(() => {})
}
