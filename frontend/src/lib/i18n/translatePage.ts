// Translates what is on the page, and everything that appears later (menus, messages, new pages).
// Only the words inside existing text are changed, so React keeps working as usual.
import type { Translate } from './translate';

const ATTRIBUTES = ['aria-label', 'placeholder', 'title', 'alt'];
const SKIP = 'script, style, textarea, [translate="no"], [data-english]'; // data-english: policies and guides

export function translatePage(translate: Translate): () => void {
  const done = new WeakMap<Node, string>(); // our own text, never translated again

  const text = (node: Node) => {
    const now = node.nodeValue ?? '';
    if (done.get(node) === now || node.parentElement?.closest(SKIP)) return;
    const next = translate(now);
    done.set(node, next);
    if (next !== now) node.nodeValue = next;
  };
  const doneAttributes = new WeakMap<Element, Record<string, string>>();
  const attributes = (el: Element) => {
    if (el.closest(SKIP)) return;
    for (const name of ATTRIBUTES) {
      const now = el.getAttribute(name);
      const mine = doneAttributes.get(el) ?? {};
      if (!now || mine[name] === now) continue;
      const next = translate(now);
      doneAttributes.set(el, { ...mine, [name]: next });
      if (next !== now) el.setAttribute(name, next);
    }
  };
  const all = (root: Node) => {
    if (root.nodeType === Node.TEXT_NODE) return text(root);
    if (!(root instanceof Element)) return;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n: Node | null = root; n; n = walk.nextNode()) {
      if (n.nodeType === Node.TEXT_NODE) text(n);
      else attributes(n as Element);
    }
  };
  const title = () => {
    const el = document.querySelector('title');
    if (el) all(el);
  };

  all(document.body);
  title();
  const page = new MutationObserver((changes) => {
    for (const c of changes) {
      if (c.type === 'characterData') text(c.target);
      else if (c.type === 'attributes') attributes(c.target as Element);
      else c.addedNodes.forEach(all);
    }
  });
  page.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
  const head = new MutationObserver(title);
  head.observe(document.head, { subtree: true, childList: true, characterData: true });
  return () => {
    page.disconnect();
    head.disconnect();
  };
}
