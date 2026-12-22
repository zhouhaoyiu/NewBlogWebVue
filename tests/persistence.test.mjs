import assert from 'node:assert/strict'
import test from 'node:test'

function storage() {
  const data = new Map()
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value))
  }
}

Object.defineProperty(globalThis, 'localStorage', { value: storage() })

const key = 'newblog-state'
const { default: store } = await import('../src/vuex/store.js')

test('empty storage starts with no selected post or privileges', () => {
  assert.deepEqual({ ...store.state }, { blogId: null, userRole: 0, selectNum: null })
})

test('only supported fields survive a new store instance', async () => {
  store.registerModule('temporary', {
    state: { draft: 'unsaved' },
    mutations: {
      select() {
        store.state.blogId = 42
        store.state.userRole = 1
        store.state.selectNum = 3
      }
    }
  })
  store.commit('select')
  const saved = { blogId: 42, userRole: 1, selectNum: 3 }
  assert.deepEqual(JSON.parse(localStorage.getItem(key)), saved)
  const { default: restored } = await import('../src/vuex/store.js?reload')
  assert.deepEqual({ ...restored.state }, saved)
})
