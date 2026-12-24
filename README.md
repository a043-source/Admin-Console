# OldPC2Cloud Admin

Expo Router app for administering OldPC2Cloud servers on a local network.
The app discovers servers with a UDP broadcast, also accepts a hostname or IP
address, signs in with an administrator account, and edits the server's
validated settings. Passwords are never persisted; session tokens are stored
with Expo SecureStore.

## Run

Use Node.js 22.12 or newer.

```sh
npm install
npx expo start
```

The project uses TypeScript 7.1. Expo SDK 58 currently recommends TypeScript
6.0.3, so `expo install --check` reports this intentional compiler-version
difference; the project typecheck and Android JavaScript export pass with
TypeScript 7.1.

UDP discovery needs a native build; Expo Go does not include `react-native-udp`.
For an Android development build, run `npx expo prebuild --platform android`
followed by `npx expo run:android`. The app and server must be on the same LAN,
and UDP/TCP port 8790 must be reachable.

To try the screens without a server, set `EXPO_PUBLIC_USE_MOCK_SERVER=true`
before starting Expo and enter `demo-server:8790`. The mock is for development
only; production builds use the real API.

Settings are validated by the server before persistence. Only configuration
values are exposed; secrets are deliberately excluded. HTTP on a trusted local
network is not encrypted, so do not use this API across untrusted networks.

GitHub Actions runs an Android build on each push and publishes an APK release
for pushes to `main`. The automated APK uses the Android debug signing key and
is intended for testing; use a managed release keystore for distributable
production updates.
