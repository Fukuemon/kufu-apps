import type { Meta, StoryObj } from "@storybook/react-vite";

import { expect, userEvent, within } from "storybook/test";

import { Select } from "./Select.js";
import storyFrame from "../../test/story-frame.module.css";
import { expectTargetSize } from "../../test/target-size.js";

const meta = {
  title: "コンポーネント/Base/Select",
  component: Select,
  decorators: [
    (Story) => (
      <div className={storyFrame["width-72"]}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Select>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  /** 3 つの選択肢を持つ既定状態の Select を描画する。 */
  render: () => (
    <Select defaultValue="option-a" aria-label="選択肢">
      <option value="option-a">Option A</option>
      <option value="option-b">Option B</option>
      <option value="option-c">Option C</option>
    </Select>
  ),
  /** Select のタップ領域が最小サイズ基準を満たすことを検証する。 */
  play: async ({ canvasElement }) => {
    await expectTargetSize(within(canvasElement).getByRole("combobox"));
  },
};

export const Placeholder: Story = {
  /** 未選択の無効オプションを先頭に置いた placeholder 状態の Select を描画する。 */
  render: () => (
    <Select defaultValue="" aria-label="選択肢">
      <option value="" disabled>
        未選択 (placeholder 表示)
      </option>
      <option value="option-a">Option A</option>
    </Select>
  ),
};

export const Invalid: Story = {
  /** `aria-invalid` を付けたエラー状態の Select を描画する。 */
  render: () => (
    <Select defaultValue="option-a" aria-invalid aria-label="選択肢">
      <option value="option-a">Option A</option>
      <option value="option-b">Option B</option>
    </Select>
  ),
};

export const Disabled: Story = {
  /** 操作不可（`disabled`）の Select を描画する。 */
  render: () => (
    <Select defaultValue="option-a" disabled aria-label="選択肢">
      <option value="option-a">Option A</option>
    </Select>
  ),
};

export const LongItems: Story = {
  /** 幅 18rem 内で長い選択肢文字列の表示崩れを確認するため描画する。 */
  render: () => (
    <Select defaultValue="long-a" aria-label="選択肢">
      <option value="long-a">
        空圧・油圧・真空機器と関連する周辺制御機器および配管部材一式
      </option>
      <option value="long-b">
        駆動・変減速機器 (モーター、変減速機、制御機器などの駆動系主要機器)
      </option>
    </Select>
  ),
};

// マウスを乗せた状態。storybook-addon-pseudo-states で :hover の見た目を出す。
export const Hover: Story = {
  /** `:hover` 疑似状態確認用の Select を描画する。 */
  render: () => (
    <Select defaultValue="option-a" aria-label="選択肢">
      <option value="option-a">Option A</option>
      <option value="option-b">Option B</option>
    </Select>
  ),
  parameters: { pseudo: { hover: true } },
  /** 枠線の色変化 transition が終わるまで 400ms 待つ。 */
  play: async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
  },
};

// Tab キーでフォーカスした状態。focus-ring の表示を、VRT で見る。
export const Focused: Story = {
  /** フォーカス状態確認用の Select を描画する。 */
  render: () => (
    <Select defaultValue="option-a" aria-label="選択肢">
      <option value="option-a">Option A</option>
      <option value="option-b">Option B</option>
    </Select>
  ),
  /** Tab キーで Select にフォーカスを当て、transition 完了まで 400ms 待つ。 */
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("combobox")).toHaveFocus();
    // 表示の transition が終わるのを待つ
    await new Promise((resolve) => setTimeout(resolve, 400));
  },
};
