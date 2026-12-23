import { attachCardLight, cardPoint } from './cardLight';

test('a scaled, rotated print sees the light where the pointer is', () => {
  const point = (x: number, y: number) => cardPoint(
    { x: 20, y: 15 }, { x: 100, y: 75 }, { x: -70, y: 135 }, { x, y },
  );
  expect(point(-5, 90)).toEqual({ x: .25, y: .5 });
  expect(point(500, 5)).toEqual({ x: 1, y: 0 });
  const zero = { x: 0, y: 0 };
  expect(cardPoint(zero, zero, zero, zero)).toBeNull();
});

const original = window.matchMedia;
let detach: () => void;
let root: HTMLElement;
let preference: EventTarget & { matches: boolean };
const tick = () => jest.advanceTimersByTime(20);
function move(target: Element, x: number, y: number, type = 'mouse') {
  const e = new MouseEvent('pointermove', { clientX: x, clientY: y, bubbles: true });
  target.dispatchEvent(Object.assign(e, { pointerType: type }));
}

beforeEach(() => {
  jest.useFakeTimers();
  preference = Object.assign(new EventTarget(), { matches: false });
  window.matchMedia = jest.fn().mockReturnValue(preference);
  jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    return { x: this.classList.contains('card-light__right') ? 100 : 0,
      y: this.classList.contains('card-light__bottom') ? 100 : 0 } as DOMRect;
  });
  root = document.createElement('div');
  root.innerHTML = '<div data-card-slot><button></button><div data-foil-card><span class="card-light"></span></div></div>'.repeat(2);
  document.body.append(root);
  detach = attachCardLight(root, { selector: '[data-foil-card]', hand: true });
});

afterEach(() => {
  detach();
  root.remove();
  jest.useRealTimers();
  jest.restoreAllMocks();
  window.matchMedia = original;
});

test('one paint per frame, only on the targeted card, with no idle loop', () => {
  const [a, b] = Array.from(root.querySelectorAll('button'));
  move(a, 40, 70);
  move(a, 32, 16);
  expect(jest.getTimerCount()).toBe(1);
  tick();
  const lights = root.querySelectorAll<HTMLElement>('.card-light');
  expect(lights[0].style.getPropertyValue('--light-x')).toBe('-18%');
  expect(lights[0].querySelectorAll<HTMLElement>('.card-light__star')[1].style.opacity).toBe('1');
  expect(lights[1]).toBeEmptyDOMElement();
  expect(jest.getTimerCount()).toBe(0);
  move(b, 70, 35);
  tick();
  expect(lights[0].parentElement).not.toHaveAttribute('data-lit');
  expect(lights[1].parentElement).toHaveAttribute('data-lit');
  root.dispatchEvent(new Event('pointerleave'));
  expect(root.querySelector('[data-lit]')).toBeNull();
});

test('matte cards track the same pointer with half the tilt and no foil or sparkles', () => {
  const [a, b] = Array.from(root.querySelectorAll('button'));
  const [matte, foil] = Array.from(root.querySelectorAll<HTMLElement>('.card-light'));
  matte.classList.add('card-light--matte');
  move(a, 100, 50);
  tick();
  expect(matte.style.getPropertyValue('--light-x')).toBe('50%');
  expect(matte.style.getPropertyValue('--print-grain')).toBe('');
  expect(matte.querySelector('.card-light__star')).toBeNull();
  expect(matte.parentElement!.style.rotate).toBe('0 0.5 0 2.25deg');
  move(b, 100, 50);
  tick();
  expect(foil.parentElement!.style.rotate).toBe('0 0.5 0 4.5deg');
  expect(foil.querySelector('.card-light__star')).toBeTruthy();
  expect(foil.style.getPropertyValue('--print-grain')).toContain('glint.webp');
});

test('touch, motion preferences, and disposal stop lighting', () => {
  const card = root.querySelector('button')!;
  move(card, 70, 35, 'touch');
  tick();
  expect(root.querySelector('[data-lit]')).toBeNull();
  move(card, 70, 35);
  tick();
  expect(root.querySelector('[data-lit]')).toBeTruthy();
  preference.matches = true;
  preference.dispatchEvent(new Event('change'));
  move(card, 70, 35);
  tick();
  expect(root.querySelector('[data-lit]')).toBeNull();
  preference.matches = false;
  move(card, 70, 35);
  detach();
  move(card, 70, 35);
  tick();
  expect(root.querySelector('[data-lit]')).toBeNull();
});

test('a raised binder pocket can be lit through a shadow root, with no tilt on the sleeve', () => {
  const grid = document.createElement('div');
  root.attachShadow({ mode: 'open' }).append(grid);
  grid.innerHTML = '<div class="pocket" data-card-slot><div class="face--front"><span class="card-light"></span></div></div>';
  const pocket = grid.firstElementChild!;
  const face = pocket.firstElementChild!;
  const stop = attachCardLight(grid, { selector: '.pocket--raised:not(.is-flying, .is-open) .face--front' });
  move(pocket, 30, 45);
  tick();
  expect(face).not.toHaveAttribute('data-lit');
  pocket.classList.add('pocket--raised');
  move(pocket, 30, 45);
  tick();
  expect(face).toHaveAttribute('data-lit');
  expect(face).not.toHaveAttribute('style');
  pocket.classList.add('is-flying');
  move(pocket, 30, 45);
  tick();
  expect(face).not.toHaveAttribute('data-lit');
  stop();
});

test('keyboard focus shows a stationary highlight and blur clears it', () => {
  const button = root.querySelector('button')!;
  button.focus();
  tick();
  expect(root.querySelector('[data-lit]')).toBeTruthy();
  expect(jest.getTimerCount()).toBe(0);
  button.blur();
  expect(root.querySelector('[data-lit]')).toBeNull();
});
