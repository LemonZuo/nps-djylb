import { useCallback, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

// useConfirm returns an imperative confirm(message, subject?) that resolves to
// the user's choice, plus the dialog element to mount once per page. It
// replaces the old UI's window-level confirm boxes without threading
// open-state through every action button. subject names the row being acted
// on ("#12 web"), so a generic "delete it?" still says what "it" is.
// destructive paints the confirm button red for irreversible actions.
export function useConfirm(): {
  confirm: (
    message: string,
    subject?: string,
    opts?: { destructive?: boolean },
  ) => Promise<boolean>
  dialog: React.ReactNode
} {
  const { t } = useTranslation()
  const [message, setMessage] = useState<string | null>(null)
  const [subject, setSubject] = useState<string | undefined>(undefined)
  const [destructive, setDestructive] = useState(false)
  const resolver = useRef<((ok: boolean) => void) | null>(null)

  const confirm = useCallback((msg: string, subj?: string, opts?: { destructive?: boolean }) => {
    // A second confirm while one is open answers the first with "no".
    resolver.current?.(false)
    setMessage(msg)
    setSubject(subj)
    setDestructive(!!opts?.destructive)
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve
    })
  }, [])

  const close = (ok: boolean) => {
    resolver.current?.(ok)
    resolver.current = null
    setMessage(null)
  }

  const dialog = (
    <Dialog open={message !== null} onOpenChange={(open) => !open && close(false)}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("ui-confirm-title")}</DialogTitle>
          <DialogDescription>{message}</DialogDescription>
        </DialogHeader>
        {subject && (
          <p className="rounded-md bg-muted px-3 py-2 font-mono text-sm break-all">{subject}</p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => close(false)}>
            {t("word-cancel")}
          </Button>
          <Button
            variant={destructive ? "destructive" : "default"}
            onClick={() => close(true)}
          >
            {t("word-alert-confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )

  return { confirm, dialog }
}
