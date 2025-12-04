'use client'

const Layout = ({ children }: { children: React.ReactNode}) => {

  return (
    <div className="w-full h-full overflow-hidden flex">
      <div className="w-full h-full overflow-hidden">
        <div className="h-full flex flex-col overflow-hidden bg-white">
          <div className="flex-1 min-h-0 overflow-hidden">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Layout