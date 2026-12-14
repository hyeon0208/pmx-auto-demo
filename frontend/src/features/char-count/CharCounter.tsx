import { useId, useState } from 'react'
import { countCharacters } from './countCharacters'

export function CharCounter() {
  const [text, setText] = useState('')
  const inputId = useId()
  const totalId = useId()
  const withoutSpacesId = useId()
  const { total, withoutSpaces } = countCharacters(text)

  return (
    <section className="char-counter">
      <label htmlFor={inputId}>글</label>
      <textarea id={inputId} value={text} onChange={(event) => setText(event.target.value)} rows={8} />
      <dl>
        <div>
          <dt id={totalId}>글자 수</dt>
          <dd>
            <output aria-labelledby={totalId}>{total}</output>
          </dd>
        </div>
        <div>
          <dt id={withoutSpacesId}>공백 뺀 글자 수</dt>
          <dd>
            <output aria-labelledby={withoutSpacesId}>{withoutSpaces}</output>
          </dd>
        </div>
      </dl>
    </section>
  )
}
