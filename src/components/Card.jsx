import React, { useState } from 'react'
import { Draggable } from '@hello-pangea/dnd'
import CardModal from './CardModal.jsx'
import './Card.css'

const PRIORITY_LABELS = {
  baixa: 'Baixa',
  média: 'Média',
  alta: 'Alta',
}

export default function Card({ card, index, columnId, kanban }) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  function handleCardClick(e) {
    // Don't open modal if user was dragging
    setIsModalOpen(true)
  }

  function handleModalClose() {
    setIsModalOpen(false)
  }

  function handleModalSave(updates) {
    kanban.updateCard(card.id, updates)
    setIsModalOpen(false)
  }

  function handleModalDelete() {
    kanban.deleteCard(card.id, columnId)
    setIsModalOpen(false)
  }

  const formattedDate = formatDate(card.createdAt)

  return (
    <>
      <Draggable draggableId={card.id} index={index}>
        {(provided, snapshot) => (
          <div
            className={`card${snapshot.isDragging ? ' card--dragging' : ''}`}
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            onClick={handleCardClick}
          >
            <div className="card-header">
              <span className={`card-priority card-priority--${card.priority || 'média'}`}>
                {PRIORITY_LABELS[card.priority] || 'Média'}
              </span>
            </div>
            <p className="card-title">{card.title}</p>
            {card.description && (
              <p className="card-description">{card.description}</p>
            )}
            <div className="card-footer">
              <span className="card-date">{formattedDate}</span>
            </div>
          </div>
        )}
      </Draggable>

      {isModalOpen && (
        <CardModal
          card={card}
          columnId={columnId}
          columns={kanban.state.columns}
          columnOrder={kanban.state.columnOrder}
          onClose={handleModalClose}
          onSave={handleModalSave}
          onDelete={handleModalDelete}
        />
      )}
    </>
  )
}

function formatDate(isoString) {
  if (!isoString) return ''
  try {
    const date = new Date(isoString)
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  } catch {
    return ''
  }
}
