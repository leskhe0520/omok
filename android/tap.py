"""화면에서 글자를 찾아 누른다: tap.py 말 [세로 비율]"""
import subprocess, sys, re, time, html
for _ in range(8):
    subprocess.run(['adb','shell','uiautomator','dump','/sdcard/u.xml'],capture_output=True)
    x=subprocess.run(['adb','shell','cat','/sdcard/u.xml'],capture_output=True,text=True).stdout
    for n in re.findall(r'<node [^>]*>',x):
        t=html.unescape(' '.join(re.findall(r'(?:text|content-desc)="([^"]*)"',n)));b=re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',n)
        if sys.argv[1] in t and b:
            a=list(map(int,b.groups()));subprocess.run(['adb','shell','input','tap',str((a[0]+a[2])//2),str(int(a[1]+(a[3]-a[1])*float((sys.argv+[.5])[2])))],check=True);print('누름',t);sys.exit()
    time.sleep(3)
sys.exit('글자를 못 찾음: '+sys.argv[1])
