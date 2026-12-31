"""화면에 보이는 글자를 읽어 바라는 말이 있는지 확인한다: check.py 이름 말 [말…]  (!로 시작하면 없어야 한다)"""
import subprocess, sys, re, time, html
name, want = sys.argv[1], sys.argv[2:]
for _ in range(10):
    subprocess.run(['adb','shell','uiautomator','dump','/sdcard/u.xml'],capture_output=True)
    x=subprocess.run(['adb','shell','cat','/sdcard/u.xml'],capture_output=True,text=True).stdout
    t=' / '.join(dict.fromkeys(html.unescape(a or b) for a,b in re.findall(r'text="([^"]*)"[^>]*?content-desc="([^"]*)"',x) if a or b))
    if all((w[1:] not in t) if w[0]=='!' else w in t for w in want): print(f'[확인] {name}:',t[:420]); sys.exit()
    time.sleep(2)
print(f'[실패] {name}: {want} 없음.',t[:1200]); sys.exit(1)
