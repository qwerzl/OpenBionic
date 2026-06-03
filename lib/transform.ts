import { textVide } from 'text-vide'

interface TransformOptions {
  sep?: string | string[]
  ignoreHtmlTag?: boolean
  ignoreHtmlEntity?: boolean
}

export function transformText(text: string, config: Config, options?: TransformOptions): string {
  return textVide(text, {
    fixationPoint: config.fixation[0],
    ...options,
  })
}
