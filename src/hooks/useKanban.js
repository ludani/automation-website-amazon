import { useState, useEffect } from 'react'

const STORAGE_KEY = 'traffix_kanban_state'

const initialState = {
  cards: {},
  columns: {
    backlog: {
      id: 'backlog',
      title: 'Backlog',
      cardIds: [],
    },
    'em-andamento': {
      id: 'em-andamento',
      title: 'Em andamento',
      cardIds: [],
    },
    'em-revisao': {
      id: 'em-revisao',
      title: 'Em revisão',
      cardIds: [],
    },
    concluido: {
      id: 'concluido',
      title: 'Concluído',
      cardIds: [],
    },
  },
  columnOrder: ['backlog', 'em-andamento', 'em-revisao', 'concluido'],
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      // Merge with initialState to ensure all columns exist
      return {
        ...initialState,
        ...parsed,
        columns: {
          ...initialState.columns,
          ...(parsed.columns || {}),
        },
      }
    }
  } catch (e) {
    console.warn('Failed to load kanban state from localStorage', e)
  }
  return initialState
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (e) {
    console.warn('Failed to save kanban state to localStorage', e)
  }
}

export default function useKanban() {
  const [state, setState] = useState(() => loadState())

  useEffect(() => {
    saveState(state)
  }, [state])

  function addCard(title, columnId = 'backlog', options = {}) {
    const id = crypto.randomUUID()
    const now = new Date().toISOString()
    const card = {
      id,
      title,
      description: options.description || '',
      priority: options.priority || 'média',
      createdAt: now,
    }

    setState(prev => {
      const column = prev.columns[columnId]
      if (!column) return prev
      return {
        ...prev,
        cards: {
          ...prev.cards,
          [id]: card,
        },
        columns: {
          ...prev.columns,
          [columnId]: {
            ...column,
            cardIds: [...column.cardIds, id],
          },
        },
      }
    })

    return id
  }

  function moveCard(cardId, sourceColId, destColId, destIndex) {
    setState(prev => {
      const sourceCol = prev.columns[sourceColId]
      const destCol = prev.columns[destColId]
      if (!sourceCol || !destCol) return prev

      const newSourceIds = sourceCol.cardIds.filter(id => id !== cardId)

      if (sourceColId === destColId) {
        const newIds = [...newSourceIds]
        newIds.splice(destIndex, 0, cardId)
        return {
          ...prev,
          columns: {
            ...prev.columns,
            [sourceColId]: {
              ...sourceCol,
              cardIds: newIds,
            },
          },
        }
      }

      const newDestIds = [...destCol.cardIds]
      newDestIds.splice(destIndex, 0, cardId)

      return {
        ...prev,
        columns: {
          ...prev.columns,
          [sourceColId]: {
            ...sourceCol,
            cardIds: newSourceIds,
          },
          [destColId]: {
            ...destCol,
            cardIds: newDestIds,
          },
        },
      }
    })
  }

  function reorderCard(colId, startIndex, endIndex) {
    setState(prev => {
      const column = prev.columns[colId]
      if (!column) return prev
      const newIds = [...column.cardIds]
      const [removed] = newIds.splice(startIndex, 1)
      newIds.splice(endIndex, 0, removed)
      return {
        ...prev,
        columns: {
          ...prev.columns,
          [colId]: {
            ...column,
            cardIds: newIds,
          },
        },
      }
    })
  }

  function updateCard(cardId, updates) {
    setState(prev => {
      const card = prev.cards[cardId]
      if (!card) return prev

      // Handle column change
      if (updates.columnId && updates.columnId !== findCardColumn(prev, cardId)) {
        const sourceColId = findCardColumn(prev, cardId)
        const destColId = updates.columnId
        const { columnId, ...cardUpdates } = updates

        const sourceCol = prev.columns[sourceColId]
        const destCol = prev.columns[destColId]
        if (!sourceCol || !destCol) return prev

        const newSourceIds = sourceCol.cardIds.filter(id => id !== cardId)
        const newDestIds = [...destCol.cardIds, cardId]

        return {
          ...prev,
          cards: {
            ...prev.cards,
            [cardId]: { ...card, ...cardUpdates },
          },
          columns: {
            ...prev.columns,
            [sourceColId]: { ...sourceCol, cardIds: newSourceIds },
            [destColId]: { ...destCol, cardIds: newDestIds },
          },
        }
      }

      const { columnId, ...cardUpdates } = updates
      return {
        ...prev,
        cards: {
          ...prev.cards,
          [cardId]: { ...card, ...cardUpdates },
        },
      }
    })
  }

  function deleteCard(cardId, columnId) {
    setState(prev => {
      const column = prev.columns[columnId]
      if (!column) return prev

      const newCards = { ...prev.cards }
      delete newCards[cardId]

      return {
        ...prev,
        cards: newCards,
        columns: {
          ...prev.columns,
          [columnId]: {
            ...column,
            cardIds: column.cardIds.filter(id => id !== cardId),
          },
        },
      }
    })
  }

  function findCardColumn(stateSnapshot, cardId) {
    for (const colId of stateSnapshot.columnOrder) {
      if (stateSnapshot.columns[colId].cardIds.includes(cardId)) {
        return colId
      }
    }
    return null
  }

  function getCardColumn(cardId) {
    return findCardColumn(state, cardId)
  }

  return {
    state,
    addCard,
    moveCard,
    reorderCard,
    updateCard,
    deleteCard,
    getCardColumn,
  }
}
