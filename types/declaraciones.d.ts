declare module 'nspell' {
  interface Dictionary {
    aff: Buffer | string
    dic: Buffer | string
  }

  interface NSpell {
    correct(word: string): boolean
    suggest(word: string): string[]
    add(word: string, model?: string): NSpell
    remove(word: string): NSpell
    dictionary(dic: string | Buffer): NSpell
    personal(dic: string | Buffer): NSpell
    wordCharacters(): string | undefined
  }

  function nspell(dictionary: Dictionary | Dictionary[]): NSpell
  export default nspell
}

declare module 'dictionary-es' {
  interface Dictionary {
    aff: Buffer
    dic: Buffer
  }

  const dictionary: Dictionary
  export default dictionary
}
