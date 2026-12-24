import UdpSocket from "react-native-udp";
import { ServerInfo } from "./types";

const DISCOVERY_PORT = 8790;
const DISCOVERY_REQUEST = "OLDPC2CLOUD_DISCOVER_V1";

type Socket = ReturnType<typeof UdpSocket.createSocket>;

export function discoverServers(timeoutMs = 3000): Promise<ServerInfo[]> {
  return new Promise((resolve, reject) => {
    let socket: Socket;
    try {
      socket = UdpSocket.createSocket({ type: "udp4" });
    } catch (error) {
      reject(error);
      return;
    }
    const servers = new Map<string, ServerInfo>();
    let finished = false;
    const finish = (error?: Error) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      socket.close();
      if (error && servers.size === 0) reject(error);
      else resolve([...servers.values()]);
    };
    const timer = setTimeout(() => finish(), timeoutMs);

    socket.on("error", (error: Error) => finish(error));
    socket.on("message", (message, remoteInfo) => {
      try {
        const info = JSON.parse(message.toString()) as Omit<ServerInfo, "address">;
        if (info.api_version !== 1 || !info.name || !info.version || !remoteInfo.address) return;
        const server = { ...info, address: remoteInfo.address };
        servers.set(`${server.address}:${server.port}`, server);
      } catch {
        // Ignore unrelated LAN broadcast traffic.
      }
    });
    socket.on("listening", () => {
      socket.setBroadcast(true);
      const payload = DISCOVERY_REQUEST;
      socket.send(payload, 0, payload.length, DISCOVERY_PORT, "255.255.255.255", (error?: Error) => {
        if (error) finish(error);
      });
    });
    socket.bind(0);
  });
}
