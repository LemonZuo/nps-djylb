package api

import "testing"

func TestFilterDashboardForUser(t *testing.T) {
	data := map[string]interface{}{
		"version":        "0.34.8",
		"minVersion":     "0.26.0",
		"bridgeType":     "tcp",
		"httpProxyPort":  "8881",
		"httpsProxyPort": "8882",
		"serverIpv4":     "1.2.3.4",
		// operator-only values that must never reach a regular user
		"cpu":         12.5,
		"virtual_mem": 40.0,
		"load":        "{}",
		"clientCount": 7,
		"tcpCount":    99,
	}

	out := filterDashboardForUser(data)

	for _, k := range userDashboardKeys {
		if v, ok := data[k]; ok && out[k] != v {
			t.Errorf("expected key %q to pass through, got %v", k, out[k])
		}
	}
	for _, k := range []string{"cpu", "virtual_mem", "load", "clientCount", "tcpCount"} {
		if _, ok := out[k]; ok {
			t.Errorf("key %q must be stripped for non-admin callers", k)
		}
	}
	if _, ok := out["p2pAddr"]; ok {
		t.Errorf("keys absent from the input must not appear in the output")
	}
}
