import { beforeEach, describe, expect, it, vi } from 'vitest'

import { textVide } from 'text-vide'
import { saveAs } from 'file-saver'
import epub from '~/lib/epub'

const { mockLoadAsync } = vi.hoisted(() => {
  return { mockLoadAsync: vi.fn() }
})

// Mock external dependencies
vi.mock('jszip', () => {
  const MockJszip = vi.fn(() => ({
    loadAsync: mockLoadAsync,
  }))
  MockJszip.prototype.loadAsync = mockLoadAsync
  return {
    default: MockJszip,
  }
})

vi.mock('text-vide', () => ({
  textVide: vi.fn((html: string, _opts: any) => `<b>${html}</b>`),
}))

vi.mock('file-saver', () => ({
  saveAs: vi.fn(),
}))

vi.mock('pathe', () => ({
  dirname: vi.fn((path: string) => {
    const parts = path.split('/')
    parts.pop()
    return parts.join('/')
  }),
}))

describe('epub', () => {
  const mockConfig: Config = {
    fixation: [3],
    opacityHighlighted: [100],
    opacityDefault: [100],
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('processes an epub file and saves the result', async () => {
    const containerXml = `<?xml version="1.0"?>
      <container>
        <rootfiles>
          <rootfile full-path="OEBPS/content.opf" />
        </rootfiles>
      </container>`

    const contentOpf = `<?xml version="1.0"?>
      <package>
        <manifest>
          <item href="chapter1.xhtml" media-type="application/xhtml+xml" />
          <item href="style.css" media-type="text/css" />
        </manifest>
      </package>`

    const chapterHtml = '<p>Hello world</p>'
    const processedBlob = new Blob(['processed'])

    const mockInnerZip = {
      file: vi.fn((path: string) => {
        if (path === 'META-INF/container.xml')
          return { async: vi.fn().mockResolvedValue(containerXml) }

        if (path === 'OEBPS/content.opf')
          return { async: vi.fn().mockResolvedValue(contentOpf) }

        if (path === 'OEBPS/chapter1.xhtml')
          return { async: vi.fn().mockResolvedValue(chapterHtml) }

        return null
      }),
      generateAsync: vi.fn().mockResolvedValue(processedBlob),
    }

    mockLoadAsync.mockResolvedValue(mockInnerZip as any)

    const mockFile = new File(['content'], 'test.epub', { type: 'application/epub+zip' })
    const fileList = {
      0: mockFile,
      length: 1,
      item: (_i: number) => mockFile,
      *[Symbol.iterator]() { yield mockFile },
    } as unknown as FileList

    await epub(fileList, mockConfig)

    // Verify container.xml was read
    expect(mockInnerZip.file).toHaveBeenCalledWith('META-INF/container.xml')

    // Verify content.opf was read
    expect(mockInnerZip.file).toHaveBeenCalledWith('OEBPS/content.opf')

    // Verify xhtml file was processed
    expect(mockInnerZip.file).toHaveBeenCalledWith('OEBPS/chapter1.xhtml')

    // Verify textVide was called with the html content and fixation config
    expect(textVide).toHaveBeenCalledWith(chapterHtml, { fixationPoint: 3 })

    // Verify the processed content was written back
    expect(mockInnerZip.file).toHaveBeenCalledWith('OEBPS/chapter1.xhtml', expect.any(String))

    // Verify the zip was generated and saved
    expect(mockInnerZip.generateAsync).toHaveBeenCalledWith({ type: 'blob' })
    expect(saveAs).toHaveBeenCalledWith(processedBlob, 'test.epub')
  })

  it('skips non-html/xhtml files', async () => {
    const containerXml = `<?xml version="1.0"?>
      <container>
        <rootfiles>
          <rootfile full-path="OEBPS/content.opf" />
        </rootfiles>
      </container>`

    const contentOpf = `<?xml version="1.0"?>
      <package>
        <manifest>
          <item href="style.css" media-type="text/css" />
          <item href="image.png" media-type="image/png" />
        </manifest>
      </package>`

    const mockInnerZip = {
      file: vi.fn((path: string) => {
        if (path === 'META-INF/container.xml')
          return { async: vi.fn().mockResolvedValue(containerXml) }

        if (path === 'OEBPS/content.opf')
          return { async: vi.fn().mockResolvedValue(contentOpf) }

        return null
      }),
      generateAsync: vi.fn().mockResolvedValue(new Blob(['result'])),
    }

    mockLoadAsync.mockResolvedValue(mockInnerZip as any)

    const mockFile = new File(['content'], 'test.epub', { type: 'application/epub+zip' })
    const fileList = {
      0: mockFile,
      length: 1,
      item: (_i: number) => mockFile,
      *[Symbol.iterator]() { yield mockFile },
    } as unknown as FileList

    await epub(fileList, mockConfig)

    // textVide should not have been called since there are no html/xhtml files
    expect(textVide).not.toHaveBeenCalled()

    // But saveAs should still be called (output zip is still generated)
    expect(saveAs).toHaveBeenCalled()
  })

  it('processes both .html and .xhtml files', async () => {
    const containerXml = `<?xml version="1.0"?>
      <container>
        <rootfiles>
          <rootfile full-path="OEBPS/content.opf" />
        </rootfiles>
      </container>`

    const contentOpf = `<?xml version="1.0"?>
      <package>
        <manifest>
          <item href="ch1.html" media-type="application/xhtml+xml" />
          <item href="ch2.xhtml" media-type="application/xhtml+xml" />
        </manifest>
      </package>`

    const mockInnerZip = {
      file: vi.fn((path: string) => {
        if (path === 'META-INF/container.xml')
          return { async: vi.fn().mockResolvedValue(containerXml) }

        if (path === 'OEBPS/content.opf')
          return { async: vi.fn().mockResolvedValue(contentOpf) }

        if (path === 'OEBPS/ch1.html' || path === 'OEBPS/ch2.xhtml')
          return { async: vi.fn().mockResolvedValue('<p>text</p>') }

        return null
      }),
      generateAsync: vi.fn().mockResolvedValue(new Blob(['result'])),
    }

    mockLoadAsync.mockResolvedValue(mockInnerZip as any)

    const mockFile = new File(['content'], 'book.epub', { type: 'application/epub+zip' })
    const fileList = {
      0: mockFile,
      length: 1,
      item: (_i: number) => mockFile,
      *[Symbol.iterator]() { yield mockFile },
    } as unknown as FileList

    await epub(fileList, mockConfig)

    expect(textVide).toHaveBeenCalledTimes(2)
  })

  it('uses the fixation value from config', async () => {
    const containerXml = `<?xml version="1.0"?>
      <container>
        <rootfiles>
          <rootfile full-path="content.opf" />
        </rootfiles>
      </container>`

    const contentOpf = `<?xml version="1.0"?>
      <package>
        <manifest>
          <item href="page.xhtml" media-type="application/xhtml+xml" />
        </manifest>
      </package>`

    const mockInnerZip = {
      file: vi.fn((path: string) => {
        if (path === 'META-INF/container.xml')
          return { async: vi.fn().mockResolvedValue(containerXml) }

        if (path === 'content.opf')
          return { async: vi.fn().mockResolvedValue(contentOpf) }

        if (path === '/page.xhtml')
          return { async: vi.fn().mockResolvedValue('<p>text</p>') }

        return null
      }),
      generateAsync: vi.fn().mockResolvedValue(new Blob(['result'])),
    }

    mockLoadAsync.mockResolvedValue(mockInnerZip as any)

    const customConfig: Config = {
      fixation: [5],
      opacityHighlighted: [80],
      opacityDefault: [60],
    }

    const mockFile = new File(['content'], 'test.epub', { type: 'application/epub+zip' })
    const fileList = {
      0: mockFile,
      length: 1,
      item: (_i: number) => mockFile,
      *[Symbol.iterator]() { yield mockFile },
    } as unknown as FileList

    await epub(fileList, customConfig)

    expect(textVide).toHaveBeenCalledWith('<p>text</p>', { fixationPoint: 5 })
  })
})
