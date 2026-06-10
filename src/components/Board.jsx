import React from 'react'
import { DragDropContext } from '@hello-pangea/dnd'
import Column from './Column.jsx'
import './Board.css'

export default function Board({ kanban }) {
  const { state, moveCard, reorderCard } = kanban

  function onDragEnd(result) {
    const { destination, source, draggableId } = result

    if (!destination) return

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return
    }

    if (destination.droppableId === source.droppableId) {
      reorderCard(source.droppableId, source.index, destination.index)
    } else {
      moveCard(
        draggableId,
        source.droppableId,
        destination.droppableId,
        destination.index
      )
    }
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="board">
        {state.columnOrder.map(columnId => {
          const column = state.columns[columnId]
          const cards = column.cardIds.map(cardId => state.cards[cardId]).filter(Boolean)
          return (
            <Column
              key={column.id}
              column={column}
              cards={cards}
              kanban={kanban}
            />
          )
        })}
      </div>
    </DragDropContext>
  )
}
