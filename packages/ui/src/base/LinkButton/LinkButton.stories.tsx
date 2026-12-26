import type { Meta, StoryObj } from "@storybook/react-vite";
import { clsx } from "clsx";

import { expect, userEvent, within } from "storybook/test";

import { LinkButton } from "./LinkButton.js";
import storyFrame from "../../test/story-frame.module.css";
import { expectTargetSize } from "../../test/target-size.js";

const meta = {
  title: "コンポーネント/Base/LinkButton",
  component: LinkButton,
  args: {
    href: "#",
    children: "Link button",
  },
} satisfies Meta<typeof LinkButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  /** 標準リンクボタンのタップ領域が最小サイズ基準を満たすことを検証する。 */
  play: async ({ canvasElement }) => {
    await expectTargetSize(within(canvasElement).getByRole("link"));
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    children: "Disabled link",
  },
};

export const LongLabel: Story = {
  args: {
    children: "図面が固まっていない段階の相談も受け付けているリンクボタン",
  },
};

export const Cta: Story = {
  /** リンク用途の CTA バリアント 3 サイズ（`cta-sm`・`cta-lg`・`cta-hero`）を並べて描画する。 */
  render: () => (
    <div className={storyFrame["wrap-md"]}>
      <LinkButton href="#" variant="cta" size="cta-sm">
        cta-sm
      </LinkButton>
      <LinkButton href="#" variant="cta" size="cta-lg">
        cta-lg
      </LinkButton>
      <LinkButton href="#" variant="cta" size="cta-hero">
        cta-hero
      </LinkButton>
    </div>
  ),
  /** 描画したすべての CTA リンクボタンがタップ領域の最小サイズ基準を満たすことを検証する。 */
  play: async ({ canvasElement }) => {
    for (const link of within(canvasElement).getAllByRole("link")) {
      await expectTargetSize(link);
    }
  },
};

// Tab キーでフォーカスした状態。focus-ring の表示を、VRT で見る。
export const Focused: Story = {
  /** Tab キーでフォーカスを当て、transition 完了（400ms）後の focus-ring 状態を整える。 */
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("link")).toHaveFocus();
    // 表示の transition が終わるのを待つ
    await new Promise((resolve) => setTimeout(resolve, 400));
  },
};

// 暗い面（.surface-inverse）の上でフォーカスした状態。黄の影が暗い面で見分けられることを、VRT で見る。
export const FocusedOnInverse: Story = {
  /** 暗い面（`.surface-inverse`）上に CTA リンクボタンを配置して描画する。 */
  render: (args) => (
    <div className={clsx("surface-inverse", storyFrame["inverse-stage"])}>
      <LinkButton {...args} variant="cta" />
    </div>
  ),
  /** Tab キーで暗い面上のリンクボタンへフォーカスを当て、transition 完了まで 400ms 待つ。 */
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("link")).toHaveFocus();
    await new Promise((resolve) => setTimeout(resolve, 400));
  },
};

// 押している状態。storybook-addon-pseudo-states で :active の見た目を出す。
export const Active: Story = {
  parameters: { pseudo: { active: true } },
  /** `:active` の表示 transition が終わるまで 400ms 待つ。 */
  play: async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
  },
};

// マウスを乗せた状態。storybook-addon-pseudo-states で :hover の見た目を出す。
export const Hover: Story = {
  parameters: { pseudo: { hover: true } },
  /** `:hover` の表示 transition が終わるまで 400ms 待つ。 */
  play: async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
  },
};
