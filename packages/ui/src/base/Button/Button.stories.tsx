import type { Meta, StoryObj } from "@storybook/react-vite";

import { expect, userEvent, within } from "storybook/test";

import { Button } from "./Button.js";
import storyFrame from "../../test/story-frame.module.css";
import { expectTargetSize } from "../../test/target-size.js";

const meta = {
  title: "コンポーネント/Base/Button",
  component: Button,
  args: {
    children: "Button",
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  /** 標準ボタンのタップ領域が最小サイズ基準を満たすことを検証する。 */
  play: async ({ canvasElement }) => {
    await expectTargetSize(within(canvasElement).getByRole("button"));
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    children: "Disabled",
  },
};

export const LongLabel: Story = {
  args: {
    children: "図面が固まっていない段階の加工・部品調達の相談をする",
  },
};

export const Cta: Story = {
  /** CTA バリアントの 4 段階のサイズ（`cta-sm` 〜 `cta-hero`）を並べて描画する。 */
  render: () => (
    <div className={storyFrame["wrap-md"]}>
      <Button variant="cta" size="cta-sm">
        cta-sm
      </Button>
      <Button variant="cta" size="cta-md">
        cta-md
      </Button>
      <Button variant="cta" size="cta-lg">
        cta-lg
      </Button>
      <Button variant="cta" size="cta-hero">
        cta-hero
      </Button>
    </div>
  ),
  /** 描画したすべての CTA ボタンがタップ領域の最小サイズ基準を満たすことを検証する。 */
  play: async ({ canvasElement }) => {
    for (const button of within(canvasElement).getAllByRole("button")) {
      await expectTargetSize(button);
    }
  },
};

// Tab キーでフォーカスした状態。focus-ring の黒と黄の 2 重の表示を、VRT で見る。
export const Focused: Story = {
  /** Tab キーでフォーカスを当て、transition 完了（400ms）後の focus-ring 状態を整える。 */
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("button")).toHaveFocus();
    // 表示の transition が終わるのを待つ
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
