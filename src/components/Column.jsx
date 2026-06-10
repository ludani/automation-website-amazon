import React, { useState } from 'react'
import { Droppable } from '@hello-pangea/dnd'
import Card from './Card.jsx'
import './Column.css'

const COLUMN_ACCENTS = {
  backlog: '#6366f1',
  'em-andamento': '#f59e0b',
  'em-revisao': '#3b82f6',
  concluido: '#10b981',
}

export default function Column({ column, cards, kanban }) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newPriority, setNewPriority] = useState('média')

  const accentColor = COLUMN_ACCENTS[column.id] || '#6366f1'

  function handleAddCard(e) {
    e.preventDefault()
    if (newTitle.trim()) {
      kanban.addCard(newTitle.trim(), column.id, { priority: newPriority })
      setNewTitle('')
      setNewPriority('média')
      setShowAddForm(false)
    }
  }

  function handleCancelAdd() {
    setNewTitle('')
    setNewPriority('média')
    setShowAddForm(false)
  }

  return (
    <div className="column" style={{ '--accent': accentColor }}>
      <div className="column-header">
        <div className="column-header-left">
          <span className="column-accent-dot" style={{ backgroundColor: accentColor }} />
          <h2 className="column-title">{column.title}</h2>
        </div>
        <span className="column-count">{cards.length}</span>
      </div>

      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <div
            className={`column-cards${snapshot.isDraggingOver ? ' column-cards--drag-over' : ''}`}
            ref={provided.innerRef}
            {...provided.droppableProps}
          >
            {cards.map((card, index) => (
              <Card
                key={card.id}
                card={card}
                index={index}
                columnId={column.id}
                kanban={kanban}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      <div className="column-footer">
        {showAddForm ? (
          <form className="add-card-form" onSubmit={handleAddCard}>
            <input
              className="add-card-input"
              type="text"
              placeholder="Título do card..."
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              autoFocus
            />
            <select
              className="add-card-priority"
              value={newPriority}
              onChange={e => setNewPriority(e.target.value)}
            >
              <option value="baixa">Baixa</option>
              <option value="média">Média</option>
              <option value="alta">Alta</option>
            </select>
            <div className="add-card-actions">
              <button type="submit" className="btn-add-confirm">
                Adicionar
              </button>
              <button type="button" className="btn-add-cancel" onClick={handleCancelAdd}>
                Cancelar
              </button>
            </div>
          </form>
        ) : (
          <button
            className="btn-add-card"
            onClick={() => setShowAddForm(true)}
          >
            <span className="btn-add-plus">+</span> Adicionar card
          </button>
        )}
      </div>
    </div>
  )
}
