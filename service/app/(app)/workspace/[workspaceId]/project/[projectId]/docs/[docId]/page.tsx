'use client'

import { useParams, useRouter } from "next/navigation"
import { useDoc } from "@/hooks/docs/useDoc"
import { X } from 'lucide-react'
import { ScrollArea } from "@/components/ui/scroll-area"

const Page = () => {
  const router = useRouter()
  const { projectId, docId } = useParams<{projectId: string, docId: string}>()
  
  const { data: doc, isLoading, error } = useDoc(Number(docId))

  const handleClose = () => {
    router.push(`/projects/${projectId}/docs`)
  }

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  if (error || !doc) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-red-500">Failed to load document</p>
      </div>
    )
  }

  const getDocTypeLabel = (type: string) => {
    switch (type) {
      case 'STANDUP':
        return 'Daily Standup'
      case 'MEETING_NOTE':
        return 'Meeting Note'
      default:
        return type
    }
  }

  return (
    <div className="h-full bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b bg-gray-50">
        <div className="flex-1">
          <h1 className="text-2xl font-bold mb-3">{doc.title}</h1>
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`px-3 py-1 rounded-full text-sm ${
              doc.type === 'STANDUP' 
                ? 'bg-purple-100 text-purple-800' 
                : 'bg-blue-100 text-blue-800'
            }`}>
              {getDocTypeLabel(doc.type)}
            </span>
            <span className={`px-3 py-1 rounded-full text-sm ${
              doc.status === 1 
                ? 'bg-green-100 text-green-800' 
                : 'bg-gray-100 text-gray-800'
            }`}>
              {doc.status === 1 ? 'Active' : `Status ${doc.status}`}
            </span>
            {doc.participants && doc.participants.length > 0 && (
              <span className="text-sm text-gray-600">
                {doc.participants.length} participant{doc.participants.length !== 1 ? 's' : ''}
              </span>
            )}
            <span className="text-sm text-gray-500">
              Updated {new Date(doc.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        <button
          onClick={handleClose}
          className="p-1 hover:bg-gray-100 rounded transition"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <div className="max-w-4xl mx-auto">
          {/* Markdown Content Section */}
          <div className="p-6">
            <div className="prose prose-lg max-w-none">
              {/* TODO: S3에서 문서를 fetch하여 마크다운으로 렌더링 */}
              {/* URL: {doc.url} */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-gray-500">
                <p className="text-base mb-3">📄 Document content will be loaded from:</p>
                <p className="text-sm font-mono break-all bg-white p-3 rounded border">{doc.url}</p>
                <p className="text-base mt-4">Markdown rendering will be implemented here.</p>
                <p className="text-sm mt-2">Install react-markdown or similar library to render the content.</p>
              </div>
            </div>
          </div>

          {/* Metadata Section (Collapsible) */}
          <div className="px-6 pb-6">
            <details className="border rounded-lg">
              <summary className="cursor-pointer p-4 font-medium text-gray-700 hover:bg-gray-50">
                Document Details
              </summary>
              <div className="p-4 border-t space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Participants</label>
                  <div className="mt-2">
                    {doc.participants && doc.participants.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {doc.participants.map((participantId) => (
                          <span
                            key={participantId}
                            className="inline-block px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                          >
                            User {participantId}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400">No participants</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Created At</label>
                    <p className="mt-1 text-sm">{new Date(doc.createdAt).toLocaleString()}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Updated At</label>
                    <p className="mt-1 text-sm">{new Date(doc.updatedAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </details>
          </div>

          {/* Comments Section */}
          <div className="px-6 pb-6">
            <div className="border-t pt-6">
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
        </div>
      </ScrollArea>
    </div>
  )
}

export default Page