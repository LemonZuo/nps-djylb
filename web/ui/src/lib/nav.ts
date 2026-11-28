import { useLocation, useNavigate } from "react-router-dom"

// Form pages return to the list they were opened from, filters included
// (/tunnels?type=tcp, /hosts?clientId=3). List pages pass their own URL as
// router state on the add/edit links; a form opened directly (new tab,
// bookmark) has no state and falls back to a sensible list URL.

interface ReturnState {
  from: string
}

// useReturnState is the router state a list page attaches to its form links.
export function useReturnState(): ReturnState {
  const location = useLocation()
  return { from: location.pathname + location.search }
}

// useReturnTo yields the "back to the list" action for a form page.
export function useReturnTo(fallback: string): () => void {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as Partial<ReturnState> | null)?.from
  return () => navigate(typeof from === "string" ? from : fallback)
}
