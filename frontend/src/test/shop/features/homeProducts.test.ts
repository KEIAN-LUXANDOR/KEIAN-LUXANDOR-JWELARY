import { expect, it } from 'vitest';
import { pickInOrder, readHomeProducts } from '@/lib/shop/homeProducts';

it('keeps the admin’s order and leaves out products that are gone', () => {
  expect(pickInOrder([{ id: '1' }, { id: '2' }, { id: '3' }], ['3', '9', '1']).map((p) => p.id)).toEqual(['3', '1']);
});
it('knows "never chosen" from "none chosen"', () => {
  expect(readHomeProducts({ productIds: null })).toBeNull();
  expect(readHomeProducts(null)).toBeNull();
  expect(readHomeProducts({ productIds: [] })).toEqual([]);
  expect(readHomeProducts({ productIds: [48, 2] })).toEqual(['48', '2']);
});
