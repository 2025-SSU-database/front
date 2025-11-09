'use client'

import { useRef, useEffect } from 'react'
import { useSearchParams, useRouter, useParams } from 'next/navigation'
import { Maximize2, X } from 'lucide-react'
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable'  
import { ImperativePanelHandle } from 'react-resizable-panels'
import { useDocs } from '@/hooks/docs/useDocs'

const Page = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const docId = searchParams.get('d')
  const sidebarRef = useRef<ImperativePanelHandle>(null)
  const { projectId } = useParams<{projectId: string}>()

  const { data: docs, isLoading } = useDocs(projectId)

  const selectedDoc = docs?.find(doc => doc.id === Number(docId))

  const handleClose = () => {
    router.push('?')
  }

  const handleMaximize = () => {
    router.push(`docs/${docId}`)
  }

  useEffect(() => { // TODO 중복코드인데 통합해야하나?
    if (sidebarRef.current) {
      if (selectedDoc) {
        // 사이드바 열기 (40%로 확장)
        sidebarRef.current.resize(40)
      } else {
        // 사이드바 닫기 (0%로 축소)
        sidebarRef.current.resize(0)
      }
    }
  }, [selectedDoc])

  if (!projectId) return <div> select project </div>
  if (isLoading) return <div className="p-6">Loading...</div>
  if (!docs || docs.length === 0) return <div> 처리할 문서가 없어요 </div>

  return (
    <ResizablePanelGroup direction="horizontal" className="h-full w-full">
      
      <ResizablePanel defaultSize={100} minSize={30}>
        <div className="h-full p-6">
          <h2 className="text-2xl font-bold mb-4">문서 목록</h2>
          <div className="flex flex-col space-y-2">
            {docs.map(doc => (
              <div
                key={doc.id}
                onClick={() => {
                  router.push(`?d=${doc.id}`)
                }}
                className={`p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition ${
                  selectedDoc?.id === doc.id ? 'bg-blue-50 border-blue-300' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold">{doc.title}</h3>
                  <span className={`px-2 py-1 rounded text-xs ${
                    doc.type === 'STANDUP' 
                      ? 'bg-purple-100 text-purple-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {doc.type === 'STANDUP' ? 'Standup' : 'Meeting'}
                  </span>
                </div>
                <p className="text-sm text-gray-500">
                  {doc.participants.length} participant{doc.participants.length !== 1 ? 's' : ''}
                </p>
              </div>
            ))}
          </div>
        </div>
      </ResizablePanel>

      {/* 오른쪽 리사이저블 사이드바 */}
      <ResizableHandle className={selectedDoc ? '' : 'hidden'} />
      <ResizablePanel
        ref={sidebarRef}
        defaultSize={0}
        minSize={0}
        maxSize={70}
        collapsible
        collapsedSize={0}
      >
        <div 
          className={`h-full bg-white border-l shadow-lg flex flex-col overflow-hidden transition-all duration-300 ${
            selectedDoc 
              ? 'opacity-100 translate-x-0' 
              : 'opacity-0 translate-x-8 pointer-events-none'
          }`}
        >
          {selectedDoc && (
            <>
              
              <div className="flex items-center justify-between p-6">
                <button
                  onClick={handleMaximize}
                  className="p-1 hover:bg-gray-100 rounded transition"
                >
                  <Maximize2 className="w-5 h-5" strokeWidth={1.5} />
                </button>
                <button
                  onClick={handleClose}
                  className="p-1 hover:bg-gray-100 rounded transition"
                >
                  <X className="w-5 h-5" />
                </button>
                
              </div>
              
              <div className="flex-1 overflow-y-auto">
                {/* Header Section */}
                <div className="p-6 border-b bg-gray-50">
                  <h2 className="text-2xl font-bold mb-3">{selectedDoc.title}</h2>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      selectedDoc.type === 'STANDUP' 
                        ? 'bg-purple-100 text-purple-800' 
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {selectedDoc.type === 'STANDUP' ? 'Daily Standup' : 'Meeting Note'}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      selectedDoc.status === 1 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {selectedDoc.status === 1 ? 'Active' : `Status ${selectedDoc.status}`}
                    </span>
                    {selectedDoc.participants && selectedDoc.participants.length > 0 && (
                      <span className="text-sm text-gray-600">
                        {selectedDoc.participants.length} participant{selectedDoc.participants.length !== 1 ? 's' : ''}
                      </span>
                    )}
                    <span className="text-sm text-gray-500">
                      {new Date(selectedDoc.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Markdown Content Section */}
                <div className="p-6">
                  <div className="prose prose-sm max-w-none">
                    {/* TODO: S3에서 문서를 fetch하여 마크다운으로 렌더링 */}
                    {/* URL: {selectedDoc.url} */}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-gray-500">
                      <p className="text-sm mb-2">📄 Document content will be loaded from:</p>
                      <p className="text-xs font-mono break-all">{selectedDoc.url}</p>
                      <p className="text-sm mt-3">Markdown rendering will be implemented here.</p>
                    </div>
                  </div>
                </div>

                {/* Comments Section */}
                <div className="p-6 border-t">
                  <label className="text-sm font-medium text-gray-500 block mb-2">
                    Comments
                  </label>
                  <input
                    type="text"
                    placeholder="Add a comment..."
                    className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

export default Page