const path = require('path');
const { spawnSync } = require('child_process');

const cordovaDir = path.resolve(__dirname, '..', 'cordova');
const androidDir = path.join(cordovaDir, 'platforms', 'android');

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit'
  });

  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}

const cordovaBin = require.resolve('cordova/bin/cordova', {
  paths: [path.resolve(__dirname, '..')]
});
run(process.execPath, [cordovaBin, 'prepare', 'android'], cordovaDir);

if (process.platform === 'win32') {
  run(process.env.ComSpec || 'cmd.exe', ['/d', '/c', 'gradlew.bat', 'assembleDebug'], androidDir);
} else {
  run('./gradlew', ['assembleDebug'], androidDir);
}
