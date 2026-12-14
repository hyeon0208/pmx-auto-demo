import { useId, useState } from 'react'
import { countCharacters } from './countCharacters'

export function CharCounter() {
  const [text, setText] = useState('')
  const inputId = useId()
  const totalId = useId()
  const withoutSpacesId = useId()
  const totalNoteId = useId()
  const { total, withoutSpaces } = countCharacters(text)

  return (
    <section className="char-counter">
      <label htmlFor={inputId}>글</label>
      <textarea id={inputId} value={text} onChange={(event) => setText(event.target.value)} rows={8} />
      <dl>
        <div className="count-primary">
          <dt id={totalId}>글자 수</dt>
          <dd>
            <output aria-labelledby={totalId} aria-describedby={totalNoteId}>
              {total}
            </output>{' '}
            <span id={totalNoteId} className="count-note">
              공백 포함
            </span>
          </dd>
        </div>
        <div className="count-secondary">
          <dt id={withoutSpacesId}>공백 뺀 글자 수</dt>
          <dd>
            <output aria-labelledby={withoutSpacesId}>{withoutSpaces}</output>
          </dd>
        </div>
      </dl>
    </section>
  )
}
