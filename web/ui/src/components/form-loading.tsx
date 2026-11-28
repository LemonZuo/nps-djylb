import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

// FormLoading stands in for an edit form until its record has arrived, so the
// form never renders with defaults (and, for tunnels, the wrong mode's
// fields) and then jumps. A failed load shows the error with a way back.
export function FormLoading({ error, onBack }: { error: Error | null; onBack: () => void }) {
  const { t } = useTranslation()
  if (error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-sm text-destructive">{error.message || t("ui-load-failed")}</p>
        <Button variant="outline" onClick={onBack}>
          {t("word-cancel")}
        </Button>
      </div>
    )
  }
  return (
    <div className="flex w-full flex-col gap-4">
      <Skeleton className="h-8 w-40" />
      <Card>
        <CardContent className="grid gap-4 pt-4 sm:grid-cols-2">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
