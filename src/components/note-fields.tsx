import { useEffect } from "react"
import { CheckIcon } from "lucide-react"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { ANCHOR_LABELS, NOTE_PRESETS } from "@/domain/constants"
import type { NoteAnchor, NotePreset } from "@/domain/types"

const ANCHOR_HELP: Record<NoteAnchor, string> = {
  exercise: "La nota quedará asociada al ejercicio actual.",
  session: "La nota quedará asociada a esta sesión.",
  routine: "La nota estará disponible en futuras sesiones de esta rutina.",
}

export function hasNoteContent(presets: NotePreset[], text: string): boolean {
  return presets.length > 0 || text.trim().length > 0
}

export function NoteFields({
  presets,
  onPresets,
  text,
  onText,
  anchor,
  onAnchor,
  anchors,
  error,
  compact = false,
}: {
  presets: NotePreset[]
  onPresets: (presets: NotePreset[]) => void
  text: string
  onText: (text: string) => void
  anchor: NoteAnchor
  onAnchor: (anchor: NoteAnchor) => void
  anchors: NoteAnchor[]
  error?: string
  compact?: boolean
}) {
  const available = anchors.filter((item) => item in ANCHOR_HELP)
  const selected = available.includes(anchor) ? anchor : available[0]

  useEffect(() => {
    if (selected && selected !== anchor) onAnchor(selected)
  }, [anchor, onAnchor, selected])

  return (
    <FieldGroup className={compact ? "gap-3" : undefined}>
      <Field
        data-invalid={error ? true : undefined}
        className={compact ? "@container/presets gap-1.5" : undefined}
      >
        <FieldLabel>Opciones rápidas</FieldLabel>
        <ToggleGroup
          type="multiple"
          variant="outline"
          size="lg"
          value={presets}
          onValueChange={(value) => {
            onPresets(
              value.filter((item): item is NotePreset =>
                NOTE_PRESETS.some((preset) => preset.id === item),
              ),
            )
          }}
          aria-label="Opciones rápidas"
          className={
            compact
              ? "grid w-full grid-cols-1 gap-2 @[16rem]/presets:grid-cols-2"
              : "w-full flex-wrap"
          }
        >
          {NOTE_PRESETS.map((preset) => (
            <ToggleGroupItem
              key={preset.id}
              value={preset.id}
              className={
                compact
                  ? "h-auto min-h-11 w-full min-w-0 shrink whitespace-normal px-2 text-center leading-snug"
                  : "min-h-11 whitespace-normal"
              }
            >
              {preset.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>
      <Field data-invalid={error ? true : undefined} className={compact ? "gap-1.5" : undefined}>
        <FieldLabel htmlFor="nota-texto">Texto</FieldLabel>
        <Textarea
          id="nota-texto"
          value={text}
          onChange={(event) => onText(event.target.value)}
          aria-invalid={error ? true : undefined}
          placeholder="Qué pasó en esta serie o en el día"
          rows={compact ? 2 : 3}
          className={compact ? "min-h-16" : undefined}
        />
        {error ? <FieldError>{error}</FieldError> : null}
      </Field>
      {available.length > 0 && selected ? (
        <Field className={compact ? "@container/anclas gap-1.5" : undefined}>
          <FieldLabel id="nota-ancla-label">Asociar a</FieldLabel>
          <ToggleGroup
            type="single"
            variant="outline"
            size="lg"
            value={selected}
            onValueChange={(value) => {
              if (value === "exercise" || value === "session" || value === "routine") onAnchor(value)
            }}
            aria-labelledby="nota-ancla-label"
            className={
              compact
                ? "flex w-full flex-wrap gap-2"
                : "grid w-full grid-cols-1 gap-2 sm:grid-cols-3"
            }
          >
            {available.map((item) => (
              <ToggleGroupItem
                key={item}
                value={item}
                className={
                  compact
                    ? "h-12 max-w-full min-h-11 w-auto shrink-0 basis-auto px-3 whitespace-nowrap @[24rem]/anclas:grow"
                    : "min-h-11 w-full whitespace-normal px-2"
                }
              >
                <CheckIcon className="size-4 opacity-0 group-data-[state=on]/toggle:opacity-100" />
                {ANCHOR_LABELS[item]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <FieldDescription>{ANCHOR_HELP[selected]}</FieldDescription>
        </Field>
      ) : null}
    </FieldGroup>
  )
}
