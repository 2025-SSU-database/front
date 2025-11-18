"use client"

import * as React from "react"
import * as SheetPrimitive from "@radix-ui/react-dialog"
import { XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

function ResizableSheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="resizable-sheet" {...props} />
}

function ResizableSheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="resizable-sheet-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className
      )}
      {...props}
    />
  )
}

interface ResizableSheetContentProps
  extends React.ComponentProps<typeof SheetPrimitive.Content> {
  side?: "top" | "right" | "bottom" | "left"
  defaultWidth?: number
  minWidth?: number
  maxWidth?: number
}

function ResizableSheetContent({
  className,
  children,
  side = "right",
  defaultWidth = 400,
  minWidth = 300,
  maxWidth = 1200,
  ...props
}: ResizableSheetContentProps) {
  const [width, setWidth] = React.useState(defaultWidth)
  const [isResizing, setIsResizing] = React.useState(false)
  const sheetRef = React.useRef<HTMLDivElement>(null)

  const handleMouseDown = React.useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsResizing(true)
  }, [])

  const handleMouseMove = React.useCallback(
    (e: MouseEvent) => {
      if (!isResizing || !sheetRef.current) return

      const rect = sheetRef.current.getBoundingClientRect()
      let newWidth: number

      if (side === "right") {
        newWidth = window.innerWidth - e.clientX
      } else if (side === "left") {
        newWidth = e.clientX
      } else {
        return
      }

      newWidth = Math.max(minWidth, Math.min(maxWidth, newWidth))
      setWidth(newWidth)
    },
    [isResizing, side, minWidth, maxWidth]
  )

  const handleMouseUp = React.useCallback(() => {
    setIsResizing(false)
  }, [])

  React.useEffect(() => {
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      document.body.style.cursor = side === "right" ? "ew-resize" : "ew-resize"
      document.body.style.userSelect = "none"

      return () => {
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
        document.body.style.cursor = ""
        document.body.style.userSelect = ""
      }
    }
  }, [isResizing, handleMouseMove, handleMouseUp, side])

  return (
    <SheetPrimitive.Portal>
      <ResizableSheetOverlay />
      <SheetPrimitive.Content
        ref={sheetRef}
        data-slot="resizable-sheet-content"
        className={cn(
          "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out fixed z-50 flex flex-col gap-4 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500",
          side === "right" &&
            "data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right inset-y-0 right-0 h-full border-l",
          side === "left" &&
            "data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left inset-y-0 left-0 h-full border-r",
          side === "top" &&
            "data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top inset-x-0 top-0 h-auto border-b",
          side === "bottom" &&
            "data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom inset-x-0 bottom-0 h-auto border-t",
          className
        )}
        style={{
          width: side === "right" || side === "left" ? `${width}px` : undefined,
        }}
        {...props}
      >
        {(side === "right" || side === "left") && (
          <div
            className={cn(
              "absolute top-0 bottom-0 w-1 cursor-ew-resize hover:bg-primary/20 transition-colors z-10",
              side === "right" ? "left-0" : "right-0"
            )}
            onMouseDown={handleMouseDown}
          >
            <div
              className={cn(
                "absolute top-1/2 -translate-y-1/2 w-1 h-12 bg-border rounded-full opacity-0 hover:opacity-100 transition-opacity",
                side === "right" ? "left-0" : "right-0"
              )}
            />
          </div>
        )}
        {children}
        <SheetPrimitive.Close className="ring-offset-background focus:ring-ring data-[state=open]:bg-secondary absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none z-20">
          <XIcon className="size-4" />
          <span className="sr-only">Close</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  )
}

function ResizableSheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="resizable-sheet-header"
      className={cn("flex flex-col gap-1.5 p-4", className)}
      {...props}
    />
  )
}

function ResizableSheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="resizable-sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function ResizableSheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="resizable-sheet-title"
      className={cn("text-foreground font-semibold", className)}
      {...props}
    />
  )
}

function ResizableSheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="resizable-sheet-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

export {
  ResizableSheet,
  ResizableSheetContent,
  ResizableSheetHeader,
  ResizableSheetFooter,
  ResizableSheetTitle,
  ResizableSheetDescription,
}

