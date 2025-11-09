'use client'

import { ChatInput } from "@/components/ui/chat-input"
import { useParams } from "next/navigation"
import { useState } from "react"

const Page = () => {
  const [disable, setDisable] = useState<boolean>(false)
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)

  const { projectId } = useParams<{projectId: string}>()

  const handleSubmit = async () => {
    setDisable(true)
    setIsSubmitting(true)


    setTimeout(() => {
      setDisable(false)
    }, 1000)
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <div className="mb-8">
        오늘 주요 업무
      </div>
      <div className="mt-8">
        추천 질문
      </div>
    </div>
  )
} 

export default Page