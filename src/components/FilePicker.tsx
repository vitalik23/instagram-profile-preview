import { forwardRef } from 'react'

/** Hidden <input type=file> opening the phone gallery. */
export const FilePicker = forwardRef<
  HTMLInputElement,
  { multiple?: boolean; accept?: string; onFiles: (files: File[]) => void }
>(function FilePicker({ multiple, accept = 'image/*', onFiles }, ref) {
  return (
    <input
      ref={ref}
      type="file"
      accept={accept}
      multiple={multiple}
      hidden
      onChange={(e) => {
        const files = Array.from(e.target.files ?? [])
        e.target.value = ''
        if (files.length) onFiles(files)
      }}
    />
  )
})
