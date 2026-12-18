import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync } from 'node:fs'

const ext = process.platform === 'win32' ? '.exe' : ''
function firstFolder(parent) {
  const found =
    existsSync(parent) &&
    readdirSync(parent, { withFileTypes: true }).find((it) => it.isDirectory())
  if (!found)
    throw Error(
      'Missing local build tools. Set JAVA_HOME and ANDROID_HOME, or see README.md for the portable layout.',
    )
  return resolve(parent, found.name)
}
const java = process.env.JAVA_HOME || firstFolder('.tools/jdk')
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT
const tools = sdk ? join(sdk, 'build-tools', '35.0.0') : firstFolder('.tools/tools')
const android = join(
  sdk ? join(sdk, 'platforms', 'android-35') : firstFolder('.tools/platform'),
  'android.jar',
)
function run(tool, ...args) {
  const bin = ['java', 'jar', 'javac', 'keytool'].includes(tool) ? join(java, 'bin') : tools
  execFileSync(join(bin, tool + ext), args, { stdio: 'inherit', windowsHide: true })
}
mkdirSync('build', { recursive: true })
const work = mkdtempSync(resolve('build', 'android-'))
const classes = join(work, 'classes')
const res = join(work, 'res')
const unsigned = join(work, 'unsigned.apk')
const compiled = join(work, 'res.zip')
const aligned = join(work, 'aligned.apk')
const apk = resolve('Mesa-Android.apk')
mkdirSync(classes)
cpSync('android/res', res, { recursive: true })
mkdirSync(join(res, 'drawable-nodpi'))
copyFileSync('public/icon-192.png', join(res, 'drawable-nodpi', 'mesa.png'))
run('aapt2', 'compile', '--dir', res, '-o', compiled)
run(
  'aapt2',
  'link',
  '-I',
  android,
  '--manifest',
  'android/AndroidManifest.xml',
  '-o',
  unsigned,
  compiled,
)
run(
  'javac',
  '--release',
  '8',
  '-encoding',
  'UTF-8',
  '-classpath',
  android,
  '-d',
  classes,
  'android/MainActivity.java',
)
const classesJar = join(work, 'classes.jar')
run('jar', 'cf', classesJar, '-C', classes, '.')
run(
  'java',
  '-cp',
  join(tools, 'lib', 'd8.jar'),
  'com.android.tools.r8.D8',
  '--lib',
  android,
  '--min-api',
  '26',
  '--output',
  work,
  classesJar,
)
// aapt2 -A may embed backslashes on Windows. JAR uses Android's expected
// forward slash separators, including for nested JS and model files.
cpSync('dist', join(work, 'assets'), { recursive: true })
run('jar', 'uf', unsigned, '-C', work, 'classes.dex', '-C', work, 'assets')
run('zipalign', '-f', '4', unsigned, aligned)
const key = resolve('.tools', 'mesa-debug.jks')
mkdirSync('.tools', { recursive: true })
if (!existsSync(key))
  run(
    'keytool',
    '-genkeypair',
    '-keystore',
    key,
    '-alias',
    'androiddebugkey',
    '-storepass',
    'android',
    '-keypass',
    'android',
    '-keyalg',
    'RSA',
    '-keysize',
    '2048',
    '-validity',
    '10000',
    '-dname',
    'CN=Android Debug,O=Android,C=US',
  )
const signer = join(tools, 'lib', 'apksigner.jar')
run(
  'java',
  '-jar',
  signer,
  'sign',
  '--ks',
  key,
  '--ks-pass',
  'pass:android',
  '--v4-signing-enabled',
  'false',
  '--out',
  apk,
  aligned,
)
run('java', '-jar', signer, 'verify', '--verbose', apk)
run('zipalign', '-c', '4', apk)
const listing = execFileSync(join(java, 'bin', 'jar' + ext), ['tf', apk], {
  encoding: 'utf8',
  windowsHide: true,
}).split(/\r?\n/)
for (const file of readdirSync('dist', { recursive: true, withFileTypes: true }).filter((f) =>
  f.isFile(),
)) {
  const asset = join(file.parentPath, file.name)
    .replaceAll('\\', '/')
    .replace(/^dist\//, 'assets/')
  if (!listing.includes(asset)) throw Error('Missing packaged asset ' + asset)
}
console.log('Development APK ready at', apk)
