#!/bin/bash
# 시험판을 깔고 화면을 찍는다.
set -e; mkdir -p shots; trap 'adb logcat -b all -d > shots/log.txt || true; echo "--- 기록"; adb logcat -b crash -d | tail -60; echo "--- 앱"; grep -E "omok|am_kill|am_proc_died|am_low_memory|lowmemorykiller: Kill|Force stopping|Killing|chromium" shots/log.txt | grep -v -E "AppsFilter|uiautomator|Cronet" | cut -c1-260 | tail -90' ERR; P=io.github.leskhe0520.omok.test
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c; adb logcat -G 16M; adb shell am start -W -n $P/io.github.leskhe0520.omok.MainActivity; sleep 25
shot(){ adb exec-out screencap -p > shots/$1.png; }
shot 1-hello; python3 android/check.py 첫안내 'Have you played gomoku'
python3 android/tap.py 'I know the rules'; sleep 3; shot 2-home; python3 android/check.py 첫화면 'Move of the day' 'Game against Bear' 'Settings'
python3 android/tap.py 'Start game'; sleep 4; shot 3-play; python3 android/check.py 대국 'Your turn' 'Undo'
python3 android/tap.py 'Gomoku board. Move' .4836; sleep 1; shot 3b; python3 android/tap.py 'Gomoku board. Move' .4836; sleep 5; shot 4-moved; python3 android/check.py '두고 상대가 받음' 'H8' '!Moves will be listed'
adb shell input keyevent BACK; sleep 2; shot 5-back; python3 android/check.py '뒤로 가기' 'Your game with Bear' '2 moves played'
adb shell am force-stop $P; adb shell am start -W -n $P/io.github.leskhe0520.omok.MainActivity; sleep 12; shot 6-again; python3 android/check.py '껐다 켜도 이어짐' 'Your game with Bear' '2 moves played'
python3 android/tap.py 'Settings'; sleep 2; python3 android/check.py 설정 'Tap twice' 'Granite'
adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 1; sleep 4; shot 7-land; python3 android/check.py 가로 'Settings'
# 기기의 언어를 바꾸면 고른 적이 없는 한 게임도 따라 바뀐다
adb shell settings put system user_rotation 0
for l in 'ja-JP 今日の一手 くまと対局中' 'zh-CN 今日一手 与熊的对局' 'ko-KR 오늘의 곰과'; do set -- $l
  adb shell am force-stop $P; adb shell cmd locale set-app-locales $P --user 0 --locales $1; sleep 2; adb shell am start -W -n $P/io.github.leskhe0520.omok.MainActivity; sleep 12; shot 8-$1; python3 android/check.py "언어 $1" "$2" "$3"; done
adb logcat -d > shots/log.txt; grep -E 'chromium|AndroidRuntime' shots/log.txt | tail -20 || true
! grep -q "FATAL EXCEPTION.*" shots/log.txt || ! grep -A3 'FATAL EXCEPTION' shots/log.txt | grep -q omok
