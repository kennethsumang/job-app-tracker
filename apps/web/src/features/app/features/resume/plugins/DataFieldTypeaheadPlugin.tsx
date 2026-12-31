import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import {
  LexicalTypeaheadMenuPlugin,
  MenuOption,
  SCROLL_TYPEAHEAD_OPTION_INTO_VIEW_COMMAND,
  useBasicTypeaheadTriggerMatch,
} from '@lexical/react/LexicalTypeaheadMenuPlugin'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted'
import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import MenuList from '@mui/material/MenuList'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import {
  $createParagraphNode,
  $createTextNode,
  COMMAND_PRIORITY_HIGH,
  type TextNode,
} from 'lexical'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { FullApplicantProfile } from '@/features/app/features/applicant-profile'
import {
  buildDataFieldCatalog,
  type DataFieldMenuGroup,
  filterDataFieldCatalog,
} from '../lib/editor'
import { $createDataFieldNode } from '../nodes/DataFieldNode'
import { $createDataListFieldNode } from '../nodes/DataListFieldNode'
import type { DataFieldCatalogItem } from '../types/data-fields'

type TypeaheadOptionPayload =
  | { kind: 'back' }
  | { kind: 'group'; group: DataFieldMenuGroup }
  | { kind: 'field'; item: DataFieldCatalogItem; useChipLabel: boolean }

class DataFieldMenuOption extends MenuOption {
  payload: TypeaheadOptionPayload

  constructor(key: string, payload: TypeaheadOptionPayload) {
    super(key)
    this.payload = payload
  }
}

function insertListFieldBlock(
  nodeToReplace: TextNode | null,
  item: Extract<DataFieldCatalogItem, { kind: 'list' }>,
): void {
  const listNode = $createDataListFieldNode(item.ref, item.chipLabel)
  const trailingParagraph = $createParagraphNode()

  if (!nodeToReplace) {
    return
  }

  const topBlock = nodeToReplace.getTopLevelElementOrThrow()
  nodeToReplace.remove()

  if (topBlock.getTextContent().trim().length === 0) {
    topBlock.replace(listNode)
  } else {
    topBlock.insertAfter(listNode)
  }

  listNode.insertAfter(trailingParagraph)
  trailingParagraph.select()
}

interface DataFieldTypeaheadPluginProps {
  applicantProfile: FullApplicantProfile
}

/**
 * Typeahead plugin that opens a drill-down & searchable suggestion menu when
 * the user types `#`, inserting inline {@link DataFieldNode} or block-level
 * {@link DataListFieldNode} tokens for any field in `FullApplicantProfile`.
 */
export function DataFieldTypeaheadPlugin({
  applicantProfile,
}: Readonly<DataFieldTypeaheadPluginProps>) {
  const [editor] = useLexicalComposerContext()
  const [queryString, setQueryString] = useState<string | null>(null)
  const [groupStack, setGroupStack] = useState<DataFieldMenuGroup[]>([])
  const menuPaperRef = useRef<HTMLDivElement | null>(null)

  const checkForTriggerMatch = useBasicTypeaheadTriggerMatch('#', {
    minLength: 0,
  })

  const handleClose = useCallback(() => {
    setGroupStack([])
  }, [])

  // Prevent scroll events inside the dropdown Paper from reaching Lexical's
  // document-level capture scroll listener, which otherwise mistakes internal
  // menu scrolling for the editor scrolling out of view and closes the menu.
  useEffect(() => {
    const handleWindowScrollCapture = (event: Event) => {
      const menuEl = menuPaperRef.current
      if (!menuEl || !(event.target instanceof Node)) return
      if (event.target === menuEl || menuEl.contains(event.target)) {
        event.stopPropagation()
      }
    }

    window.addEventListener('scroll', handleWindowScrollCapture, {
      capture: true,
    })
    return () => {
      window.removeEventListener('scroll', handleWindowScrollCapture, {
        capture: true,
      })
    }
  }, [])

  // Keep arrow-key scrolling confined to the dropdown Paper via scrollTop
  // instead of Lexical's native scrollIntoView, which can nudge outer containers.
  useEffect(() => {
    return editor.registerCommand(
      SCROLL_TYPEAHEAD_OPTION_INTO_VIEW_COMMAND,
      ({ option }) => {
        const menuEl = menuPaperRef.current
        const itemEl = option.ref?.current
        if (!menuEl || !itemEl) return false

        const menuRect = menuEl.getBoundingClientRect()
        const itemRect = itemEl.getBoundingClientRect()

        if (itemRect.bottom > menuRect.bottom) {
          menuEl.scrollTop += itemRect.bottom - menuRect.bottom
        } else if (itemRect.top < menuRect.top) {
          menuEl.scrollTop -= menuRect.top - itemRect.top
        }
        return true
      },
      COMMAND_PRIORITY_HIGH,
    )
  }, [editor])

  const catalog = useMemo(
    () => buildDataFieldCatalog(applicantProfile),
    [applicantProfile],
  )

  const options = useMemo<DataFieldMenuOption[]>(() => {
    const trimmedQuery = queryString?.trim() ?? ''

    if (trimmedQuery.length > 0) {
      return filterDataFieldCatalog(catalog.allItems, trimmedQuery).map(
        (item) =>
          new DataFieldMenuOption(item.id, {
            kind: 'field',
            item,
            useChipLabel: true,
          }),
      )
    }

    const activeGroup = groupStack.at(-1)
    if (!activeGroup) {
      return [
        ...catalog.profileItems.map(
          (item) =>
            new DataFieldMenuOption(item.id, {
              kind: 'field',
              item,
              useChipLabel: false,
            }),
        ),
        ...catalog.groups.map(
          (group) =>
            new DataFieldMenuOption(group.id, { kind: 'group', group }),
        ),
      ]
    }

    const nextOptions: DataFieldMenuOption[] = [
      new DataFieldMenuOption('__back__', { kind: 'back' }),
    ]

    if (activeGroup.subgroups) {
      for (const subgroup of activeGroup.subgroups) {
        nextOptions.push(
          new DataFieldMenuOption(subgroup.id, {
            kind: 'group',
            group: subgroup,
          }),
        )
      }
    }

    for (const item of activeGroup.items) {
      nextOptions.push(
        new DataFieldMenuOption(item.id, {
          kind: 'field',
          item,
          useChipLabel: false,
        }),
      )
    }

    return nextOptions
  }, [catalog, groupStack, queryString])

  const handleSelectOption = useCallback(
    (
      selectedOption: DataFieldMenuOption,
      nodeToReplace: TextNode | null,
      closeMenu: () => void,
    ) => {
      const { payload } = selectedOption

      if (payload.kind === 'back') {
        setGroupStack((prev) => prev.slice(0, -1))
        return
      }

      if (payload.kind === 'group') {
        setGroupStack((prev) => [...prev, payload.group])
        return
      }

      editor.update(() => {
        if (payload.item.kind === 'list') {
          insertListFieldBlock(nodeToReplace, payload.item)
        } else if (nodeToReplace) {
          const dataFieldNode = $createDataFieldNode(
            payload.item.ref,
            payload.item.chipLabel,
          )
          const trailingSpace = $createTextNode(' ')
          nodeToReplace.replace(dataFieldNode)
          dataFieldNode.insertAfter(trailingSpace)
          trailingSpace.select()
        }
      })

      setGroupStack([])
      closeMenu()
    },
    [editor],
  )

  return (
    <LexicalTypeaheadMenuPlugin<DataFieldMenuOption>
      onQueryChange={setQueryString}
      onClose={handleClose}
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
            ref={menuPaperRef}
            elevation={4}
            sx={{
              minWidth: 260,
              maxWidth: 360,
              maxHeight: 280,
              overflowY: 'auto',
              borderRadius: 1.5,
              zIndex: (theme) => theme.zIndex.modal,
            }}
          >
            <MenuList dense disablePadding>
              {options.map((option, index) => (
                <DataFieldMenuItem
                  key={option.key}
                  option={option}
                  selected={selectedIndex === index}
                  onHover={() => setHighlightedIndex(index)}
                  onSelect={() => {
                    setHighlightedIndex(index)
                    selectOptionAndCleanUp(option)
                  }}
                />
              ))}
            </MenuList>
          </Paper>,
          anchorElementRef.current,
        )
      }}
    />
  )
}

interface DataFieldMenuItemProps {
  option: DataFieldMenuOption
  selected: boolean
  onHover: () => void
  onSelect: () => void
}

function DataFieldMenuItem({
  option,
  selected,
  onHover,
  onSelect,
}: Readonly<DataFieldMenuItemProps>) {
  const { payload } = option

  return (
    <MenuItem
      ref={option.setRefElement}
      selected={selected}
      onMouseEnter={onHover}
      onMouseDown={(event) => {
        event.preventDefault()
      }}
      onClick={onSelect}
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 1.5,
      }}
    >
      {payload.kind === 'back' && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <ArrowBackIcon sx={{ fontSize: 16 }} color="action" />
          <Typography variant="body2" color="text.secondary">
            Back
          </Typography>
        </Box>
      )}

      {payload.kind === 'group' && (
        <>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" noWrap>
              {payload.group.label}
            </Typography>
            {payload.group.subtitle && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block' }}
                noWrap
              >
                {payload.group.subtitle}
              </Typography>
            )}
          </Box>
          <ChevronRightIcon
            sx={{ fontSize: 18, flexShrink: 0 }}
            color="action"
          />
        </>
      )}

      {payload.kind === 'field' && (
        <>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              minWidth: 0,
            }}
          >
            {payload.item.kind === 'list' && (
              <FormatListBulletedIcon
                sx={{ fontSize: 16, flexShrink: 0 }}
                color="secondary"
              />
            )}
            <Typography variant="body2" noWrap>
              {payload.useChipLabel
                ? payload.item.chipLabel
                : payload.item.shortLabel}
            </Typography>
          </Box>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontFamily: 'monospace', flexShrink: 0 }}
          >
            {payload.item.hint}
          </Typography>
        </>
      )}
    </MenuItem>
  )
}
