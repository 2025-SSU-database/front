'use client'

const Layout = ({ children }: { children: React.ReactNode}) => {

  return (
    <div className="flex flex-col h-screen">
      <div className="w-full flex flex-row flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  )
}

export default Layout