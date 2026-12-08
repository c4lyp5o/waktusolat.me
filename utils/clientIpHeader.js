// The header the node:http bridge in server.js sets to the resolved client IP
// (utils/clientIp.js). The bridge always overwrites it, so downstream code can
// trust it.
export const CLIENT_IP_HEADER = "x-client-ip";
