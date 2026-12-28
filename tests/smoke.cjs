// README'deki sunucu açıkken Playwright ve Chrome ile çalıştırılır.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url='http://127.0.0.1:8765/'
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  const errors=[]
  try{
    const p=await browser.newPage({reducedMotion:'reduce',serviceWorkers:'block',locale:'tr-TR'})
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(5000)
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready)
    for(const [width,height] of [[320,568],[390,844],[768,1024],[912,650],[1280,720],[1920,1080]]){
      await p.setViewportSize({width,height})
      assert.ok(await p.evaluate(()=>['.logo','#kur','#hkod','#kat','#yer'].every(sel=>{
        const e=document.querySelector(sel),r=e.getBoundingClientRect()
        return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&e.scrollWidth<=e.clientWidth+1
      })), 'Ana ekran '+width)
    }
    await p.setViewportSize({width:390,height:844})
    await p.click('#kat')
    await p.fill('#k','1234')
    await p.fill('#a','Ada')
    await p.press('#a','Enter')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'k')
    assert.equal(await p.inputValue('#a'),'Ada')
    await p.click('#geri')
    await p.click('#yer')
    for(const ad of ['Ada','ada','Deniz','Mert','Can']){
      await p.fill('#ya',ad)
      await p.press('#ya','Enter')
    }
    assert.equal(await p.locator('#oyl .x').count(),4)
    await p.click('[data-t]')
    await p.click('[data-f=quiz]')
    assert.equal(await p.locator('.pak:not(.m-quiz)').count(),0)
    await p.locator('.pak.m-quiz').first().click()
    for(let i=0;i<10;i++){
      await p.locator('.yb').first().click()
      assert.equal(await p.locator('.sik .w').count(),1)
      await p.click('#sonra')
    }
    await p.waitForSelector('#tkr')
    const packs=await p.evaluate(()=>{
      yerelKur()
      for(const pak of PAK){
        yBasla(pak.id)
        if(!document.querySelector('.oyun')||L.pk!==pak)throw Error(pak.id)
      }
      ana()
      return [PAK.length,new Set(PAK.map(p=>p.motor)).size]
    })
    assert.deepEqual(packs,[52,11])
    await p.clock.install()
    await p.evaluate(()=>window.Peer=class{on(){} destroy(){}})
    await p.click('#kur')
    await p.click('#geri')
    await p.click('#kur')
    await p.clock.fastForward(12500)
    assert.match(await p.locator('.hata').innerText(),/Oda kurulamadı/)
    await p.click('#g')
    await p.route('**/content/benhic.js',r=>r.abort())
    await p.reload()
    assert.match(await p.locator('[role=alert]').innerText(),/yüklenemedi/)
    assert.deepEqual(errors,[])
    console.log('OK: 6 ekran, form, filtre, 10 soru, 52 paket, zaman aşımı, eksik paket')
  }finally{await browser.close()}
})()
