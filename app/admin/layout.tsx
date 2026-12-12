import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { AdminSidebar } from '@/components/admin/sidebar'
import { AdminHeader } from '@/components/admin/header'
import { Bilingual } from '@/components/admin/bilingual'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  // If no session (e.g. on /admin/login or auth pages), render children directly without admin shell
  if (!session) {
    return (
      <>
        {children}
        <Bilingual />
      </>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Bilingual />
      {/* Sidebar */}
      <AdminSidebar user={session.user as any} />

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminHeader user={session.user as any} />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
