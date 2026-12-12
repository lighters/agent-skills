// Optional offline smoke test. Run with Node + Playwright and a local Chromium.
const {chromium}=require('playwright'), {pathToFileURL}=require('node:url'), path=require('node:path'),
  fs=require('node:fs'),assert=require('node:assert/strict');
async function test(){
  const [file,dir]=process.argv.slice(2);
  if(!file||!dir)throw Error('browser-check.cjs FILE.html EMPTY_SCREENSHOT_DIR');
  fs.mkdirSync(dir,{recursive:true});
  if(fs.readdirSync(dir).length)throw Error('Choose an empty directory for screenshots.');
  const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||undefined,
    args:['--disable-background-networking','--disable-sync']});
  try{
    const errs=[];
    const page=await browser.newPage({offline:true,viewport:{width:1440,height:900}});
    page.on('pageerror',e=>errs.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url()))errs.push('Unexpected network request')});
    const press=k=>page.keyboard.press(k);
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.waitForSelector('#art img.page');
    await page.waitForTimeout(1800);
    const n=await page.evaluate(()=>pages.length);
    await press('o');await page.waitForSelector('#stage.raw');
    await press('o');await press('t');await page.waitForSelector('aside p');await press('t');
    await press('p');await page.waitForSelector('aside p');await press('p');
    await press('g');assert.equal(await page.locator('#tiles button').count(),n);await press('Escape');
    if(!await page.evaluate(()=>quiet))await press('m');
    await page.waitForSelector("#toast",{state:"hidden"});
    for(let k=0;k<n;k++){
      await page.evaluate(k=>go(k),k);
      const ok=await page.evaluate(async()=>{
        const a=art.querySelector('img.page'),p=pages[i],box=stage.getBoundingClientRect();
        await Promise.all([...art.querySelectorAll('img')].map(im=>im.decode()));
        const t=art.querySelector('text');
        if (p.layout) {
          const items=[...art.querySelectorAll('.composition .paragraph')].sort((a,b)=>a.dataset.id-b.dataset.id);
          if(items.length!==p.text.length || items.some((a,i)=>a.textContent!==p.text[i])) return false;
        }
        return a.src===p.src&&a.naturalWidth===p.w&&a.naturalHeight===p.h&&
          box.x>=-1&&box.y>=-1&&box.right<=innerWidth+1&&box.bottom<=view.clientHeight+1&&
          (!t||t.textContent===p.title.label);
      });
      assert.ok(ok,'P'+(k+1)+' image, frame or title mismatch');
      await page.locator('#stage').screenshot({path:path.join(dir,'p'+String(k+1).padStart(3,'0')+'.png')});
    }
    await press('d');await press('Escape');
    await page.setViewportSize({width:390,height:844});await page.waitForTimeout(250);
    assert.ok(await page.evaluate(()=>stage.getBoundingClientRect().width<=391));
    assert.deepEqual(errs,[]);console.log('Checked '+n+' pages offline. Review screenshots at '+dir);
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
