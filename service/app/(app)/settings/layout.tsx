'use client'

import { usePathname, useRouter } from 'next/navigation'
import { User, Bell, Palette, Settings } from 'lucide-react'

const settingsMenuItems = [
  {
    title: 'General',
    href: '/settings',
    icon: Settings,
    description: 'General settings'
  },
  {
    title: 'Profile',
    href: '/settings/profile',
    icon: User,
    description: 'Manage your profile'
  },
  {
    title: 'Appearance',
    href: '/settings/appearance',
    icon: Palette,
    description: 'Customize appearance'
  },
  {
    title: 'Notifications',
    href: '/settings/notifications',
    icon: Bell,
    description: 'Notification preferences'
  },
]

const Layout = ({ children }: { children: React.ReactNode}) => {
  const pathname = usePathname()
  const router = useRouter()

  return (
    <div className="h-full flex">
      {/* Sidebar */}
      <div className="w-64 border-r bg-gray-50 p-6">
        <h2 className="text-xl font-bold mb-6">Settings</h2>
        <nav className="space-y-1">
          {settingsMenuItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            
            return (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={`w-full flex items-start gap-3 px-3 py-2 rounded-lg transition ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <div className="text-left">
                  <div className="font-medium">{item.title}</div>
                  <div className="text-xs text-gray-500">{item.description}</div>
                </div>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  )
}

export default Layout