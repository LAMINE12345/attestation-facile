import { computed } from 'vue'
import { useState } from '#app'

export function useCart() {
  const items = useState('cart-items', () => [])

  const cartCount = computed(() =>
    items.value.reduce((sum, i) => sum + i.qty, 0)
  )

  function addItem(item, qty = 1) {
    const idx = items.value.findIndex(i => i.id === item.id)
    if (idx !== -1) {
      items.value[idx].qty += qty
    } else {
      items.value.push({ ...item, qty })
    }
  }

  function removeItem(id, qty = 1) {
    const idx = items.value.findIndex(i => i.id === id)
    if (idx === -1) return
    items.value[idx].qty -= qty
    if (items.value[idx].qty <= 0) items.value.splice(idx, 1)
  }

  function clear() {
    items.value = []
  }

  return { items, cartCount, addItem, removeItem, clear }
}