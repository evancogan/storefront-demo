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
