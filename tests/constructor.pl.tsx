import { expect, test, type Page } from '@playwright/test';

const bun = 'Орбитальная булка';
const filling = 'Грибная котлета';

const constructor = (page: Page) =>
  page.getByRole('region', { name: 'Конструктор бургера' });

async function addIngredient(page: Page, name: string) {
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: new RegExp(name) }) });
  await card.getByRole('button', { name: 'Добавить' }).click();
}

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('tests/hars/constructor.har', {
      url: '**/api/**',
      notFound: 'abort',
    });
  });

  test('булка и начинка появляются в конструкторе', async ({ page }) => {
    await page.goto('/');
    const burger = constructor(page);
    await addIngredient(page, bun);
    await expect(burger.getByText(bun + ' (верх)', { exact: true })).toBeVisible();
    await expect(burger.getByText(bun + ' (низ)', { exact: true })).toBeVisible();
    await addIngredient(page, filling);
    await expect(burger.getByText(filling, { exact: true })).toBeVisible();
  });

  test.describe('Детали выбранного ингредиента', () => {
    for (const [ingredient, closeWith] of [
      [bun, 'крестик'],
      [filling, 'оверлей'],
    ] as const) {
      test(
        'детали ингредиента открываются и закрываются по клику на ' + closeWith,
        async ({ page }) => {
          await page.goto('/');
          await page.getByRole('link', { name: new RegExp(ingredient) }).click();
          const modal = page.getByRole('dialog');
          await expect(
            modal.getByRole('heading', { name: ingredient, exact: true })
          ).toBeVisible();
          if (closeWith === 'крестик') {
            await modal.getByRole('button', { name: 'Закрыть' }).click();
          } else {
            await page.getByTestId('modal-overlay').click({ position: { x: 5, y: 5 } });
          }
          await expect(modal).toHaveCount(0);
          await expect(page).toHaveURL('/');
        }
      );
    }
  });

  test('авторизованный пользователь оформляет бургер и видит номер заказа', async ({
    page,
    context,
    baseURL,
  }) => {
    const token = 'Bearer test-access';
    const ids = ['bun-1', 'main-1', 'bun-1'];
    await context.addCookies([
      { name: 'accessToken', value: encodeURIComponent(token), url: baseURL! },
    ]);
    await page.addInitScript(() => localStorage.setItem('refreshToken', 'test-refresh'));
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Александр' })).toBeVisible();
    await addIngredient(page, bun);
    await addIngredient(page, filling);
    const burger = constructor(page);
    const submitted = page.waitForRequest(
      (req) => new URL(req.url()).pathname === '/api/orders' && req.method() === 'POST'
    );
    await burger.getByRole('button', { name: 'Оформить заказ' }).click();
    const request = await submitted;
    expect(request.postDataJSON()).toEqual({ ingredients: ids });
    expect(request.headers().authorization).toBe(token);

    const modal = page.getByRole('dialog');
    await expect(
      modal.getByRole('heading', { name: '73142', exact: true })
    ).toBeVisible();
    await expect(burger.getByText('Выберите булки', { exact: true })).toHaveCount(2);
    await expect(burger.getByText('Выберите начинку', { exact: true })).toBeVisible();
    await modal.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modal).toHaveCount(0);
  });
});
