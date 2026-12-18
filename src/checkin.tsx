import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronRight,
  CircleAlert,
  ClipboardCheck,
  Copy,
  History,
  Save,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react'
import {
  date,
  emergency,
  followup,
  limits,
  questionnaireEntry,
  questions,
  summary,
  timeOptions,
  type Entry,
} from './observations'
export type Storage = {
  entries: Entry[]
  update: (entries: Entry[]) => boolean
}
export function PageBack({
  to = '/',
  label = 'Home',
  onBack,
}: {
  to?: string
  label?: string
  onBack?: () => void
}) {
  return (
    <button
      className="back"
      onClick={
        onBack ||
        (() => {
          location.hash = to
        })
      }
    >
      <ArrowLeft size={20} />
      {label}
    </button>
  )
}
function Confirm({
  title,
  text,
  confirm,
  action,
  cancel,
}: {
  title: string
  text: string
  confirm: string
  action: () => void
  cancel: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby="confirm-title" onCancel={cancel}>
      <h2 id="confirm-title">{title}</h2>
      <p>{text}</p>
      <div className="buttons">
        <button className="btn soft" onClick={cancel}>
          Cancel
        </button>
        <button className="btn danger" onClick={action}>
          {confirm}
        </button>
      </div>
    </dialog>
  )
}
export function Report({
  entry,
  storage,
  sample = false,
  children,
}: {
  entry: Entry
  storage: Storage
  sample?: boolean
  children?: React.ReactNode
}) {
  const saved = storage.entries.some((item) => item.id === entry.id)
  const [message, setMessage] = useState('')
  const [confirm, setConfirm] = useState(false)
  async function copy() {
    const text = summary(entry)
    try {
      await navigator.clipboard.writeText(text)
      setMessage('Summary copied to the clipboard. It contains text only.')
    } catch {
      setMessage('Select and copy the summary below.')
    }
  }
  return (
    <>
      <div className="heading">
        <div className="eyebrow">
          {sample ? 'Example · ' : ''}
          {entry.method === 'Photo' ? 'Photo observations' : 'Your observations'}
        </div>
        <h1>{entry.title}</h1>
        <p>{date(entry.at)}</p>
      </div>
      {children}
      {entry.lostSkills && <p className="urgent">{followup(true)}</p>}
      <dl className="readings">
        {entry.details.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="callout">
        <h3>Next steps</h3>
        {!entry.lostSkills && <p>{followup()}</p>}
        <p>{limits}</p>
        <a className="text-link" href="#/learn/assessment">
          Getting an assessment <ChevronRight size={17} />
        </a>
      </div>
      <p className="safety">{emergency}</p>
      {sample ? (
        <div className="callout">
          <strong>Example only</strong>
          <p>
            This photo demonstrates a yoga pose. It does not imply a diagnosis. Example results stay
            out of your history.
          </p>
        </div>
      ) : (
        <>
          <div className="buttons">
            {saved ? (
              <a className="btn soft" href="#/history">
                <Check size={19} />
                Saved to history
              </a>
            ) : (
              <button
                className="btn"
                onClick={() => {
                  setMessage(
                    storage.update([entry, ...storage.entries])
                      ? 'Saved on this device.'
                      : 'Could not save. Check your browser’s local storage settings.',
                  )
                }}
              >
                <Save size={19} />
                Save check-in
              </button>
            )}
            <button className="btn soft" onClick={copy}>
              <Copy size={18} />
              Copy summary
            </button>
          </div>
          <p className="feedback" role="status">
            {message}
          </p>
          {message.startsWith('Select') && (
            <textarea
              aria-label="Check-in summary"
              readOnly
              onFocus={(e) => e.target.select()}
              value={summary(entry)}
              rows={8}
            />
          )}
          {!saved && (
            <p className="fineprint">
              Saving keeps text only on this device. Others with access to the app can read it.
            </p>
          )}
          {saved && (
            <button className="text-link remove" onClick={() => setConfirm(true)}>
              <Trash2 size={17} />
              Delete check-in
            </button>
          )}
          {confirm && (
            <Confirm
              title="Delete this check-in?"
              text="This will remove the saved text from this device. This cannot be undone."
              confirm="Delete"
              cancel={() => setConfirm(false)}
              action={() => {
                setConfirm(false)
                if (storage.update(storage.entries.filter((i) => i.id !== entry.id)))
                  location.hash = '/history'
                else
                  setMessage('Unable to remove this check-in. Check your local storage settings.')
              }}
            />
          )}
        </>
      )}
      <div className="finish">
        <a href="#/" className="text-link">
          Return home <ArrowRight size={17} />
        </a>
      </div>
    </>
  )
}
export function Journal({ storage }: { storage: Storage }) {
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState(false)
  return (
    <>
      <div className="heading">
        <h1>Check-in history</h1>
        <p>Review the observations you’ve saved on this device.</p>
      </div>
      {storage.entries.length === 0 ? (
        <div className="panel empty">
          <span className="tile big purple">
            <History />
          </span>
          <h2>No saved check-ins yet</h2>
          <p>
            Choose “Save check-in” after a photo or guided questions to keep a text summary here.
          </p>
          <a className="btn" href="#/">
            Start a check-in <ArrowRight size={18} />
          </a>
        </div>
      ) : (
        <>
          <div className="topics">
            {storage.entries.map((entry) => (
              <a href={'#/history/' + entry.id} className="row" key={entry.id}>
                {entry.method === 'Photo' ? (
                  <span className="tile purple">
                    <Camera />
                  </span>
                ) : (
                  <span className="tile mint">
                    <ClipboardCheck />
                  </span>
                )}
                <div>
                  <strong>{entry.title}</strong>
                  <small>
                    {entry.method} · {date(entry.at)}
                  </small>
                </div>
                <ChevronRight className="chevron" />
              </a>
            ))}
          </div>
          <button className="text-link remove" onClick={() => setConfirm(true)}>
            <Trash2 size={17} />
            Clear history
          </button>
          {confirm && (
            <Confirm
              title="Clear all history?"
              text="All your saved check-ins will be removed from this device. This cannot be undone."
              confirm="Clear all"
              cancel={() => setConfirm(false)}
              action={() => {
                setError(!storage.update([]))
                setConfirm(false)
              }}
            />
          )}
          {error && <p role="alert">Unable to clear history. Check your local storage settings.</p>}
        </>
      )}
      <div className="privacy-note">
        <ShieldCheck size={20} />
        Only text is saved. No photos are stored in history.
      </div>
    </>
  )
}
export function Questions({ storage }: { storage: Storage }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<string[][]>(() => questions.map(() => []))
  const [note, setNote] = useState('')
  const [entry, setEntry] = useState<Entry>()
  useEffect(() => {
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('main')?.focus()
  }, [step, entry])
  const total = questions.length + 1
  const last = step === questions.length
  const question = questions[step]
  const choices = answers[step] || []
  const urgent = answers[0][0] === questions[0].options[0]
  function answer(value: string) {
    setAnswers((prev) => {
      const next = prev.slice()
      if (step === 1 && prev[step][0] !== value) next[4] = []
      if (!question.multiple || value === 'Unsure') next[step] = [value]
      else
        next[step] = choices.includes(value)
          ? choices.filter((x) => x !== value)
          : [...choices.filter((x) => x !== 'Unsure'), value]
      return next
    })
  }
  if (entry)
    return (
      <>
        <PageBack />
        <Report entry={entry} storage={storage} />
      </>
    )
  return (
    <>
      <div className="step-top">
        {step === 0 ? <PageBack /> : <PageBack label="Previous" onBack={() => setStep(step - 1)} />}
        {step > 0 && (
          <a href="#/" className="exit" aria-label="Exit questions" title="Exit without saving">
            <X size={21} />
          </a>
        )}
      </div>
      <div className="progress-info">
        <span>Guided questions</span>
        <span>
          {step + 1} of {total}
        </span>
      </div>
      <progress value={step + 1} max={total} aria-label="Questions completed" />
      <div className="heading">
        <h1>{last ? 'How does this affect daily life?' : question.title}</h1>
        <p>
          {last
            ? 'Optional. Mention tasks, a change in a skill or something you’d like to ask. Leave out names and contact details.'
            : question.hint}
        </p>
      </div>
      {last ? (
        <textarea
          placeholder="For example, it’s harder to hold a spoon with the left hand."
          aria-label="Daily life and notes"
          value={note}
          maxLength={700}
          onChange={(e) => setNote(e.target.value)}
          rows={5}
        />
      ) : (
        <div className="choices" role="group" aria-label={question.title}>
          {(step === 4 ? timeOptions(answers[1][0]) : question.options).map((option, i) => {
            const selected = choices.includes(option)
            return (
              <div key={option}>
                <button
                  className={'choice ' + (selected ? 'selected' : '')}
                  aria-pressed={selected}
                  onClick={() => answer(option)}
                >
                  <span className={question.multiple ? 'box' : 'box radio'}>
                    {selected && <Check size={16} strokeWidth={3} />}
                  </span>
                  {option}
                </button>
                {selected && step === 0 && i < 2 && (
                  <div className="urgent" role="alert">
                    <CircleAlert size={22} />
                    <div>
                      <strong>
                        {urgent ? 'Seek emergency help now' : 'Seek prompt medical advice'}
                      </strong>
                      <p>
                        {urgent ? emergency + ' Do not wait to finish a check-in.' : followup(true)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
      <button
        className="btn wide"
        disabled={urgent || (!last && !choices.length)}
        onClick={() => {
          if (last) setEntry(questionnaireEntry(answers, note))
          else setStep(step + 1)
        }}
      >
        {last ? 'View observations' : 'Continue'}
        <ArrowRight size={19} />
      </button>
      {step === 0 && <p className="fineprint">{limits}</p>}
    </>
  )
}
