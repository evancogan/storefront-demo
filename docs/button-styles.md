# Button styles

Use the shared `button` class and one variant class. Apply the same classes to an anchor when the action navigates to another page.

| Variant     | Use                                               | Example                                  |
| ----------- | ------------------------------------------------- | ---------------------------------------- |
| Primary     | Main action                                       | `className="button button--primary"`     |
| Secondary   | Supporting action                                 | `className="button button--secondary"`   |
| Outline     | Lower-emphasis action with a border               | `className="button button--outline"`     |
| Ghost       | Low-emphasis action with a transparent background | `className="button button--ghost"`       |
| Destructive | Remove or delete an item                          | `className="button button--destructive"` |

Set `--button-bg`, `--button-text`, or `--button-border` on a variant by referencing a named color from `src/index.css`. For example, `--button-bg: var(--color-blue);` uses the blue defined for the current color scheme. Editing `--color-blue` in the shared palette updates every style that references it.

## Glossy finish

Add `button--glossy` to any variant for a glass-like shine and a glimmer that follows the pointer. The finish is opt-in and independent of the variant, so each variant keeps its own colors and border.

```tsx
<button className="button button--destructive button--glossy" type="button">
  Remove
</button>
<a className="button button--outline button--glossy" href="#/cart">Cart</a>
```

The shine and glimmer colors come from the `--button-gloss-*`, `--button-edge-*`, `--button-shadow` and `--button-glimmer-*` variables in `src/index.css`. The glimmer also shows on keyboard focus. Under `prefers-reduced-motion: reduce` it stays centered and does not fade or follow the pointer.

To make the glimmer follow the pointer, pass `trackPointer` from `src/buttonEffects.ts` to `onPointerMove`. It works on a button or a styled link:

```tsx
import {trackPointer} from './buttonEffects';

<a
  className="button button--secondary button--glossy"
  href="#/cart"
  onPointerMove={trackPointer}
>
  Cart
</a>;
```
