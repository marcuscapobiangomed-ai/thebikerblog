const HOST = 'blog.thebiker.com.br'
const KEY = '2fca965b5f2146e18601d88d367f7baa'
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`
const SITEMAP_URL = `https://${HOST}/sitemap.xml`

async function main() {
  const keyCheck = await fetch(KEY_LOCATION)
  if (!keyCheck.ok) {
    console.warn(`IndexNow key ainda não acessível (${keyCheck.status}): ${KEY_LOCATION}`)
    return
  }

  const sitemapResponse = await fetch(SITEMAP_URL)
  if (!sitemapResponse.ok) {
    console.warn(`Sitemap indisponível para IndexNow (${sitemapResponse.status})`)
    return
  }

  const xml = await sitemapResponse.text()
  const urlList = [...xml.matchAll(/<loc>(https:\/\/[^<]+)<\/loc>/g)].map((match) => match[1].trim())
  if (urlList.length === 0) {
    console.warn('Nenhuma URL encontrada no sitemap.xml para IndexNow.')
    return
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urlList.slice(0, 10000),
  }

  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  })

  console.log(`IndexNow ping: HTTP ${response.status} (${urlList.length} URLs enviadas)`)
}

main().catch((error) => {
  console.warn('Aviso ao enviar ping IndexNow:', error.message)
})
