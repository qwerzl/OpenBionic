import Jszip from 'jszip'
import { textVide } from 'text-vide'
import { dirname } from 'pathe'
import { saveAs } from 'file-saver'

export default async function epub(f: FileList, config: Config) {
  const zip = await new Jszip().loadAsync(f[0])
  const parser = new DOMParser()

  const containerFile = zip.file('META-INF/container.xml')
  if (!containerFile)
    throw new Error('Invalid EPUB: missing META-INF/container.xml')

  const metaRaw = await containerFile.async('string')
  const meta = parser.parseFromString(metaRaw, 'application/xml')

  const rootfile = meta.getElementsByTagName('rootfile')[0]
  const contentPath = rootfile?.getAttribute('full-path')
  if (!contentPath)
    throw new Error('Invalid EPUB: missing rootfile full-path')

  const contentFile = zip.file(contentPath)
  if (!contentFile)
    throw new Error(`Invalid EPUB: missing content file at ${contentPath}`)

  const content = parser.parseFromString(await contentFile.async('string'), 'application/xml')

  for (const item of content.getElementsByTagName('item')) {
    const href = item.getAttribute('href')
    if (!href)
      continue
    const path = `${dirname(contentPath)}/${href}`
    if (path.endsWith('.html') || path.endsWith('.xhtml')) {
      const file = zip.file(path)
      if (!file)
        continue
      const html = await file.async('string')
      const processedHtml = textVide(html, { fixationPoint: config.fixation[0] })
      zip.file(path, processedHtml)
    }
  }

  saveAs(await zip.generateAsync({ type: 'blob' }), f[0].name)
}
