"""Exercise the generated offline lookup and recipe with a local headless browser."""
from pathlib import Path
from playwright.sync_api import sync_playwright

table=Path(__file__).resolve().parents[1]/'index/参数表.html'
assert table.exists(),'Build the offline catalog'
with sync_playwright() as driver:
    browser=driver.chromium.launch(channel='chrome')
    page=browser.new_page(viewport=dict(width=1280,height=820))
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(table.as_uri())
    page.locator('#search').fill('PHMChinWidth')
    assert page.locator('tbody tr').count()==1
    page.locator('tbody input').fill('-0.25')
    page.locator('tbody button').click()
    assert '"PHMChinWidth": -0.25' in page.locator('#recipe').input_value()
    page.locator('#figure').select_option('8M')
    assert page.locator('#recipe').input_value()=='{}'
    page.locator('#figure').select_option('8')
    assert '-0.25' in page.locator('#recipe').input_value()
    page.locator('#search').fill('SCLArmsLength')
    assert page.locator('tbody tr').count()==2
    page.locator('#search').fill('')
    page.locator('#status').select_option('moved')
    assert page.locator('tbody tr').count()>0
    print(page.locator('#count').inner_text())
    assert not errors,errors
    browser.close()
