// A field for a name or title: one line of text that wraps, so a long one can be read.
import TextField, { type TextFieldProps } from '@mui/material/TextField'

type NameFieldProps = Omit<TextFieldProps, 'multiline' | 'onChange' | 'onKeyDown' | 'onFocus' | 'slotProps'> & {
  onChange: (value: string) => void
  maxLength: number
  readOnly?: boolean
}

export function NameField({ onChange, maxLength, readOnly, ...props }: NameFieldProps) {
  return (
    <TextField
      {...props}
      multiline
      onChange={(event) => onChange(event.target.value.replace(/[\r\n]+/g, ' '))}
      // Enter saves the form, as it does in a field of one line.
      onKeyDown={(event) => {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
        event.preventDefault()
        event.currentTarget.closest('form')?.requestSubmit()
      }}
      // Typing carries on from the end. A click still puts the cursor where it lands.
      onFocus={(event) => {
        const field = event.target as HTMLTextAreaElement
        if (field.selectionEnd === 0) field.setSelectionRange(field.value.length, field.value.length)
      }}
      slotProps={{ htmlInput: { maxLength, readOnly, enterKeyHint: 'done' } }}
    />
  )
}
