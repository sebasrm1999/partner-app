import { addDoc, collection, type Firestore, getDocs, orderBy, query } from 'firebase/firestore';

import type { Expense, NewExpense } from '../domain/budget';
import type { ExpenseRepository } from './expense-repository';

export function createFirestoreExpenseRepository(getDb: () => Firestore): ExpenseRepository {
  const expenses = (coupleId: string) => collection(getDb(), 'couples', coupleId, 'expenses');

  return {
    async list(coupleId) {
      const snapshot = await getDocs(query(expenses(coupleId), orderBy('date', 'desc')));
      return snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as NewExpense) }));
    },
    async add(coupleId, expense) {
      const ref = await addDoc(expenses(coupleId), expense);
      return { id: ref.id, ...expense } satisfies Expense;
    },
  };
}
