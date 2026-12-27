import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import {
  LexicalTypeaheadMenuPlugin,
  MenuOption,
  useBasicTypeaheadTriggerMatch,
} from '@lexical/react/LexicalTypeaheadMenuPlugin'
import MenuItem from '@mui/material/MenuItem'
import MenuList from '@mui/material/MenuList'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { $createTextNode, type TextNode } from 'lexical'
import { useCallback, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  $createDataFieldNode,
  APPLICANT_PROFILE_DATA_FIELDS,
  type ApplicantProfileFieldKey,
} from '../nodes/DataFieldNode'

class DataFieldMenuOption extends MenuOption {
  fieldKey: ApplicantProfileFieldKey
  label: string

  constructor(fieldKey: ApplicantProfileFieldKey, label: string) {
    super(fieldKey)
    this.fieldKey = fieldKey
    this.label = label
  }
}

/**
 * Typeahead plugin that opens a suggestion menu when the user types `#`
 * and inserts a styled {@link DataFieldNode} for immediate applicant profile fields.
 */
export function DataFieldTypeaheadPlugin() {
  const [editor] = useLexicalComposerContext()
  const [queryString, setQueryString] = useState<string | null>(null)

  const checkForTriggerMatch = useBasicTypeaheadTriggerMatch('#', {
    minLength: 0,
  })

  const options = useMemo(() => {
    const normalized = queryString?.trim().toLowerCase() ?? ''
    return APPLICANT_PROFILE_DATA_FIELDS.filter(
      (field) =>
        !normalized ||
        field.label.toLowerCase().includes(normalized) ||
        field.fieldKey.toLowerCase().includes(normalized),
    ).map((field) => new DataFieldMenuOption(field.fieldKey, field.label))
  }, [queryString])

  const handleSelectOption = useCallback(
    (
      selectedOption: DataFieldMenuOption,
      nodeToReplace: TextNode | null,
      closeMenu: () => void,
    ) => {
      editor.update(() => {
        const dataFieldNode = $createDataFieldNode(
          selectedOption.fieldKey,
          selectedOption.label,
        )
        const trailingSpace = $createTextNode(' ')

        if (nodeToReplace) {
          nodeToReplace.replace(dataFieldNode)
          dataFieldNode.insertAfter(trailingSpace)
          trailingSpace.select()
        }

        closeMenu()
      })
    },
    [editor],
  )

  return (
    <LexicalTypeaheadMenuPlugin<DataFieldMenuOption>
      onQueryChange={setQueryString}
      onSelectOption={handleSelectOption}
      triggerFn={checkForTriggerMatch}
      options={options}
      menuRenderFn={(
        anchorElementRef,
        { selectedIndex, selectOptionAndCleanUp, setHighlightedIndex },
      ) => {
        if (!anchorElementRef.current || options.length === 0) {
          return null
        }

        return createPortal(
          <Paper
            elevation={4}
            sx={{
              minWidth: 220,
              maxHeight: 260,
              overflowY: 'auto',
              borderRadius: 1.5,
              zIndex: (theme) => theme.zIndex.modal,
            }}
          >
            <MenuList dense disablePadding>
              {options.map((option, index) => (
                <MenuItem
                  key={option.key}
                  ref={option.setRefElement}
                  selected={selectedIndex === index}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onMouseDown={(event) => {
                    event.preventDefault()
                  }}
                  onClick={() => {
                    setHighlightedIndex(index)
                    selectOptionAndCleanUp(option)
                  }}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 2,
                  }}
                >
                  <Typography variant="body2">{option.label}</Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontFamily: 'monospace' }}
                  >
                    #{option.fieldKey}
                  </Typography>
                </MenuItem>
              ))}
            </MenuList>
          </Paper>,
          anchorElementRef.current,
        )
      }}
    />
  )
}
