import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

export function Toaster() {
  const { toasts, clearAll } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && (
                <ToastDescription>{description}</ToastDescription>
              )}
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 left-4 z-[101]">
          <Button
            variant="outline"
            size="sm"
            onClick={clearAll}
            className="bg-white/90 backdrop-blur-sm border-gray-200 hover:bg-white"
          >
            <X className="w-4 h-4 mr-1" />
            Clear All
          </Button>
        </div>
      )}
      <ToastViewport />
    </ToastProvider>
  )
}
