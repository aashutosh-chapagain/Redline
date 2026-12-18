const { withXcodeProject } = require('@expo/config-plugins');

// Xcode's User Script Sandboxing blocks react-native-xcode.sh from writing
// ip.txt into the app bundle for LAN dev-server discovery ("Operation not
// permitted"), failing every device build. Expo's generated project enables
// it by default, so turn it off again on every prebuild.
module.exports = function withDisableUserScriptSandboxing(config) {
  return withXcodeProject(config, (config) => {
    const xcodeProject = config.modResults;
    const configurations = xcodeProject.pbxXCBuildConfigurationSection();

    for (const key in configurations) {
      const buildSettings = configurations[key]?.buildSettings;
      if (buildSettings) {
        buildSettings.ENABLE_USER_SCRIPT_SANDBOXING = 'NO';
      }
    }

    return config;
  });
};
