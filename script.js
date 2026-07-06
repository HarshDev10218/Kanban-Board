// --- 1. STATE MANAGEMENT OBJECT ---
const KanbanState = {
    data: { todo: [], inprogress: [], done: [] },

    init() {
        const localData = localStorage.getItem('kanbanData-robust');
        if (localData) {
            this.data = JSON.parse(localData);
        }
        this.save();
    },

    save() {
        localStorage.setItem('kanbanData-robust', JSON.stringify(this.data));
        this.updateCounters();
    },

    addCard(columnId, text) {
        const card = { id: `card-${Date.now()}`, text };
        this.data[columnId].push(card);
        this.save();
        return card;
    },

    // Enhanced to support custom index injection for same-column and cross-column sorting
    moveCard(cardId, fromCol, toCol, targetIndex) {
        const cardIndex = this.data[fromCol].findIndex(c => c.id === cardId);
        if (cardIndex === -1) return;
        
        const [movedCard] = this.data[fromCol].splice(cardIndex, 1);
        
        // If sorting within the same column, adjusting index position due to previous splice
        let destIndex = targetIndex;
        if (fromCol === toCol && cardIndex < targetIndex) {
            destIndex--;
        }

        if (destIndex === undefined || destIndex === -1) {
            this.data[toCol].push(movedCard);
        } else {
            this.data[toCol].splice(destIndex, 0, movedCard);
        }
        this.save();
    },

    updateCardText(columnId, cardId, newText) {
        const card = this.data[columnId].find(c => c.id === cardId);
        if (card) {
            card.text = newText;
            this.save();
        }
    },

    deleteCard(columnId, cardId) {
        this.data[columnId] = this.data[columnId].filter(c => c.id !== cardId);
        this.save();
    },

    updateCounters() {
        Object.keys(this.data).forEach(colId => {
            const counter = document.getElementById(`${colId}-count`);
            if (counter) counter.innerText = this.data[colId].length;
        });
    }
};

// --- 2. DOM RENDERING ENGINE ---
const KanbanUI = {
    dropIndicator: null,

    init() {
        KanbanState.init();
        this.createDropIndicator();
        this.renderAll();
        this.bindGlobalEvents();
    },

    createDropIndicator() {
        this.dropIndicator = document.createElement('div');
        this.dropIndicator.className = 'drop-indicator';
    },

    renderAll() {
        Object.keys(KanbanState.data).forEach(columnId => {
            const columnEl = document.querySelector(`.column[data-id="${columnId}"]`);
            const container = columnEl.querySelector('.card-container');
            container.innerHTML = '';

            const fragment = document.createDocumentFragment();
            KanbanState.data[columnId].forEach(cardData => {
                const cardEl = this.createCardNode(cardData.id, cardData.text, columnId);
                fragment.appendChild(cardEl);
            });
            container.appendChild(fragment);
        });
    },

    createCardNode(id, text, columnId) {
        const card = document.createElement('div');
        card.className = 'card';
        card.draggable = true;
        card.id = id;
        card.dataset.column = columnId;

        const textSpan = document.createElement('span');
        textSpan.className = 'card-text';
        textSpan.contentEditable = true;
        textSpan.innerText = text;

        // Save original string to revert back in case of an accidental clear
        let cachedText = text;
        textSpan.addEventListener('focus', (e) => {
            cachedText = e.target.innerText.trim();
        });
        
        textSpan.addEventListener('blur', (e) => {
            const updatedText = e.target.innerText.trim();
            if (updatedText === "") {
                // Safeguard against accidental data destruction
                if (confirm("Delete this card?")) {
                    this.handleDelete(columnId, id, card);
                } else {
                    e.target.innerText = cachedText; // Rollback
                }
            } else if (updatedText !== cachedText) {
                KanbanState.updateCardText(columnId, id, updatedText);
                cachedText = updatedText;
            }
        });

        // Fallback catch for pressing Enter within inline edit
        textSpan.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                textSpan.blur();
            }
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '&times;';
        deleteBtn.addEventListener('click', () => {
            if(confirm("Are you sure you want to delete this card?")) {
                this.handleDelete(columnId, id, card);
            }
        });

        card.appendChild(textSpan);
        card.appendChild(deleteBtn);

        card.addEventListener('dragstart', (e) => {
            card.classList.add('dragging');
            e.dataTransfer.setData('text/plain', id);
            e.dataTransfer.setData('origin-column', columnId);
        });

        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
            if (this.dropIndicator.parentNode) {
                this.dropIndicator.parentNode.removeChild(this.dropIndicator);
            }
        });

        return card;
    },

    handleDelete(columnId, cardId, cardElement) {
        KanbanState.deleteCard(columnId, cardId);
        cardElement.remove();
    },

    // Math calculation to determine element insertion point relative to card nodes
    getDropPosition(container, mouseY) {
        const cards = [...container.querySelectorAll('.card:not(.dragging)')];
        
        return cards.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = mouseY - box.top - box.height / 2;
            
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    },

    bindGlobalEvents() {
        document.querySelectorAll('.column').forEach(column => {
            const columnId = column.dataset.id;
            const input = column.querySelector('.add-card-form input');
            const btn = column.querySelector('.add-card-form .add-btn');
            const container = column.querySelector('.card-container');

            const executeAdd = () => {
                const val = input.value.trim();
                if (!val) return;
                const newCardData = KanbanState.addCard(columnId, val);
                const newCardNode = this.createCardNode(newCardData.id, newCardData.text, columnId);
                container.appendChild(newCardNode);
                input.value = '';
            };

            btn.addEventListener('click', executeAdd);
            input.addEventListener('keydown', (e) => { if (e.key === 'Enter') executeAdd(); });

            column.addEventListener('dragover', (e) => {
                e.preventDefault();
                const afterElement = this.getDropPosition(container, e.clientY);
                
                if (afterElement == null) {
                    container.appendChild(this.dropIndicator);
                } else {
                    container.insertBefore(this.dropIndicator, afterElement);
                }
            });

            column.addEventListener('dragleave', (e) => {
                // Prevent flashing when leaving child nodes
                if (!column.contains(e.relatedTarget)) {
                    if (this.dropIndicator.parentNode === container) {
                        container.removeChild(this.dropIndicator);
                    }
                }
            });

            column.addEventListener('drop', (e) => {
                e.preventDefault();
                
                const cardId = e.dataTransfer.getData('text/plain');
                const originCol = e.dataTransfer.getData('origin-column');
                const targetCol = columnId;

                if (!cardId) return;

                const afterElement = this.getDropPosition(container, e.clientY);
                const cardsArray = [...container.querySelectorAll('.card:not(.dragging)')];
                const targetIndex = afterElement ? cardsArray.indexOf(afterElement) : cardsArray.length;

                // Fire state modifications
                KanbanState.moveCard(cardId, originCol, targetCol, targetIndex);
                
                // DOM Swap cleanup
                const cardElement = document.getElementById(cardId);
                if (cardElement) {
                    cardElement.dataset.column = targetCol;
                    if (afterElement == null) {
                        container.appendChild(cardElement);
                    } else {
                        container.insertBefore(cardElement, afterElement);
                    }
                }

                if (this.dropIndicator.parentNode === container) {
                    container.removeChild(this.dropIndicator);
                }
            });
        });
    }
};

document.addEventListener('DOMContentLoaded', () => KanbanUI.init());