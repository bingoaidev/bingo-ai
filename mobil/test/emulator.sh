#!/usr/bin/env bash
# Exclusiv pe mașina temporară a verificării GitHub, fără dispozitive fizice.
set -euo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && "${RUNNER_ENVIRONMENT:-}" == github-hosted ]]
: "${ANDROID_HOME:?}" "${RUNNER_TEMP:?}"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
export ANDROID_AVD_HOME="$RUNNER_TEMP/avd-bingo"
mkdir -p "$ANDROID_AVD_HOME"
test -c /dev/kvm
if [[ ! -r /dev/kvm || ! -w /dev/kvm ]]; then
  sudo chgrp "$(id -gn)" /dev/kvm
  sudo chmod g+rw /dev/kvm
fi
platform='system-images;android-35;google_apis;x86_64'
sdkmanager --install 'emulator' "$platform" > "$RUNNER_TEMP/sdk-bingo.log"
echo no | avdmanager create avd --name bingo35 --package "$platform" --device pixel_6 --force
export ANDROID_SERIAL=emulator-5554
adb start-server
emulator -avd bingo35 -port 5554 -accel on -cores 2 -memory 3072 -gpu software \
  -no-audio -no-snapshot -no-boot-anim -no-window -no-metrics > "$RUNNER_TEMP/boot-bingo.log" 2>&1 &
pid=$!
cleanup() {
  result=$?
  trap - EXIT
  if [[ "$result" != 0 ]]; then
    tail -n 25 "$RUNNER_TEMP/boot-bingo.log" || true
    timeout 6 adb logcat -d -s AndroidRuntime:E TestRunner:E | tail -n 45 || true
  fi
  timeout 6 adb emu kill >/dev/null 2>&1 || kill "$pid" 2>/dev/null || true
  exit "$result"
}
trap cleanup EXIT
for i in {1..100}; do
  kill -0 "$pid"
  boot=$(timeout 5 adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)
  if [[ "$boot" == 1 ]]; then break; fi
  sleep 2
done
[[ "$boot" == 1 && $(adb shell getprop ro.kernel.qemu | tr -d '\r') == 1 ]]
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell svc wifi disable
adb shell svc data disable
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
# Păstrăm durata implicită a animațiilor din aplicație.
apkdir=android/app/build/outputs/apk
app=ro.bingoai.garaj.test
# Începem cu versiunea Garaj compilată din părintele verificat.
adb install -t "$RUNNER_TEMP/garaj-control.apk"
adb install -t "$apkdir/androidTest/debug/app-debug-androidTest.apk"
adb shell pm grant "$app" android.permission.POST_NOTIFICATIONS
run_check() {
  echo "Android 15 · $1"
  timeout 140 adb shell am instrument -w -e class "$app.BingoAndroidTest#$1" \
    "$app.test/androidx.test.runner.AndroidJUnitRunner" | tee "$RUNNER_TEMP/bingo-$1.log"
  grep -Fq 'OK (1 test)' "$RUNNER_TEMP/bingo-$1.log"
}
run_check initial
adb shell am force-stop "$app"
echo 'Instalare peste Garaj, fără ștergerea datelor'
adb install -t -r "$apkdir/debug/app-debug.apk"
run_check restored
echo 'Android 15 OK · actualizare Garaj → Asistent, date izolate, pornire, profil, revenire, stocare, notificare și programări'
