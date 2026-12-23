// app.json stays the source of truth. AUREN_EXPO_GO=1 only changes the runtime
// version, so an update can be opened in the Expo Go client (no Apple membership).
module.exports = ({ config }) =>
  process.env.AUREN_EXPO_GO === '1'
    ? { ...config, runtimeVersion: { policy: 'sdkVersion' } }
    : config;
