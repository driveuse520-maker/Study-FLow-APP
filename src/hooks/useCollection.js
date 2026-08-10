import { useEffect, useState } from 'react'
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'

// Stores documents at: users/{uid}/{collectionName}/{docId}
// Falls back to browser localStorage when there's no signed-in user,
// so the app still works before you connect Firebase.
export function useCollection(collectionName, orderField = 'createdAt') {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const localKey = `studyflow:${collectionName}`

  useEffect(() => {
    if (!user) {
      const raw = localStorage.getItem(localKey)
      setItems(raw ? JSON.parse(raw) : [])
      setLoading(false)
      return
    }
    setLoading(true)
    const q = query(collection(db, 'users', user.uid, collectionName), orderBy(orderField, 'desc'))
    const unsub = onSnapshot(
      q,
      (snap) => {
        setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      () => setLoading(false)
    )
    return unsub
  }, [user, collectionName])

  const persistLocal = (next) => {
    setItems(next)
    localStorage.setItem(localKey, JSON.stringify(next))
  }

  const add = async (data) => {
    if (!user) {
      const next = [{ id: crypto.randomUUID(), ...data, createdAt: Date.now() }, ...items]
      persistLocal(next)
      return
    }
    await addDoc(collection(db, 'users', user.uid, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
    })
  }

  const update = async (id, data) => {
    if (!user) {
      persistLocal(items.map((it) => (it.id === id ? { ...it, ...data } : it)))
      return
    }
    await updateDoc(doc(db, 'users', user.uid, collectionName, id), data)
  }

  const remove = async (id) => {
    if (!user) {
      persistLocal(items.filter((it) => it.id !== id))
      return
    }
    await deleteDoc(doc(db, 'users', user.uid, collectionName, id))
  }

  return { items, loading, add, update, remove }
}
