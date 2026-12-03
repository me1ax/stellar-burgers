import type { TIngredient } from '@utils-types';

export const bun: TIngredient = {
  _id: 'bun',
  name: 'Булка',
  type: 'bun',
  price: 20,
  proteins: 2,
  fat: 1,
  carbohydrates: 4,
  calories: 33,
  image: '/bun.png',
  image_mobile: '/bun.png',
  image_large: '/bun.png',
};

export const filling: TIngredient = {
  ...bun,
  _id: 'main',
  name: 'Начинка',
  type: 'main',
};
