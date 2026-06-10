import React, { useState, useEffect, useRef } from 'react'
import './CardModal.css'

export default function CardModal({ card, columnId, columns, columnOrder, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState(card.title || '')
  const [description, setDescription] = useState(card.description || '')
  const [priority, setPriority] = useState(card.priority || 'média')
  const [selectedColumn, setSelectedColumn] = useState(columnId)
  const titleRef = useRef(null)

  useEffect(() => {
    titleRef.current?.focus()

    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) onClose()
  }

  function handleSave(e) {
    e.preventDefault()
    if (!title.trim()) return
    onSave({
      title: title.trim(),
      description: description.trim(),
      priority,
      columnId: selectedColumn !== columnId ? selectedColumn : undefined,
    })
  }

  function handleDelete() {
    if (window.confirm('Excluir este card?')) {
      onDelete()
    }
  }

  const formattedDate = card.createdAt
    ? new Date(card.createdAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : ''

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-header">
          <h2 className="modal-heading">Editar card</h2>
          <button className="modal-close" onClick={onClose} aria-label="Fechar">
            ✕
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSave}>
          <div className="modal-field">
            <label className="modal-label">Título</label>
            <input
              ref={titleRef}
              className="modal-input"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Título do card"
              required
            />
          </div>

          <div className="modal-field">
            <label className="modal-label">Descrição</label>
            <textarea
              className="modal-textarea"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Detalhes da demanda..."
              rows={4}
            />
          </div>

          <div className="modal-row">
            <div className="modal-field modal-field--half">
              <label className="modal-label">Prioridade</label>
              <select
                className="modal-select"
                value={priority}
                onChange={e => setPriority(e.target.value)}
              >
                <option value="baixa">Baixa</option>
                <option value="média">Média</option>
                <option value="alta">Alta</option>
              </select>
            </div>

            <div className="modal-field modal-field--half">
              <label className="modal-label">Coluna</label>
              <select
                className="modal-select"
                value={selectedColumn}
                onChange={e => setSelectedColumn(e.target.value)}
              >
                {columnOrder.map(colId => (
                  <option key={colId} value={colId}>
                    {columns[colId]?.title || colId}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {formattedDate && (
            <p className="modal-meta">Criado em {formattedDate}</p>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-delete" onClick={handleDelete}>
              Excluir card
            </button>
            <div className="modal-actions-right">
              <button type="button" className="btn-cancel" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="btn-save">
                Salvar
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
