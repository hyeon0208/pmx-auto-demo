import { useId, useState, type ChangeEvent } from 'react'
import { countCharacters } from './countCharacters'
import { MAX_CHARACTERS, limitInput } from './limitInput'

export function CharCounter() {
  const [text, setText] = useState('')
  const [blocked, setBlocked] = useState(false)
  const inputId = useId()
  const hintId = useId()
  const totalId = useId()
  const withoutSpacesId = useId()
  const totalNoteId = useId()
  const { total, withoutSpaces } = countCharacters(text)

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = event.target
    const limited = limitInput(text, textarea.value)
    setBlocked(limited !== null)
    if (limited === null) {
      setText(textarea.value)
      return
    }
    // Writing the value and caret here, before React restores the controlled value, keeps the caret after the
    // inserted text instead of jumping to the end; React then finds the DOM already matching and leaves it.
    textarea.value = limited.text
    textarea.setSelectionRange(limited.caret, limited.caret)
    setText(limited.text)
  }

  return (
    <section className="char-counter">
      <label htmlFor={inputId}>글</label>
      <textarea id={inputId} value={text} onChange={handleChange} rows={8} aria-describedby={hintId} />
      <p id={hintId} className="limit-hint">
        최대 {MAX_CHARACTERS}자
      </p>
      <p role="status" className="limit-notice">
        {blocked ? `${MAX_CHARACTERS}자까지만 쓸 수 있어요` : ''}
      </p>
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
