#!/usr/bin/env python3
"""스토어 그림 만들기: 휴대폰·태블릿 화면과 대표 그림(1024x500). python3 store/make.py"""
import sys, pathlib, json
R = pathlib.Path(__file__).parent; sys.path.insert(0, str(R.parent/'test'))
from kit import *
from playwright.sync_api import sync_playwright
GAME = [112, 97, 84, 98, 96, 128, 113, 100, 114, 99, 101, 111, 83, 116, 80, 64]
REC = {'1': [4, 0, 1], '2': [3, 0, 1], '3': [5, 0, 3], '4': [3, 1, 2], '5': [2, 0, 4], '6': [1, 0, 2]}
def seed(pg, days):
    pg.evaluate("""([m,rec])=>{const k=(n)=>{const t=new Date(Date.now()-n*864e5);return t.getFullYear()+'-'+(t.getMonth()+1)+'-'+t.getDate()},days={},td={},d0=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
      [1,2,3,4,5,6,7,8,10,11,12,15,16,17,18,20,21,24].forEach(n=>{days[k(n)]=12});[1,2,3,4,5,6,7].forEach(n=>td[d0-n]=1);
      const C=JSON.parse(document.getElementById('course-data').textContent),done={};C.parts.slice(0,3).flatMap(p=>p.L).forEach(l=>done[l.id]=1);for(const b in C.P)C.P[b].slice(0,9).forEach(p=>done['p/'+b+'/'+p.m.join('.')]=1);
      const exam={};C.parts.slice(0,3).flatMap(p=>p.L).filter(l=>l.x).forEach((l,i)=>exam[l.id]=[100,90,85][i]);
      const S=(a,v)=>localStorage['omok.'+a]=JSON.stringify(v);S('learn',{done,exam,days,td,wrong:{},stat:{'다섯':[14,15],'열린4':[12,14],'사사':[9,12],'사삼':[10,16],'연속4-4':[5,11]},mine:{},err:{win:6,open3:3,shape:5},seal:{},cnt:{games:31,white:6,clean:4,review:9},rush:27});S('rec',rec);S('cfg',{mode:'ai',level:6,side:'0',rule:'2',size:'15',auto:false,clock:''});
      S('game',{v:1,mode:'ai',level:6,me:0,rule:2,size:15,moves:m,ev:[],top:[]})}""", [GAME, REC])
    pg.reload(); pg.wait_for_selector('#home:not([hidden])'); pg.wait_for_timeout(300)
    pg.evaluate("document.getElementById('news').style.display='none'")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, w, h, s in (('phone', 412, 824, 2.625), ('tablet', 1280, 800, 1.5)):
        cx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=s, has_touch=True, is_mobile=True); pg = cx.new_page(); pg.add_init_script(SEEN); pg.goto(U); pg.wait_for_selector('#home:not([hidden])'); seed(pg, 0)
        shot = lambda i: (pg.wait_for_timeout(350), pg.screenshot(path=R/f'shots/{name}-{i}.png'))
        shot('1-home'); pg.click('#hplay [data-h=play]'); pg.wait_for_function("/내 차례/.test(document.getElementById('say').textContent)"); pg.wait_for_timeout(1500); shot('2-play')
        go(pg, 'les'); shot('3-course'); pg.click('#parts [data-l=d43]'); pg.click('#lbtn [data-a=next]'); pg.click('#lbtn [data-a=adv]'); pg.click('#lbtn [data-a=adv]'); shot('4-lesson'); pg.click('#lexit')
        go(pg, 'pra'); shot('5-practice'); go(pg, 'me'); shot('6-record'); go(pg, 'set'); opt(pg, 'skin-celadon', True); go(pg, 'home'); pg.click('#hplay [data-h=new]'); shot('7-foes'); cx.close()
    # 대표 그림
    pg = b.new_page(viewport={'width': 1024, 'height': 500}); pg.add_init_script(SEEN); pg.goto(U); pg.wait_for_selector('#home:not([hidden])')
    pg.evaluate("""()=>{const pic=document.querySelector('#hpic').innerHTML,f=[...document.querySelectorAll('#hfoes .face')].map(e=>e.outerHTML);document.body.innerHTML=`<style>.fg{position:fixed;inset:0;display:grid;grid-template-columns:1fr 1fr}.fg .l{padding:0 0 0 56px;display:grid;align-content:center;gap:16px}.fg h1{font-size:82px;white-space:nowrap}.fg p{margin:0;font-size:27px;color:#dfe8f4}.fg .r{overflow:hidden;box-shadow:0 0 50px #0a1d3a}.fg .r svg{width:100%;height:100%;display:block}.fs{display:flex;gap:10px;margin-top:10px}.fs .face{width:64px;border-radius:50%;overflow:hidden}</style><div class="fg"><div class="l"><h1>쪽빛 오목</h1><p>광고 없이 배우고 두는 오목</p><div class="fs">${[0,2,5,6,8,9].map(i=>f[i]).join('')}</div></div><div class="r">${pic}</div></div>`}""")
    pg.wait_for_timeout(300); pg.screenshot(path=R/'feature.png'); b.close()
