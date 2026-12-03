import {
  addIngredient,
  clearConstructor,
  constructorReducer,
  moveIngredient,
  removeIngredient,
} from '../constructorSlice';
import { bun, filling } from './ingredients.fixture';

describe('constructorReducer', () => {
  const empty = { bun: null, ingredients: [] };
  const first = { ...filling, id: 'first' };
  const second = { ...filling, id: 'second' };
  const assembled = { bun: { ...bun, id: 'top' }, ingredients: [first, second] };

  it('возвращает пустой конструктор для неизвестного экшена', () => {
    expect(constructorReducer(undefined, { type: 'UNKNOWN' })).toEqual(empty);
  });

  it('заменяет булку, сохраняя начинки', () => {
    const nextBun = { ...bun, _id: 'other-bun', name: 'Другая булка' };
    const add = addIngredient(nextBun);
    const state = constructorReducer(assembled, add);
    expect(state).toEqual({
      bun: { ...nextBun, id: add.payload.id },
      ingredients: [first, second],
    });
  });

  it('добавляет одинаковые начинки с уникальными идентификаторами', () => {
    const once = constructorReducer(empty, addIngredient(filling));
    const add = addIngredient(filling);
    const twice = constructorReducer(once, add);
    expect(twice).toEqual({
      bun: null,
      ingredients: [once.ingredients[0], { ...filling, id: add.payload.id }],
    });
    expect(twice.ingredients[0].id).not.toBe(twice.ingredients[1].id);
  });

  it('удаляет только выбранный экземпляр начинки', () => {
    expect(constructorReducer(assembled, removeIngredient(first.id))).toEqual({
      ...assembled,
      ingredients: [second],
    });
  });

  it('перемещает начинку на указанную позицию', () => {
    const third = { ...filling, id: 'third' };
    const state = { ...assembled, ingredients: [first, second, third] };
    expect(
      constructorReducer(state, moveIngredient({ fromIndex: 0, toIndex: 2 }))
    ).toEqual({ ...assembled, ingredients: [second, third, first] });
  });

  it('очищает булку и начинки', () => {
    expect(constructorReducer(assembled, clearConstructor())).toEqual(empty);
  });
});
