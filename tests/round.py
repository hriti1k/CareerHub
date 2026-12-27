# Run against the Node server with Playwright and Chromium installed.
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-fake-device-for-media-stream'])
 t=b.new_page(viewport={'width':390,'height':844},permissions=['camera','microphone'])
 t.set_default_timeout(3500)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 def click(a):t.locator('[data-do="'+a+'"]').click()
 def judge(route):
  body=route.request.post_data_json
  a=list(map(int,body['stdin'].split()))[1:]
  result=sum(x>1 for x in a) if body['source_code']=='correct' else 99
  route.fulfill(json={'status':{'id':3},'stdout':str(result)},headers={'Access-Control-Allow-Origin':'*'})
 t.route('https://ce.judge0.com/**',judge)
 t.goto('http://localhost:3000/round-one.html')
 click('go 5')
 click('open 0')
 submit=t.locator('[data-do=submit]')
 def run():
  click('run')
  t.get_by_text('Ready to submit',exact=False).wait_for()
 assert submit.is_disabled()
 click('run')
 t.get_by_text('Received: 99',exact=False).wait_for()
 assert submit.is_disabled()
 t.fill('#code','correct')
 run()
 t.fill('#code','edited')
 assert submit.is_disabled()
 t.fill('#code','correct')
 run()
 t.select_option('#language','Java')
 assert submit.is_disabled()
 t.select_option('#language','JavaScript')
 run()
 click('submit')
 t.get_by_text('1 / 1 points').wait_for()
 click('go 4')
 click('start')
 for _ in range(8):
  click('answer 0')
  click('next')
 click('go 2')
 click('room')
 click('devices')
 t.wait_for_selector('#preview')
 t.evaluate('window.tracks=document.querySelector("#preview").srcObject.getTracks()')
 click('suggest')
 assert 'Practice note' in t.inner_text('#guidance')
 click('camera')
 assert t.evaluate('tracks.every(t=>t.readyState==="ended")')
 click('camera')
 t.wait_for_selector('#preview')
 t.evaluate('window.tracks=document.querySelector("#preview").srcObject.getTracks()')
 for i in range(10):
  assert t.inner_text('#counter') == f'Question {i+1:02d} / 10'
  t.fill('#response','An example')
  click('send')
 assert t.evaluate('tracks.every(t=>t.readyState==="ended")')
 t.get_by_text('10 / 10 answered').wait_for()
 click('go 6')
 assert t.locator('details').count()==3
 assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 click('go 3')
 click('start')
 click('hint')
 click('finish')
 click('theme')
 click('go 7')
 assert not errors,errors
 print('Browser checks passed')
 b.close()
