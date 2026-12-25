import type { CDPSession, JSHandle, Page } from "@playwright/test";

/** 要素を指す CSS のセレクタ（html>body:nth-of-type(1)>div:nth-of-type(2)）を作る、ページの中の関数。 */
export type PathOf = JSHandle<(element: Element) => string>;

/** 要素か疑似要素の、プロパティと値を読む、ページの中の関数。 */
export type StyleOf = JSHandle<
  (element: Element, pseudo: string) => Record<string, string>
>;

/** 1 つの要素か疑似要素の、computed style の要約。key は「要素のパス 疑似要素」。 */
type Digest = readonly [key: string, hash: string];

/** ページの中の、hover とフォーカスを当てる要素のパス。 */
type Hosts = { hover: string[]; focus: string[]; toggles: string[] };

/**
 * ページの中に、要素のパスを作る関数を置く。ページを読み直したら作り直す。
 * 移す前と後で class の名前が変わるので、タグと順番だけでパスを作る。
 */
export function createPathOf(page: Page): Promise<PathOf> {
  return page.evaluateHandle(() => (element: Element): string => {
    const parts: string[] = [];
    let current: Element = element;
    while (current.parentElement) {
      let position = 1;
      let sibling = current.previousElementSibling;
      while (sibling) {
        if (sibling.localName === current.localName) position += 1;
        sibling = sibling.previousElementSibling;
      }
      parts.unshift(`${current.localName}:nth-of-type(${position})`);
      current = current.parentElement;
    }
    return [current.localName, ...parts].join(">");
  });
}

/**
 * ページの中に、要素か疑似要素のプロパティと値を読む関数を置く。ページを読み直したら作り直す。
 * カスタムプロパティは読まず、値の中の origin は取り除く。
 * 要素の margin は、使われた px ではなく、計算値（auto や %）を読む。
 */
export function createStyleOf(page: Page): Promise<StyleOf> {
  return page.evaluateHandle(
    () =>
      (element: Element, pseudo: string): Record<string, string> => {
        const style = getComputedStyle(element, pseudo || null);
        // constraint: Chromium の getComputedStyle は、レイアウトが正しくても auto の margin に 0px を返すことがあり、待っても変わらない。computedStyleMap() の計算値はレイアウトによらない(2026-12-25 に、同じビルドのトップページを幅 1535 と 1536 で読み、再レイアウトすると値が直ることで確認)
        // limit: computedStyleMap() は疑似要素を読めないので、疑似要素の margin は getComputedStyle で読む。直す条件: 同じビルドの比較で疑似要素の margin が違うとき
        const computed = pseudo ? null : element.computedStyleMap();
        const declarations: Record<string, string> = {};
        for (let i = 0; i < style.length; i += 1) {
          const name = style.item(i);
          if (name.startsWith("--")) continue;
          const value =
            computed && name.startsWith("margin-")
              ? String(computed.get(name))
              : style.getPropertyValue(name);
          declarations[name] = value.replaceAll(location.origin, "");
        }
        return declarations;
      },
  );
}

/**
 * 遷移とアニメーションを終わった状態にする。
 * 終わりがあるものは最後まで進め、繰り返すものは最初の位置で止める。50 回進めても新しい動きが始まるときは失敗する。
 */
export async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (let round = 0; round < 50; round += 1) {
      await new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      );
      const running = document
        .getAnimations()
        .filter((animation) => animation.playState === "running");
      if (running.length === 0) return;
      for (const animation of running) {
        const end = animation.effect?.getComputedTiming().endTime;
        if (typeof end === "number" && Number.isFinite(end)) {
          animation.finish();
        } else {
          animation.pause();
          animation.currentTime = 0;
        }
      }
    }
    throw new Error("遷移が終わらない");
  });
}

/**
 * 要素と疑似要素の computed style を読み、要約の一覧を返す。
 *
 * @param roots 読む範囲のセレクタ。html と body は、範囲の外でも読む
 * @param scope 指定すると、このパスの要素の子孫と祖先だけを読む
 */
export function readDigests(
  page: Page,
  pathOf: PathOf,
  styleOf: StyleOf,
  roots: readonly string[],
  scope: string | null,
): Promise<Digest[]> {
  return page.evaluate(
    ({ toPath, readStyle, rootSelectors, scopePath }) => {
      const elements = new Set<Element>();
      const scopeElement = scopePath ? document.querySelector(scopePath) : null;
      if (scopePath && !scopeElement) return [];
      if (scopeElement) {
        let ancestor: Element | null = scopeElement.parentElement;
        while (ancestor) {
          elements.add(ancestor);
          ancestor = ancestor.parentElement;
        }
        elements.add(scopeElement);
        for (const child of scopeElement.querySelectorAll("*")) {
          elements.add(child);
        }
      } else {
        elements.add(document.documentElement);
        elements.add(document.body);
        for (const selector of rootSelectors) {
          for (const root of document.querySelectorAll(selector)) {
            elements.add(root);
            for (const child of root.querySelectorAll("*")) {
              elements.add(child);
            }
          }
        }
      }

      /** 要素の種類と属性から、読む対象を返す。空文字列は要素そのもので、ほかは疑似要素である。 */
      const pseudosOf = (element: Element): string[] => {
        const pseudos = ["", "::before", "::after"];
        const name = element.localName;
        if (name === "html" || name === "body") pseudos.push("::selection");
        if (
          name === "summary" ||
          getComputedStyle(element).display === "list-item"
        ) {
          pseudos.push("::marker");
        }
        if (name === "input" || name === "textarea") {
          pseudos.push("::placeholder");
        }
        if (element.getAttribute("type") === "file") {
          pseudos.push("::file-selector-button");
        }
        if (name === "dialog" || element.hasAttribute("popover")) {
          pseudos.push("::backdrop");
        }
        return pseudos;
      };
      /** 宣言の文字列を、比較に使う短い要約にする。暗号の用途には使わない。 */
      const hash = (text: string): string => {
        let first = 0x811c9dc5;
        let second = 0x01000193;
        for (let i = 0; i < text.length; i += 1) {
          const code = text.charCodeAt(i);
          first = Math.imul(first ^ code, 0x01000193);
          second = Math.imul(second ^ code, 0x85ebca6b);
        }
        return `${first >>> 0}-${second >>> 0}`;
      };

      const digests: [string, string][] = [];
      for (const element of elements) {
        if (element.closest("head, script, style, template, noscript, link")) {
          continue;
        }
        const path = toPath(element);
        for (const pseudo of pseudosOf(element)) {
          let text = "";
          for (const [name, value] of Object.entries(
            readStyle(element, pseudo),
          )) {
            text += `${name}:${value};`;
          }
          digests.push([`${path} ${pseudo}`, hash(text)]);
        }
      }
      return digests;
    },
    {
      toPath: pathOf,
      readStyle: styleOf,
      rootSelectors: [...roots],
      scopePath: scope,
    },
  );
}

/** readDigests の key が指す要素か疑似要素の、プロパティと値を返す。要素が無ければ null を返す。 */
export function readDeclarations(
  page: Page,
  styleOf: StyleOf,
  key: string,
): Promise<Record<string, string> | null> {
  return page.evaluate(
    ({ readStyle, target }) => {
      const separator = target.indexOf(" ");
      const element = document.querySelector(target.slice(0, separator));
      if (!element) return null;
      return readStyle(element, target.slice(separator + 1));
    },
    { readStyle: styleOf, target: key },
  );
}

/**
 * 範囲の中で、描かれていて hover かフォーカスを当てる要素を集める。
 * hover は、操作できる要素と label と、スタイルシートの :hover の付いたセレクタに合う要素に当てる。
 */
export function findHosts(
  page: Page,
  pathOf: PathOf,
  roots: readonly string[],
): Promise<Hosts> {
  return page.evaluate(
    ({ toPath, rootSelectors }) => {
      const focusable =
        "a[href], area[href], button, input, select, textarea, summary, [tabindex], [contenteditable]";
      /** 要素が roots の範囲にあり、描かれているかを返す。 */
      const inRoots = (element: Element) =>
        rootSelectors.some((selector) => element.closest(selector)) &&
        element.getClientRects().length > 0;

      /** :hover の直前の複合セレクタを取り出す。\: でエスケープした class の名前は :hover とみなさない。 */
      const hoverCompounds = (selector: string): string[] => {
        const compounds: string[] = [];
        for (const match of selector.matchAll(/(?<!\\):hover/g)) {
          let start = match.index - 1;
          let depth = 0;
          for (; start >= 0; start -= 1) {
            const character = selector.charAt(start);
            if (selector.charAt(start - 1) === "\\") continue;
            if (character === ")") depth += 1;
            else if (character === "(") {
              if (depth === 0) break;
              depth -= 1;
            } else if (depth === 0 && " >+~,".includes(character)) break;
          }
          const compound = selector.slice(start + 1, match.index);
          if (compound && compound !== "*") compounds.push(compound);
        }
        return compounds;
      };

      const hover = new Set<Element>(
        document.querySelectorAll(`${focusable}, label`),
      );
      /** 複合セレクタに合う要素を、hover の対象に足す。要素を選べないセレクタは飛ばす。 */
      const add = (compound: string) => {
        try {
          for (const element of document.querySelectorAll(compound)) {
            hover.add(element);
          }
        } catch {
          // limit: 疑似要素のように要素を選べない複合セレクタは飛ばす。直す条件: そのセレクタの hover を比べる必要が出たとき
        }
      };
      /** CSS の規則を入れ子までたどり、:hover の付いた要素を集める。parent は外側の規則のセレクタで、& の置き換えに使う。 */
      const visit = (rules: CSSRuleList, parent: string) => {
        for (const rule of rules) {
          if (rule instanceof CSSStyleRule) {
            const selector = parent
              ? rule.selectorText.replaceAll("&", `:is(${parent})`)
              : rule.selectorText;
            hoverCompounds(selector).forEach(add);
            visit(rule.cssRules, selector);
          } else if (rule instanceof CSSGroupingRule) {
            visit(rule.cssRules, parent);
          }
        }
      };
      for (const sheet of document.styleSheets) visit(sheet.cssRules, "");

      return {
        hover: [...hover].filter(inRoots).map(toPath),
        focus: [...document.querySelectorAll(focusable)]
          .filter(inRoots)
          .map(toPath),
        toggles: [...document.querySelectorAll("summary, [aria-expanded]")]
          .filter(inRoots)
          .map(toPath),
      };
    },
    { toPath: pathOf, rootSelectors: [...roots] },
  );
}

/**
 * パスの要素とその祖先に、疑似クラスを当てた状態にする。戻り値の関数を呼ぶと元に戻す。
 * 要素が無ければ何もしない。
 *
 * @param self 要素に当てる疑似クラス
 * @param ancestors 祖先に当てる疑似クラス
 */
export async function forcePseudoState(
  cdp: CDPSession,
  path: string,
  self: string[],
  ancestors: string[],
): Promise<() => Promise<void>> {
  const { root } = await cdp.send("DOM.getDocument", { depth: 0 });
  const parts = path.split(">");
  const nodeIds: number[] = [];
  for (let length = 1; length <= parts.length; length += 1) {
    const { nodeId } = await cdp.send("DOM.querySelector", {
      nodeId: root.nodeId,
      selector: parts.slice(0, length).join(">"),
    });
    if (nodeId === 0) return async () => {};
    nodeIds.push(nodeId);
  }
  /** 祖先と要素のそれぞれに、指定の疑似クラスを当てる。空の配列を渡すと解除する。 */
  const apply = async (selfStates: string[], ancestorStates: string[]) => {
    for (const [index, nodeId] of nodeIds.entries()) {
      await cdp.send("CSS.forcePseudoState", {
        nodeId,
        forcedPseudoClasses:
          index === nodeIds.length - 1 ? selfStates : ancestorStates,
      });
    }
  };
  await apply(self, ancestors);
  return () => apply([], []);
}
