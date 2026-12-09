const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

const NOTICE_HTML = `
<!-- Mandatory Important Price Notice Box -->
<div class="my-6 p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-950 dark:text-amber-200">
  <div class="flex items-center gap-2 font-bold text-sm mb-1 text-amber-800 dark:text-amber-300">
    <svg class="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
    Important Price Notice
  </div>
  <p class="text-xs leading-relaxed opacity-90">
    Prices are subject to market conditions, currency exchange fluctuations, tax policies, and retailer stock availability. We make every effort to verify current market rates, but prices may differ from store to store. For the most accurate up-to-the-minute quote, verify with authorized local dealers before purchasing.
  </p>
</div>`

async function main() {
  console.log('--- Updating All Posts to DRAFT and Injecting Important Price Notice ---')
  const posts = await prisma.post.findMany()
  console.log(`Found ${posts.length} posts to review.`)

  let updatedCount = 0

  for (const post of posts) {
    let newContent = post.content || ''
    
    // Inject Important Price Notice if not already in content
    if (!newContent.includes('Important Price Notice')) {
      if (newContent.includes('<!-- Full Categorized Specification Table -->')) {
        // Append after the table closing div
        newContent = newContent + '\n' + NOTICE_HTML
      } else {
        newContent = newContent + '\n' + NOTICE_HTML
      }
    }

    await prisma.post.update({
      where: { id: post.id },
      data: {
        status: 'DRAFT',
        content: newContent,
      },
    })

    updatedCount++
    console.log(`Updated [${updatedCount}/${posts.length}]: "${post.title}" -> Set to DRAFT with Price Notice`)
  }

  console.log(`\n✅ Completed! Successfully updated ${updatedCount} posts to DRAFT with Important Price Notice.`)
}

main()
  .catch((err) => {
    console.error('Error updating posts:', err)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
