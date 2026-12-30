import { describe, expect, it } from 'vitest';
import reducer, { addToast, dismissToast } from './uiSlice';

describe('uiSlice', () => {
  it('adds and dismisses toast notifications', () => {
    let state = reducer(
      undefined,
      addToast({ tone: 'success', title: 'Збережено', description: 'Матч оновлено' }),
    );
    expect(state.toasts).toHaveLength(1);
    const id = state.toasts[0].id;
    expect(state.toasts[0].title).toBe('Збережено');

    state = reducer(state, dismissToast(id));
    expect(state.toasts).toHaveLength(0);
  });
});
