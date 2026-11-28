// The tunnel modes in sidebar/menu order. Kept out of TunnelsPage so the
// lazily loaded form page doesn't pull the list page into its chunk.
export const TUNNEL_MODES = [
  "tcp",
  "udp",
  "httpProxy",
  "socks5",
  "mixProxy",
  "secret",
  "p2p",
  "file",
] as const
