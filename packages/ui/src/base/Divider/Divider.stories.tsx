import type { Meta, StoryObj } from "@storybook/react-vite";

import { Divider } from "./Divider.js";
import storyFrame from "../../test/story-frame.module.css";

const meta = {
  title: "コンポーネント/Base/Divider",
  component: Divider,
} satisfies Meta<typeof Divider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  /** 上下の段落の間に水平の区切り線を描画する。 */
  render: () => (
    <div className={storyFrame["divider-stack"]}>
      <p className={storyFrame["divider-text"]}>Content above the separator.</p>
      <Divider />
      <p className={storyFrame["divider-text"]}>Content below the separator.</p>
    </div>
  ),
};

export const Vertical: Story = {
  /** 横並びの項目間に高さ 3rem 枠内の垂直区切り線を描画する。 */
  render: () => (
    <div className={storyFrame["divider-row"]}>
      <span>First</span>
      <Divider orientation="vertical" />
      <span>Second</span>
    </div>
  ),
};
