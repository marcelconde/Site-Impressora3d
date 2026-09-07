import { test, expect } from '@playwright/test';

for(const width of [1280,390])test(`admin deletion requires exact confirmation and refreshes metrics at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.addInitScript(()=>sessionStorage.setItem('forgecon_token','admin'));
  const quote={id:'abc123',number:'ORC-2026-12345678',version:3,status:'accepted',orderStatus:'production',response:{name:'Cliente teste',email:'cliente@example.com'},document:{client:'Cliente teste',items:[{name:'Estátua',quantity:1,unitCents:2000,totalCents:2000}],totalCents:2000,delivery:'pickup',payment:'Pix'},link:'/proposta/#demo',orderLink:'/acompanhar/#demo'};
  let deleted=false,deletions=[],dashboardReads=0,fail=false;
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://api.forgecon.com.br/**',route=>{
    const path=new URL(route.request().url()).pathname;
    if(route.request().method()==='DELETE'){
      deletions.push(route.request().postDataJSON());
      if(fail)return route.fulfill({status:409,json:{error:'Orçamento atualizado. Reabra os detalhes antes de excluir.'}});
      deleted=true;return route.fulfill({json:{ok:true}});
    }
    if(path==='/dashboard')dashboardReads++;
    const data=path==='/auth/me'?{user:{id:1,name:'Admin',email:'admin@example.com',role:'admin'}}:path==='/quotes'?{quotes:deleted?[]:[quote],nextOffset:null}:path==='/quotes/abc123'?{quote,events:[],payments:[{amount_cents:1000,created_at:1788700000,note:'Teste'}],notifications:[]}:path==='/dashboard'?{quotes:[],orders:[],monthly:[],approved:{count:0,cents:0},received:{cents:0},balance:{cents:0}}:path==='/products'?{products:[]}:path==='/categories'?{categories:[]}:{};
    return route.fulfill({json:data});
  });
  await page.goto('/admin/');await page.locator('[data-view="quotes"]').click();await page.locator('[data-open-quote]').click();
  const button=page.getByRole('button',{name:'Excluir orçamento',exact:true});
  await expect(button).toBeVisible();
  page.once('dialog',dialog=>dialog.dismiss());await button.click();expect(deletions).toHaveLength(0);
  page.once('dialog',dialog=>dialog.accept('errado'));await button.click();
  await expect(page.locator('#quoteDetailMessage')).toContainText('Nenhum orçamento foi excluído');expect(deletions).toHaveLength(0);
  fail=true;page.once('dialog',dialog=>dialog.accept(quote.number));await button.click();
  await expect(page.locator('#quoteDetailMessage')).toContainText('Reabra os detalhes');await expect(button).toBeEnabled();
  await page.locator('#quoteDetail').screenshot({path:`/tmp/forgecon-delete-${width}.png`});
  fail=false;page.once('dialog',dialog=>{expect(dialog.message()).toContain('Isso não estorna pagamentos');return dialog.accept(quote.number);});await button.click();
  await expect(page.locator('#quoteDetail')).not.toBeVisible();
  await expect(page.locator('#savedQuotes')).toContainText('Nenhum orçamento');
  await expect(page.locator('#quotesMessage')).toContainText('excluído da operação');
  expect(deletions.at(-1)).toEqual({version:3,confirmNumber:quote.number});expect(dashboardReads).toBeGreaterThan(0);expect(errors).toEqual([]);
});

test('editors do not see the deletion button',async({page})=>{
  await page.addInitScript(()=>sessionStorage.setItem('forgecon_token','editor'));
  const quote={id:'abc123',number:'ORC-2026-12345678',status:'awaiting',document:{client:'Cliente',items:[],totalCents:2000,delivery:'pickup'}};
  await page.route('https://api.forgecon.com.br/**',route=>{
    const path=new URL(route.request().url()).pathname;
    return route.fulfill({json:path==='/auth/me'?{user:{id:2,name:'Editor',email:'editor@example.com',role:'editor'}}:path==='/quotes'?{quotes:[quote],nextOffset:null}:path==='/quotes/abc123'?{quote,events:[],payments:[]}:path==='/products'?{products:[]}:path==='/categories'?{categories:[]}:{}});
  });
  await page.goto('/admin/');await page.locator('[data-view="quotes"]').click();await page.locator('[data-open-quote]').click();
  await expect(page.locator('[data-delete-quote]')).toHaveCount(0);
});
