import { useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { useQuery } from "@tanstack/react-query"
import { Check, ChevronDown, Search } from "lucide-react"
import { api } from "@/api/endpoints"
import type { ClientView } from "@/api/types"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

// ClientPicker lists every client for the admin to pick a tunnel/host owner.
// The 1000-row page matches maxPageSize server-side; installs beyond that are
// out of scope for a dropdown anyway. With that many entries a plain select
// is unusable, so this is a filterable combobox (ID / remark / vkey) with an
// online dot per client.

function OnlineDot({ online }: { online: boolean }) {
  return (
    <span
      className={cn(
        "size-2 shrink-0 rounded-full",
        online ? "bg-emerald-500" : "bg-muted-foreground/40",
      )}
    />
  )
}

function clientLabel(c: ClientView): string {
  return c.remark ? `${c.id} - ${c.remark}` : String(c.id)
}

export function ClientPicker({
  value,
  onChange,
}: {
  value: number | null
  onChange: (id: number) => void
}) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState("")
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)
  const { data } = useQuery({
    queryKey: ["clients-all"],
    queryFn: () => api.clients.list({ limit: 1000 }),
  })

  const clients = useMemo(() => data?.rows ?? [], [data])
  const selected = clients.find((c) => c.id === value)
  const matches = useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return clients
    return clients.filter(
      (c) =>
        String(c.id).includes(q) ||
        c.remark.toLowerCase().includes(q) ||
        (c.verifyKey ?? "").toLowerCase().includes(q),
    )
  }, [clients, filter])

  const pick = (c: ClientView) => {
    onChange(c.id)
    setOpen(false)
  }

  const moveActive = (next: number) => {
    setActive(next)
    listRef.current?.children[next]?.scrollIntoView({ block: "nearest" })
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      moveActive(Math.min(active + 1, matches.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      moveActive(Math.max(active - 1, 0))
    } else if (e.key === "Enter") {
      // The picker sits inside the tunnel/host form; Enter here chooses a
      // client and must not submit the form.
      e.preventDefault()
      const c = matches[active]
      if (c) pick(c)
    }
  }

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (o) {
          setFilter("")
          setActive(Math.max(0, clients.findIndex((c) => c.id === value)))
        }
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          className="flex h-8 w-full items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none focus-visible:border-ring dark:bg-input/30 dark:hover:bg-input/50"
        >
          {selected ? (
            <span className="flex min-w-0 items-center gap-2">
              <OnlineDot online={selected.isConnect} />
              <span className="truncate">{clientLabel(selected)}</span>
            </span>
          ) : (
            <span className="truncate text-muted-foreground">
              {value !== null ? value : t("word-belongclient")}
            </span>
          )}
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-64 p-1"
        onOpenAutoFocus={(e) => {
          // Focus the filter box rather than the first focusable item.
          e.preventDefault()
          ;(e.currentTarget as HTMLElement).querySelector("input")?.focus()
        }}
      >
        <div className="relative mb-1">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-8"
            placeholder={t("ui-client-search")}
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
          />
        </div>
        <div ref={listRef} role="listbox" className="max-h-64 overflow-y-auto">
          {matches.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">{t("ui-nodata")}</p>
          ) : (
            matches.map((c, i) => (
              <button
                key={c.id}
                type="button"
                role="option"
                aria-selected={c.id === value}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md py-1 pr-2 pl-1.5 text-left text-sm",
                  i === active && "bg-accent text-accent-foreground",
                )}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(c)}
              >
                <OnlineDot online={c.isConnect} />
                <span className="flex-1 truncate">{clientLabel(c)}</span>
                {c.id === value && <Check className="size-4 shrink-0" />}
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
