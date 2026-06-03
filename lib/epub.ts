import Jszip from 'jszip'
import { textVide } from 'text-vide'
import { dirname } from 'pathe'
import { saveAs } from 'file-saver'

export default async function epub(f: FileList, config: Config) {
  if (!f || f.length === 0)
    throw new Error('No file provided')

  const new_zip = new Jszip()
  const zip = await new_zip.loadAsync(f[0])

  const containerFile = zip.file('META-INF/container.xml')
  if (!containerFile)
    throw new Error('Invalid EPUB: missing META-INF/container.xml')

  const parser = new DOMParser()
  const metaRaw = await containerFile.async('string')
  const meta = parser.parseFromString(metaRaw, 'application/xml')

  const rootfile = meta.getElementsByTagName('rootfile')[0]
  if (!rootfile)
    throw new Error('Invalid EPUB: missing rootfile element in container.xml')

  const contentPath = rootfile.getAttribute('full-path')
  if (!contentPath)
    throw new Error('Invalid EPUB: rootfile missing full-path attribute')

  const contentFile = zip.file(contentPath)
  if (!contentFile)
    throw new Error(`Invalid EPUB: content file not found at ${contentPath}`)

  const content = parser.parseFromString(await contentFile.async('string'), 'application/xml')

  for (const item of content.getElementsByTagName('item')) {
    const href = item.getAttribute('href')
    if (!href)
      continue

    const path = `${dirname(contentPath)}/${href}`
    if (path.endsWith('.html') || path.endsWith('.xhtml')) {
      const htmlFile = zip.file(path)
      if (!htmlFile)
        continue

      const html = await htmlFile.async('string')
      const processedHtml = textVide(html, { fixationPoint: config.fixation[0] })
      zip.file(path, processedHtml)
    }
  }

  saveAs(await zip.generateAsync({ type: 'blob' }), f[0].name)
}
