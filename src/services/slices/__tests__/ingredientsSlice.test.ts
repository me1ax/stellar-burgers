import { fetchIngredients, ingredientsReducer } from '../ingredientsSlice';
import { bun, filling } from './ingredients.fixture';

describe('ingredientsReducer', () => {
  const initial = { ingredients: [], isLoading: false, error: null };
  const loading = { ingredients: [bun], isLoading: true, error: null };

  it('возвращает начальное состояние для неизвестного экшена', () => {
    expect(ingredientsReducer(undefined, { type: 'UNKNOWN' })).toEqual(initial);
  });

  it('pending запускает загрузку и сбрасывает предыдущую ошибку', () => {
    const previous = { ...loading, isLoading: false, error: { message: 'Ошибка' } };
    expect(
      ingredientsReducer(previous, fetchIngredients.pending('1', undefined))
    ).toEqual(loading);
  });

  it('fulfilled заменяет список и завершает загрузку', () => {
    const action = fetchIngredients.fulfilled([filling], '1', undefined);
    expect(ingredientsReducer(loading, action)).toEqual({
      ...initial,
      ingredients: [filling],
    });
  });

  it('rejected сохраняет ошибку и ранее загруженные ингредиенты', () => {
    const action = fetchIngredients.rejected(new Error('Ошибка сети'), '1', undefined);
    expect(ingredientsReducer(loading, action)).toEqual({
      ingredients: [bun],
      isLoading: false,
      error: action.error,
    });
  });
});
