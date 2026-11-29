// The Jewish Table (#/cookbook): a short guide to what the cookbook holds and a link to it. The cookbook itself is a
// standalone page at cookbook/ (cookbook/index.html), shipped by tools/deploy/make-dist.mjs and never precached.
import { h } from '../shell/ui.js';

export const COOKBOOK_HREF = 'cookbook/';
export const SECTIONS = [
  ['Six cookbooks', '51 recipes from New York, Montreal, Paris, Alsace, Germany, Britain and the Sephardic and Mizrahi kitchens, each with its Hebrew name, how to say it, where it comes from and what it means in Jewish life.', ''],
  ['Food atlas', 'Five hundred dishes from Jewish communities around the world, each with a picture and a recipe.', 'atlas'],
  ['Kosher guide', 'What kosher means, what is and is not kosher, and the different ways Reform Jews keep it.', 'kosher'],
  ['Certification marks', 'The marks found on kosher food in Canada, the United States, Latin America, Europe, Israel, Australia and South Africa.', 'marks'],
  ['Ordering kosher', 'How to order food and drinks when you keep kosher, at home, at a restaurant and when travelling.', 'ordering'],
];

export function mount(root) {
  root.append(h('section', { class: 'card', 'aria-labelledby': 'view-title' },
    h('h1', { id: 'view-title', tabindex: '-1' }, 'The Jewish Table'),
    h('p', {}, 'Explore Jewish recipes from around the world and a guide to keeping kosher from a Reform perspective.'),
    h('p', {}, h('a', { class: 'btn', id: 'cookbook-open', href: COOKBOOK_HREF }, 'Open The Jewish Table')),
    h('p', {}, h('a', { class: 'btn secondary', href: 'cookbook/ingredients.html' }, 'Learn 12 Hebrew ingredient names from photos')),
    h('ul', {}, ...SECTIONS.map(([name, text, hash]) => h('li', {},
      h('a', { href: COOKBOOK_HREF + (hash ? '#' + hash : '') }, name), '. ', text))),
    h('p', { class: 'muted' }, 'The Hebrew names and the recipes have not yet been reviewed by a Hebrew speaker or tested in a kitchen.')));
  return () => {};
}
